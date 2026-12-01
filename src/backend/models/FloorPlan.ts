import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { FloorPlanData } from "@/shared/types/floor-plan";

export interface FloorPlanDocument extends Document {
  projectId: string;
  ownerId: string;
  data: FloorPlanData;
  createdAt: Date;
  updatedAt: Date;
}

const FloorPlanSchema = new Schema<FloorPlanDocument>(
  {
    projectId: { type: String, required: true, unique: true, index: true },
    ownerId: { type: String, required: true, index: true },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const FloorPlanModel: Model<FloorPlanDocument> =
  mongoose.models.FloorPlan ||
  mongoose.model<FloorPlanDocument>("FloorPlan", FloorPlanSchema);
