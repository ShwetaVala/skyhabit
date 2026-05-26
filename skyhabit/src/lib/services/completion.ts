import { format, subDays } from "date-fns";
import mongoose from "mongoose";
import DailyLog from "@/models/DailyLog";
import Streak from "@/models/Streak";
import Habit from "@/models/Habit";
import User from "@/models/User";
import Reward from "@/models/Reward";
import { xpForCompletion, levelFromXp } from "@/lib/auth";
import { todayKey } from "@/lib/utils";

function toObjectId(id: string, label: string): mongoose.Types.ObjectId {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${label}`);
  }
  return new mongoose.Types.ObjectId(id);
}

export async function toggleHabitCompletion(
  userId: string,
  habitId: string,
  date = todayKey()
): Promise<{ completed: boolean; streak: number; xpEarned: number }> {
  const userOid = toObjectId(userId, "user id");
  const habitOid = toObjectId(habitId, "habit id");

  const habit = await Habit.findOne({ _id: habitOid, userId: userOid });
  if (!habit) throw new Error("Habit not found");

  const existing = await DailyLog.findOne({
    userId: userOid,
    itemId: habitOid,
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
      { userId: userOid, itemId: habitOid, itemType: "habit", date },
      { completed: true, userId: userOid, itemId: habitOid, itemType: "habit", date },
      { upsert: true, returnDocument: "after" }
    );
    completed = true;
    xpEarned = xpForCompletion(habit.priority);

    const user = await User.findById(userOid);
    if (user) {
      user.xp += xpEarned;
      user.level = levelFromXp(user.xp);
      await user.save();
    }
  }

  const streak = await updateStreak(userOid, habitOid, "habit", date, completed);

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
  userId: mongoose.Types.ObjectId,
  itemId: mongoose.Types.ObjectId,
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

  try {
    await Reward.create({
      userId,
      badgeId,
      title,
      description,
      icon: "emoji_events",
    });
  } catch (err) {
    // Ignore duplicate badge races from rapid toggles
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code: number }).code === 11000
    ) {
      return;
    }
    throw err;
  }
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
