import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { hashPassword, signToken, toAuthUser } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import { signupSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { STARTER_CATEGORIES } from "@/lib/default-categories";
import User from "@/models/User";
import Category from "@/models/Category";
import Notification from "@/models/Notification";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`signup:${ip}`, 10, 60_000)) {
    return jsonError("Too many requests", 429);
  }

  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const { name, email, password, timezone } = parsed.data;
    await connectDB();

    const exists = await User.findOne({ email });
    if (exists) return jsonError("Email already registered", 409);

    const hashed = await hashPassword(password);
    const user = await User.create({
      name,
      email,
      password: hashed,
      timezone: timezone ?? "UTC",
    });

    await Category.insertMany(
      STARTER_CATEGORIES.map((c, i) => ({
        userId: user._id,
        ...c,
        order: i,
      }))
    );

    await Notification.create({
      userId: user._id,
      title: "Welcome to SkyHabit",
      body: "Create your first habit or task to start building your routine.",
      type: "general",
    });

    const token = await signToken(user._id.toString());
    const response = jsonOk({ user: toAuthUser(user), token }, 201);
    response.cookies.set("skyhabit_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return response;
  } catch (e) {
    console.error("Signup error:", e);
    return jsonError("Registration failed", 500);
  }
}
