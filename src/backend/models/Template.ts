import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { FloorPlanData } from "@/shared/types/floor-plan";

export interface TemplateDocument extends Document {
  slug: string;
  name: string;
  description: string;
  category: "apartment" | "studio" | "villa" | "office";
  areaSqM: number;
  roomsSummary: string;
  floorPlan: FloorPlanData;
  createdAt: Date;
  updatedAt: Date;
}

const TemplateSchema = new Schema<TemplateDocument>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: ["apartment", "studio", "villa", "office"],
      required: true,
    },
    areaSqM: { type: Number, required: true },
    roomsSummary: { type: String, default: "" },
    floorPlan: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const TemplateModel: Model<TemplateDocument> =
  mongoose.models.Template ||
  mongoose.model<TemplateDocument>("Template", TemplateSchema);
