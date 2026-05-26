import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReward extends Document {
  userId: mongoose.Types.ObjectId;
  badgeId: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: Date;
}

const RewardSchema = new Schema<IReward>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    badgeId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    icon: { type: String, default: "emoji_events" },
    earnedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

RewardSchema.index({ userId: 1, badgeId: 1 }, { unique: true });

const Reward: Model<IReward> =
  mongoose.models.Reward || mongoose.model<IReward>("Reward", RewardSchema);

export default Reward;
