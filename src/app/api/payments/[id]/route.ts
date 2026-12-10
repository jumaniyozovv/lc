import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/backend/lib/auth-guard";
import * as paymentService from "@/backend/services/payment.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(request, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const result = await paymentService.updatePayment(id, {
      amount: body.amount,
      method: body.method,
      paidAt: body.paidAt,
      note: body.note,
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
    console.error("PATCH /api/payments/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update payment" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(request, ["ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const result = await paymentService.deletePayment(id);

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
    console.error("DELETE /api/payments/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete payment" },
      { status: 500 },
    );
  }
}
