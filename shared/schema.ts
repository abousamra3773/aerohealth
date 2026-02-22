import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const aircraft = pgTable("aircraft", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tailNumber: text("tail_number").notNull().unique(),
  aircraftType: text("aircraft_type").notNull(),
  flightHours: integer("flight_hours").notNull(),
  lastInspection: text("last_inspection").notNull(),
  nextMaintenance: text("next_maintenance").notNull(),
  healthStatus: text("health_status").notNull(),
});

export const insertAircraftSchema = createInsertSchema(aircraft).omit({ id: true });
export type InsertAircraft = z.infer<typeof insertAircraftSchema>;
export type Aircraft = typeof aircraft.$inferSelect;

export const engineHealth = pgTable("engine_health", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aircraftId: varchar("aircraft_id").notNull(),
  engineName: text("engine_name").notNull(),
  healthPercent: integer("health_percent").notNull(),
  status: text("status").notNull(),
});

export const insertEngineHealthSchema = createInsertSchema(engineHealth).omit({ id: true });
export type InsertEngineHealth = z.infer<typeof insertEngineHealthSchema>;
export type EngineHealth = typeof engineHealth.$inferSelect;

export const aircraftAlerts = pgTable("aircraft_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aircraftId: varchar("aircraft_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: text("severity").notNull(),
  date: text("date").notNull(),
});

export const insertAircraftAlertSchema = createInsertSchema(aircraftAlerts).omit({ id: true });
export type InsertAircraftAlert = z.infer<typeof insertAircraftAlertSchema>;
export type AircraftAlert = typeof aircraftAlerts.$inferSelect;

export const maintenanceHistory = pgTable("maintenance_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aircraftId: varchar("aircraft_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  date: text("date").notNull(),
  type: text("type").notNull(),
});

export const insertMaintenanceHistorySchema = createInsertSchema(maintenanceHistory).omit({ id: true });
export type InsertMaintenanceHistory = z.infer<typeof insertMaintenanceHistorySchema>;
export type MaintenanceHistory = typeof maintenanceHistory.$inferSelect;

export interface FleetStats {
  totalAircraft: number;
  inService: number;
  maintenanceRequired: number;
  activeAlerts: number;
}

export interface AircraftDetail {
  aircraft: Aircraft;
  totalCycles: number;
  engines: EngineHealth[];
  alerts: AircraftAlert[];
  maintenanceHistory: MaintenanceHistory[];
}
