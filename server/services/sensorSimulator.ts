import { storage } from "../storage";
import { type InsertSensorReading, type InsertAlert } from "@shared/schema";

export class SensorSimulator {
  private isRunning = false;
  private lastReading: any = null;

  constructor() {
    this.initializeBaseline();
  }

  private initializeBaseline() {
    // Set initial sensor values
    this.lastReading = {
      tankLevel: 67,
      phLevel: 7.2,
      waterQuality: "excellent"
    };
  }

  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log("Sensor simulator started");
    
    // Initial reading
    this.generateSensorReading();
    
    // Update every 30 seconds
    setInterval(() => {
      if (this.isRunning) {
        this.generateSensorReading();
      }
    }, 30000);

    // Generate alerts periodically
    setInterval(() => {
      if (this.isRunning) {
        this.checkAndGenerateAlerts();
      }
    }, 60000); // Check every minute
  }

  stop() {
    this.isRunning = false;
    console.log("Sensor simulator stopped");
  }

  private async generateSensorReading() {
    try {
      // Simulate realistic sensor fluctuations
      const tankLevelChange = (Math.random() - 0.5) * 4; // ±2L variation
      const phLevelChange = (Math.random() - 0.5) * 0.2; // ±0.1 pH variation

      this.lastReading.tankLevel = Math.max(0, Math.min(80, 
        this.lastReading.tankLevel + tankLevelChange
      ));
      
      this.lastReading.phLevel = Math.max(6.0, Math.min(9.0, 
        this.lastReading.phLevel + phLevelChange
      ));

      // Determine water quality based on pH
      let waterQuality = "excellent";
      if (this.lastReading.phLevel < 6.5 || this.lastReading.phLevel > 8.5) {
        waterQuality = "good";
      }
      if (this.lastReading.phLevel < 6.0 || this.lastReading.phLevel > 9.0) {
        waterQuality = "fair";
      }
      if (this.lastReading.phLevel < 5.5 || this.lastReading.phLevel > 9.5) {
        waterQuality = "poor";
      }

      const reading: InsertSensorReading = {
        tankLevel: Math.round(this.lastReading.tankLevel * 10) / 10,
        phLevel: Math.round(this.lastReading.phLevel * 10) / 10,
        waterQuality
      };

      await storage.createSensorReading(reading);
      console.log(`Sensor reading: ${reading.tankLevel}L, pH ${reading.phLevel}, ${reading.waterQuality}`);
    } catch (error) {
      console.error("Error generating sensor reading:", error);
    }
  }

  private async checkAndGenerateAlerts() {
    try {
      if (!this.lastReading) return;

      const alerts: InsertAlert[] = [];

      // Low tank alert
      if (this.lastReading.tankLevel < 12) {
        alerts.push({
          type: "low_tank",
          severity: "warning",
          title: "Low Tank Alert",
          message: `Tank level below 15% (${this.lastReading.tankLevel}L). Consider reducing usage or check for leaks.`,
          isActive: true
        });
      }

      // Unsafe pH alert
      if (this.lastReading.phLevel < 6.5 || this.lastReading.phLevel > 8.5) {
        alerts.push({
          type: "unsafe_ph",
          severity: "warning",
          title: "pH Warning",
          message: `pH level ${this.lastReading.phLevel} is outside safe range for cooler/irrigation use.`,
          isActive: true
        });
      }

      // Critical pH alert
      if (this.lastReading.phLevel < 6.0 || this.lastReading.phLevel > 9.0) {
        alerts.push({
          type: "unsafe_ph",
          severity: "error",
          title: "Critical pH Alert",
          message: `pH level ${this.lastReading.phLevel} is critically unsafe. Immediate attention required.`,
          isActive: true
        });
      }

      // Tank full alert
      if (this.lastReading.tankLevel > 75) {
        alerts.push({
          type: "info",
          severity: "info",
          title: "Tank Nearly Full",
          message: `Tank is at ${this.lastReading.tankLevel}L (${Math.round(this.lastReading.tankLevel / 80 * 100)}% capacity).`,
          isActive: true
        });
      }

      // Create alerts
      for (const alert of alerts) {
        await storage.createAlert(alert);
      }
    } catch (error) {
      console.error("Error checking alerts:", error);
    }
  }

  // Simulate washing machine cycle
  async simulateWashingCycle() {
    if (!this.lastReading) return;

    // Add 40-60L of greywater
    const addedWater = 40 + Math.random() * 20;
    this.lastReading.tankLevel = Math.min(80, this.lastReading.tankLevel + addedWater);

    // Slightly alter pH due to soap
    this.lastReading.phLevel += (Math.random() - 0.5) * 0.5;

    await this.generateSensorReading();

    // Create info alert
    await storage.createAlert({
      type: "info",
      severity: "info",
      title: "Washing Cycle Complete",
      message: `${Math.round(addedWater)}L of greywater collected and filtered successfully.`,
      isActive: true
    });

    console.log(`Simulated washing cycle: +${Math.round(addedWater)}L`);
  }

  getCurrentReading() {
    return this.lastReading;
  }
}

export const sensorSimulator = new SensorSimulator();
