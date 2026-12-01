import type {
  CanvasSettings,
  FloorPlanData,
  FurnitureCategory,
  FurnitureKind,
  RoomCategory,
} from "../types/floor-plan";

export const DEFAULT_CANVAS_SETTINGS: CanvasSettings = {
  unit: "m",
  gridSize: 25, // 25 cm
  snapToGrid: true,
  snapToEndpoints: true,
  showGrid: true,
  showDimensions: true,
  showAreaLabels: true,
  canvasWidth: 2400, // 24m
  canvasHeight: 1600, // 16m
};

export function createEmptyFloorPlan(levelName = "Ground Floor"): FloorPlanData {
  return {
    levelName,
    settings: { ...DEFAULT_CANVAS_SETTINGS },
    walls: [],
    rooms: [],
    doors: [],
    windows: [],
    furniture: [],
    annotations: [],
    measurements: [],
  };
}

export const ROOM_CATEGORY_META: Record<
  RoomCategory,
  { label: string; defaultFill: string }
> = {
  living: { label: "Living Room", defaultFill: "#e0f2fe" },
  bedroom: { label: "Bedroom", defaultFill: "#ede9fe" },
  kitchen: { label: "Kitchen", defaultFill: "#fef3c7" },
  bathroom: { label: "Bathroom", defaultFill: "#cffafe" },
  dining: { label: "Dining", defaultFill: "#ffedd5" },
  office: { label: "Study / Office", defaultFill: "#dcfce7" },
  hallway: { label: "Hallway / Entry", defaultFill: "#f1f5f9" },
  balcony: { label: "Balcony / Patio", defaultFill: "#ecfccb" },
  storage: { label: "Utility / Closet", defaultFill: "#f3f4f6" },
  other: { label: "Custom Space", defaultFill: "#f8fafc" },
};

export interface FurniturePreset {
  kind: FurnitureKind;
  label: string;
  category: FurnitureCategory;
  width: number; // cm
  depth: number; // cm
  color: string;
}

export const FURNITURE_PRESETS: FurniturePreset[] = [
  {
    kind: "sofa-3seat",
    label: "3-Seat Sofa",
    category: "living",
    width: 220,
    depth: 90,
    color: "#64748b",
  },
  {
    kind: "armchair",
    label: "Armchair",
    category: "living",
    width: 85,
    depth: 85,
    color: "#64748b",
  },
  {
    kind: "coffee-table",
    label: "Coffee Table",
    category: "living",
    width: 120,
    depth: 60,
    color: "#b45309",
  },
  {
    kind: "tv-unit",
    label: "TV Console",
    category: "living",
    width: 160,
    depth: 45,
    color: "#475569",
  },
  {
    kind: "rug",
    label: "Area Rug",
    category: "decor",
    width: 240,
    depth: 160,
    color: "#cbd5e1",
  },
  {
    kind: "bed-queen",
    label: "Queen Bed",
    category: "bedroom",
    width: 160,
    depth: 205,
    color: "#6366f1",
  },
  {
    kind: "bed-single",
    label: "Single Bed",
    category: "bedroom",
    width: 100,
    depth: 200,
    color: "#6366f1",
  },
  {
    kind: "wardrobe",
    label: "Wardrobe",
    category: "bedroom",
    width: 160,
    depth: 60,
    color: "#78716c",
  },
  {
    kind: "nightstand",
    label: "Nightstand",
    category: "bedroom",
    width: 50,
    depth: 45,
    color: "#a16207",
  },
  {
    kind: "dining-table-4",
    label: "Dining Table (4P)",
    category: "dining",
    width: 140,
    depth: 90,
    color: "#b45309",
  },
  {
    kind: "dining-table-6",
    label: "Dining Table (6P)",
    category: "dining",
    width: 190,
    depth: 100,
    color: "#b45309",
  },
  {
    kind: "kitchen-counter",
    label: "Kitchen Counter",
    category: "kitchen",
    width: 180,
    depth: 65,
    color: "#94a3b8",
  },
  {
    kind: "stove",
    label: "4-Burner Stove",
    category: "kitchen",
    width: 70,
    depth: 65,
    color: "#334155",
  },
  {
    kind: "kitchen-sink",
    label: "Kitchen Sink",
    category: "kitchen",
    width: 90,
    depth: 65,
    color: "#0284c7",
  },
  {
    kind: "fridge",
    label: "Refrigerator",
    category: "kitchen",
    width: 80,
    depth: 75,
    color: "#64748b",
  },
  {
    kind: "toilet",
    label: "Toilet",
    category: "bathroom",
    width: 45,
    depth: 70,
    color: "#0ea5e9",
  },
  {
    kind: "bath-sink",
    label: "Vanity Sink",
    category: "bathroom",
    width: 75,
    depth: 50,
    color: "#0ea5e9",
  },
  {
    kind: "bathtub",
    label: "Bathtub",
    category: "bathroom",
    width: 170,
    depth: 75,
    color: "#38bdf8",
  },
  {
    kind: "shower",
    label: "Shower Stall",
    category: "bathroom",
    width: 95,
    depth: 95,
    color: "#38bdf8",
  },
  {
    kind: "desk",
    label: "Work Desk",
    category: "office",
    width: 150,
    depth: 75,
    color: "#0f766e",
  },
  {
    kind: "office-chair",
    label: "Office Chair",
    category: "office",
    width: 60,
    depth: 60,
    color: "#334155",
  },
  {
    kind: "plant",
    label: "Indoor Plant",
    category: "decor",
    width: 50,
    depth: 50,
    color: "#16a34a",
  },
];

export const WALL_DEFAULT_THICKNESS = 15; // cm
export const WALL_DEFAULT_HEIGHT = 280; // cm
export const DOOR_DEFAULT_WIDTH = 90; // cm
export const WINDOW_DEFAULT_WIDTH = 120; // cm
