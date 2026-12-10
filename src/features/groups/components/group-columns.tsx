"use client"
import type { ColumnDef } from '@tanstack/react-table'
import type { DataTableFeatures } from '@/components/common/datatable/data-table'
import { Badge } from '@/components/ui/badge'
import type { Group, GroupStatus } from '../types'
import { GroupRowActions } from './row-actions'

const statusVariant: Record<GroupStatus, 'default' | 'secondary' | 'outline'> = {
  ACTIVE: 'default',
  INACTIVE: 'secondary',
  COMPLETED: 'outline',
}

interface GetGroupColumnsParams {
  onView: (group: Group) => void
  onEdit: (group: Group) => void
  onDelete: (group: Group) => void
}

export function getGroupColumns({
  onView,
  onEdit,
  onDelete,
}: GetGroupColumnsParams): ColumnDef<DataTableFeatures, Group>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Group',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          {row.original.code && (
            <p className="text-xs text-muted-foreground">{row.original.code}</p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'subject',
      header: 'Subject',
      cell: ({ row }) => row.original.subject.name,
    },
    {
      accessorKey: 'teacher',
      header: 'Teacher',
      cell: ({ row }) => {
        const teacher = row.original.teacher
        return teacher ? (
          <span>
            {teacher.user.firstName} {teacher.user.lastName}
          </span>
        ) : (
          <span className="text-muted-foreground">Unassigned</span>
        )
      },
    },
    {
      accessorKey: 'monthlyFee',
      header: 'Monthly Fee',
      cell: ({ row }) => row.original.monthlyFee.toLocaleString(),
    },
    {
      id: 'students',
      header: 'Students',
      cell: ({ row }) => row.original._count.enrollments,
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
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <GroupRowActions
          group={row.original}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
    },
  ]
}