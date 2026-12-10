"use client";

import {
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  getTodayLocalDate,
  shiftDateString,
  useDailyAttendance,
} from "@/features/attendance/hooks/use-daily-attendance";
import { AttendanceSheet } from "@/features/attendance/components/attendance-sheet";
import { CreateExtraSessionModal } from "@/features/attendance/components/actions/create-session-modal";
import { DeleteSessionModal } from "@/features/attendance/components/actions/delete-session-modal";

function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

interface DailyRollCallProps {
  isAdmin: boolean;
  fixedGroupId?: string;
}

export function DailyRollCall({ isAdmin, fixedGroupId }: DailyRollCallProps) {
  const {
    date,
    groupId,
    teacherId,
    selectedSessionId,
    selectedKey,
    classes,
    isLoadingClasses,
    activeSession,
    isLoadingSession,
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
  } = useDailyAttendance(fixedGroupId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleDateChange(shiftDateString(date, -1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Input
              type="date"
              value={date}
              onChange={(e) => {
                if (e.target.value) handleDateChange(e.target.value);
              }}
              className="w-40"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleDateChange(shiftDateString(date, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleDateChange(getTodayLocalDate())}
            >
              Today
            </Button>
          </div>

          {!fixedGroupId && (
            <Select value={groupId} onValueChange={setGroupId}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="All groups" />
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

          {isAdmin && (
            <Select value={teacherId} onValueChange={setTeacherId}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="All teachers" />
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
          )}
        </div>

        <Button onClick={() => extraSessionModal.open()}>
          <Plus className="mr-2 h-4 w-4" />
          Extra Session
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {isLoadingClasses ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 w-full rounded-xl" />
            ))
          ) : classes.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No classes scheduled for {date}.
              </CardContent>
            </Card>
          ) : (
            classes.map((item) => {
              const isSelected =
                selectedKey === item.key ||
                (item.sessionId !== null &&
                  item.sessionId === selectedSessionId);
              const isMarked = item.summary.markedCount > 0;

              return (
                <Card
                  key={item.key}
                  onClick={() => handleSelectClass(item)}
                  className={cn(
                    "cursor-pointer transition-colors hover:bg-muted/40",
                    isSelected && "border-primary ring-1 ring-primary",
                  )}
                >
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{item.group.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.group.subjectName}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.source === "EXTRA" && (
                          <Badge variant="outline" className="text-[10px]">
                            Extra
                          </Badge>
                        )}
                        <Badge
                          variant={isMarked ? "default" : "secondary"}
                          className={cn(
                            isMarked && "bg-emerald-600 hover:bg-emerald-600",
                          )}
                        >
                          {isMarked
                            ? `${item.summary.presentCount + item.summary.lateCount}/${item.summary.totalStudents} Present`
                            : "Not Marked"}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatMinutes(item.startMinute)} –{" "}
                        {formatMinutes(item.endMinute)}
                      </span>
                      {item.room && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.room.name}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {item.summary.totalStudents} students
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Teacher: {item.teacher.firstName} {item.teacher.lastName}
                    </p>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        <div className="lg:col-span-8">
          {isLoadingSession ? (
            <Skeleton className="h-96 w-full rounded-xl" />
          ) : activeSession ? (
            <AttendanceSheet
              session={activeSession}
              onRequestDelete={(id) => deleteSessionModal.open(id)}
            />
          ) : (
            <Card>
              <CardContent className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                Select a class on the left to take or view attendance.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <CreateExtraSessionModal
        open={extraSessionModal.isOpen}
        onOpenChange={extraSessionModal.onOpenChange}
        defaultDate={date}
        defaultGroupId={fixedGroupId}
        isTeacherUser={!isAdmin}
        onCreated={(sessionId) => {
          setSelectedKey(`session:${sessionId}`);
          setSelectedSessionId(sessionId);
        }}
      />

      <DeleteSessionModal
        open={deleteSessionModal.isOpen}
        onOpenChange={deleteSessionModal.onOpenChange}
        sessionId={deleteSessionModal.data}
        onDeleted={() => {
          setSelectedSessionId(null);
          setSelectedKey(null);
        }}
      />
    </div>
  );
}
