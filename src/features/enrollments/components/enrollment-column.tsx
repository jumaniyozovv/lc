// enrollment-columns.tsx
import type { ColumnDef } from '@tanstack/react-table'
import type { DataTableFeatures } from '@/components/common/datatable/data-table'
import { Badge } from '@/components/ui/badge'
import type { Enrollment, EnrollmentStatus } from '../types'
import { EnrollmentRowActions } from './row-actions'

const statusVariant: Record<
  EnrollmentStatus,
  'default' | 'secondary' | 'outline'
> = {
  ACTIVE: 'default',
  COMPLETED: 'outline',
  WITHDRAWN: 'secondary',
}

export function getEnrollmentColumns({
  onEdit,
  onDelete,
}: {
  onEdit: (enrollment: Enrollment) => void
  onDelete: (enrollment: Enrollment) => void
}): ColumnDef<DataTableFeatures, Enrollment>[] {
  return [
    {
      id: 'student',
      header: 'Student',
      cell: ({ row }) => {
        const user = row.original.student.user
        return (
          <div>
            <p className="font-medium">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{user.phone}</p>
          </div>
        )
      },
    },
    {
      id: 'fee',
      header: 'Monthly Fee',
      cell: ({ row }) => (
        <div>
          <span className="font-medium">
            {row.original.effectiveFee.toLocaleString()}
          </span>
          {row.original.monthlyFee !== null && (
            <span className="ml-1.5 text-xs text-muted-foreground">
              (custom)
            </span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={statusVariant[row.original.status]}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: 'enrolledAt',
      header: 'Enrolled',
      cell: ({ row }) =>
        new Date(row.original.enrolledAt).toLocaleDateString(),
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <EnrollmentRowActions
          enrollment={row.original}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
    },
  ]
}