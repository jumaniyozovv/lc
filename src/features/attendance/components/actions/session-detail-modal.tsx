"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useSessionDetail } from "@/features/attendance/hooks/use-attendance";
import { AttendanceSheet } from "@/features/attendance/components/attendance-sheet";

interface SessionDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId: string | null;
  onRequestDelete?: (sessionId: string) => void;
}

export function SessionDetailModal({
  open,
  onOpenChange,
  sessionId,
  onRequestDelete,
}: SessionDetailModalProps) {
  const { data: session, isLoading } = useSessionDetail(
    open ? sessionId : null,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Edit Session Attendance</DialogTitle>
        </DialogHeader>

        {isLoading || !session ? (
          <Skeleton className="h-72 w-full rounded-lg" />
        ) : (
          <AttendanceSheet
            session={session}
            onRequestDelete={(id) => {
              onOpenChange(false);
              onRequestDelete?.(id);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
