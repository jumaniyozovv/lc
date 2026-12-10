import type { EnrollmentStatus, PaymentMethod } from "@prisma/client";

export type PaymentMethodType = PaymentMethod;
export type BillingStatusType = "PAID" | "PARTIAL" | "UNPAID";

export interface ServiceResponse<T> {
  success: boolean;
  statusCode: number;
  message?: string;
  error?: string;
  data?: T;
}

export interface PaymentReceiptItem {
  id: string;
  enrollmentId: string;
  periodMonth: string;
  amount: number;
  method: PaymentMethodType;
  paidAt: string;
  note: string | null;
  receivedBy: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;
  createdAt: string;
}

export interface MonthlyBillingItem {
  enrollmentId: string;
  periodMonth: string;
  enrollmentStatus: EnrollmentStatus;
  enrolledAt: string;
  leftAt: string | null;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  group: {
    id: string;
    name: string;
    subjectName: string;
    baseMonthlyFee: number;
  };
  customMonthlyFee: number | null;
  expectedFee: number;
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: BillingStatusType;
  payments: PaymentReceiptItem[];
}

export interface MonthlyBillingSummary {
  periodMonth: string;
  totalExpected: number;
  totalCollected: number;
  totalOutstanding: number;
  paidCount: number;
  partialCount: number;
  unpaidCount: number;
}

export interface ListMonthlyBillingParams {
  periodMonth?: string;
  search?: string;
  groupId?: string;
  status?: BillingStatusType | "ALL";
  page?: number;
  limit?: number;
  sortBy?: "studentName" | "expectedFee" | "paidAmount" | "remainingAmount";
  sortOrder?: "asc" | "desc";
}

export interface ListMonthlyBillingResult {
  data: MonthlyBillingItem[];
  total: number;
  summary: MonthlyBillingSummary;
}

export interface CreatePaymentInput {
  enrollmentId: string;
  periodMonth: string;
  amount: number;
  method: PaymentMethodType;
  paidAt?: string | Date;
  note?: string | null;
  receivedById: string;
}

export interface UpdatePaymentInput {
  amount?: number;
  method?: PaymentMethodType;
  paidAt?: string | Date;
  note?: string | null;
}
