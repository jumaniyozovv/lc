"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import type { AttendanceTrendPoint } from "@/features/dashboard/types";

const chartConfig = {
  present: {
    label: "Present",
    color: "#10b981",
  },
  late: {
    label: "Late",
    color: "#f59e0b",
  },
  absent: {
    label: "Absent",
    color: "#ef4444",
  },
  excused: {
    label: "Excused",
    color: "#0284c7",
  },
} satisfies ChartConfig;

interface AttendanceTrendChartProps {
  data: AttendanceTrendPoint[];
}

export function AttendanceTrendChart({ data }: AttendanceTrendChartProps) {
  const [range, setRange] = useState<"7D" | "14D">("14D");
  const visibleData = range === "7D" ? data.slice(-7) : data;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div>
          <CardTitle>Daily Attendance Trend</CardTitle>
          <CardDescription>
            Student roll-call breakdown across recent sessions
          </CardDescription>
        </div>

        <div className="flex items-center gap-1 rounded-md border p-0.5">
          <Button
            type="button"
            size="sm"
            variant={range === "7D" ? "secondary" : "ghost"}
            className="h-7 px-2.5 text-xs"
            onClick={() => setRange("7D")}
          >
            7D
          </Button>
          <Button
            type="button"
            size="sm"
            variant={range === "14D" ? "secondary" : "ghost"}
            className="h-7 px-2.5 text-xs"
            onClick={() => setRange("14D")}
          >
            14D
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <ChartContainer config={chartConfig} className="h-65 w-full">
          <BarChart data={visibleData} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={36}
              allowDecimals={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="present" stackId="a" fill="var(--color-present)" />
            <Bar dataKey="late" stackId="a" fill="var(--color-late)" />
            <Bar dataKey="absent" stackId="a" fill="var(--color-absent)" />
            <Bar
              dataKey="excused"
              stackId="a"
              fill="var(--color-excused)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
