// src/app/api/rooms/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as roomService from "@/backend/services/room.service";
import type { RoomSortField, SortOrder } from "@/backend/types/room.types";

export async function GET(req: NextRequest) {
  const auth = requireAuth(req, ["ADMIN", "TEACHER"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = req.nextUrl;
    const result = await roomService.getAllRooms({
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 50,
      search: searchParams.get("search") || undefined,
      sortBy: (searchParams.get("sortBy") as RoomSortField) || "name",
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
    console.error("GET /api/rooms error:", error);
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
    const result = await roomService.createRoom({
      name: body.name,
      location: body.location,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }
    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("POST /api/rooms error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
