import { 
  type SensorReading, type InsertSensorReading,
  type WaterUsage, type InsertWaterUsage,
  type Prediction, type InsertPrediction,
  type WaterAllocation, type InsertWaterAllocation,
  type Alert, type InsertAlert,
  type SavingsData, type InsertSavingsData
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Sensor readings
  createSensorReading(reading: InsertSensorReading): Promise<SensorReading>;
  getLatestSensorReading(): Promise<SensorReading | undefined>;
  getSensorReadings(limit?: number): Promise<SensorReading[]>;

  // Water usage
  createWaterUsage(usage: InsertWaterUsage): Promise<WaterUsage>;
  getWaterUsage(limit?: number): Promise<WaterUsage[]>;
  getWaterUsageByDateRange(startDate: string, endDate: string): Promise<WaterUsage[]>;

  // Predictions
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  getPredictions(limit?: number): Promise<Prediction[]>;
  getLatestPredictions(): Promise<Prediction[]>;

  // Water allocation
  createWaterAllocation(allocation: InsertWaterAllocation): Promise<WaterAllocation>;
  getTodayWaterAllocation(): Promise<WaterAllocation | undefined>;
  getWaterAllocations(limit?: number): Promise<WaterAllocation[]>;

  // Alerts
  createAlert(alert: InsertAlert): Promise<Alert>;
  getActiveAlerts(): Promise<Alert[]>;
  markAlertInactive(id: string): Promise<void>;

  // Savings data
  createSavingsData(savings: InsertSavingsData): Promise<SavingsData>;
  getTodaySavings(): Promise<SavingsData | undefined>;
  getMonthlySavings(): Promise<SavingsData[]>;
}

export class MemStorage implements IStorage {
  private sensorReadings: Map<string, SensorReading>;
  private waterUsage: Map<string, WaterUsage>;
  private predictions: Map<string, Prediction>;
  private waterAllocations: Map<string, WaterAllocation>;
  private alerts: Map<string, Alert>;
  private savingsData: Map<string, SavingsData>;

  constructor() {
    this.sensorReadings = new Map();
    this.waterUsage = new Map();
    this.predictions = new Map();
    this.waterAllocations = new Map();
    this.alerts = new Map();
    this.savingsData = new Map();
  }

  async createSensorReading(insertReading: InsertSensorReading): Promise<SensorReading> {
    const id = randomUUID();
    const reading: SensorReading = {
      ...insertReading,
      id,
      timestamp: new Date(),
    };
    this.sensorReadings.set(id, reading);
    return reading;
  }

  async getLatestSensorReading(): Promise<SensorReading | undefined> {
    const readings = Array.from(this.sensorReadings.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return readings[0];
  }

  async getSensorReadings(limit = 50): Promise<SensorReading[]> {
    return Array.from(this.sensorReadings.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async createWaterUsage(insertUsage: InsertWaterUsage): Promise<WaterUsage> {
    const id = randomUUID();
    const usage: WaterUsage = { 
      ...insertUsage, 
      id,
      source: insertUsage.source || "manual"
    };
    this.waterUsage.set(id, usage);
    return usage;
  }

  async getWaterUsage(limit = 50): Promise<WaterUsage[]> {
    return Array.from(this.waterUsage.values())
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }

  async getWaterUsageByDateRange(startDate: string, endDate: string): Promise<WaterUsage[]> {
    return Array.from(this.waterUsage.values())
      .filter(usage => usage.date >= startDate && usage.date <= endDate)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async createPrediction(insertPrediction: InsertPrediction): Promise<Prediction> {
    const id = randomUUID();
    const prediction: Prediction = {
      ...insertPrediction,
      id,
      createdAt: new Date(),
    };
    this.predictions.set(id, prediction);
    return prediction;
  }

  async getPredictions(limit = 50): Promise<Prediction[]> {
    return Array.from(this.predictions.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getLatestPredictions(): Promise<Prediction[]> {
    return Array.from(this.predictions.values())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 7); // Next 7 days
  }

  async createWaterAllocation(insertAllocation: InsertWaterAllocation): Promise<WaterAllocation> {
    const id = randomUUID();
    const allocation: WaterAllocation = { ...insertAllocation, id };
    this.waterAllocations.set(id, allocation);
    return allocation;
  }

  async getTodayWaterAllocation(): Promise<WaterAllocation | undefined> {
    const today = new Date().toISOString().split('T')[0];
    return Array.from(this.waterAllocations.values())
      .find(allocation => allocation.date === today);
  }

  async getWaterAllocations(limit = 50): Promise<WaterAllocation[]> {
    return Array.from(this.waterAllocations.values())
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = randomUUID();
    const alert: Alert = {
      ...insertAlert,
      id,
      createdAt: new Date(),
      isActive: insertAlert.isActive !== undefined ? insertAlert.isActive : true,
    };
    this.alerts.set(id, alert);
    return alert;
  }

  async getActiveAlerts(): Promise<Alert[]> {
    return Array.from(this.alerts.values())
      .filter(alert => alert.isActive)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async markAlertInactive(id: string): Promise<void> {
    const alert = this.alerts.get(id);
    if (alert) {
      alert.isActive = false;
      this.alerts.set(id, alert);
    }
  }

  async createSavingsData(insertSavings: InsertSavingsData): Promise<SavingsData> {
    const id = randomUUID();
    const savings: SavingsData = { ...insertSavings, id };
    this.savingsData.set(id, savings);
    return savings;
  }

  async getTodaySavings(): Promise<SavingsData | undefined> {
    const today = new Date().toISOString().split('T')[0];
    return Array.from(this.savingsData.values())
      .find(savings => savings.date === today);
  }

  async getMonthlySavings(): Promise<SavingsData[]> {
    const thisMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    return Array.from(this.savingsData.values())
      .filter(savings => savings.date.startsWith(thisMonth))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }
}

export const storage = new MemStorage();
