import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  body: string;
  type:
    | "habit"
    | "wellness"
    | "study"
    | "work"
    | "task"
    | "reward"
    | "general";
  read: boolean;
  scheduledFor?: Date;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "habit",
        "wellness",
        "study",
        "work",
        "task",
        "reward",
        "general",
      ],
      default: "general",
    },
    read: { type: Boolean, default: false },
    scheduledFor: { type: Date },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, read: 1 });

const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;
