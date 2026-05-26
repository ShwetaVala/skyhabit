import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { categorySchema } from "@/lib/validators";
import Category from "@/models/Category";
import Habit from "@/models/Habit";
import Task from "@/models/Task";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = categorySchema.partial().safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    await connectDB();

    const old = await Category.findOne({ _id: id, userId: user.id });
    if (!old) return jsonError("Category not found", 404);

    if (parsed.data.name && parsed.data.name !== old.name) {
      await Habit.updateMany(
        { userId: user.id, category: old.name },
        { category: parsed.data.name }
      );
      await Task.updateMany(
        { userId: user.id, category: old.name },
        { category: parsed.data.name }
      );
    }

    const category = await Category.findOneAndUpdate(
      { _id: id, userId: user.id },
      parsed.data,
      { returnDocument: "after" }
    );

    return jsonOk({
      category: {
        id: category!._id.toString(),
        name: category!.name,
        color: category!.color,
        icon: category!.icon,
        type: category!.type,
      },
    });
  } catch {
    return jsonError("Failed to update category", 500);
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const category = await Category.findOneAndDelete({ _id: id, userId: user.id });
  if (!category) return jsonError("Category not found", 404);

  return jsonOk({ message: "Category deleted" });
}
