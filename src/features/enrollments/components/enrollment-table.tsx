import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DataTable } from '@/components/common/datatable/data-table'
import { EnrollStudentModal } from './actions/enroll-student-modal'
import { RemoveEnrollmentModal } from './actions/remove-enrollment-modal'
import { useGroupEnrollmentsTable } from '../hooks/use-enrollment-table'
import { EditEnrollmentModal } from './actions/edit-enroll-modal'

export function GroupEnrollmentsTable({
  groupId,
  groupMonthlyFee,
}: {
  groupId: string
  groupMonthlyFee: number
}) {
  const {
    enrollments,
    total,
    isLoading,
    filters,
    columns,
    enrollModal,
    editModal,
    deleteModal,
    setSearch,
    setStatus,
    setPage,
    setLimit,
  } = useGroupEnrollmentsTable(groupId)

  return (
    <>
      <DataTable
        data={enrollments}
        columns={columns}
        total={total}
        page={filters.page}
        limit={filters.limit}
        isLoading={isLoading}
        emptyMessage="No students enrolled in this group yet."
        search={filters.search}
        searchPlaceholder="Search student name or phone..."
        onSearchChange={setSearch}
        onPageChange={setPage}
        onLimitChange={setLimit}
        toolbarChildren={
          <>
            <Select value={filters.status || 'ALL'} onValueChange={setStatus}>
              <SelectTrigger className="w-37.5">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="WITHDRAWN">Withdrawn</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={() => enrollModal.open()}>
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
          </>
        }
      />

      <EnrollStudentModal
        groupId={groupId}
        groupMonthlyFee={groupMonthlyFee}
        open={enrollModal.isOpen}
        onOpenChange={enrollModal.onOpenChange}
      />

      <EditEnrollmentModal
        enrollment={editModal.data}
        open={editModal.isOpen}
        onOpenChange={editModal.onOpenChange}
      />

      <RemoveEnrollmentModal
        enrollment={deleteModal.data}
        open={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
      />
    </>
  )
}