import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import DailyLog from "@/models/DailyLog";
import Habit from "@/models/Habit";
import Task from "@/models/Task";
import Streak from "@/models/Streak";
import { completionPercent, todayKey } from "@/lib/utils";

export async function getDashboardData(userId: string) {
  const today = todayKey();
  const habits = await Habit.find({ userId });
  const todayLogs = await DailyLog.find({
    userId,
    date: today,
    completed: true,
  });

  const habitIds = new Set(
    todayLogs.filter((l) => l.itemType === "habit").map((l) => l.itemId.toString())
  );
  const generalHabits = habits.filter(
    (h) => !["spiritual", "wellness"].includes(h.module)
  );
  const wellnessHabits = habits.filter((h) =>
    ["spiritual", "wellness"].includes(h.module)
  );

  const completedGeneral = generalHabits.filter((h) =>
    habitIds.has(h._id.toString())
  ).length;

  const completedWellness = wellnessHabits.filter((h) =>
    habitIds.has(h._id.toString())
  ).length;

  const focusHabit =
    generalHabits.find((h) => !habitIds.has(h._id.toString())) ??
    generalHabits[0];

  const weekData = await getWeeklyCompletion(userId);
  const topStreaks = await Streak.find({ userId })
    .sort({ currentStreak: -1 })
    .limit(5);

  const tasksToday = await Task.find({ userId, date: today });
  const tasksDone = tasksToday.filter((t) => t.completed).length;

  return {
    todayCompletion: completionPercent(completedGeneral, generalHabits.length || 1),
    wellnessCompletion: completionPercent(
      completedWellness,
      wellnessHabits.length || 1
    ),
    habitsCompleted: completedGeneral,
    habitsTotal: generalHabits.length,
    tasksCompleted: tasksDone,
    tasksTotal: tasksToday.length,
    focusHabit: focusHabit
      ? {
          id: focusHabit._id.toString(),
          title: focusHabit.title,
          category: focusHabit.category,
        }
      : null,
    weekData,
    topStreaks: topStreaks.map((s) => ({
      itemId: s.itemId.toString(),
      current: s.currentStreak,
      longest: s.longestStreak,
    })),
  };
}

export async function getWeeklyCompletion(userId: string) {
  const days = Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(), 6 - i), "yyyy-MM-dd")
  );

  const habits = await Habit.countDocuments({ userId });
  const results = [];

  for (const date of days) {
    const completed = await DailyLog.countDocuments({
      userId,
      date,
      itemType: "habit",
      completed: true,
    });
    results.push({
      date,
      label: format(new Date(date), "EEE"),
      percent: completionPercent(completed, habits || 1),
      completed,
      total: habits,
    });
  }

  return results;
}

export async function getAnalytics(userId: string) {
  const today = todayKey();
  const weekData = await getWeeklyCompletion(userId);
  const monthStart = format(startOfMonth(new Date()), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(new Date()), "yyyy-MM-dd");

  const monthDays = eachDayOfInterval({
    start: new Date(monthStart),
    end: new Date(monthEnd),
  });

  const heatmap = [];
  for (const day of monthDays) {
    const date = format(day, "yyyy-MM-dd");
    const count = await DailyLog.countDocuments({
      userId,
      date,
      completed: true,
    });
    heatmap.push({ date, count });
  }

  const habits = await Habit.find({ userId });
  const streaks = await Streak.find({ userId }).sort({ currentStreak: -1 });

  const totalCompletions = await DailyLog.countDocuments({
    userId,
    completed: true,
  });

  return {
    weekData,
    heatmap,
    streaks: streaks.map((s) => ({
      itemId: s.itemId.toString(),
      current: s.currentStreak,
      longest: s.longestStreak,
    })),
    categoryBreakdown: habits.reduce(
      (acc, h) => {
        acc[h.category] = (acc[h.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    ),
    totalCompletions,
    insights: generateInsights(weekData, streaks),
  };
}

function generateInsights(
  weekData: { percent: number }[],
  streaks: { currentStreak: number }[]
) {
  const insights: string[] = [];
  const avg =
    weekData.reduce((s, d) => s + d.percent, 0) / (weekData.length || 1);

  if (avg >= 80) insights.push("Outstanding week! You're in the top zone.");
  else if (avg >= 50)
    insights.push("Solid progress — push for 80% next week.");
  else insights.push("Every habit counts. Start with your focus task today.");

  const maxStreak = Math.max(0, ...streaks.map((s) => s.currentStreak));
  if (maxStreak >= 7)
    insights.push(`Your best streak is ${maxStreak} days — keep the momentum!`);

  return insights;
}
