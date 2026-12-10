import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { DataTableFeatures } from "@/components/common/datatable/data-table";
import { PaymentRowActions } from "@/features/payments/components/row-actions";
import type { MonthlyBillingItem } from "@/features/payments/types";

interface GetPaymentColumnsProps {
  onRecordPayment: (item: MonthlyBillingItem) => void;
  onViewHistory: (item: MonthlyBillingItem) => void;
}

function getStatusBadge(status: MonthlyBillingItem["paymentStatus"]) {
  switch (status) {
    case "PAID":
      return (
        <Badge className="bg-emerald-600 hover:bg-emerald-600">Paid</Badge>
      );
    case "PARTIAL":
      return <Badge className="bg-amber-500 hover:bg-amber-500">Partial</Badge>;
    case "UNPAID":
    default:
      return <Badge variant="destructive">Unpaid</Badge>;
  }
}

export function getPaymentColumns({
  onRecordPayment,
  onViewHistory,
}: GetPaymentColumnsProps): ColumnDef<DataTableFeatures, MonthlyBillingItem>[] {
  return [
    {
      id: "student",
      header: "Student",
      cell: ({ row }) => {
        const { student } = row.original;
        return (
          <div>
            <p className="font-medium">
              {student.firstName} {student.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{student.phone}</p>
          </div>
        );
      },
    },
    {
      id: "group",
      header: "Group",
      cell: ({ row }) => {
        const { group } = row.original;
        return (
          <div>
            <p className="font-medium">{group.name}</p>
            <p className="text-xs text-muted-foreground">{group.subjectName}</p>
          </div>
        );
      },
    },
    {
      id: "expectedFee",
      header: "Monthly Fee",
      cell: ({ row }) => {
        const { expectedFee, customMonthlyFee } = row.original;
        return (
          <div className="flex items-center gap-1.5">
            <span>{expectedFee.toLocaleString()}</span>
            {customMonthlyFee !== null && (
              <Badge variant="secondary" className="text-[10px]">
                Custom
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: "paidAmount",
      header: "Paid",
      cell: ({ row }) => (
        <span className="font-medium text-emerald-600">
          {row.original.paidAmount.toLocaleString()}
        </span>
      ),
    },
    {
      id: "remainingAmount",
      header: "Remaining",
      cell: ({ row }) => {
        const remaining = row.original.remainingAmount;
        return (
          <span
            className={
              remaining > 0
                ? "font-semibold text-destructive"
                : "text-muted-foreground"
            }
          >
            {remaining.toLocaleString()}
          </span>
        );
      },
    },
    {
      id: "paymentStatus",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.paymentStatus),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <PaymentRowActions
          item={row.original}
          onRecordPayment={onRecordPayment}
          onViewHistory={onViewHistory}
        />
      ),
    },
  ];
}
