import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as attendanceService from "@/backend/services/attendance.service";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = request.nextUrl;
    const tzRaw = searchParams.get("tzOffsetMinutes");

    const result = await attendanceService.listDailyClasses(
      { userId: auth.user.userId, role: auth.user.role },
      {
        date: searchParams.get("date") ?? undefined,
        groupId: searchParams.get("groupId") ?? undefined,
        teacherId: searchParams.get("teacherId") ?? undefined,
        tzOffsetMinutes: tzRaw !== null ? Number(tzRaw) : 0,
      },
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("GET /api/attendance/daily error:", error);
    return NextResponse.json(
      { error: "Failed to load daily classes" },
      { status: 500 },
    );
  }
}
