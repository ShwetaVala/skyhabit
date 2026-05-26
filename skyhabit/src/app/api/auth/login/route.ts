import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  comparePassword,
  signToken,
  toAuthUser,
} from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { loginSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`login:${ip}`, 20, 60_000)) {
    return jsonError("Too many requests", 429);
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Invalid credentials");
    }

    const { email, password } = parsed.data;
    await connectDB();

    const user = await User.findOne({ email }).select("+password");
    if (!user) return jsonError("Invalid email or password", 401);

    const valid = await comparePassword(password, user.password);
    if (!valid) return jsonError("Invalid email or password", 401);

    const token = await signToken(user._id.toString());
    const response = jsonOk({ user: toAuthUser(user), token });
    response.cookies.set("skyhabit_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return response;
  } catch (e) {
    console.error("Login error:", e);
    return jsonError("Login failed", 500);
  }
}
