import mongoose, { Schema, Document, Model } from "mongoose";

export interface UserPreferences {
  wakeTime?: string;
  sleepTime?: string;
  studyGoals?: boolean;
  workoutGoals?: boolean;
  meditationGoals?: boolean;
  workSchedule?: boolean;
  mealSchedule?: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  timezone: string;
  xp: number;
  level: number;
  onboardingCompleted: boolean;
  preferences: UserPreferences;
  resetToken?: string;
  resetTokenExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    avatar: { type: String },
    timezone: { type: String, default: "UTC" },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    onboardingCompleted: { type: Boolean, default: false },
    preferences: {
      wakeTime: String,
      sleepTime: String,
      studyGoals: Boolean,
      workoutGoals: Boolean,
      meditationGoals: Boolean,
      workSchedule: Boolean,
      mealSchedule: Boolean,
    },
    resetToken: { type: String, select: false },
    resetTokenExpiry: { type: Date, select: false },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
