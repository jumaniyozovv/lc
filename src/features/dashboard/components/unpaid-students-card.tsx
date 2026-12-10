"use client";

import Link from "next/link";
import { ArrowRight, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { MonthlyBillingItem } from "@/features/payments/types";

interface UnpaidStudentsCardProps {
  students: MonthlyBillingItem[];
  periodMonth: string;
  onMarkPaid: (item: MonthlyBillingItem) => void;
}

export function UnpaidStudentsCard({
  students,
  periodMonth,
  onMarkPaid,
}: UnpaidStudentsCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div>
          <CardTitle>Unpaid Fees ({periodMonth})</CardTitle>
          <CardDescription>
            Students with pending or partial monthly tuition
          </CardDescription>
        </div>

        <Button asChild variant="ghost" size="sm">
          <Link href="/payments">
            View all <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="flex-1">
        {students.length === 0 ? (
          <p className="py-10 text-center text-sm text-emerald-600">
            All active students have paid for {periodMonth}!
          </p>
        ) : (
          <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
            {students.map((item) => (
              <div
                key={item.enrollmentId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {item.student.firstName} {item.student.lastName}
                    </span>
                    <Badge
                      variant={
                        item.paymentStatus === "PARTIAL"
                          ? "secondary"
                          : "destructive"
                      }
                      className={
                        item.paymentStatus === "PARTIAL"
                          ? "bg-amber-500 text-white hover:bg-amber-500"
                          : ""
                      }
                    >
                      {item.paymentStatus === "PARTIAL" ? "Partial" : "Unpaid"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.group.name} • {item.student.phone}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-destructive">
                      {item.remainingAmount.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      of {item.expectedFee.toLocaleString()}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onMarkPaid(item)}
                  >
                    <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                    Pay
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
