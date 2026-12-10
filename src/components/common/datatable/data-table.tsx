import type { ReactNode } from 'react'
import {
  columnVisibilityFeature,
  flexRender,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { TableToolbar } from './table-toolbar'
import { TablePagination } from './table-pagination'
import { cn } from '@/lib/utils'

export const dataTableFeatures = tableFeatures({columnVisibilityFeature})
export type DataTableFeatures = typeof dataTableFeatures

interface DataTableProps<TData extends RowData> {
  data: TData[]
  columns: ColumnDef<DataTableFeatures, TData>[]
  total: number
  page: number
  limit: number
  onPageChange: (page: number) => void
  onLimitChange?: (limit: number) => void
  onRowClick?: (row: TData) => void // Optional row click
  isLoading?: boolean
  emptyMessage?: string
  search?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  toolbarChildren?: ReactNode
}

export function DataTable<TData extends RowData>({
  data,
  columns,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onRowClick,
  isLoading = false,
  emptyMessage = 'No records found.',
  search,
  onSearchChange,
  searchPlaceholder,
  toolbarChildren,
}: DataTableProps<TData>) {
  const table = useTable<DataTableFeatures,TData>({
    features: dataTableFeatures,
    data,
    columns,
  })

  return (
    <div className="space-y-4">
      {(onSearchChange || toolbarChildren) && (
        <TableToolbar
          search={search}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
        >
          {toolbarChildren}
        </TableToolbar>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: limit }).map((_, rowIdx) => (
                <TableRow key={`skeleton-${rowIdx}`}>
                  {columns.map((_, colIdx) => (
                    <TableCell key={`skeleton-${rowIdx}-${colIdx}`}>
                      <Skeleton className="h-4 w-3/4" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} onClick={()=>onRowClick?.(row.original)} className={cn(
                      onRowClick && 'cursor-pointer hover:bg-muted/50')}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TablePagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    </div>
  )
}