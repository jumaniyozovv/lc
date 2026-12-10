"use client"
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
import { useGroupTable } from '../hooks/use-group-table'
import { CreateGroupModal } from './actions/create-group-modal'
import { EditGroupModal } from './actions/edit-group-modal'
import { DeleteGroupModal } from './actions/delete-group-modal'
import { ViewGroupModal } from './actions/view-group-modal'
import { useRouter } from 'next/navigation'

export function GroupsTable() {
  const router = useRouter()
  const {
    groups,
    total,
    subjects,
    isLoading,
    filters,
    columns,
    createModal,
    viewModal,
    editModal,
    deleteModal,
    setSearch,
    setStatus,
    setSubjectId,
    setSort,
    setPage,
    setLimit,
  } = useGroupTable()

  return (
    <>
      <DataTable
        data={groups}
        columns={columns}
        total={total}
        page={filters.page}
        limit={filters.limit}
        isLoading={isLoading}
        emptyMessage="No groups found."
        search={filters.search}
        searchPlaceholder="Search group name, code, or subject..."
        onRowClick={(group)=>router.push(`/groups/${group.id}`)}
        onSearchChange={setSearch}
        onPageChange={setPage}
        onLimitChange={setLimit}
        toolbarChildren={
          <>
            <Select value={filters.status || 'ALL'} onValueChange={setStatus}>
              <SelectTrigger className="w-35">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.subjectId || 'ALL'}
              onValueChange={setSubjectId}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Subjects</SelectItem>
                {subjects.map((subject) => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={`${filters.sortBy ?? 'name'}:${filters.sortOrder ?? 'asc'}`}
              onValueChange={setSort}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name:asc">Name (A–Z)</SelectItem>
                <SelectItem value="name:desc">Name (Z–A)</SelectItem>
                <SelectItem value="monthlyFee:desc">Fee (High–Low)</SelectItem>
                <SelectItem value="monthlyFee:asc">Fee (Low–High)</SelectItem>
                <SelectItem value="createdAt:desc">Newest first</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={() => createModal.open()}>
              <Plus className="mr-2 h-4 w-4" />
              Add Group
            </Button>
          </>
        }
      />

      <CreateGroupModal
        open={createModal.isOpen}
        onOpenChange={createModal.onOpenChange}
      />

      <ViewGroupModal
        group={viewModal.data}
        open={viewModal.isOpen}
        onOpenChange={viewModal.onOpenChange}
      />

      <EditGroupModal
        group={editModal.data}
        open={editModal.isOpen}
        onOpenChange={editModal.onOpenChange}
      />

      <DeleteGroupModal
        group={deleteModal.data}
        open={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
      />
    </>
  )
}