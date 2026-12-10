import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import type { Group } from '../../types'

interface ViewGroupModalProps {
  group: Group | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ViewGroupModal({
  group,
  open,
  onOpenChange,
}: ViewGroupModalProps) {
  if (!group) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-115">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {group.name}
            <Badge variant="secondary">{group.status}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Code</span>
            <span className="font-medium">{group.code || '—'}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Subject</span>
            <span className="font-medium">{group.subject.name}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Teacher</span>
            <span className="font-medium">
              {group.teacher
                ? `${group.teacher.user.firstName} ${group.teacher.user.lastName}`
                : 'Unassigned'}
            </span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Monthly Fee</span>
            <span className="font-medium">
              {group.monthlyFee.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Enrolled Students</span>
            <span className="font-medium">{group._count.enrollments}</span>
          </div>
          {group.description && (
            <div className="pt-1">
              <p className="text-muted-foreground">Description</p>
              <p className="mt-1">{group.description}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}