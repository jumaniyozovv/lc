export type PaymentMethodType = "CASH" | "TRANSFER";
export type BillingStatusType = "PAID" | "PARTIAL" | "UNPAID";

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
  enrollmentStatus: "ACTIVE" | "COMPLETED" | "WITHDRAWN";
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

export interface PaymentsListResponse {
  data: MonthlyBillingItem[];
  total: number;
  summary: MonthlyBillingSummary;
}

export interface PaymentsQueryParams {
  periodMonth?: string;
  search?: string;
  groupId?: string;
  status?: BillingStatusType | "ALL";
  page?: number;
  limit?: number;
  sortBy?: "studentName" | "expectedFee" | "paidAmount" | "remainingAmount";
  sortOrder?: "asc" | "desc";
}

export interface CreatePaymentPayload {
  enrollmentId: string;
  periodMonth: string;
  amount: number;
  method: PaymentMethodType;
  paidAt?: string;
  note?: string | null;
}

export interface UpdatePaymentPayload {
  amount?: number;
  method?: PaymentMethodType;
  paidAt?: string;
  note?: string | null;
}
