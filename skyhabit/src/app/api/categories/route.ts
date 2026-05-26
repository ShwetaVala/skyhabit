import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { categorySchema } from "@/lib/validators";
import Category from "@/models/Category";

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  await connectDB();

  const filter: Record<string, unknown> = { userId: user.id };
  if (type && type !== "all") filter.type = { $in: [type, "all"] };

  const categories = await Category.find(filter).sort({ order: 1, name: 1 });

  return jsonOk({
    categories: categories.map((c) => ({
      id: c._id.toString(),
      name: c.name,
      color: c.color,
      icon: c.icon,
      type: c.type,
      order: c.order,
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    await connectDB();

    const existing = await Category.findOne({
      userId: user.id,
      name: parsed.data.name,
    });
    if (existing) return jsonError("Category already exists", 409);

    const count = await Category.countDocuments({ userId: user.id });
    const category = await Category.create({
      userId: user.id,
      ...parsed.data,
      order: count,
    });

    return jsonOk(
      {
        category: {
          id: category._id.toString(),
          name: category.name,
          color: category.color,
          icon: category.icon,
          type: category.type,
        },
      },
      201
    );
  } catch {
    return jsonError("Failed to create category", 500);
  }
}
