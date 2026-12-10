import api from "@/shared/lib/axios";
import type {
  CreatePaymentPayload,
  PaymentReceiptItem,
  PaymentsListResponse,
  PaymentsQueryParams,
  UpdatePaymentPayload,
} from "@/features/payments/types";

function cleanQueryParams(params: object) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
}

export async function list(
  params: PaymentsQueryParams,
): Promise<PaymentsListResponse> {
  const { data } = await api.get<PaymentsListResponse>("/api/payments", {
    params: cleanQueryParams(params),
  });
  return data;
}

export async function create(
  payload: CreatePaymentPayload,
): Promise<{ message: string; data: PaymentReceiptItem }> {
  const { data } = await api.post<{
    message: string;
    data: PaymentReceiptItem;
  }>("/api/payments", payload);
  return data;
}

export async function update(
  id: string,
  payload: UpdatePaymentPayload,
): Promise<{ message: string; data: PaymentReceiptItem }> {
  const { data } = await api.patch<{
    message: string;
    data: PaymentReceiptItem;
  }>(`/api/payments/${id}`, payload);
  return data;
}

export async function remove(id: string): Promise<{ message: string }> {
  const { data } = await api.delete<{ message: string }>(`/api/payments/${id}`);
  return data;
}
