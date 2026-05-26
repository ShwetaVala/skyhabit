import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { onboardingSchema } from "@/lib/validators";
import User from "@/models/User";
import Habit from "@/models/Habit";
import mongoose from "mongoose";
import Notification from "@/models/Notification";
import { generateHabitsFromPreferences } from "@/lib/onboarding-generator";

export async function POST(req: NextRequest) {
  const authUser = await authenticateRequest(req);
  if (!authUser) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    await connectDB();
    const user = await User.findById(authUser.id);
    if (!user) return jsonError("User not found", 404);

    const preferences = parsed.data;
    user.preferences = preferences;
    user.onboardingCompleted = true;
    await user.save();

    const generated = generateHabitsFromPreferences(preferences);
    if (generated.length > 0) {
      await Habit.insertMany(
        generated.map((h) => ({
          userId: user._id,
          ...h,
        }))
      );
    }

    const reminderHabits = generated.filter((h) => h.reminderEnabled);
    for (const h of reminderHabits.slice(0, 5)) {
      await Notification.create({
        userId: user._id,
        title: `Reminder: ${h.title}`,
        body: `Scheduled for ${h.scheduledTime}`,
        type: "habit",
        scheduledFor: buildReminderDate(h.scheduledTime),
      });
    }

    await Notification.create({
      userId: user._id,
      title: "Your day is ready",
      body: `We've set up ${generated.length} habits based on your preferences.`,
      type: "general",
    });

    return jsonOk({
      habitsCreated: generated.length,
      onboardingCompleted: true,
    });
  } catch (e) {
    console.error("Onboarding error:", e);
    return jsonError("Onboarding failed", 500);
  }
}

function buildReminderDate(time: string): Date {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d < new Date()) d.setDate(d.getDate() + 1);
  return d;
}

export async function GET(req: NextRequest) {
  const authUser = await authenticateRequest(req);
  if (!authUser) return jsonError("Unauthorized", 401);

  await connectDB();
  const user = await User.findById(authUser.id).select(
    "onboardingCompleted preferences"
  );
  if (!user) return jsonError("User not found", 404);

  const habitCount = await Habit.countDocuments({
    userId: new mongoose.Types.ObjectId(authUser.id),
  });

  if (!user.onboardingCompleted && habitCount > 0) {
    user.onboardingCompleted = true;
    await user.save();
  }

  return jsonOk({
    onboardingCompleted: user.onboardingCompleted,
    preferences: user.preferences ?? {},
  });
}
