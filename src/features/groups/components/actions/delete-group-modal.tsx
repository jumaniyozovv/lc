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
import { useDeleteGroup } from '../../hooks/use-groups'
import type { Group } from '../../types'

interface DeleteGroupModalProps {
  group: Group | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteGroupModal({
  group,
  open,
  onOpenChange,
}: DeleteGroupModalProps) {
  const { mutate: removeGroup, isPending, error, reset } = useDeleteGroup()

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
          <AlertDialogTitle>Delete group?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete <strong>{group?.name}</strong>.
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
              if (!group) return
              removeGroup(group.id, {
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