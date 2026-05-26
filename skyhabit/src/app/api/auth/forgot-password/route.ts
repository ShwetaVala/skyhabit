import { NextRequest } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-response";
import { forgotPasswordSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`forgot:${ip}`, 5, 60_000)) {
    return jsonError("Too many requests", 429);
  }

  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid email");

    await connectDB();
    const user = await User.findOne({ email: parsed.data.email }).select(
      "+resetToken +resetTokenExpiry"
    );

    // Always return success to prevent email enumeration
    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetToken = crypto.createHash("sha256").update(token).digest("hex");
      user.resetTokenExpiry = new Date(Date.now() + 3600000);
      await user.save();
      // In production: send email with reset link
      if (process.env.NODE_ENV === "development") {
        console.log(
          `Reset token for ${user.email}: ${token}`
        );
      }
    }

    return jsonOk({
      message:
        "If an account exists, a password reset link has been sent.",
    });
  } catch {
    return jsonError("Request failed", 500);
  }
}
