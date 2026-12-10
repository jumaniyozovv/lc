// schedule-slot-card.tsx
"use client"
import {
  Clock,
  DoorOpen,
  MoreHorizontal,
  Pencil,
  Trash2,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { minutesToTime } from "../hooks/utils";
import type { Schedule } from "../types";

export function ScheduleSlotCard({
  schedule,
  onEdit,
  onDelete,
}: {
  schedule: Schedule;
  onEdit: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-3 text-sm shadow-xs transition-colors",
        !schedule.isActive && "opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Clock className="h-3.5 w-3.5" />
          {minutesToTime(schedule.startMinute)} –{" "}
          {minutesToTime(schedule.endMinute)}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(schedule)}>
              <Pencil className="mr-2 h-4 w-4" /> Edit slot
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(schedule)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete slot
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p className="mt-1.5 font-semibold leading-tight">
        {schedule.group.name}
      </p>
      <p className="text-xs text-muted-foreground">
        {schedule.group.subject.name}
      </p>

      <div className="mt-2.5 space-y-1 text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <UserCheck className="h-3.5 w-3.5 shrink-0" />
          {schedule.teacher.user.firstName} {schedule.teacher.user.lastName}
        </p>
        <p className="flex items-center gap-1.5">
          <DoorOpen className="h-3.5 w-3.5 shrink-0" />
          {schedule.room ? schedule.room.name : "No room"}
        </p>
      </div>

      {!schedule.isActive && (
        <Badge variant="outline" className="mt-2 text-[10px]">
          Paused
        </Badge>
      )}
    </div>
  );
}
