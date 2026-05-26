import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { habitSchema } from "@/lib/validators";
import Habit from "@/models/Habit";
import DailyLog from "@/models/DailyLog";
import Streak from "@/models/Streak";
import { toggleHabitCompletion } from "@/lib/services/completion";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return jsonError("Invalid habit id", 400);
  }

  try {
    const body = await req.json();
    await connectDB();

    if (body.toggleComplete === true) {
      try {
        const result = await toggleHabitCompletion(
          user.id,
          id,
          typeof body.date === "string" ? body.date : undefined
        );
        return jsonOk(result);
      } catch (e) {
        const message = e instanceof Error ? e.message : "Toggle failed";
        if (message === "Habit not found") {
          return jsonError(message, 404);
        }
        console.error("Habit toggle error:", e);
        return jsonError(message, 500);
      }
    }

    const {
      toggleComplete: _t,
      date: _d,
      completed: _c,
      id: _id,
      ...updateFields
    } = body as Record<string, unknown>;

    const unsetTime = updateFields.scheduledTime === null;
    if (unsetTime) {
      delete updateFields.scheduledTime;
    }

    const parsed = habitSchema.partial().safeParse(updateFields);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
    }

    if (Object.keys(parsed.data).length === 0 && !unsetTime) {
      return jsonError("No valid fields to update", 400);
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: id, userId: user.id },
      unsetTime
        ? { ...parsed.data, $unset: { scheduledTime: 1 } }
        : parsed.data,
      { returnDocument: "after" }
    );

    if (!habit) return jsonError("Habit not found", 404);
    return jsonOk({ habit: { ...habit.toObject(), id: habit._id.toString() } });
  } catch (e) {
    console.error("Habit PUT error:", e);
    return jsonError("Failed to update habit", 500);
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return jsonError("Invalid habit id", 400);
  }

  await connectDB();

  const habit = await Habit.findOneAndDelete({ _id: id, userId: user.id });
  if (!habit) return jsonError("Habit not found", 404);

  await Promise.all([
    DailyLog.deleteMany({ userId: user.id, itemId: id }),
    Streak.deleteMany({ userId: user.id, itemId: id }),
  ]);

  return jsonOk({ message: "Habit deleted" });
}
