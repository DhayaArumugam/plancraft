import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ProjectStats, ProjectStatus } from "@/shared/types/project";
import type { MeasurementUnit } from "@/shared/types/user";

export interface ProjectDocument extends Document {
  ownerId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  unit: MeasurementUnit;
  tags: string[];
  thumbnailSvg: string;
  stats: ProjectStats;
  lastSavedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectStatsSchema = new Schema<ProjectStats>(
  {
    totalAreaSqM: { type: Number, default: 0 },
    wallCount: { type: Number, default: 0 },
    roomCount: { type: Number, default: 0 },
    doorCount: { type: Number, default: 0 },
    windowCount: { type: Number, default: 0 },
    furnitureCount: { type: Number, default: 0 },
  },
  { _id: false }
);

const ProjectSchema = new Schema<ProjectDocument>(
  {
    ownerId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 500 },
    status: {
      type: String,
      enum: ["draft", "in_progress", "completed", "archived"],
      default: "draft",
      index: true,
    },
    unit: { type: String, enum: ["m", "cm", "ft"], default: "m" },
    tags: { type: [String], default: [] },
    thumbnailSvg: { type: String, default: "" },
    stats: {
      type: ProjectStatsSchema,
      default: () => ({
        totalAreaSqM: 0,
        wallCount: 0,
        roomCount: 0,
        doorCount: 0,
        windowCount: 0,
        furnitureCount: 0,
      }),
    },
    lastSavedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

export const ProjectModel: Model<ProjectDocument> =
  mongoose.models.Project ||
  mongoose.model<ProjectDocument>("Project", ProjectSchema);
