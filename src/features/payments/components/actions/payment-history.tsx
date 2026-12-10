"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  MonthlyBillingItem,
  PaymentReceiptItem,
} from "@/features/payments/types";

interface PaymentHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: MonthlyBillingItem | null;
  onEditReceipt: (receipt: PaymentReceiptItem) => void;
  onDeleteReceipt: (receipt: PaymentReceiptItem) => void;
}

export function PaymentHistoryModal({
  open,
  onOpenChange,
  item,
  onEditReceipt,
  onDeleteReceipt,
}: PaymentHistoryModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Payment History</DialogTitle>
          <DialogDescription>
            {item
              ? `${item.student.firstName} ${item.student.lastName} — ${item.group.name} (${item.periodMonth})`
              : ""}
          </DialogDescription>
        </DialogHeader>

        {!item || item.payments.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No payments recorded for {item?.periodMonth ?? "this month"}.
          </p>
        ) : (
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {item.payments.map((receipt) => (
              <div
                key={receipt.id}
                className="flex items-start justify-between rounded-md border p-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">
                      {receipt.amount.toLocaleString()}
                    </span>
                    <Badge variant="outline">{receipt.method}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Paid on {new Date(receipt.paidAt).toLocaleDateString()}
                    {receipt.receivedBy
                      ? ` • Received by ${receipt.receivedBy.firstName} ${receipt.receivedBy.lastName}`
                      : ""}
                  </p>
                  {receipt.note && (
                    <p className="text-xs text-muted-foreground">
                      {receipt.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => {
                      onOpenChange(false);
                      onEditReceipt(receipt);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => {
                      onOpenChange(false);
                      onDeleteReceipt(receipt);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
