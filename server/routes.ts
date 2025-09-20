import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer, { type MulterError } from "multer";
import { 
  insertWaterUsageSchema, 
  insertSensorReadingSchema,
  insertWaterAllocationSchema,
  insertSavingsDataSchema
} from "@shared/schema";
import { processCSVFile } from "./services/csvProcessor";
import { generateWaterPredictions, optimizeWaterAllocation, analyzeWaterQuality } from "./services/openai";
import { sensorSimulator } from "./services/sensorSimulator";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  // Start sensor simulator
  sensorSimulator.start();

  // Get latest sensor reading
  app.get("/api/sensors/latest", async (req, res) => {
    try {
      const reading = await storage.getLatestSensorReading();
      if (!reading) {
        return res.status(404).json({ message: "No sensor readings found" });
      }
      res.json(reading);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sensor reading" });
    }
  });

  // Get sensor readings history
  app.get("/api/sensors/history", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const readings = await storage.getSensorReadings(limit);
      res.json(readings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sensor history" });
    }
  });

  // Create manual sensor reading
  app.post("/api/sensors", async (req, res) => {
    try {
      const reading = insertSensorReadingSchema.parse(req.body);
      const created = await storage.createSensorReading(reading);
      res.status(201).json(created);
    } catch (error) {
      res.status(400).json({ message: "Invalid sensor reading data" });
    }
  });

  // Upload CSV data
  app.post("/api/data/upload", upload.single('csvFile'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No CSV file uploaded" });
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const processed = processCSVFile(csvContent);

      if (!processed.valid) {
        return res.status(400).json({ 
          message: "CSV validation failed", 
          errors: processed.errors,
          summary: processed.summary
        });
      }

      // Store processed data
      const createdRecords = [];
      for (const row of processed.data) {
        const usage = await storage.createWaterUsage({
          date: row.date,
          tankLevel: row.tank_level,
          phValue: row.ph_value,
          waterUsed: row.water_used,
          waterSaved: row.water_saved,
          source: "csv"
        });
        createdRecords.push(usage);
      }

      res.json({
        message: "CSV data uploaded successfully",
        summary: processed.summary,
        recordsCreated: createdRecords.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process CSV file" });
    }
  });

  // Get water usage data
  app.get("/api/water-usage", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const usage = await storage.getWaterUsage(limit);
      res.json(usage);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch water usage data" });
    }
  });

  // Generate AI predictions
  app.post("/api/predictions/generate", async (req, res) => {
    try {
      const currentReading = await storage.getLatestSensorReading();
      if (!currentReading) {
        return res.status(400).json({ message: "No current sensor data available" });
      }

      const historicalUsage = await storage.getWaterUsage(30);
      const usageData = historicalUsage.map(usage => ({
        date: usage.date,
        tankLevel: usage.tankLevel,
        phValue: usage.phValue,
        waterUsed: usage.waterUsed,
        waterSaved: usage.waterSaved
      }));

      const predictions = await generateWaterPredictions(
        usageData,
        currentReading.tankLevel,
        currentReading.phLevel
      );

      // Store predictions
      const today = new Date();
      for (let i = 0; i < predictions.predictions.length; i++) {
        const predDate = new Date(today);
        predDate.setDate(today.getDate() + i + 1);
        
        const pred = predictions.predictions[i];
        await storage.createPrediction({
          date: predDate.toISOString().split('T')[0],
          predictedUsage: pred.predictedUsage,
          predictedAvailability: pred.predictedAvailability,
          confidence: pred.confidence
        });
      }

      res.json(predictions);
    } catch (error) {
      console.error("Prediction generation error:", error);
      res.status(500).json({ message: "Failed to generate predictions" });
    }
  });

  // Get latest predictions
  app.get("/api/predictions", async (req, res) => {
    try {
      const predictions = await storage.getLatestPredictions();
      res.json(predictions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch predictions" });
    }
  });

  // Generate water allocation optimization
  app.post("/api/allocation/optimize", async (req, res) => {
    try {
      const currentReading = await storage.getLatestSensorReading();
      if (!currentReading) {
        return res.status(400).json({ message: "No current sensor data available" });
      }

      const historicalUsage = await storage.getWaterUsage(7);
      const usageData = historicalUsage.map(usage => ({
        date: usage.date,
        tankLevel: usage.tankLevel,
        phValue: usage.phValue,
        waterUsed: usage.waterUsed,
        waterSaved: usage.waterSaved
      }));

      const allocation = await optimizeWaterAllocation(
        currentReading.tankLevel,
        currentReading.phLevel,
        usageData
      );

      // Store allocation
      const today = new Date().toISOString().split('T')[0];
      const created = await storage.createWaterAllocation({
        date: today,
        flushAllocation: allocation.flushAllocation,
        coolerAllocation: allocation.coolerAllocation,
        gardenAllocation: allocation.gardenAllocation,
        totalAllocated: allocation.totalAllocated,
        phSafe: allocation.phSafe,
        optimizationScore: allocation.optimizationScore
      });

      res.json({ ...allocation, id: created.id });
    } catch (error) {
      console.error("Allocation optimization error:", error);
      res.status(500).json({ message: "Failed to optimize water allocation" });
    }
  });

  // Get today's water allocation
  app.get("/api/allocation/today", async (req, res) => {
    try {
      const allocation = await storage.getTodayWaterAllocation();
      if (!allocation) {
        return res.status(404).json({ message: "No allocation found for today" });
      }
      res.json(allocation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch today's allocation" });
    }
  });

  // Get active alerts
  app.get("/api/alerts", async (req, res) => {
    try {
      const alerts = await storage.getActiveAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  // Dismiss alert
  app.patch("/api/alerts/:id/dismiss", async (req, res) => {
    try {
      await storage.markAlertInactive(req.params.id);
      res.json({ message: "Alert dismissed" });
    } catch (error) {
      res.status(500).json({ message: "Failed to dismiss alert" });
    }
  });

  // Get today's savings
  app.get("/api/savings/today", async (req, res) => {
    try {
      const savings = await storage.getTodaySavings();
      if (!savings) {
        return res.status(404).json({ message: "No savings data found for today" });
      }
      res.json(savings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch today's savings" });
    }
  });

  // Get monthly savings
  app.get("/api/savings/monthly", async (req, res) => {
    try {
      const savings = await storage.getMonthlySavings();
      res.json(savings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch monthly savings" });
    }
  });

  // Calculate and update savings
  app.post("/api/savings/calculate", async (req, res) => {
    try {
      const { waterSaved, costPerLiter = 0.02 } = req.body;
      
      const today = new Date().toISOString().split('T')[0];
      const moneySaved = waterSaved * costPerLiter;
      
      // Get monthly total
      const monthlySavings = await storage.getMonthlySavings();
      const monthlyWaterSaved = monthlySavings.reduce((sum, s) => sum + s.waterSaved, 0) + waterSaved;
      const monthlyMoneySaved = monthlySavings.reduce((sum, s) => sum + s.moneySaved, 0) + moneySaved;

      const created = await storage.createSavingsData({
        date: today,
        waterSaved,
        moneySaved,
        monthlyWaterSaved,
        monthlyMoneySaved
      });

      res.json(created);
    } catch (error) {
      res.status(500).json({ message: "Failed to calculate savings" });
    }
  });

  // Analyze water quality
  app.post("/api/water-quality/analyze", async (req, res) => {
    try {
      const currentReading = await storage.getLatestSensorReading();
      if (!currentReading) {
        return res.status(400).json({ message: "No current sensor data available" });
      }

      const recentReadings = await storage.getSensorReadings(10);
      const phHistory = recentReadings.map(r => r.phLevel);

      const analysis = await analyzeWaterQuality(currentReading.phLevel, phHistory);
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ message: "Failed to analyze water quality" });
    }
  });

  // Simulate washing machine cycle
  app.post("/api/simulate/washing-cycle", async (req, res) => {
    try {
      await sensorSimulator.simulateWashingCycle();
      res.json({ message: "Washing cycle simulated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to simulate washing cycle" });
    }
  });

  // Get dashboard overview
  app.get("/api/dashboard/overview", async (req, res) => {
    try {
      const currentReading = await storage.getLatestSensorReading();
      const todayAllocation = await storage.getTodayWaterAllocation();
      const todaySavings = await storage.getTodaySavings();
      const activeAlerts = await storage.getActiveAlerts();
      const recentReadings = await storage.getSensorReadings(24); // Last 24 readings

      const overview = {
        currentReading,
        todayAllocation,
        todaySavings,
        activeAlerts,
        recentReadings
      };

      res.json(overview);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard overview" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
