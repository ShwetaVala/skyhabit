import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import User from "@/models/User";

export async function PUT(req: NextRequest) {
  const authUser = await authenticateRequest(req);
  if (!authUser) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    await connectDB();

    const updates: Record<string, string> = {};
    if (body.name) updates.name = body.name;
    if (body.avatar) updates.avatar = body.avatar;
    if (body.timezone) updates.timezone = body.timezone;

    const user = await User.findByIdAndUpdate(authUser.id, updates, {
      returnDocument: "after",
    });

    if (!user) return jsonError("User not found", 404);

    return jsonOk({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        timezone: user.timezone,
        xp: user.xp,
        level: user.level,
      },
    });
  } catch {
    return jsonError("Update failed", 500);
  }
}
