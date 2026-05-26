import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStreak extends Document {
  userId: mongoose.Types.ObjectId;
  itemId: mongoose.Types.ObjectId;
  itemType: "habit" | "task" | "spiritual";
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate?: string;
  updatedAt: Date;
}

const StreakSchema = new Schema<IStreak>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    itemId: { type: Schema.Types.ObjectId, required: true },
    itemType: {
      type: String,
      enum: ["habit", "task", "spiritual"],
      required: true,
    },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastCompletedDate: { type: String },
  },
  { timestamps: true }
);

StreakSchema.index({ userId: 1, itemId: 1 }, { unique: true });

const Streak: Model<IStreak> =
  mongoose.models.Streak || mongoose.model<IStreak>("Streak", StreakSchema);

export default Streak;
