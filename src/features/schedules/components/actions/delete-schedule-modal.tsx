"use client"
// actions/delete-schedule-modal.tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useDeleteSchedule } from '../../hooks/use-schedule'
import { minutesToTime } from '../../hooks/utils'
import type { Schedule } from '../../types'

export function DeleteScheduleModal({
  schedule,
  open,
  onOpenChange,
}: {
  schedule: Schedule | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { mutate: removeSchedule, isPending } = useDeleteSchedule()

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete schedule slot?</AlertDialogTitle>
          <AlertDialogDescription>
            Remove <strong>{schedule?.group.name}</strong> on{' '}
            {schedule?.dayOfWeek} (
            {schedule &&
              `${minutesToTime(schedule.startMinute)}–${minutesToTime(schedule.endMinute)}`}
            )?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={(e) => {
              e.preventDefault()
              if (!schedule) return
              removeSchedule(schedule.id, { onSuccess: () => onOpenChange(false) })
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? 'Deleting...' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}