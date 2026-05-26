import { NextRequest } from "next/server";
import { authenticateRequest } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { connectDB } from "@/lib/db";
import { getDashboardData } from "@/lib/services/analytics";
import { randomQuote } from "@/lib/utils";
import User from "@/models/User";

export async function GET(req: NextRequest) {
  const authUser = await authenticateRequest(req);
  if (!authUser) return jsonError("Unauthorized", 401);

  await connectDB();
  const user = await User.findById(authUser.id);
  const dashboard = await getDashboardData(authUser.id);

  return jsonOk({
    ...dashboard,
    user: authUser,
    quote: randomQuote(),
    xpToNextLevel: 100 - (authUser.xp % 100),
    xpProgress: authUser.xp % 100,
  });
}
