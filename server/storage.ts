import {
  type User, type InsertUser,
  type Aircraft, type InsertAircraft,
  type FleetStats, type AircraftDetail,
  type EngineHealth, type InsertEngineHealth,
  type AircraftAlert, type InsertAircraftAlert,
  type MaintenanceHistory, type InsertMaintenanceHistory,
  users, aircraft, engineHealth, aircraftAlerts, maintenanceHistory
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllAircraft(): Promise<Aircraft[]>;
  getFleetStats(): Promise<FleetStats>;
  getAircraftDetail(tailNumber: string): Promise<AircraftDetail | null>;
  seedData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllAircraft(): Promise<Aircraft[]> {
    return db.select().from(aircraft);
  }

  async getFleetStats(): Promise<FleetStats> {
    return {
      totalAircraft: 24,
      inService: 18,
      maintenanceRequired: 4,
      activeAlerts: 7,
    };
  }

  async getAircraftDetail(tailNumber: string): Promise<AircraftDetail | null> {
    const [ac] = await db.select().from(aircraft).where(eq(aircraft.tailNumber, tailNumber));
    if (!ac) return null;

    const engines = await db.select().from(engineHealth).where(eq(engineHealth.aircraftId, ac.id));
    const alerts = await db.select().from(aircraftAlerts).where(eq(aircraftAlerts.aircraftId, ac.id));
    const history = await db.select().from(maintenanceHistory).where(eq(maintenanceHistory.aircraftId, ac.id));

    const cyclesMap: Record<string, number> = {
      "N-7742A": 5120,
      "N-8831B": 3980,
      "N-5519C": 6240,
      "N-3347D": 2410,
      "N-6658E": 1890,
      "N-9921F": 8420,
      "N-1104G": 1650,
      "N-4476H": 820,
    };

    return {
      aircraft: ac,
      totalCycles: cyclesMap[tailNumber] ?? Math.floor(ac.flightHours * 0.4),
      engines,
      alerts,
      maintenanceHistory: history,
    };
  }

  async seedData(): Promise<void> {
    const existing = await db.select().from(aircraft);
    if (existing.length > 0) return;

    const seedAircraft: InsertAircraft[] = [
      { tailNumber: "N-7742A", aircraftType: "Boeing 737-800", flightHours: 12450, lastInspection: "Jan 15, 2026", nextMaintenance: "Mar 20, 2026", healthStatus: "Operational" },
      { tailNumber: "N-8831B", aircraftType: "Airbus A320neo", flightHours: 8920, lastInspection: "Feb 02, 2026", nextMaintenance: "Apr 10, 2026", healthStatus: "Operational" },
      { tailNumber: "N-5519C", aircraftType: "Boeing 787-9", flightHours: 15680, lastInspection: "Dec 10, 2025", nextMaintenance: "Feb 28, 2026", healthStatus: "Warning" },
      { tailNumber: "N-3347D", aircraftType: "Airbus A350-900", flightHours: 6230, lastInspection: "Jan 28, 2026", nextMaintenance: "May 05, 2026", healthStatus: "Operational" },
      { tailNumber: "N-6658E", aircraftType: "Embraer E195-E2", flightHours: 4150, lastInspection: "Feb 12, 2026", nextMaintenance: "Jun 15, 2026", healthStatus: "Operational" },
      { tailNumber: "N-9921F", aircraftType: "Boeing 777-300ER", flightHours: 22340, lastInspection: "Nov 20, 2025", nextMaintenance: "Feb 22, 2026", healthStatus: "Critical" },
      { tailNumber: "N-1104G", aircraftType: "Airbus A321neo", flightHours: 3780, lastInspection: "Feb 08, 2026", nextMaintenance: "Apr 30, 2026", healthStatus: "Warning" },
      { tailNumber: "N-4476H", aircraftType: "Boeing 737 MAX 9", flightHours: 1920, lastInspection: "Feb 18, 2026", nextMaintenance: "Jul 01, 2026", healthStatus: "Operational" },
    ];

    const inserted = await db.insert(aircraft).values(seedAircraft).returning();
    const idMap: Record<string, string> = {};
    for (const ac of inserted) {
      idMap[ac.tailNumber] = ac.id;
    }

    const engineSeed: InsertEngineHealth[] = [];
    for (const ac of inserted) {
      if (ac.healthStatus === "Critical") {
        engineSeed.push(
          { aircraftId: ac.id, engineName: "Engine 1", healthPercent: 45, status: "Below threshold — immediate inspection required" },
          { aircraftId: ac.id, engineName: "Engine 2", healthPercent: 78, status: "Within acceptable range — monitor closely" },
        );
      } else if (ac.healthStatus === "Warning") {
        engineSeed.push(
          { aircraftId: ac.id, engineName: "Engine 1", healthPercent: 62, status: "Approaching maintenance threshold" },
          { aircraftId: ac.id, engineName: "Engine 2", healthPercent: 85, status: "Operating within normal parameters" },
        );
      } else {
        engineSeed.push(
          { aircraftId: ac.id, engineName: "Engine 1", healthPercent: 92, status: "Operating within normal parameters" },
          { aircraftId: ac.id, engineName: "Engine 2", healthPercent: 88, status: "Operating within normal parameters" },
        );
      }
    }
    await db.insert(engineHealth).values(engineSeed);

    const alertSeed: InsertAircraftAlert[] = [
      { aircraftId: idMap["N-9921F"], title: "Engine 1 Oil Pressure Low", description: "Oil pressure in engine 1 dropped below safe operating threshold during flight AH-447", severity: "High", date: "Feb 20, 2026" },
      { aircraftId: idMap["N-9921F"], title: "Hydraulic System Warning", description: "Intermittent hydraulic pressure fluctuations detected in system B", severity: "High", date: "Feb 18, 2026" },
      { aircraftId: idMap["N-9921F"], title: "APU Start Delay", description: "Auxiliary power unit exhibited delayed start sequence during pre-flight checks", severity: "Medium", date: "Feb 15, 2026" },
      { aircraftId: idMap["N-5519C"], title: "Landing Gear Sensor Fault", description: "Intermittent fault code on left main gear position sensor", severity: "Medium", date: "Feb 10, 2026" },
      { aircraftId: idMap["N-5519C"], title: "Cabin Pressurization Fluctuation", description: "Minor cabin pressure irregularity detected at FL350", severity: "Low", date: "Feb 05, 2026" },
      { aircraftId: idMap["N-1104G"], title: "Bleed Air Valve Anomaly", description: "Right engine bleed air valve response time slightly above nominal", severity: "Medium", date: "Feb 12, 2026" },
      { aircraftId: idMap["N-1104G"], title: "FMC Software Update Required", description: "Flight management computer requires software patch per service bulletin", severity: "Low", date: "Feb 08, 2026" },
    ];
    await db.insert(aircraftAlerts).values(alertSeed);

    const maintenanceSeed: InsertMaintenanceHistory[] = [
      { aircraftId: idMap["N-9921F"], title: "C-Check Completed", description: "Full C-check inspection including structural and systems review", date: "Nov 20, 2025", type: "inspection" },
      { aircraftId: idMap["N-9921F"], title: "Engine 2 Fan Blade Replacement", description: "Replaced 3 fan blades on engine 2 due to FOD damage", date: "Oct 05, 2025", type: "repair" },
      { aircraftId: idMap["N-9921F"], title: "Landing Gear Overhaul", description: "Complete landing gear overhaul including actuators, brakes, and struts", date: "Aug 12, 2025", type: "overhaul" },
      { aircraftId: idMap["N-9921F"], title: "Avionics Software Update", description: "Updated FMC and TCAS software to latest revision per service bulletin", date: "Jul 01, 2025", type: "repair" },
      { aircraftId: idMap["N-5519C"], title: "A-Check Completed", description: "Routine A-check with all items within limits", date: "Dec 10, 2025", type: "inspection" },
      { aircraftId: idMap["N-5519C"], title: "Tire Replacement", description: "Replaced nose and right main gear tires", date: "Nov 15, 2025", type: "repair" },
      { aircraftId: idMap["N-5519C"], title: "APU Overhaul", description: "Scheduled APU overhaul at 5000-hour interval", date: "Sep 20, 2025", type: "overhaul" },
      { aircraftId: idMap["N-5519C"], title: "Cabin Interior Refresh", description: "Seat cover replacement and cabin deep clean", date: "Aug 01, 2025", type: "repair" },
      { aircraftId: idMap["N-1104G"], title: "B-Check Completed", description: "B-check inspection with minor discrepancies resolved", date: "Feb 08, 2026", type: "inspection" },
      { aircraftId: idMap["N-1104G"], title: "Oxygen System Service", description: "Serviced crew and passenger oxygen systems", date: "Jan 10, 2026", type: "repair" },
      { aircraftId: idMap["N-1104G"], title: "Flap Track Inspection", description: "Detailed inspection of flap tracks and rollers", date: "Dec 01, 2025", type: "inspection" },
      { aircraftId: idMap["N-1104G"], title: "Engine Borescope Inspection", description: "Borescope inspection of both engines — no findings", date: "Nov 01, 2025", type: "inspection" },
    ];

    for (const ac of inserted) {
      if (!["N-9921F", "N-5519C", "N-1104G"].includes(ac.tailNumber)) {
        maintenanceSeed.push(
          { aircraftId: ac.id, title: "Routine Inspection", description: "Standard pre-flight and system checks completed", date: ac.lastInspection, type: "inspection" },
          { aircraftId: ac.id, title: "Scheduled Service", description: "Oil change and filter replacement on both engines", date: "Dec 15, 2025", type: "repair" },
          { aircraftId: ac.id, title: "Systems Check", description: "Full avionics and electrical system verification", date: "Oct 20, 2025", type: "inspection" },
          { aircraftId: ac.id, title: "Component Replacement", description: "Replaced worn brake pads on main landing gear", date: "Sep 05, 2025", type: "repair" },
        );
      }
    }
    await db.insert(maintenanceHistory).values(maintenanceSeed);
  }
}

export const storage = new DatabaseStorage();
