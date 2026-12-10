import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DataTableFeatures } from "@/components/common/datatable/data-table";
import type { SessionHistoryItem } from "@/features/attendance/types";

interface GetHistoryColumnsProps {
  onEdit: (item: SessionHistoryItem) => void;
  onDelete: (sessionId: string) => void;
}

export function getHistoryColumns({
  onEdit,
  onDelete,
}: GetHistoryColumnsProps): ColumnDef<DataTableFeatures, SessionHistoryItem>[] {
  return [
    {
      id: "dateTime",
      header: "Date & Time",
      cell: ({ row }) => {
        const start = new Date(row.original.startsAt);
        const end = new Date(row.original.endsAt);
        return (
          <div>
            <p className="font-medium">{start.toLocaleDateString()}</p>
            <p className="text-xs text-muted-foreground">
              {start.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              –{" "}
              {end.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        );
      },
    },
    {
      id: "group",
      header: "Group",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.group.name}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.group.subjectName}
          </p>
        </div>
      ),
    },
    {
      id: "teacher",
      header: "Teacher",
      cell: ({ row }) => (
        <span>
          {row.original.teacher.firstName} {row.original.teacher.lastName}
        </span>
      ),
    },
    {
      id: "breakdown",
      header: "Attendance",
      cell: ({ row }) => {
        const s = row.original.summary;
        return (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <Badge className="bg-emerald-600 hover:bg-emerald-600">
              P: {s.presentCount}
            </Badge>
            <Badge className="bg-amber-500 hover:bg-amber-500">
              L: {s.lateCount}
            </Badge>
            <Badge variant="destructive">A: {s.absentCount}</Badge>
            <Badge className="bg-sky-600 hover:bg-sky-600">
              E: {s.excusedCount}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "notes",
      header: "Notes",
      cell: ({ row }) => (
        <span className="line-clamp-1 max-w-48 text-xs text-muted-foreground">
          {row.original.notes || "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(row.original)}
          >
            <Pencil className="mr-1.5 h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => onDelete(row.original.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];
}
