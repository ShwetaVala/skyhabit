import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest, xpForCompletion, levelFromXp } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { taskSchema } from "@/lib/validators";
import Task from "@/models/Task";
import User from "@/models/User";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;

  try {
    const body = await req.json();
    await connectDB();

    const task = await Task.findOne({ _id: id, userId: user.id });
    if (!task) return jsonError("Task not found", 404);

    if (typeof body.completed === "boolean" && body.completed !== task.completed) {
      task.completed = body.completed;
      if (body.completed) {
        const u = await User.findById(user.id);
        if (u) {
          u.xp += xpForCompletion(task.priority);
          u.level = levelFromXp(u.xp);
          await u.save();
        }
      }
    }

    const parsed = taskSchema.partial().safeParse(body);
    if (parsed.success) {
      Object.assign(task, parsed.data);
    }

    if (typeof body.order === "number") task.order = body.order;

    await task.save();
    return jsonOk({ task: { ...task.toObject(), id: task._id.toString() } });
  } catch {
    return jsonError("Failed to update task", 500);
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const task = await Task.findOneAndDelete({ _id: id, userId: user.id });
  if (!task) return jsonError("Task not found", 404);

  return jsonOk({ message: "Task deleted" });
}
