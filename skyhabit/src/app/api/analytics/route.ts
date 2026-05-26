import { NextRequest } from "next/server";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { connectDB } from "@/lib/db";
import { getAnalytics } from "@/lib/services/analytics";

export async function GET(req: NextRequest) {
  const user = await authenticateRequest(req);
  if (!user) return jsonError("Unauthorized", 401);

  await connectDB();
  const analytics = await getAnalytics(user.id);
  return jsonOk({ ...analytics, user });
}
