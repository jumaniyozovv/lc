"use client"
import type { ColumnDef } from '@tanstack/react-table'
import type { DataTableFeatures } from '@/components/common/datatable/data-table'
import { Badge } from '@/components/ui/badge'
import type { StudentStatus, StudentUser } from '../types'
import { StudentRowActions } from './student-row-actions'

const statusVariant: Record<
  StudentStatus,
  'default' | 'secondary' | 'outline'
> = {
  ACTIVE: 'default',
  INACTIVE: 'secondary',
  GRADUATED: 'outline',
}

interface GetStudentColumnsParams {
  onView: (student: StudentUser) => void
  onEdit: (student: StudentUser) => void
  onDelete: (student: StudentUser) => void
}

export function getStudentColumns({
  onView,
  onEdit,
  onDelete,
}: GetStudentColumnsParams): ColumnDef<DataTableFeatures, StudentUser>[] {
  return [
    {
      accessorKey: 'firstName',
      header: 'Student',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">
            {row.original.firstName} {row.original.lastName}
          </p>
          {row.original.student?.email && (
            <p className="text-xs text-muted-foreground">
              {row.original.student.email}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
    },
    {
      id: 'guardian',
      header: 'Guardian',
      cell: ({ row }) => {
        const name = row.original.student?.guardianName
        const phone = row.original.student?.guardianPhone
        if (!name && !phone) {
          return <span className="text-muted-foreground">—</span>
        }
        return (
          <div className="text-sm">
            {name && <p className="font-medium">{name}</p>}
            {phone && <p className="text-xs text-muted-foreground">{phone}</p>}
          </div>
        )
      },
    },
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.student?.status ?? 'ACTIVE'
        return <Badge variant={statusVariant[status]}>{status}</Badge>
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Joined',
      cell: ({ row }) =>
        row.original.createdAt
          ? new Date(row.original.createdAt).toLocaleDateString()
          : '—',
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <StudentRowActions
          student={row.original}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
    },
  ]
}