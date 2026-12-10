"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/common/datatable/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDisclosure } from "@/hooks/use-disclosure";
import { DeletePaymentModal } from "@/features/payments/components/actions/delete-payment-modal";
import { EditPaymentModal } from "@/features/payments/components/actions/edit-payment-modal";
import { PaymentHistoryModal } from "@/features/payments/components/actions/payment-history";
import { RecordPaymentModal } from "@/features/payments/components/actions/record-payment-modal";
import { getPaymentColumns } from "@/features/payments/components/columns";
import { usePaymentsTable } from "@/features/payments/hooks/use-payments-table";
import type {
  BillingStatusType,
  MonthlyBillingItem,
  PaymentReceiptItem,
} from "@/features/payments/types";

interface PaymentsTableProps {
  fixedGroupId?: string;
}

export function PaymentsTable({ fixedGroupId }: PaymentsTableProps) {
  const {
    items,
    summary,
    groups,
    isLoading,
    periodMonth,
    search,
    groupId,
    status,
    sortValue,
    page,
    limit,
    total,
    setPage,
    handleMonthChange,
    handleSearchChange,
    handleGroupChange,
    handleStatusChange,
    handleSortChange,
    handleLimitChange,
  } = usePaymentsTable(fixedGroupId);

  const recordModal = useDisclosure<MonthlyBillingItem>();
  const historyModal = useDisclosure<MonthlyBillingItem>();
  const editReceiptModal = useDisclosure<PaymentReceiptItem>();
  const deleteReceiptModal = useDisclosure<PaymentReceiptItem>();

  const columns = useMemo(
    () =>
      getPaymentColumns({
        onRecordPayment: (item) => recordModal.open(item),
        onViewHistory: (item) => historyModal.open(item),
      }),
    [recordModal, historyModal],
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Expected ({summary.periodMonth})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {summary.totalExpected.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Collected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600">
              {summary.totalCollected.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-destructive">
              {summary.totalOutstanding.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Students Status
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline gap-3 text-sm">
            <span className="font-semibold text-emerald-600">
              {summary.paidCount} Paid
            </span>
            <span className="font-semibold text-amber-600">
              {summary.partialCount} Partial
            </span>
            <span className="font-semibold text-destructive">
              {summary.unpaidCount} Unpaid
            </span>
          </CardContent>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={items}
        total={total}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
        isLoading={isLoading}
        emptyMessage="No students found for this billing period."
        search={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search student name or phone..."
        toolbarChildren={
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="month"
              value={periodMonth}
              onChange={(e) => {
                if (e.target.value) handleMonthChange(e.target.value);
              }}
              className="w-40"
            />

            {!fixedGroupId && (
              <Select value={groupId} onValueChange={handleGroupChange}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="All groups" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Groups</SelectItem>
                  {groups.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Select
              value={status}
              onValueChange={(val) =>
                handleStatusChange(val as BillingStatusType | "ALL")
              }
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="UNPAID">Unpaid</SelectItem>
                <SelectItem value="PARTIAL">Partial</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortValue} onValueChange={handleSortChange}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="studentName:asc">Student (A-Z)</SelectItem>
                <SelectItem value="studentName:desc">Student (Z-A)</SelectItem>
                <SelectItem value="remainingAmount:desc">
                  Highest Remaining
                </SelectItem>
                <SelectItem value="paidAmount:desc">Highest Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
      />

      <RecordPaymentModal
        open={recordModal.isOpen}
        onOpenChange={recordModal.onOpenChange}
        item={recordModal.data}
      />

      <PaymentHistoryModal
        open={historyModal.isOpen}
        onOpenChange={historyModal.onOpenChange}
        item={historyModal.data}
        onEditReceipt={(receipt) => editReceiptModal.open(receipt)}
        onDeleteReceipt={(receipt) => deleteReceiptModal.open(receipt)}
      />

      <EditPaymentModal
        open={editReceiptModal.isOpen}
        onOpenChange={editReceiptModal.onOpenChange}
        receipt={editReceiptModal.data}
      />

      <DeletePaymentModal
        open={deleteReceiptModal.isOpen}
        onOpenChange={deleteReceiptModal.onOpenChange}
        receipt={deleteReceiptModal.data}
      />
    </div>
  );
}
