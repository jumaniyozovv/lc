import * as paymentRepo from "@/backend/repositories/payment.repository";
import type { ServiceResponse } from "@/backend/types/payment.types";
import { PaymentMethod } from "@prisma/client";
import type {
  CreatePaymentInput,
  ListMonthlyBillingParams,
  ListMonthlyBillingResult,
  MonthlyBillingSummary,
  PaymentReceiptItem,
  UpdatePaymentInput,
} from "@/backend/types/payment.types";

const PERIOD_MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export function getCurrentPeriodMonth(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export async function listMonthlyBilling(
  params: ListMonthlyBillingParams,
): Promise<ServiceResponse<ListMonthlyBillingResult>> {
  const periodMonth = params.periodMonth || getCurrentPeriodMonth();

  if (!PERIOD_MONTH_REGEX.test(periodMonth)) {
    return {
      success: false,
      statusCode: 400,
      error: "Invalid periodMonth format. Expected YYYY-MM",
    };
  }

  const allItems = await paymentRepo.findEnrollmentsForBillingMonth({
    periodMonth,
    search: params.search?.trim() || undefined,
    groupId: params.groupId || undefined,
  });

  // Summary reflects the whole month/group/search before status filtering
  const summary: MonthlyBillingSummary = allItems.reduce(
    (acc, item) => {
      acc.totalExpected += item.expectedFee;
      acc.totalCollected += item.paidAmount;
      acc.totalOutstanding += item.remainingAmount;
      if (item.paymentStatus === "PAID") acc.paidCount += 1;
      else if (item.paymentStatus === "PARTIAL") acc.partialCount += 1;
      else acc.unpaidCount += 1;
      return acc;
    },
    {
      periodMonth,
      totalExpected: 0,
      totalCollected: 0,
      totalOutstanding: 0,
      paidCount: 0,
      partialCount: 0,
      unpaidCount: 0,
    },
  );

  let filtered =
    params.status && params.status !== "ALL"
      ? allItems.filter((item) => item.paymentStatus === params.status)
      : allItems;

  const sortOrder = params.sortOrder === "desc" ? -1 : 1;
  if (params.sortBy) {
    filtered = [...filtered].sort((a, b) => {
      switch (params.sortBy) {
        case "expectedFee":
          return (a.expectedFee - b.expectedFee) * sortOrder;
        case "paidAmount":
          return (a.paidAmount - b.paidAmount) * sortOrder;
        case "remainingAmount":
          return (a.remainingAmount - b.remainingAmount) * sortOrder;
        case "studentName":
        default: {
          const nameA = `${a.student.firstName} ${a.student.lastName}`;
          const nameB = `${b.student.firstName} ${b.student.lastName}`;
          return nameA.localeCompare(nameB) * sortOrder;
        }
      }
    });
  }

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, Math.min(100, params.limit ?? 10));
  const total = filtered.length;
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);

  return {
    success: true,
    statusCode: 200,
    data: {
      data,
      total,
      summary,
    },
  };
}

export async function createPayment(
  input: CreatePaymentInput,
): Promise<ServiceResponse<PaymentReceiptItem>> {
  if (!PERIOD_MONTH_REGEX.test(input.periodMonth)) {
    return {
      success: false,
      statusCode: 400,
      error: "Invalid periodMonth format. Expected YYYY-MM",
    };
  }

  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      success: false,
      statusCode: 400,
      error: "Payment amount must be greater than 0",
    };
  }

  const summary = await paymentRepo.findEnrollmentBillingSummary(
    input.enrollmentId,
    input.periodMonth,
  );

  if (!summary) {
    return {
      success: false,
      statusCode: 404,
      error: "Enrollment not found",
    };
  }

  if (summary.expectedFee === 0) {
    return {
      success: false,
      statusCode: 400,
      error: "This enrollment has a 0 monthly fee (100% discount)",
    };
  }

  if (summary.remainingAmount <= 0) {
    return {
      success: false,
      statusCode: 409,
      error: `Tuition for ${input.periodMonth} is already fully paid`,
    };
  }

  if (amount > summary.remainingAmount) {
    return {
      success: false,
      statusCode: 400,
      error: `Payment exceeds remaining balance (${summary.remainingAmount})`,
    };
  }

  const paidAt = input.paidAt ? new Date(input.paidAt) : new Date();
  if (Number.isNaN(paidAt.getTime())) {
    return {
      success: false,
      statusCode: 400,
      error: "Invalid paidAt date",
    };
  }

  if (!Object.values(PaymentMethod).includes(input.method)) {
    return {
      success: false,
      statusCode: 400,
      error: "Invalid payment method",
    };
  }

  const created = await paymentRepo.createPaymentRecord({
    enrollmentId: input.enrollmentId,
    periodMonth: input.periodMonth,
    amount,
    method: input.method,
    paidAt,
    note: input.note?.trim() || null,
    receivedById: input.receivedById,
  });

  return {
    success: true,
    statusCode: 201,
    message: "Payment recorded successfully",
    data: created,
  };
}

export async function updatePayment(
  id: string,
  input: UpdatePaymentInput,
): Promise<ServiceResponse<PaymentReceiptItem>> {
  const existing = await paymentRepo.findPaymentById(id);
  if (!existing) {
    return {
      success: false,
      statusCode: 404,
      error: "Payment not found",
    };
  }

  let nextAmount: number | undefined;
  if (input.amount !== undefined) {
    nextAmount = Number(input.amount);
    if (!Number.isFinite(nextAmount) || nextAmount <= 0) {
      return {
        success: false,
        statusCode: 400,
        error: "Payment amount must be greater than 0",
      };
    }

    const summary = await paymentRepo.findEnrollmentBillingSummary(
      existing.enrollmentId,
      existing.periodMonth,
      existing.id,
    );

    if (summary && nextAmount > summary.remainingAmount) {
      return {
        success: false,
        statusCode: 400,
        error: `Amount exceeds remaining balance (${summary.remainingAmount})`,
      };
    }
  }

  let nextPaidAt: Date | undefined;
  if (input.paidAt !== undefined) {
    nextPaidAt = new Date(input.paidAt);
    if (Number.isNaN(nextPaidAt.getTime())) {
      return {
        success: false,
        statusCode: 400,
        error: "Invalid paidAt date",
      };
    }
  }

  if (
    input.method !== undefined &&
    !Object.values(PaymentMethod).includes(input.method)
  ) {
    return {
      success: false,
      statusCode: 400,
      error: "Invalid payment method",
    };
  }

  const updated = await paymentRepo.updatePaymentRecord(id, {
    ...(nextAmount !== undefined && { amount: nextAmount }),
    ...(input.method !== undefined && { method: input.method }),
    ...(nextPaidAt !== undefined && { paidAt: nextPaidAt }),
    ...(input.note !== undefined && { note: input.note?.trim() || null }),
  });

  return {
    success: true,
    statusCode: 200,
    message: "Payment updated successfully",
    data: updated,
  };
}

export async function deletePayment(
  id: string,
): Promise<ServiceResponse<null>> {
  const existing = await paymentRepo.findPaymentById(id);
  if (!existing) {
    return {
      success: false,
      statusCode: 404,
      error: "Payment not found",
    };
  }

  await paymentRepo.deletePaymentRecord(id);

  return {
    success: true,
    statusCode: 200,
    message: "Payment deleted successfully",
    data: null,
  };
}
