"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCheck, Save, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useSaveAttendance } from "@/features/attendance/hooks/use-attendance";
import type {
  AttendanceStatusType,
  SessionDetailData,
} from "@/features/attendance/types";

interface DraftEntry {
  status: AttendanceStatusType | null;
  note: string;
}

const STATUS_BUTTONS: Array<{
  value: AttendanceStatusType;
  label: string;
  activeClass: string;
}> = [
  {
    value: "PRESENT",
    label: "Present",
    activeClass:
      "bg-emerald-600 text-white hover:bg-emerald-600 border-emerald-600",
  },
  {
    value: "LATE",
    label: "Late",
    activeClass: "bg-amber-500 text-white hover:bg-amber-500 border-amber-500",
  },
  {
    value: "ABSENT",
    label: "Absent",
    activeClass:
      "bg-destructive text-destructive-foreground hover:bg-destructive border-destructive",
  },
  {
    value: "EXCUSED",
    label: "Excused",
    activeClass: "bg-sky-600 text-white hover:bg-sky-600 border-sky-600",
  },
];

interface AttendanceSheetProps {
  session: SessionDetailData;
  onRequestDelete?: (sessionId: string) => void;
}

function formatTimeRange(startsAt: string, endsAt: string) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const fmt = (d: Date) =>
    d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return `${start.toLocaleDateString()} • ${fmt(start)} – ${fmt(end)}`;
}

export function AttendanceSheet({
  session,
  onRequestDelete,
}: AttendanceSheetProps) {
  const { mutateAsync: saveAttendance, isPending } = useSaveAttendance();
  const [notes, setNotes] = useState(session.notes ?? "");
  const [draft, setDraft] = useState<Record<string, DraftEntry>>({});

  useEffect(() => {
    setNotes(session.notes ?? "");
    const initial: Record<string, DraftEntry> = {};
    for (const student of session.students) {
      initial[student.studentId] = {
        status: student.attendance?.status ?? null,
        note: student.attendance?.note ?? "",
      };
    }
    setDraft(initial);
  }, [session]);

  const counts = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let excused = 0;
    let marked = 0;

    for (const student of session.students) {
      const st = draft[student.studentId]?.status;
      if (!st) continue;
      marked += 1;
      if (st === "PRESENT") present += 1;
      else if (st === "LATE") late += 1;
      else if (st === "ABSENT") absent += 1;
      else if (st === "EXCUSED") excused += 1;
    }

    return {
      total: session.students.length,
      marked,
      present,
      late,
      absent,
      excused,
    };
  }, [draft, session.students]);

  const handleSetStatus = (studentId: string, status: AttendanceStatusType) => {
    setDraft((prev) => ({
      ...prev,
      [studentId]: {
        status,
        note: prev[studentId]?.note ?? "",
      },
    }));
  };

  const handleSetNote = (studentId: string, note: string) => {
    setDraft((prev) => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status ?? null,
        note,
      },
    }));
  };

  const handleMarkAllPresent = () => {
    setDraft((prev) => {
      const next = { ...prev };
      for (const student of session.students) {
        next[student.studentId] = {
          status: "PRESENT",
          note: prev[student.studentId]?.note ?? "",
        };
      }
      return next;
    });
  };

  const handleSave = async () => {
    const records = session.students
      .map((student) => {
        const entry = draft[student.studentId];
        if (!entry?.status) return null;
        return {
          studentId: student.studentId,
          status: entry.status,
          note: entry.note || null,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    await saveAttendance({
      sessionId: session.id,
      payload: {
        notes: notes || null,
        records,
      },
    });
  };

  return (
    <Card>
      <CardHeader className="space-y-3 border-b pb-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">
              {session.group.name}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                ({session.group.subjectName})
              </span>
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatTimeRange(session.startsAt, session.endsAt)} • Teacher:{" "}
              {session.teacher.firstName} {session.teacher.lastName}
              {session.room ? ` • Room: ${session.room.name}` : ""}
            </p>
          </div>

          {onRequestDelete && (
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => onRequestDelete(session.id)}
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Delete Session
            </Button>
          )}
        </div>

        <Textarea
          rows={2}
          placeholder="Lesson topic or general session notes (optional)..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline">
              Marked: {counts.marked}/{counts.total}
            </Badge>
            <Badge className="bg-emerald-600 hover:bg-emerald-600">
              Present: {counts.present}
            </Badge>
            <Badge className="bg-amber-500 hover:bg-amber-500">
              Late: {counts.late}
            </Badge>
            <Badge variant="destructive">Absent: {counts.absent}</Badge>
            <Badge className="bg-sky-600 hover:bg-sky-600">
              Excused: {counts.excused}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleMarkAllPresent}
              disabled={session.students.length === 0 || isPending}
            >
              <CheckCheck className="mr-1.5 h-4 w-4" />
              Mark All Present
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              disabled={counts.marked === 0 || isPending}
            >
              <Save className="mr-1.5 h-4 w-4" />
              {isPending ? "Saving..." : "Save Attendance"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {session.students.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No active students enrolled in this group.
          </p>
        ) : (
          <div className="divide-y">
            {session.students.map((student) => {
              const entry = draft[student.studentId] ?? {
                status: null,
                note: "",
              };

              return (
                <div
                  key={student.studentId}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">
                        {student.firstName} {student.lastName}
                      </p>
                      {student.enrollmentStatus !== "ACTIVE" && (
                        <Badge variant="secondary" className="text-[10px]">
                          {student.enrollmentStatus}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {student.phone}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:items-end">
                    <div className="flex flex-wrap gap-1.5">
                      {STATUS_BUTTONS.map((btn) => {
                        const isSelected = entry.status === btn.value;
                        return (
                          <Button
                            key={btn.value}
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleSetStatus(student.studentId, btn.value)
                            }
                            className={cn(
                              "h-8 px-2.5 text-xs",
                              isSelected && btn.activeClass,
                            )}
                          >
                            {btn.label}
                          </Button>
                        );
                      })}
                    </div>

                    <Input
                      placeholder="Optional note..."
                      value={entry.note}
                      onChange={(e) =>
                        handleSetNote(student.studentId, e.target.value)
                      }
                      className="h-8 text-xs sm:w-64"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
