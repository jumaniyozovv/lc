import type { ReactNode } from 'react'
import { Eye, Pencil, Trash2 } from 'lucide-react'

interface TableActionsProps<TData> {
  row: TData
  onView?: (row: TData) => void
  onEdit?: (row: TData) => void
  onDelete?: (row: TData) => void
  children?: ReactNode // Optional extra custom action buttons
}

export function TableActions<TData>({
  row,
  onView,
  onEdit,
  onDelete,
  children,
}: TableActionsProps<TData>) {
  return (
    <div className="flex items-center justify-end gap-1">
      {children}

      {onView && (
        <button
          type="button"
          onClick={() => onView(row)}
          title="View"
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <Eye className="h-4 w-4" />
        </button>
      )}

      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(row)}
          title="Edit"
          className="rounded-md p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(row)}
          title="Delete"
          className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}