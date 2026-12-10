"use client"
// actions/delete-student-modal.tsx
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
import { useDeleteStudent } from '../../hooks/use-students'
import type { StudentUser } from '../../types'

interface DeleteStudentModalProps {
  student: StudentUser | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteStudentModal({
  student,
  open,
  onOpenChange,
}: DeleteStudentModalProps) {
  const { mutate: removeStudent, isPending, error, reset } = useDeleteStudent()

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
          <AlertDialogTitle>Delete student?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete{' '}
            <strong>
              {student?.firstName} {student?.lastName}
            </strong>
            .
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
              if (!student) return
              removeStudent(student.id, {
                onSuccess: () => onOpenChange(false),
              })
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