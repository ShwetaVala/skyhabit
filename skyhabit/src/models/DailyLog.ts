import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDailyLog extends Document {
  userId: mongoose.Types.ObjectId;
  itemId: mongoose.Types.ObjectId;
  itemType: "habit" | "task" | "spiritual";
  completed: boolean;
  date: string;
  createdAt: Date;
}

const DailyLogSchema = new Schema<IDailyLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    itemId: { type: Schema.Types.ObjectId, required: true },
    itemType: {
      type: String,
      enum: ["habit", "task", "spiritual"],
      required: true,
    },
    completed: { type: Boolean, default: true },
    date: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

DailyLogSchema.index({ userId: 1, itemId: 1, date: 1 }, { unique: true });
DailyLogSchema.index({ userId: 1, date: 1 });

const DailyLog: Model<IDailyLog> =
  mongoose.models.DailyLog ||
  mongoose.model<IDailyLog>("DailyLog", DailyLogSchema);

export default DailyLog;
