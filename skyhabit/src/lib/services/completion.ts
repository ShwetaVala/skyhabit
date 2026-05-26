import { format, subDays } from "date-fns";
import DailyLog from "@/models/DailyLog";
import Streak from "@/models/Streak";
import Habit from "@/models/Habit";
import User from "@/models/User";
import Reward from "@/models/Reward";
import { xpForCompletion, levelFromXp } from "@/lib/auth";
import { todayKey } from "@/lib/utils";

export async function toggleHabitCompletion(
  userId: string,
  habitId: string,
  date = todayKey()
): Promise<{ completed: boolean; streak: number; xpEarned: number }> {
  const habit = await Habit.findOne({ _id: habitId, userId });
  if (!habit) throw new Error("Habit not found");

  const existing = await DailyLog.findOne({
    userId,
    itemId: habitId,
    itemType: "habit",
    date,
  });

  let completed: boolean;
  let xpEarned = 0;

  if (existing?.completed) {
    await DailyLog.deleteOne({ _id: existing._id });
    completed = false;
  } else {
    await DailyLog.findOneAndUpdate(
      { userId, itemId: habitId, itemType: "habit", date },
      { completed: true },
      { upsert: true, new: true }
    );
    completed = true;
    xpEarned = xpForCompletion(habit.priority);

    const user = await User.findById(userId);
    if (user) {
      user.xp += xpEarned;
      user.level = levelFromXp(user.xp);
      await user.save();
    }
  }

  const streak = await updateStreak(userId, habitId, "habit", date, completed);

  habit.streak = streak.currentStreak;
  habit.longestStreak = streak.longestStreak;
  habit.progress = completed ? 100 : 0;
  await habit.save();

  if (completed && streak.currentStreak >= 7) {
    await tryAwardBadge(userId, "week-warrior", "Week Warrior", "7-day streak!");
  }
  if (completed && streak.currentStreak >= 30) {
    await tryAwardBadge(userId, "month-master", "Month Master", "30-day streak!");
  }

  return { completed, streak: streak.currentStreak, xpEarned };
}

async function updateStreak(
  userId: string,
  itemId: string,
  itemType: "habit" | "task" | "spiritual",
  date: string,
  completed: boolean
) {
  let streak = await Streak.findOne({ userId, itemId, itemType });

  if (!streak) {
    streak = await Streak.create({
      userId,
      itemId,
      itemType,
      currentStreak: 0,
      longestStreak: 0,
    });
  }

  if (!completed) {
    streak.currentStreak = 0;
    await streak.save();
    return streak;
  }

  const yesterday = format(subDays(new Date(date), 1), "yyyy-MM-dd");

  if (
    streak.lastCompletedDate === date ||
    streak.lastCompletedDate === yesterday ||
    !streak.lastCompletedDate
  ) {
    if (streak.lastCompletedDate !== date) {
      streak.currentStreak =
        streak.lastCompletedDate === yesterday || !streak.lastCompletedDate
          ? streak.currentStreak + 1
          : 1;
    }
  } else {
    streak.currentStreak = 1;
  }

  streak.lastCompletedDate = date;
  if (streak.currentStreak > streak.longestStreak) {
    streak.longestStreak = streak.currentStreak;
  }

  await streak.save();
  return streak;
}

async function tryAwardBadge(
  userId: string,
  badgeId: string,
  title: string,
  description: string
) {
  const exists = await Reward.findOne({ userId, badgeId });
  if (exists) return;

  await Reward.create({
    userId,
    badgeId,
    title,
    description,
    icon: "emoji_events",
  });
}

export async function getCompletedIdsForDate(
  userId: string,
  date: string,
  itemType: "habit" | "task" | "spiritual" = "habit"
): Promise<Set<string>> {
  const logs = await DailyLog.find({
    userId,
    date,
    itemType,
    completed: true,
  });
  return new Set(logs.map((l) => l.itemId.toString()));
}

export { updateStreak };
