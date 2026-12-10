import { NextRequest, NextResponse } from "next/server";
import * as userService from "@/backend/services/user.service";
import { requireAuth } from "@/backend/lib/auth-guard";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  const auth = requireAuth(_req, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const result = await userService.getUserById(id);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("GET /api/users/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const auth = requireAuth(req, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const body = await req.json();

    const result = await userService.updateUser(id, {
      phone: body.phone,
      firstName: body.firstName,
      lastName: body.lastName,
      role: body.role,
      password: body.password,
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
    console.error("PATCH /api/users/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const auth = requireAuth(_req, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const result = await userService.deleteUser(id);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("DELETE /api/users/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
