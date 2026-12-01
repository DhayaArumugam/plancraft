import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { UserPreferences } from "@/shared/types/user";

export interface UserDocument extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin";
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

const PreferencesSchema = new Schema<UserPreferences>(
  {
    defaultUnit: { type: String, enum: ["m", "cm", "ft"], default: "m" },
    gridSize: { type: Number, default: 25 },
    snapToGrid: { type: Boolean, default: true },
    snapToEndpoints: { type: Boolean, default: true },
    theme: { type: String, enum: ["system", "light", "dark"], default: "system" },
  },
  { _id: false }
);

const UserSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    preferences: {
      type: PreferencesSchema,
      default: () => ({
        defaultUnit: "m",
        gridSize: 25,
        snapToGrid: true,
        snapToEndpoints: true,
        theme: "system",
      }),
    },
  },
  { timestamps: true }
);

export const UserModel: Model<UserDocument> =
  mongoose.models.User || mongoose.model<UserDocument>("User", UserSchema);
