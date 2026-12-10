"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeletePayment } from "@/features/payments/hooks/use-payments";
import type { PaymentReceiptItem } from "@/features/payments/types";

interface DeletePaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  receipt: PaymentReceiptItem | null;
}

export function DeletePaymentModal({
  open,
  onOpenChange,
  receipt,
}: DeletePaymentModalProps) {
  const { mutateAsync: deletePayment, isPending } = useDeletePayment();

  const handleConfirm = async () => {
    if (!receipt) return;
    await deletePayment(receipt.id);
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Payment Receipt?</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove the payment of{" "}
            <span className="font-semibold">
              {receipt?.amount.toLocaleString()}
            </span>{" "}
            for {receipt?.periodMonth} and update the student&apos;s remaining
            balance.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
