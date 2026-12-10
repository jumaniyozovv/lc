"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  DashboardLessonItem,
  LessonLiveStatus,
} from "@/features/dashboard/types";

function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function getLiveBadge(status: LessonLiveStatus) {
  switch (status) {
    case "ONGOING":
      return (
        <Badge className="bg-emerald-600 hover:bg-emerald-600">Ongoing</Badge>
      );
    case "UPCOMING":
      return <Badge variant="secondary">Upcoming</Badge>;
    case "COMPLETED":
    default:
      return <Badge variant="outline">Finished</Badge>;
  }
}

interface TodayLessonsCardProps {
  lessons: DashboardLessonItem[];
  todayDate: string;
}

export function TodayLessonsCard({
  lessons,
  todayDate,
}: TodayLessonsCardProps) {
  const [filter, setFilter] = useState<"ALL" | LessonLiveStatus>("ALL");

  const filtered =
    filter === "ALL" ? lessons : lessons.filter((l) => l.liveStatus === filter);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Today&apos;s Lessons ({todayDate})</CardTitle>
          <CardDescription>
            Live schedule status and attendance progress
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-md border p-0.5">
          {(
            [
              { key: "ALL", label: "All" },
              { key: "ONGOING", label: "Ongoing" },
              { key: "UPCOMING", label: "Upcoming" },
              { key: "COMPLETED", label: "Finished" },
            ] as const
          ).map((tab) => (
            <Button
              key={tab.key}
              type="button"
              size="sm"
              variant={filter === tab.key ? "secondary" : "ghost"}
              className="h-7 px-2.5 text-xs"
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No lessons match this filter today.
          </p>
        ) : (
          <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
            {filtered.map((lesson) => {
              const isMarked = lesson.summary.markedCount > 0;
              return (
                <div
                  key={lesson.key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{lesson.group.name}</span>
                      {getLiveBadge(lesson.liveStatus)}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatMinutes(lesson.startMinute)} –{" "}
                        {formatMinutes(lesson.endMinute)}
                      </span>
                      {lesson.room && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {lesson.room.name}
                        </span>
                      )}
                      <span>
                        {lesson.teacher.firstName} {lesson.teacher.lastName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant={isMarked ? "outline" : "secondary"}>
                      {isMarked
                        ? `${lesson.summary.presentCount + lesson.summary.lateCount}/${lesson.summary.totalStudents} Present`
                        : "Not Marked"}
                    </Badge>
                    <Button asChild size="sm" variant="ghost">
                      <Link href="/attendance">
                        Roll Call <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                    </Button>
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
