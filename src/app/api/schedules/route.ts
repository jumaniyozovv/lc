// src/app/api/schedules/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as scheduleService from "@/backend/services/schedule.service";
import type {
  DayOfWeekType,
  ScheduleSortField,
  SortOrder,
} from "@/backend/types/schedule.types";

export async function GET(req: NextRequest) {
  const auth = requireAuth(req, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = req.nextUrl;
    const isActiveParam = searchParams.get("isActive");

    const result = await scheduleService.getAllSchedules({
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 100,
      dayOfWeek: (searchParams.get("dayOfWeek") as DayOfWeekType) || undefined,
      groupId: searchParams.get("groupId") || undefined,
      teacherId: searchParams.get("teacherId") || undefined,
      roomId: searchParams.get("roomId") || undefined,
      isActive: isActiveParam === null ? undefined : isActiveParam === "true",
      sortBy: (searchParams.get("sortBy") as ScheduleSortField) || "dayOfWeek",
      sortOrder: (searchParams.get("sortOrder") as SortOrder) || "asc",
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }
    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("GET /api/schedules error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const daysOfWeek: DayOfWeekType[] = Array.isArray(body.daysOfWeek)
      ? body.daysOfWeek
      : body.dayOfWeek
        ? [body.dayOfWeek]
        : [];

    const result = await scheduleService.createSchedules({
      groupId: body.groupId,
      teacherId: body.teacherId,
      roomId: body.roomId,
      daysOfWeek,
      startMinute: Number(body.startMinute),
      endMinute: Number(body.endMinute),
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
    console.error("POST /api/schedules error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
