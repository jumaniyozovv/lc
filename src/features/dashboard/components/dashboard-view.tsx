"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useDisclosure } from "@/hooks/use-disclosure";
import { RecordPaymentModal } from "@/features/payments/components/actions/record-payment-modal";
import type { MonthlyBillingItem } from "@/features/payments/types";
import { useDashboard } from "@/features/dashboard/hooks/use-dashboard";
import { AttendanceTrendChart } from "@/features/dashboard/components/charts/attendance-trend-chart";
import { PaymentBreakdownChart } from "@/features/dashboard/components/charts/payment-breakdown-chart";
import { RevenueTrendChart } from "@/features/dashboard/components/charts/revenue-trend-chart";
import { SubjectDistributionChart } from "@/features/dashboard/components/charts/subject-distribution-chart";
import { DashboardKpiCards } from "@/features/dashboard/components/dashboard-kpi-cards";
import { TodayLessonsCard } from "@/features/dashboard/components/today-lessons-card";
import { UnpaidStudentsCard } from "@/features/dashboard/components/unpaid-students-card";

export function DashboardView() {
  const { data, isLoading, isError } = useDashboard();
  const recordPaymentModal = useDisclosure<MonthlyBillingItem>();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border p-8 text-center text-sm text-destructive">
        Failed to load dashboard overview. Please refresh and try again.
      </div>
    );
  }

  const isAdmin = data.role === "ADMIN";

  return (
    <div className="space-y-6">
      <DashboardKpiCards data={data} />

      {isAdmin && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RevenueTrendChart data={data.revenueTrend} />
          </div>
          {data.paymentSummary && (
            <PaymentBreakdownChart summary={data.paymentSummary} />
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <TodayLessonsCard
          lessons={data.todayLessons}
          todayDate={data.todayDate}
        />

        {isAdmin ? (
          <UnpaidStudentsCard
            students={data.unpaidStudents}
            periodMonth={data.periodMonth}
            onMarkPaid={(item) => recordPaymentModal.open(item)}
          />
        ) : (
          <AttendanceTrendChart data={data.attendanceTrend} />
        )}
      </div>

      {isAdmin && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AttendanceTrendChart data={data.attendanceTrend} />
          </div>
          <SubjectDistributionChart data={data.subjectDistribution} />
        </div>
      )}

      <RecordPaymentModal
        open={recordPaymentModal.isOpen}
        onOpenChange={recordPaymentModal.onOpenChange}
        item={recordPaymentModal.data}
      />
    </div>
  );
}
