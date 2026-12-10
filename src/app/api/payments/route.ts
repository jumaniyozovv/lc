import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as paymentService from "@/backend/services/payment.service";
import type {
  BillingStatusType,
  ListMonthlyBillingParams,
} from "@/backend/types/payment.types";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = request.nextUrl;
    const result = await paymentService.listMonthlyBilling({
      periodMonth: searchParams.get("periodMonth") ?? undefined,
      search: searchParams.get("search") ?? undefined,
      groupId: searchParams.get("groupId") ?? undefined,
      status:
        (searchParams.get("status") as BillingStatusType | "ALL") ?? undefined,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 10,
      sortBy:
        (searchParams.get("sortBy") as ListMonthlyBillingParams["sortBy"]) ??
        undefined,
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") ?? undefined,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode },
      );
    }

    return NextResponse.json(result.data, { status: result.statusCode });
  } catch (error) {
    console.error("GET /api/payments error:", error);
    return NextResponse.json(
      { error: "Failed to load monthly billing" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const result = await paymentService.createPayment({
      enrollmentId: body.enrollmentId,
      periodMonth: body.periodMonth,
      amount: body.amount,
      method: body.method,
      paidAt: body.paidAt,
      note: body.note,
      receivedById: auth.user.userId,
    });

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
    console.error("POST /api/payments error:", error);
    return NextResponse.json(
      { error: "Failed to record payment" },
      { status: 500 },
    );
  }
}
