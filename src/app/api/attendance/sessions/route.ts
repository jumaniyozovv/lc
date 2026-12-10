import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as attendanceService from "@/backend/services/attendance.service";

export async function POST(request: NextRequest) {
  const auth = requireAuth(request, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const result = await attendanceService.openOrCreateSession(
      { userId: auth.user.userId, role: auth.user.role },
      {
        scheduleId: body.scheduleId,
        date: body.date,
        groupId: body.groupId,
        teacherId: body.teacherId,
        startsAt: body.startsAt,
        endsAt: body.endsAt,
        notes: body.notes,
        tzOffsetMinutes: body.tzOffsetMinutes,
      },
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(
      { message: result.message, data: result.data },
      { status: result.statusCode },
    );
  } catch (error) {
    console.error("POST /api/attendance/sessions error:", error);
    return NextResponse.json(
      { error: "Failed to open lesson session" },
      { status: 500 },
    );
  }
}
