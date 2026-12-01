import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { FloorPlanData } from "@/shared/types/floor-plan";

export interface ProjectVersionDocument extends Document {
  projectId: string;
  versionNumber: number;
  label: string;
  snapshot: FloorPlanData;
  createdBy: string;
  createdAt: Date;
}

const ProjectVersionSchema = new Schema<ProjectVersionDocument>(
  {
    projectId: { type: String, required: true, index: true },
    versionNumber: { type: Number, required: true },
    label: { type: String, required: true, trim: true, maxlength: 100 },
    snapshot: { type: Schema.Types.Mixed, required: true },
    createdBy: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ProjectVersionSchema.index({ projectId: 1, versionNumber: -1 });

export const ProjectVersionModel: Model<ProjectVersionDocument> =
  mongoose.models.ProjectVersion ||
  mongoose.model<ProjectVersionDocument>("ProjectVersion", ProjectVersionSchema);
