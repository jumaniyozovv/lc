import { Prisma } from "@prisma/client";
import { prisma } from "@/backend/lib/prisma";
import type {
  MonthlyBillingItem,
  PaymentMethodType,
  PaymentReceiptItem,
} from "@/backend/types/payment.types";

const receiptSelect = {
  id: true,
  enrollmentId: true,
  periodMonth: true,
  amount: true,
  method: true,
  paidAt: true,
  note: true,
  createdAt: true,
  receivedBy: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
    },
  },
} satisfies Prisma.PaymentSelect;

type RawReceipt = Prisma.PaymentGetPayload<{ select: typeof receiptSelect }>;

export function formatPeriodMonth(date: Date): string {
  return date.toISOString().slice(0, 7);
}

export function toPeriodMonthDate(periodMonth: string): Date {
  const [year, month] = periodMonth.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1));
}

export function getMonthDateBounds(periodMonth: string): {
  monthStart: Date;
  monthEnd: Date;
} {
  const [year, month] = periodMonth.split("-").map(Number);
  return {
    monthStart: new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0)),
    monthEnd: new Date(Date.UTC(year, month, 0, 23, 59, 59, 999)),
  };
}

function mapReceipt(row: RawReceipt): PaymentReceiptItem {
  return {
    id: row.id,
    enrollmentId: row.enrollmentId,
    periodMonth: formatPeriodMonth(row.periodMonth),
    amount: Number(row.amount),
    method: row.method,
    paidAt: row.paidAt.toISOString(),
    note: row.note,
    receivedBy: row.receivedBy,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function findEnrollmentsForBillingMonth(params: {
  periodMonth: string;
  search?: string;
  groupId?: string;
}): Promise<MonthlyBillingItem[]> {
  const { periodMonth, search, groupId } = params;
  const { monthStart, monthEnd } = getMonthDateBounds(periodMonth);

  const where: Prisma.EnrollmentWhereInput = {
    ...(groupId ? { groupId } : {}),
    ...(search
      ? {
          student: {
            user: {
              OR: [
                { firstName: { contains: search, mode: "insensitive" } },
                { lastName: { contains: search, mode: "insensitive" } },
                { phone: { contains: search, mode: "insensitive" } },
              ],
            },
          },
        }
      : {}),
    OR: [
      {
        status: "ACTIVE",
        enrolledAt: { lte: monthEnd },
      },
      {
        payments: {
          some: {
            periodMonth: { gte: monthStart, lte: monthEnd },
          },
        },
      },
    ],
  };

  const enrollments = await prisma.enrollment.findMany({
    where,
    orderBy: [
      { student: { user: { firstName: "asc" } } },
      { enrolledAt: "asc" },
    ],
    select: {
      id: true,
      status: true,
      monthlyFee: true,
      enrolledAt: true,
      leftAt: true,
      student: {
        select: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      },
      group: {
        select: {
          id: true,
          name: true,
          monthlyFee: true,
          subject: {
            select: { name: true },
          },
        },
      },
      payments: {
        where: {
          periodMonth: { gte: monthStart, lte: monthEnd },
        },
        orderBy: { paidAt: "desc" },
        select: receiptSelect,
      },
    },
  });

  return enrollments.map((enrollment) => {
    const baseMonthlyFee = Number(enrollment.group.monthlyFee);
    const customMonthlyFee =
      enrollment.monthlyFee !== null ? Number(enrollment.monthlyFee) : null;
    const expectedFee = customMonthlyFee ?? baseMonthlyFee;
    const payments = enrollment.payments.map(mapReceipt);
    const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const remainingAmount = Math.max(0, expectedFee - paidAmount);

    let paymentStatus: MonthlyBillingItem["paymentStatus"] = "UNPAID";
    if (paidAmount >= expectedFee) {
      paymentStatus = "PAID";
    } else if (paidAmount > 0) {
      paymentStatus = "PARTIAL";
    }

    return {
      enrollmentId: enrollment.id,
      periodMonth,
      enrollmentStatus: enrollment.status,
      enrolledAt: enrollment.enrolledAt.toISOString(),
      leftAt: enrollment.leftAt ? enrollment.leftAt.toISOString() : null,
      student: enrollment.student.user,
      group: {
        id: enrollment.group.id,
        name: enrollment.group.name,
        subjectName: enrollment.group.subject.name,
        baseMonthlyFee,
      },
      customMonthlyFee,
      expectedFee,
      paidAmount,
      remainingAmount,
      paymentStatus,
      payments,
    };
  });
}

export async function findEnrollmentBillingSummary(
  enrollmentId: string,
  periodMonth: string,
  excludePaymentId?: string,
) {
  const { monthStart, monthEnd } = getMonthDateBounds(periodMonth);

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    select: {
      id: true,
      status: true,
      monthlyFee: true,
      group: {
        select: {
          monthlyFee: true,
        },
      },
      payments: {
        where: {
          periodMonth: { gte: monthStart, lte: monthEnd },
          ...(excludePaymentId ? { id: { not: excludePaymentId } } : {}),
        },
        select: {
          amount: true,
        },
      },
    },
  });

  if (!enrollment) return null;

  const expectedFee = Number(
    enrollment.monthlyFee ?? enrollment.group.monthlyFee,
  );
  const paidAmount = enrollment.payments.reduce(
    (sum, p) => sum + Number(p.amount),
    0,
  );

  return {
    id: enrollment.id,
    status: enrollment.status,
    expectedFee,
    paidAmount,
    remainingAmount: Math.max(0, expectedFee - paidAmount),
  };
}

export async function createPaymentRecord(data: {
  enrollmentId: string;
  periodMonth: string;
  amount: number;
  method: PaymentMethodType;
  paidAt: Date;
  note: string | null;
  receivedById: string;
}): Promise<PaymentReceiptItem> {
  const created = await prisma.payment.create({
    data: {
      enrollmentId: data.enrollmentId,
      periodMonth: toPeriodMonthDate(data.periodMonth),
      amount: data.amount,
      method: data.method,
      paidAt: data.paidAt,
      note: data.note,
      receivedById: data.receivedById,
    },
    select: receiptSelect,
  });

  return mapReceipt(created);
}

export async function findPaymentById(
  id: string,
): Promise<PaymentReceiptItem | null> {
  const row = await prisma.payment.findUnique({
    where: { id },
    select: receiptSelect,
  });

  return row ? mapReceipt(row) : null;
}

export async function updatePaymentRecord(
  id: string,
  data: {
    amount?: number;
    method?: PaymentMethodType;
    paidAt?: Date;
    note?: string | null;
  },
): Promise<PaymentReceiptItem> {
  const updated = await prisma.payment.update({
    where: { id },
    data: {
      ...(data.amount !== undefined && { amount: data.amount }),
      ...(data.method !== undefined && { method: data.method }),
      ...(data.paidAt !== undefined && { paidAt: data.paidAt }),
      ...(data.note !== undefined && { note: data.note }),
    },
    select: receiptSelect,
  });

  return mapReceipt(updated);
}

export async function deletePaymentRecord(id: string): Promise<void> {
  await prisma.payment.delete({ where: { id } });
}
