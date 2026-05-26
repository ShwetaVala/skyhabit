import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { habitSchema } from "@/lib/validators";
import Habit from "@/models/Habit";
import { getCompletedIdsForDate } from "@/lib/services/completion";
import { todayKey } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const moduleFilter = searchParams.get("module");
  const category = searchParams.get("category");
  const date = searchParams.get("date") ?? todayKey();

  await connectDB();

  const filter: Record<string, unknown> = { userId: user.id };
  if (moduleFilter) filter.module = moduleFilter;
  if (category && category !== "all") filter.category = category;

  const habits = await Habit.find(filter).sort({
    scheduledTime: 1,
    order: 1,
    createdAt: 1,
  });
  const completedIds = await getCompletedIdsForDate(user.id, date, "habit");

  return jsonOk({
    habits: habits.map((h) => ({
      ...h.toObject(),
      id: h._id.toString(),
      completed: completedIds.has(h._id.toString()),
    })),
    date,
  });
}

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = habitSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    await connectDB();
    const count = await Habit.countDocuments({ userId: user.id });
    const habit = await Habit.create({
      userId: user.id,
      ...parsed.data,
      order: count,
    });

    return jsonOk({ habit: { ...habit.toObject(), id: habit._id.toString() } }, 201);
  } catch {
    return jsonError("Failed to create habit", 500);
  }
}
