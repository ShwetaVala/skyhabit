import mongoose, { Schema, Document, Model } from "mongoose";
import { HABIT_MODULES } from "@/lib/constants";

export type HabitModule = (typeof HABIT_MODULES)[number];

export interface IHabit extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  category: string;
  priority: "low" | "medium" | "high";
  repeatType: "daily" | "weekly" | "monthly" | "none";
  scheduledTime?: string;
  reminderEnabled: boolean;
  notes?: string;
  module: HabitModule | string;
  icon?: string;
  streak: number;
  longestStreak: number;
  progress: number;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const HabitSchema = new Schema<IHabit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    repeatType: {
      type: String,
      enum: ["daily", "weekly", "monthly", "none"],
      default: "daily",
    },
    scheduledTime: { type: String },
    reminderEnabled: { type: Boolean, default: false },
    notes: { type: String },
    module: { type: String, default: "general" },
    icon: { type: String },
    streak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    progress: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

HabitSchema.index({ userId: 1, module: 1 });
HabitSchema.index({ userId: 1, scheduledTime: 1 });

const Habit: Model<IHabit> =
  mongoose.models.Habit || mongoose.model<IHabit>("Habit", HabitSchema);

export default Habit;
