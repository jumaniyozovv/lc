import { NextRequest, NextResponse } from "next/server";
import * as userService from "@/backend/services/user.service";
import type { UserRoleType } from "@/backend/types/auth.types";
import type { SortOrder, UserSortField } from "@/backend/types/user.types";
import { requireAuth } from "@/backend/lib/auth-guard";

export async function GET(req: NextRequest) {
  const auth = requireAuth(req, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = req.nextUrl;

    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 10;
    const search = searchParams.get("search") || undefined;
    const role = (searchParams.get("role") as UserRoleType) || undefined;
    const sortBy = (searchParams.get("sortBy") as UserSortField) || "firstName";
    const sortOrder = (searchParams.get("sortOrder") as SortOrder) || "asc";
    const loginAccessOnly = searchParams.get("loginAccessOnly") === "true";

    const result = await userService.getAllUsers({
      page,
      limit,
      search,
      role,
      sortBy,
      sortOrder,
      loginAccessOnly,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    // Returns { data: User[], total: number } directly for Axios
    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req, ["ADMIN"]); // or ['ADMIN', 'TEACHER']
  if (auth.response) return auth.response;
  try {
    const body = await req.json();

    const result = await userService.createUser({
      phone: body.phone,
      password: body.password,
      firstName: body.firstName,
      lastName: body.lastName,
      role: body.role,
      // Teacher
      specialization: body.specialization,
      qualification: body.qualification,
      // Staff
      position: body.position,
      // Student
      email: body.email,
      dateOfBirth: body.dateOfBirth,
      address: body.address,
      status: body.status,
      guardianName: body.guardianName,
      guardianPhone: body.guardianPhone,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
