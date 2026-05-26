import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import Notification from "@/models/Notification";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Params) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const notification = await Notification.findOneAndUpdate(
    { _id: id, userId: user.id },
    { read: true },
    { returnDocument: "after" }
  );

  if (!notification) return jsonError("Not found", 404);
  return jsonOk({ notification });
}
