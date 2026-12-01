import type { FloorPlanData } from "./floor-plan";
import type { MeasurementUnit } from "./user";

export type ProjectStatus = "draft" | "in_progress" | "completed" | "archived";

export interface ProjectStats {
  totalAreaSqM: number;
  wallCount: number;
  roomCount: number;
  doorCount: number;
  windowCount: number;
  furnitureCount: number;
}

export interface ProjectDTO {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  unit: MeasurementUnit;
  tags: string[];
  thumbnailSvg?: string;
  stats: ProjectStats;
  lastSavedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectVersionDTO {
  id: string;
  projectId: string;
  versionNumber: number;
  label: string;
  snapshot: FloorPlanData;
  createdBy: string;
  createdAt: string;
}

export interface TemplateDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: "apartment" | "studio" | "villa" | "office";
  areaSqM: number;
  roomsSummary: string;
  floorPlan: FloorPlanData;
}
