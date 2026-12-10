import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as dashboardService from "@/backend/services/dashboard.service";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const tzRaw = request.nextUrl.searchParams.get("tzOffsetMinutes");
    const tzOffsetMinutes = tzRaw !== null ? Number(tzRaw) : 0;

    const result = await dashboardService.getDashboardOverview(
      { userId: auth.user.userId, role: auth.user.role },
      Number.isFinite(tzOffsetMinutes) ? tzOffsetMinutes : 0,
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard overview" },
      { status: 500 },
    );
  }
}
