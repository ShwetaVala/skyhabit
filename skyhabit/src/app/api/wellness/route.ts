import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import Habit from "@/models/Habit";
import Streak from "@/models/Streak";
import { getCompletedIdsForDate } from "@/lib/services/completion";
import { completionPercent, todayKey } from "@/lib/utils";
import { LEGACY_WELLNESS_MODULES } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const date =
    new URL(req.url).searchParams.get("date") ?? todayKey();

  await connectDB();

  const items = await Habit.find({
    userId: user.id,
    module: { $in: [...LEGACY_WELLNESS_MODULES] },
  }).sort({ order: 1 });

  const completedIds = await getCompletedIdsForDate(user.id, date, "habit");
  const completed = items.filter((n) =>
    completedIds.has(n._id.toString())
  ).length;

  const streaks = await Streak.find({
    userId: user.id,
    itemType: "habit",
  }).sort({ currentStreak: -1 });

  const momentum =
    streaks.length > 0
      ? Math.max(...streaks.map((s) => s.currentStreak))
      : 0;

  const wellnessScore = completionPercent(completed, items.length || 1);

  return jsonOk({
    items: items.map((n) => ({
      id: n._id.toString(),
      title: n.title,
      icon: n.icon ?? "spa",
      completed: completedIds.has(n._id.toString()),
      streak: n.streak,
      category: n.category,
    })),
    completed,
    total: items.length,
    wellnessScore,
    momentum,
    date,
  });
}
