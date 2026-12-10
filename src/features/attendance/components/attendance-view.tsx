"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceHistoryTable } from "@/features/attendance/components/attendance-history-table";
import { DailyRollCall } from "@/features/attendance/components/daily-roll-call";
import { useAuth } from "@/shared/providers/AuthProvider";

interface AttendanceViewProps {
  fixedGroupId?: string;
}

export function AttendanceView({ fixedGroupId }: AttendanceViewProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  return (
    <Tabs defaultValue="daily" className="space-y-4">
      <TabsList>
        <TabsTrigger value="daily">Daily Roll Call</TabsTrigger>
        <TabsTrigger value="history">Session History</TabsTrigger>
      </TabsList>

      <TabsContent value="daily">
        <DailyRollCall isAdmin={isAdmin} fixedGroupId={fixedGroupId} />
      </TabsContent>

      <TabsContent value="history">
        <AttendanceHistoryTable isAdmin={isAdmin} fixedGroupId={fixedGroupId} />
      </TabsContent>
    </Tabs>
  );
}
