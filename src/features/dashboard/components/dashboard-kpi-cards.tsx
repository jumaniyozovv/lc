"use client";

import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  CalendarCheck,
  GraduationCap,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardResponseData } from "@/features/dashboard/types";

interface DashboardKpiCardsProps {
  data: DashboardResponseData;
}

export function DashboardKpiCards({ data }: DashboardKpiCardsProps) {
  const { role, counts, paymentSummary, todayLessons } = data;

  if (role === "TEACHER") {
    const markedCount = todayLessons.filter(
      (l) => l.summary.markedCount > 0,
    ).length;

    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/groups"
          className="block transition-opacity hover:opacity-90"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                My Active Groups
              </CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{counts.activeGroups}</p>
              <p className="text-xs text-muted-foreground">
                Currently teaching
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link
          href="/attendance"
          className="block transition-opacity hover:opacity-90"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                My Students
              </CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{counts.activeStudents}</p>
              <p className="text-xs text-muted-foreground">
                Active enrollments
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link
          href="/attendance"
          className="block transition-opacity hover:opacity-90"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Today&apos;s Classes
              </CardTitle>
              <CalendarCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{todayLessons.length}</p>
              <p className="text-xs text-muted-foreground">
                {markedCount} of {todayLessons.length} attendance marked
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>
    );
  }

  const unpaidTotalCount =
    (paymentSummary?.unpaidCount ?? 0) + (paymentSummary?.partialCount ?? 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Link
        href="/students"
        className="block transition-opacity hover:opacity-90"
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Students
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{counts.activeStudents}</p>
            <p className="text-xs text-muted-foreground">
              {counts.totalStudents} total registered
            </p>
          </CardContent>
        </Card>
      </Link>

      <Link
        href="/users/teachers"
        className="block transition-opacity hover:opacity-90"
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Employees
            </CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{counts.totalEmployees}</p>
            <p className="text-xs text-muted-foreground">
              {counts.teachersCount} teachers · {counts.staffCount} staff ·{" "}
              {counts.adminsCount} admins
            </p>
          </CardContent>
        </Card>
      </Link>

      <Link
        href="/groups"
        className="block transition-opacity hover:opacity-90"
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Groups
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{counts.activeGroups}</p>
            <p className="text-xs text-muted-foreground">
              {counts.totalSubjects} subjects · {counts.totalRooms} rooms
            </p>
          </CardContent>
        </Card>
      </Link>

      <Link
        href="/payments"
        className="block transition-opacity hover:opacity-90"
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tuition ({data.periodMonth})
            </CardTitle>
            {unpaidTotalCount > 0 ? (
              <AlertCircle className="h-4 w-4 text-destructive" />
            ) : (
              <Wallet className="h-4 w-4 text-emerald-600" />
            )}
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600">
              {(paymentSummary?.totalCollected ?? 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">
              {paymentSummary?.paidCount ?? 0} paid · {unpaidTotalCount}{" "}
              unpaid/partial
            </p>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
