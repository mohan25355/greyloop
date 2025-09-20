import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sensorReadings = pgTable("sensor_readings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tankLevel: real("tank_level").notNull(), // in liters
  phLevel: real("ph_level").notNull(),
  waterQuality: text("water_quality").notNull(), // excellent, good, fair, poor
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const waterUsage = pgTable("water_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  tankLevel: real("tank_level").notNull(),
  phValue: real("ph_value").notNull(),
  waterUsed: real("water_used").notNull(),
  waterSaved: real("water_saved").notNull(),
  source: text("source").notNull().default("manual"), // manual, sensor, csv
});

export const predictions = pgTable("predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  predictedUsage: real("predicted_usage").notNull(),
  predictedAvailability: real("predicted_availability").notNull(),
  confidence: real("confidence").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const waterAllocation = pgTable("water_allocation", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  flushAllocation: real("flush_allocation").notNull(),
  coolerAllocation: real("cooler_allocation").notNull(),
  gardenAllocation: real("garden_allocation").notNull(),
  totalAllocated: real("total_allocated").notNull(),
  phSafe: boolean("ph_safe").notNull(),
  optimizationScore: real("optimization_score").notNull(),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // low_tank, unsafe_ph, overuse, info
  severity: text("severity").notNull(), // info, warning, error
  title: text("title").notNull(),
  message: text("message").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const savingsData = pgTable("savings_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  waterSaved: real("water_saved").notNull(),
  moneySaved: real("money_saved").notNull(),
  monthlyWaterSaved: real("monthly_water_saved").notNull(),
  monthlyMoneySaved: real("monthly_money_saved").notNull(),
});

// Insert schemas
export const insertSensorReadingSchema = createInsertSchema(sensorReadings).omit({
  id: true,
  timestamp: true,
});

export const insertWaterUsageSchema = createInsertSchema(waterUsage).omit({
  id: true,
});

export const insertPredictionSchema = createInsertSchema(predictions).omit({
  id: true,
  createdAt: true,
});

export const insertWaterAllocationSchema = createInsertSchema(waterAllocation).omit({
  id: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

export const insertSavingsDataSchema = createInsertSchema(savingsData).omit({
  id: true,
});

// Types
export type SensorReading = typeof sensorReadings.$inferSelect;
export type InsertSensorReading = z.infer<typeof insertSensorReadingSchema>;

export type WaterUsage = typeof waterUsage.$inferSelect;
export type InsertWaterUsage = z.infer<typeof insertWaterUsageSchema>;

export type Prediction = typeof predictions.$inferSelect;
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;

export type WaterAllocation = typeof waterAllocation.$inferSelect;
export type InsertWaterAllocation = z.infer<typeof insertWaterAllocationSchema>;

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;

export type SavingsData = typeof savingsData.$inferSelect;
export type InsertSavingsData = z.infer<typeof insertSavingsDataSchema>;

// CSV upload schema
export const csvUploadSchema = z.object({
  data: z.array(z.object({
    date: z.string(),
    tank_level: z.number(),
    ph_value: z.number(),
    water_used: z.number(),
    water_saved: z.number(),
  })),
});

export type CSVUploadData = z.infer<typeof csvUploadSchema>;
