// actions/remove-enrollment-modal.tsx
import axios from 'axios'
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
import { useDeleteEnrollment } from '../../hooks/use-enrollments'
import type { Enrollment } from '../../types'

export function RemoveEnrollmentModal({
  enrollment,
  open,
  onOpenChange,
}: {
  enrollment: Enrollment | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const {
    mutate: removeEnrollment,
    isPending,
    error,
    reset,
  } = useDeleteEnrollment()

  const apiError = axios.isAxiosError(error)
    ? (error.response?.data?.error ?? error.message)
    : error?.message

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) reset()
        onOpenChange(nextOpen)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove student from group?</AlertDialogTitle>
          <AlertDialogDescription>
            Remove{' '}
            <strong>
              {enrollment?.student.user.firstName}{' '}
              {enrollment?.student.user.lastName}
            </strong>{' '}
            from this group.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {apiError && (
          <p className="text-sm font-medium text-destructive">{apiError}</p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={(e) => {
              e.preventDefault()
              if (!enrollment) return
              removeEnrollment(enrollment.id, {
                onSuccess: () => onOpenChange(false),
              })
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? 'Removing...' : 'Remove'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}