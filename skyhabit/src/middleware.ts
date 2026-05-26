import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/jwt";

const publicPaths = [
  "/login",
  "/signup",
  "/forgot-password",
  "/api/auth/login",
  "/api/auth/signup",
  "/api/auth/forgot-password",
];


function clearAuthCookie(response: NextResponse) {
  response.cookies.set("skyhabit_token", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token =
    request.cookies.get("skyhabit_token")?.value ??
    request.headers.get("authorization")?.replace("Bearer ", "");

  const isOnboarding =
    pathname.startsWith("/onboarding") || pathname.startsWith("/api/onboarding");
  const isPublic = publicPaths.some((p) => pathname.startsWith(p));
  const isApi = pathname.startsWith("/api");
  const isStatic =
    pathname.startsWith("/_next") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico";

  if (isStatic) return NextResponse.next();

  const payload = token ? await verifyToken(token) : null;
  const tokenValid = !!payload;

  // Invalid or expired token — clear cookie and treat as logged out
  if (token && !tokenValid && !isPublic) {
    if (isApi) {
      return clearAuthCookie(
        NextResponse.json(
          { success: false, error: "Unauthorized" },
          { status: 401 }
        )
      );
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("session", "expired");
    return clearAuthCookie(NextResponse.redirect(loginUrl));
  }

  if (!token && !isPublic) {
    if (isApi) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (tokenValid && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isOnboarding && !tokenValid) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
