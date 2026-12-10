import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as attendanceService from "@/backend/services/attendance.service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = requireAuth(request, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const result = await attendanceService.getSessionDetail(
      { userId: auth.user.userId, role: auth.user.role },
      id,
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("GET /api/attendance/sessions/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load lesson session" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = requireAuth(request, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const result = await attendanceService.saveSessionAttendance(
      { userId: auth.user.userId, role: auth.user.role },
      id,
      {
        notes: body.notes,
        records: Array.isArray(body.records) ? body.records : [],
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
    console.error("PUT /api/attendance/sessions/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to save attendance" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = requireAuth(request, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const result = await attendanceService.deleteSession(
      { userId: auth.user.userId, role: auth.user.role },
      id,
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(
      { message: result.message },
      { status: result.statusCode },
    );
  } catch (error) {
    console.error("DELETE /api/attendance/sessions/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete session" },
      { status: 500 },
    );
  }
}
