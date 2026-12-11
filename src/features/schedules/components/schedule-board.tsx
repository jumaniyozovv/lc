// schedules-board.tsx
"use client"
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useSchedulesBoard } from "../hooks/use-schedule-board";
import { WEEK_DAYS } from "../hooks/utils";
import { ScheduleSlotCard } from "./schedule-slot-card";
import { CreateScheduleModal } from "./actions/create-schedule-modal";
import { EditScheduleModal } from "./actions/edit-schedule-modal";
import { DeleteScheduleModal } from "./actions/delete-schedule-modal";
import { Group } from "@/features/groups/types";
// import { Group } from "@prisma/client";

export function SchedulesBoard({ fixedGroupId }: { fixedGroupId?: string }) {
  const {
    schedulesByDay,
    groups,
    teachers,
    rooms,
    isLoading,
    filters,
    createModal,
    editModal,
    deleteModal,
    setFilter,
  } = useSchedulesBoard(fixedGroupId);
// 
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {!fixedGroupId && (
            <Select
              value={filters.groupId || "ALL"}
              onValueChange={(v) => setFilter("groupId", v)}
            >
              <SelectTrigger className="w-42.5">
                <SelectValue placeholder="All Groups" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Groups</SelectItem>
                {groups.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select
            value={filters.teacherId || "ALL"}
            onValueChange={(v) => setFilter("teacherId", v)}
          >
            <SelectTrigger className="w-42.5">
              <SelectValue placeholder="All Teachers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Teachers</SelectItem>
              {teachers.map((u) => (
                <SelectItem key={u.teacher!.id} value={u.teacher!.id}>
                  {u.firstName} {u.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.roomId || "ALL"}
            onValueChange={(v) => setFilter("roomId", v)}
          >
            <SelectTrigger className="w-37.5">
              <SelectValue placeholder="All Rooms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Rooms</SelectItem>
              {rooms.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={() => createModal.open()}>
          <Plus className="mr-2 h-4 w-4" /> Add Class Slot
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {WEEK_DAYS.map((d) => (
            <Skeleton key={d.value} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {WEEK_DAYS.map((day) => {
            const slots = schedulesByDay[day.value];
            return (
              <div
                key={day.value}
                className="flex flex-col rounded-xl border bg-muted/20 p-3"
              >
                <div className="mb-3 flex items-center justify-between border-b pb-2">
                  <span className="text-sm font-semibold">{day.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {slots.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {slots.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                      No classes
                    </p>
                  ) : (
                    slots.map((slot) => (
                      <ScheduleSlotCard
                        key={slot.id}
                        schedule={slot}
                        onEdit={editModal.open}
                        onDelete={deleteModal.open}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreateScheduleModal
        open={createModal.isOpen}
        onOpenChange={createModal.onOpenChange}
        defaultGroupId={fixedGroupId}
      />
      <EditScheduleModal
        schedule={editModal.data}
        open={editModal.isOpen}
        onOpenChange={editModal.onOpenChange}
      />
      <DeleteScheduleModal
        schedule={deleteModal.data}
        open={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
      />
    </div>
  );
}
