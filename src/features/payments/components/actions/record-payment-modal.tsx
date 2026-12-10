"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRecordPayment } from "@/features/payments/hooks/use-payments";
import {
  PAYMENT_METHOD_OPTIONS,
  recordPaymentSchema,
  type RecordPaymentFormValues,
} from "@/features/payments/schema/payment.schema";
import type { MonthlyBillingItem } from "@/features/payments/types";

interface RecordPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: MonthlyBillingItem | null;
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function RecordPaymentModal({
  open,
  onOpenChange,
  item,
}: RecordPaymentModalProps) {
  const { mutateAsync: recordPayment, isPending } = useRecordPayment();

  const form = useForm<RecordPaymentFormValues>({
    resolver: zodResolver(recordPaymentSchema),
    defaultValues: {
      amount: 0,
      method: "CASH",
      paidAt: getTodayDateString(),
      note: "",
    },
  });

  useEffect(() => {
    if (open && item) {
      form.reset({
        amount: item.remainingAmount,
        method: "CASH",
        paidAt: getTodayDateString(),
        note: "",
      });
    }
  }, [open, item, form]);

  const onSubmit = async (values: RecordPaymentFormValues) => {
    if (!item) return;

    if (values.amount > item.remainingAmount) {
      form.setError("amount", {
        message: `Cannot exceed remaining balance (${item.remainingAmount.toLocaleString()})`,
      });
      return;
    }

    await recordPayment({
      enrollmentId: item.enrollmentId,
      periodMonth: item.periodMonth,
      amount: values.amount,
      method: values.method,
      paidAt: new Date(values.paidAt).toISOString(),
      note: values.note || null,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
          <DialogDescription>
            {item
              ? `${item.student.firstName} ${item.student.lastName} — ${item.group.name} (${item.periodMonth})`
              : ""}
          </DialogDescription>
        </DialogHeader>

        {item && (
          <div className="grid grid-cols-3 gap-2 rounded-md border bg-muted/40 p-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Expected</p>
              <p className="font-medium">{item.expectedFee.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Paid</p>
              <p className="font-medium">{item.paidAmount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Remaining</p>
              <p className="font-semibold text-destructive">
                {item.remainingAmount.toLocaleString()}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <Controller
              name="amount"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Amount</FieldLabel>
                  <Input
                    id={field.name}
                    type="number"
                    step="any"
                    min={0}
                    max={item?.remainingAmount}
                    value={field.value || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === "" ? 0 : Number(val));
                    }}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="method"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Method</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_METHOD_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                name="paidAt"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Payment Date</FieldLabel>
                    <Input
                      id={field.name}
                      type="date"
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>

            <Controller
              name="note"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Note (optional)</FieldLabel>
                  <Textarea
                    id={field.name}
                    rows={2}
                    placeholder="Receipt reference or comment..."
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Confirm Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
