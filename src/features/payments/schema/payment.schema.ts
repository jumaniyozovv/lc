import { z } from "zod";

export const PAYMENT_METHOD_OPTIONS = [
  { value: "CASH", label: "Cash" },
  { value: "TRANSFER", label: "Bank Transfer" },
] as const;

export const recordPaymentSchema = z.object({
  amount: z
    .number({ message: "Enter a valid amount" })
    .positive("Amount must be greater than 0"),
  method: z.enum(["CASH", "TRANSFER"], {
    message: "Select a payment method",
  }),
  paidAt: z.string().min(1, "Payment date is required"),
  note: z.string().max(300, "Note is too long").optional(),
});

export type RecordPaymentFormValues = z.infer<typeof recordPaymentSchema>;

export const editPaymentSchema = z.object({
  amount: z
    .number({ message: "Enter a valid amount" })
    .positive("Amount must be greater than 0"),
  method: z.enum(["CASH", "TRANSFER"], {
    message: "Select a payment method",
  }),
  paidAt: z.string().min(1, "Payment date is required"),
  note: z.string().max(300, "Note is too long").optional(),
});

export type EditPaymentFormValues = z.infer<typeof editPaymentSchema>;
