"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { SubjectDistributionPoint } from "@/features/dashboard/types";

const chartConfig = {
  studentCount: {
    label: "Active Students",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig;

interface SubjectDistributionChartProps {
  data: SubjectDistributionPoint[];
}

export function SubjectDistributionChart({
  data,
}: SubjectDistributionChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Students by Subject</CardTitle>
        <CardDescription>
          Active enrollments across offered courses
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
            No subjects available yet.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-60 w-full">
            <BarChart data={data} layout="vertical" accessibilityLayer>
              <CartesianGrid horizontal={false} />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <YAxis
                dataKey="subjectName"
                type="category"
                tickLine={false}
                axisLine={false}
                width={110}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="studentCount"
                fill="var(--color-studentCount)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
