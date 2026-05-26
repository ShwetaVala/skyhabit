import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITask extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  category: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  dueDate?: string;
  date: string;
  notes?: string;
  module: string;
  repeatType?: "daily" | "weekly" | "monthly" | "none";
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    completed: { type: Boolean, default: false },
    dueDate: { type: String },
    date: { type: String, required: true },
    notes: { type: String },
    module: { type: String, default: "planner" },
    repeatType: {
      type: String,
      enum: ["daily", "weekly", "monthly", "none"],
      default: "none",
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

TaskSchema.index({ userId: 1, date: 1 });

const Task: Model<ITask> =
  mongoose.models.Task || mongoose.model<ITask>("Task", TaskSchema);

export default Task;
