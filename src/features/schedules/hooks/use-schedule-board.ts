// features/schedules/hooks/use-schedules-board.ts
"use client"
import { useMemo, useState } from "react";
import { useGroups, useTeacherOptions } from "@/features/groups/hooks/use-groups";
import { useRooms } from "@/features/rooms/hooks/use-rooms";
import { useDisclosure } from "@/hooks/use-disclosure";
import type {
  DayOfWeek,
  Schedule,
  ScheduleFilters,
} from "../types";
import { WEEK_DAYS } from "./utils";
import { useSchedules } from "./use-schedule";

export function useSchedulesBoard(fixedGroupId?: string) {
  const [filters, setFilters] = useState<ScheduleFilters>({
    page: 1,
    limit: 200,
    groupId: fixedGroupId || "",
    teacherId: "",
    roomId: "",
  });

  const createModal = useDisclosure();
  const editModal = useDisclosure<Schedule>();
  const deleteModal = useDisclosure<Schedule>();

  const { data, isLoading } = useSchedules({
    ...filters,
    ...(fixedGroupId && { groupId: fixedGroupId }),
  });
  const { data: groupsRes } = useGroups({page:1,limit:1000});
  const groups = groupsRes?.data?? []
  const { data: teachers = [] } = useTeacherOptions();
  const { data: roomsRes } = useRooms({ page: 1, limit: 100 });

  const schedulesByDay = useMemo(() => {
    const grouped = Object.fromEntries(
      WEEK_DAYS.map((d) => [d.value, [] as Schedule[]]),
    ) as Record<DayOfWeek, Schedule[]>;

    for (const item of data?.data ?? []) {
      grouped[item.dayOfWeek]?.push(item);
    }

    for (const day of WEEK_DAYS) {
      grouped[day.value].sort((a, b) => a.startMinute - b.startMinute);
    }

    return grouped;
  }, [data?.data]);

  const setFilter = (key: "groupId" | "teacherId" | "roomId", value: string) =>
    setFilters((prev) => ({
      ...prev,
      [key]: value === "ALL" ? "" : value,
    }));

  return {
    schedulesByDay,
    groups,
    teachers,
    rooms: roomsRes?.data ?? [],
    isLoading,
    filters,
    createModal,
    editModal,
    deleteModal,
    setFilter,
  };
}
