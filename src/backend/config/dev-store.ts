import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { FloorPlanData } from "@/shared/types/floor-plan";
import type { ProjectStats, ProjectStatus, TemplateDTO } from "@/shared/types/project";
import type { UserPreferences } from "@/shared/types/user";
import { hashPassword } from "@/backend/utils/crypto";
import { computePlanStats, generateFloorPlanSvg } from "@/lib/geometry";
import { SEED_TEMPLATES } from "./seed-templates";

export interface DevUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin";
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface DevProjectRecord {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  unit: "m" | "cm" | "ft";
  tags: string[];
  thumbnailSvg: string;
  stats: ProjectStats;
  lastSavedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DevFloorPlanRecord {
  id: string;
  projectId: string;
  ownerId: string;
  data: FloorPlanData;
  updatedAt: string;
}

export interface DevProjectVersionRecord {
  id: string;
  projectId: string;
  versionNumber: number;
  label: string;
  snapshot: FloorPlanData;
  createdBy: string;
  createdAt: string;
}

export interface DevStoreData {
  users: DevUserRecord[];
  projects: DevProjectRecord[];
  floorPlans: DevFloorPlanRecord[];
  versions: DevProjectVersionRecord[];
  templates: TemplateDTO[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "plancraft-dev.json");

function createInitialStore(): DevStoreData {
  const now = new Date().toISOString();
  const demoUserId = "usr_demo_architect";
  const starterTemplate = SEED_TEMPLATES[1]; // 1BHK Compact
  const sampleProjectId = "prj_demo_1bhk";

  const samplePlan = structuredClone(starterTemplate.floorPlan);

  return {
    users: [
      {
        id: demoUserId,
        name: "Alex Rivera",
        email: "demo@plancraft.app",
        passwordHash: hashPassword("Demo@1234"),
        role: "user",
        preferences: {
          defaultUnit: "m",
          gridSize: 25,
          snapToGrid: true,
          snapToEndpoints: true,
          theme: "system",
        },
        createdAt: now,
        updatedAt: now,
      },
    ],
    projects: [
      {
        id: sampleProjectId,
        ownerId: demoUserId,
        name: "Riverside 1BHK Concept",
        description: "Sample starter apartment floor plan ready to customize.",
        status: "in_progress",
        unit: "m",
        tags: ["residential", "1bhk", "starter"],
        thumbnailSvg: generateFloorPlanSvg(samplePlan),
        stats: computePlanStats(samplePlan),
        lastSavedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    ],
    floorPlans: [
      {
        id: "fp_demo_1bhk",
        projectId: sampleProjectId,
        ownerId: demoUserId,
        data: samplePlan,
        updatedAt: now,
      },
    ],
    versions: [
      {
        id: "ver_demo_1",
        projectId: sampleProjectId,
        versionNumber: 1,
        label: "Initial Template Layout",
        snapshot: structuredClone(samplePlan),
        createdBy: demoUserId,
        createdAt: now,
      },
    ],
    templates: structuredClone(SEED_TEMPLATES),
  };
}

declare global {
  var __plancraftDevStore: DevStoreData | undefined;
}

export function getDevStore(): DevStoreData {
  if (global.__plancraftDevStore) {
    return global.__plancraftDevStore;
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as DevStoreData;
      if (!parsed.templates || parsed.templates.length === 0) {
        parsed.templates = structuredClone(SEED_TEMPLATES);
      }
      global.__plancraftDevStore = parsed;
      return parsed;
    }
  } catch (err) {
    console.warn("[PlanCraft DevStore] Failed reading disk store, reinitializing:", err);
  }

  const initial = createInitialStore();
  global.__plancraftDevStore = initial;
  persistDevStore();
  return initial;
}

export function persistDevStore(): void {
  if (!global.__plancraftDevStore) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(global.__plancraftDevStore, null, 2),
      "utf8"
    );
  } catch (err) {
    console.warn("[PlanCraft DevStore] Could not persist to disk:", err);
  }
}

export function generateDevId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}
