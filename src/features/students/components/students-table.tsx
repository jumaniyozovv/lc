"use client"
import { Plus } from 'lucide-react'
import type { UserRole } from '@/features/auth/types/auth'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DataTable } from '@/components/common/datatable/data-table'
import { useStudentsTable } from '../hooks/use-students-table'
import { CreateStudentModal } from './actions/create-student-modal'
import { DeleteStudentModal } from './actions/delete-student-modal'
import { EditStudentModal } from './actions/edit-student-modal'
import { ViewStudentModal } from './actions/view-student-modal'

interface StudentsTableProps {
  fixedRole?: UserRole
}

export function StudentsTable({ fixedRole = 'STUDENT' }: StudentsTableProps) {
  const {
    students,
    total,
    isLoading,
    filters,
    columns,
    createModal,
    viewModal,
    editModal,
    deleteModal,
    setSearch,
    setSort,
    setPage,
    setLimit,
  } = useStudentsTable(fixedRole)

  return (
    <>
      <DataTable
        data={students}
        columns={columns}
        total={total}
        page={filters.page}
        limit={filters.limit}
        isLoading={isLoading}
        emptyMessage="No students found."
        search={filters.search}
        searchPlaceholder="Search student name or phone..."
        onRowClick={viewModal.open}
        onSearchChange={setSearch}
        onPageChange={setPage}
        onLimitChange={setLimit}
        toolbarChildren={
          <>
            <Select
              value={`${filters.sortBy ?? 'firstName'}:${filters.sortOrder ?? 'asc'}`}
              onValueChange={setSort}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="firstName:asc">Name (A–Z)</SelectItem>
                <SelectItem value="firstName:desc">Name (Z–A)</SelectItem>
                <SelectItem value="createdAt:desc">Newest first</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={() => createModal.open()}>
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
          </>
        }
      />

      <CreateStudentModal
        open={createModal.isOpen}
        onOpenChange={createModal.onOpenChange}
      />

      <ViewStudentModal
        student={viewModal.data}
        open={viewModal.isOpen}
        onOpenChange={viewModal.onOpenChange}
      />

      <EditStudentModal
        student={editModal.data}
        open={editModal.isOpen}
        onOpenChange={editModal.onOpenChange}
      />

      <DeleteStudentModal
        student={deleteModal.data}
        open={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
      />
    </>
  )
}