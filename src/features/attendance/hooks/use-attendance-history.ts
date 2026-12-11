"use client";

import { useState } from "react";
import {
  useGroups,
  useTeacherOptions,
} from "@/features/groups/hooks/use-groups";
import { useGroupOptions } from "@/features/schedules/hooks/use-schedule";
import { useDisclosure } from "@/hooks/use-disclosure";
import { useAttendanceHistory } from "@/features/attendance/hooks/use-attendance";
import type { SessionHistoryItem } from "@/features/attendance/types";

export function useAttendanceHistoryTable(fixedGroupId?: string) {
  const [groupId, setGroupId] = useState<string>(fixedGroupId ?? "ALL");
  const [teacherId, setTeacherId] = useState<string>("ALL");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const detailModal = useDisclosure<SessionHistoryItem>();
  const deleteModal = useDisclosure<string>();

  const historyQuery = useAttendanceHistory({
    groupId: fixedGroupId ?? (groupId !== "ALL" ? groupId : undefined),
    teacherId: teacherId !== "ALL" ? teacherId : undefined,
    from: fromDate ? new Date(`${fromDate}T00:00:00`).toISOString() : undefined,
    to: toDate ? new Date(`${toDate}T23:59:59.999`).toISOString() : undefined,
    page,
    limit,
  });

  const { data: groupsRes } = useGroups({ page: 1, limit: 1000 });
  const { data: teachers = [] } = useTeacherOptions();

  const handleGroupChange = (val: string) => {
    setGroupId(val);
    setPage(1);
  };

  const handleTeacherChange = (val: string) => {
    setTeacherId(val);
    setPage(1);
  };

  const handleFromChange = (val: string) => {
    setFromDate(val);
    setPage(1);
  };

  const handleToChange = (val: string) => {
    setToDate(val);
    setPage(1);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  return {
    items: historyQuery.data?.data ?? [],
    total: historyQuery.data?.total ?? 0,
    isLoading: historyQuery.isLoading,
    groups: groupsRes?.data ?? [],
    teachers,
    groupId,
    teacherId,
    fromDate,
    toDate,
    page,
    limit,
    detailModal,
    deleteModal,
    setPage,
    handleGroupChange,
    handleTeacherChange,
    handleFromChange,
    handleToChange,
    handleLimitChange,
  };
}
