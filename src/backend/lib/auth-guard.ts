// src/backend/lib/auth-guard.ts
import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/backend/lib/jwt"; // your existing JWT verifier
import type { TokenPayload, UserRoleType } from "@/backend/types/auth.types";

export function requireAuth(
  req: NextRequest,
  allowedRoles: UserRoleType[] = ["ADMIN", "TEACHER"],
):
  | { user: TokenPayload; response?: never }
  | { user?: never; response: NextResponse } {
  const cookieToken = req.cookies.get("accessToken")?.value;
  const bearer = req.headers.get("authorization")?.replace("Bearer ", "");
  const token = cookieToken || bearer;

  if (!token) {
    return {
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  let payload:TokenPayload
  try {
     payload = verifyAccessToken(token);
  } catch {
    return {
      response: NextResponse.json(
        { error: "Token expired or invalid" },
        { status: 401 },
      ),
    };
  }

  if (!allowedRoles.includes(payload.role)) {
    return {
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { user: payload };
}
