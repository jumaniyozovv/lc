import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken, verifyRefreshToken } from "@/backend/lib/jwt";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/groups",
  "/students",
  "/subjects",
  "/users",
  "/attendance",
  "/schedule"
];

function isValidToken(fn: (t: string) => unknown, token?: string): boolean {
  if (!token) return false;
  try {
    fn(token);
    return true;
  } catch {
    return false;
  }
}

// Inside proxy(request):

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  const hasValidAccess = isValidToken(verifyAccessToken, accessToken);
  const hasValidRefresh = isValidToken(verifyRefreshToken, refreshToken);
  const isAuthenticated = hasValidAccess || hasValidRefresh;

  const isLoginPage = pathname === "/login";
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!isAuthenticated && isProtected) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("accessToken");
    response.cookies.delete("refreshToken");
    return response;
  }

  if (isAuthenticated && isLoginPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/groups/:path*",
    "/students/:path*",
    "/subjects/:path*",
    "/users/:path*",
  ],
};
