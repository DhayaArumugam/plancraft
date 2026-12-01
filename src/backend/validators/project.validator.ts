import { z } from "zod";

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Project name is required")
    .max(120, "Project name must be under 120 characters"),
  description: z.string().trim().max(500).optional().default(""),
  unit: z.enum(["m", "cm", "ft"]).optional().default("m"),
  tags: z.array(z.string().trim().max(32)).max(10).optional().default([]),
  templateId: z.string().trim().optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(500).optional(),
  status: z.enum(["draft", "in_progress", "completed", "archived"]).optional(),
  unit: z.enum(["m", "cm", "ft"]).optional(),
  tags: z.array(z.string().trim().max(32)).max(10).optional(),
});

const wallSchema = z.object({
  id: z.string().min(1),
  x1: z.number().finite(),
  y1: z.number().finite(),
  x2: z.number().finite(),
  y2: z.number().finite(),
  thickness: z.number().min(4).max(100),
  height: z.number().min(50).max(1000).default(280),
  color: z.string().min(1).default("#1e293b"),
  isExterior: z.boolean().optional(),
});

const roomSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  category: z.enum([
    "living",
    "bedroom",
    "kitchen",
    "bathroom",
    "dining",
    "office",
    "hallway",
    "balcony",
    "storage",
    "other",
  ]),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().min(10).max(10000),
  height: z.number().min(10).max(10000),
  fill: z.string().min(1),
});

const doorSchema = z.object({
  id: z.string().min(1),
  wallId: z.string().optional(),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().min(40).max(300),
  angle: z.number().finite(),
  swing: z.enum(["left-in", "left-out", "right-in", "right-out"]),
});

const windowSchema = z.object({
  id: z.string().min(1),
  wallId: z.string().optional(),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().min(30).max(500),
  thickness: z.number().min(4).max(60).default(15),
  angle: z.number().finite(),
});

const furnitureSchema = z.object({
  id: z.string().min(1),
  kind: z.string().min(1),
  label: z.string().min(1).max(80),
  category: z.enum([
    "living",
    "bedroom",
    "dining",
    "kitchen",
    "bathroom",
    "office",
    "decor",
  ]),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().min(10).max(2000),
  depth: z.number().min(10).max(2000),
  rotation: z.number().finite(),
  color: z.string().min(1),
});

const annotationSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1).max(240),
  x: z.number().finite(),
  y: z.number().finite(),
  fontSize: z.number().min(8).max(96).default(16),
  color: z.string().min(1).default("#0f172a"),
});

const measurementSchema = z.object({
  id: z.string().min(1),
  x1: z.number().finite(),
  y1: z.number().finite(),
  x2: z.number().finite(),
  y2: z.number().finite(),
  label: z.string().optional(),
});

const canvasSettingsSchema = z.object({
  unit: z.enum(["m", "cm", "ft"]),
  gridSize: z.number().min(5).max(200),
  snapToGrid: z.boolean(),
  snapToEndpoints: z.boolean(),
  showGrid: z.boolean(),
  showDimensions: z.boolean(),
  showAreaLabels: z.boolean(),
  canvasWidth: z.number().min(400).max(20000),
  canvasHeight: z.number().min(400).max(20000),
});

export const saveFloorPlanSchema = z.object({
  levelName: z.string().trim().min(1).max(80).default("Ground Floor"),
  settings: canvasSettingsSchema,
  walls: z.array(wallSchema),
  rooms: z.array(roomSchema),
  doors: z.array(doorSchema),
  windows: z.array(windowSchema),
  furniture: z.array(furnitureSchema),
  annotations: z.array(annotationSchema).default([]),
  measurements: z.array(measurementSchema).default([]),
  createVersion: z.boolean().optional(),
  versionLabel: z.string().trim().max(100).optional(),
});
