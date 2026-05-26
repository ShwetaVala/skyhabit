import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { notificationSchema } from "@/lib/validators";
import Notification from "@/models/Notification";

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  await connectDB();
  const notifications = await Notification.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    userId: user.id,
    read: false,
  });

  return jsonOk({
    notifications: notifications.map((n) => ({
      id: n._id.toString(),
      title: n.title,
      body: n.body,
      type: n.type,
      read: n.read,
      createdAt: n.createdAt,
    })),
    unreadCount,
  });
}

export async function POST(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = notificationSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    await connectDB();
    const notification = await Notification.create({
      userId: user.id,
      ...parsed.data,
      scheduledFor: parsed.data.scheduledFor
        ? new Date(parsed.data.scheduledFor)
        : undefined,
    });

    return jsonOk(
      {
        notification: {
          id: notification._id.toString(),
          ...parsed.data,
        },
      },
      201
    );
  } catch {
    return jsonError("Failed to create notification", 500);
  }
}
