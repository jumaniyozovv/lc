"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Pie, PieChart } from "recharts";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { MonthlyBillingSummary } from "@/features/payments/types";

const chartConfig = {
  paid: {
    label: "Paid",
    color: "#10b981",
  },
  partial: {
    label: "Partial",
    color: "#f59e0b",
  },
  unpaid: {
    label: "Unpaid",
    color: "#ef4444",
  },
} satisfies ChartConfig;

interface PaymentBreakdownChartProps {
  summary: MonthlyBillingSummary;
}

export function PaymentBreakdownChart({ summary }: PaymentBreakdownChartProps) {
  const totalStudents =
    summary.paidCount + summary.partialCount + summary.unpaidCount;

  const chartData = [
    {
      status: "paid",
      count: summary.paidCount,
      fill: "var(--color-paid)",
    },
    {
      status: "partial",
      count: summary.partialCount,
      fill: "var(--color-partial)",
    },
    {
      status: "unpaid",
      count: summary.unpaidCount,
      fill: "var(--color-unpaid)",
    },
  ].filter((d) => d.count > 0);

  const collectionRate =
    summary.totalExpected > 0
      ? Math.round((summary.totalCollected / summary.totalExpected) * 100)
      : 100;

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle>Payment Status ({summary.periodMonth})</CardTitle>
        <CardDescription>
          {collectionRate}% of monthly tuition collected
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 pb-0">
        {totalStudents === 0 ? (
          <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
            No active enrollments this month.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-60"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent nameKey="status" />}
              />
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="status"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={3}
              />
              <ChartLegend content={<ChartLegendContent nameKey="status" />} />
            </PieChart>
          </ChartContainer>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between pt-3 text-xs text-muted-foreground">
        <span>
          {summary.unpaidCount + summary.partialCount} students need follow-up
        </span>
        <Button asChild variant="ghost" size="sm" className="h-7 px-2">
          <Link href="/payments">
            Open Payments <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
