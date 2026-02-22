import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await storage.seedData();

  app.get("/api/aircraft", async (_req, res) => {
    const aircraftList = await storage.getAllAircraft();
    res.json(aircraftList);
  });

  app.get("/api/fleet/stats", async (_req, res) => {
    const stats = await storage.getFleetStats();
    res.json(stats);
  });

  app.get("/api/aircraft/:tailNumber", async (req, res) => {
    const detail = await storage.getAircraftDetail(req.params.tailNumber);
    if (!detail) {
      return res.status(404).json({ message: "Aircraft not found" });
    }
    res.json(detail);
  });

  return httpServer;
}
