"use client"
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
import { useDeleteSubject } from '../../hooks/use-subjects'
import type { Subject } from '../../types'

interface DeleteSubjectModalProps {
  subject: Subject | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteSubjectModal({
  subject,
  open,
  onOpenChange,
}: DeleteSubjectModalProps) {
  const { mutate: removeSubject, isPending, error, reset } = useDeleteSubject()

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
          <AlertDialogTitle>Delete subject?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete <strong>{subject?.name}</strong>.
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
              if (!subject) return
              removeSubject(subject.id, {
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