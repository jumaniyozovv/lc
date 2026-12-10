// src/app/api/schedules/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as scheduleService from "@/backend/services/schedule.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  const auth = requireAuth(req, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const body = await req.json();

    const result = await scheduleService.updateSchedule(id, {
      groupId: body.groupId,
      teacherId: body.teacherId,
      roomId: body.roomId,
      dayOfWeek: body.dayOfWeek,
      ...(body.startMinute !== undefined && {
        startMinute: Number(body.startMinute),
      }),
      ...(body.endMinute !== undefined && {
        endMinute: Number(body.endMinute),
      }),
      effectiveFrom: body.effectiveFrom,
      effectiveTo: body.effectiveTo,
      isActive: body.isActive,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }
    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("PATCH /api/schedules/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const auth = requireAuth(req, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const result = await scheduleService.deleteSchedule(id);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }
    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("DELETE /api/schedules/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
