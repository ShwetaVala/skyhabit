import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { habitSchema } from "@/lib/validators";
import Habit from "@/models/Habit";
import { toggleHabitCompletion } from "@/lib/services/completion";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;

  try {
    const body = await req.json();
    await connectDB();

    if (body.toggleComplete) {
      const result = await toggleHabitCompletion(
        user.id,
        id,
        body.date
      );
      return jsonOk(result);
    }

    const parsed = habitSchema.partial().safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: id, userId: user.id },
      parsed.data,
      { new: true }
    );

    if (!habit) return jsonError("Habit not found", 404);
    return jsonOk({ habit: { ...habit.toObject(), id: habit._id.toString() } });
  } catch {
    return jsonError("Failed to update habit", 500);
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const habit = await Habit.findOneAndDelete({ _id: id, userId: user.id });
  if (!habit) return jsonError("Habit not found", 404);

  return jsonOk({ message: "Habit deleted" });
}
