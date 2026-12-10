"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteSession } from "@/features/attendance/hooks/use-attendance";

interface DeleteSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId: string | null;
  onDeleted?: () => void;
}

export function DeleteSessionModal({
  open,
  onOpenChange,
  sessionId,
  onDeleted,
}: DeleteSessionModalProps) {
  const { mutateAsync: deleteSession, isPending } = useDeleteSession();

  const handleConfirm = async () => {
    if (!sessionId) return;
    await deleteSession(sessionId);
    onOpenChange(false);
    onDeleted?.();
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Lesson Session?</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove the lesson session and all attendance records
            recorded for it. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
