import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import Reward from "@/models/Reward";
import Achievement from "@/models/Achievement";

const DEFAULT_ACHIEVEMENTS = [
  {
    achievementId: "first-habit",
    title: "First Step",
    description: "Complete your first habit",
    target: 1,
  },
  {
    achievementId: "week-warrior",
    title: "Week Warrior",
    description: "Maintain a 7-day streak",
    target: 7,
  },
  {
    achievementId: "wellness-complete",
    title: "Wellness Champion",
    description: "Complete all wellness habits in a day",
    target: 1,
  },
  {
    achievementId: "level-5",
    title: "Rising Star",
    description: "Reach level 5",
    target: 5,
  },
];

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  await connectDB();

  for (const a of DEFAULT_ACHIEVEMENTS) {
    await Achievement.findOneAndUpdate(
      { userId: user.id, achievementId: a.achievementId },
      { ...a, userId: user.id },
      { upsert: true }
    );
  }

  const rewards = await Reward.find({ userId: user.id }).sort({
    earnedAt: -1,
  });
  const achievements = await Achievement.find({ userId: user.id });

  return jsonOk({
    rewards: rewards.map((r) => ({
      id: r._id.toString(),
      badgeId: r.badgeId,
      title: r.title,
      description: r.description,
      icon: r.icon,
      earnedAt: r.earnedAt,
    })),
    achievements: achievements.map((a) => ({
      id: a._id.toString(),
      achievementId: a.achievementId,
      title: a.title,
      description: a.description,
      progress: a.progress,
      target: a.target,
      unlocked: !!a.unlockedAt,
    })),
    level: user.level,
    xp: user.xp,
  });
}
