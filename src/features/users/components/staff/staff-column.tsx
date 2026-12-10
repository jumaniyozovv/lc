import type { ColumnDef } from '@tanstack/react-table'
import type { DataTableFeatures } from '@/components/common/datatable/data-table'
import { Badge } from '@/components/ui/badge'
import type { User } from '@/features/auth/types/auth'
import { UserRowActions } from './row-actions'

interface GetUserColumnsParams {
  onView: (user: User) => void
  onEdit: (user: User) => void
  onDelete: (user: User) => void

}

export function getUserColumns({
  onView,
  onEdit,
  onDelete
}: GetUserColumnsParams): ColumnDef<DataTableFeatures, User>[] {
  return [
    {
      accessorKey: 'firstName',
      header: 'Full Name',
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.firstName} {row.original.lastName}
        </span>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
    },
    {
      accessorKey: 'specialization',
      header: 'Major',
      cell: ({ row }) => (
        <Badge variant="secondary">{row.original.teacher?.specialization}</Badge>
      ),
    },
  {
      accessorKey: 'qualification',
      header: 'Degree',
      cell: ({ row }) => (
        <Badge variant="secondary">{row.original.teacher?.qualification}</Badge>
      ),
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
        <UserRowActions
          user={row.original}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
    },
  ]
}