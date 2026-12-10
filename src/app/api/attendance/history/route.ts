import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as attendanceService from "@/backend/services/attendance.service";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = request.nextUrl;
    const result = await attendanceService.listSessionHistory(
      { userId: auth.user.userId, role: auth.user.role },
      {
        groupId: searchParams.get("groupId") ?? undefined,
        teacherId: searchParams.get("teacherId") ?? undefined,
        from: searchParams.get("from") ?? undefined,
        to: searchParams.get("to") ?? undefined,
        page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
        limit: searchParams.get("limit")
          ? Number(searchParams.get("limit"))
          : 10,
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
    console.error("GET /api/attendance/history error:", error);
    return NextResponse.json(
      { error: "Failed to load attendance history" },
      { status: 500 },
    );
  }
}
