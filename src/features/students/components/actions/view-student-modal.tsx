"use cliet"
// actions/view-student-modal.tsx
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { StudentUser } from '../../types'

interface ViewStudentModalProps {
  student: StudentUser | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ViewStudentModal({
  student,
  open,
  onOpenChange,
}: ViewStudentModalProps) {
  if (!student) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-115">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {student.firstName} {student.lastName}
            <Badge variant="secondary">
              {student.student?.status ?? 'ACTIVE'}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Phone</span>
            <span className="font-medium">{student.phone}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Email</span>
            <span className="font-medium">{student.student?.email || '—'}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Date of Birth</span>
            <span className="font-medium">
              {student.dateOfBirth
                ? new Date(student.dateOfBirth).toLocaleDateString()
                : '—'}
            </span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Address</span>
            <span className="font-medium">{student.address || '—'}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Guardian Name</span>
            <span className="font-medium">
              {student.student?.guardianName || '—'}
            </span>
          </div>
          <div className="flex justify-between pb-1">
            <span className="text-muted-foreground">Guardian Phone</span>
            <span className="font-medium">
              {student.student?.guardianPhone || '—'}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}