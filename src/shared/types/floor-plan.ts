import type { MeasurementUnit } from "./user";

export interface Point2D {
  x: number; // cm
  y: number; // cm
}

export interface WallItem {
  id: string;
  x1: number; // cm
  y1: number; // cm
  x2: number; // cm
  y2: number; // cm
  thickness: number; // cm
  height: number; // cm (for 3D/spec metadata)
  color: string;
  isExterior?: boolean;
}

export type RoomCategory =
  | "living"
  | "bedroom"
  | "kitchen"
  | "bathroom"
  | "dining"
  | "office"
  | "hallway"
  | "balcony"
  | "storage"
  | "other";

export interface RoomItem {
  id: string;
  name: string;
  category: RoomCategory;
  x: number; // cm
  y: number; // cm
  width: number; // cm
  height: number; // cm
  fill: string;
}

export type DoorSwing = "left-in" | "left-out" | "right-in" | "right-out";

export interface DoorItem {
  id: string;
  wallId?: string;
  x: number; // center x in cm
  y: number; // center y in cm
  width: number; // cm
  angle: number; // degrees
  swing: DoorSwing;
}

export interface WindowItem {
  id: string;
  wallId?: string;
  x: number; // center x in cm
  y: number; // center y in cm
  width: number; // cm
  thickness: number; // cm
  angle: number; // degrees
}

export type FurnitureCategory =
  | "living"
  | "bedroom"
  | "dining"
  | "kitchen"
  | "bathroom"
  | "office"
  | "decor";

export type FurnitureKind =
  | "sofa-3seat"
  | "armchair"
  | "coffee-table"
  | "tv-unit"
  | "bed-queen"
  | "bed-single"
  | "wardrobe"
  | "nightstand"
  | "dining-table-4"
  | "dining-table-6"
  | "kitchen-counter"
  | "stove"
  | "kitchen-sink"
  | "fridge"
  | "toilet"
  | "bath-sink"
  | "bathtub"
  | "shower"
  | "desk"
  | "office-chair"
  | "plant"
  | "rug";

export interface FurnitureItem {
  id: string;
  kind: FurnitureKind;
  label: string;
  category: FurnitureCategory;
  x: number; // center x in cm
  y: number; // center y in cm
  width: number; // cm
  depth: number; // cm
  rotation: number; // degrees
  color: string;
}

export interface AnnotationItem {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
}

export interface MeasurementItem {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
}

export interface CanvasSettings {
  unit: MeasurementUnit;
  gridSize: number; // cm
  snapToGrid: boolean;
  snapToEndpoints: boolean;
  showGrid: boolean;
  showDimensions: boolean;
  showAreaLabels: boolean;
  canvasWidth: number; // cm
  canvasHeight: number; // cm
}

export interface FloorPlanData {
  levelName: string;
  settings: CanvasSettings;
  walls: WallItem[];
  rooms: RoomItem[];
  doors: DoorItem[];
  windows: WindowItem[];
  furniture: FurnitureItem[];
  annotations: AnnotationItem[];
  measurements: MeasurementItem[];
}

export type EditorTool =
  | "select"
  | "pan"
  | "wall"
  | "room"
  | "door"
  | "window"
  | "furniture"
  | "measure"
  | "text";

export type SelectableEntityType =
  | "wall"
  | "room"
  | "door"
  | "window"
  | "furniture"
  | "annotation"
  | "measurement";

export interface SelectionTarget {
  type: SelectableEntityType;
  id: string;
}
