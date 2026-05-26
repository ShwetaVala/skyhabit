import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { taskSchema } from "@/lib/validators";
import Task from "@/models/Task";
import { todayKey } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") ?? todayKey();
  const moduleFilter = searchParams.get("module");

  await connectDB();

  const filter: Record<string, unknown> = { userId: user.id, date };
  if (moduleFilter) filter.module = moduleFilter;

  const tasks = await Task.find(filter).sort({ order: 1, createdAt: 1 });
  return jsonOk({
    tasks: tasks.map((t) => ({ ...t.toObject(), id: t._id.toString() })),
    date,
  });
}

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = taskSchema.safeParse({
      ...body,
      date: body.date ?? todayKey(),
    });
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    await connectDB();
    const count = await Task.countDocuments({
      userId: user.id,
      date: parsed.data.date,
    });

    const task = await Task.create({
      userId: user.id,
      ...parsed.data,
      order: parsed.data.order ?? count,
    });

    return jsonOk({ task: { ...task.toObject(), id: task._id.toString() } }, 201);
  } catch {
    return jsonError("Failed to create task", 500);
  }
}
