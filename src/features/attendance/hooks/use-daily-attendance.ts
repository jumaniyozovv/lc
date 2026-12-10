"use client";

import { useState } from "react";
import { useTeacherOptions } from "@/features/groups/hooks/use-groups";
import { useGroupOptions } from "@/features/schedules/hooks/use-schedule";
import { useDisclosure } from "@/hooks/use-disclosure";
import {
  useDailyClasses,
  useOpenOrCreateSession,
  useSessionDetail,
} from "@/features/attendance/hooks/use-attendance";
import type { DailyClassItem } from "@/features/attendance/types";

export function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d + deltaDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useDailyAttendance(fixedGroupId?: string) {
  const [date, setDate] = useState<string>(getTodayLocalDate);
  const [groupId, setGroupId] = useState<string>(fixedGroupId ?? "ALL");
  const [teacherId, setTeacherId] = useState<string>("ALL");
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null,
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const extraSessionModal = useDisclosure();
  const deleteSessionModal = useDisclosure<string>();

  const tzOffsetMinutes = new Date().getTimezoneOffset();

  const dailyQuery = useDailyClasses({
    date,
    groupId: fixedGroupId ?? (groupId !== "ALL" ? groupId : undefined),
    teacherId: teacherId !== "ALL" ? teacherId : undefined,
    tzOffsetMinutes,
  });

  const sessionQuery = useSessionDetail(selectedSessionId);
  const openSessionMutation = useOpenOrCreateSession();

  const { data: groups = [] } = useGroupOptions();
  const { data: teachers = [] } = useTeacherOptions();

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    setSelectedSessionId(null);
    setSelectedKey(null);
  };

  const handleSelectClass = async (item: DailyClassItem) => {
    setSelectedKey(item.key);

    if (item.sessionId) {
      setSelectedSessionId(item.sessionId);
      return;
    }

    if (!item.scheduleId) return;

    const res = await openSessionMutation.mutateAsync({
      scheduleId: item.scheduleId,
      date: item.date,
      tzOffsetMinutes,
    });

    setSelectedSessionId(res.data.id);
  };

  return {
    date,
    groupId,
    teacherId,
    selectedSessionId,
    selectedKey,
    tzOffsetMinutes,
    classes: dailyQuery.data ?? [],
    isLoadingClasses: dailyQuery.isLoading,
    activeSession: sessionQuery.data ?? null,
    isLoadingSession: sessionQuery.isLoading || openSessionMutation.isPending,
    groups,
    teachers,
    extraSessionModal,
    deleteSessionModal,
    setGroupId,
    setTeacherId,
    setSelectedSessionId,
    setSelectedKey,
    handleDateChange,
    handleSelectClass,
  };
}
