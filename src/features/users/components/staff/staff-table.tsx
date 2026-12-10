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
import { useUsersTable } from '../../hooks/use-users-table'
import { CreateUserModal } from '../actions/create-user-modal'
import { DeleteUserModal } from '../actions/delete-user-modal'
import { EditUserModal } from '../actions/edit-user-modal'
import { UserFilters } from '../../types'
import { USER_ROLES } from '@/features/auth/types/auth'

export function StaffTable() {
  const INITIAL_FILTERS: UserFilters = {
    page: 1,
    limit: 10,
    search: '',
    role: USER_ROLES.STAFF,
    sortBy: 'firstName',
    sortOrder: 'asc',
  }
  const {
    users,
    total,
    isLoading,
    filters,
    columns,
    createModal,
    viewModal,
    editModal,
    deleteModal,
    setSearch,
    setRole,
    setSort,
    setPage,
    setLimit,
  } = useUsersTable(INITIAL_FILTERS)

  return (
    <>
      <DataTable
        data={users}
        columns={columns}
        total={total}
        page={filters.page}
        limit={filters.limit}
        isLoading={isLoading}
        emptyMessage="No users found."
        search={filters.search}
        searchPlaceholder="Search name or phone..."
        onRowClick={viewModal.open}
        onSearchChange={setSearch}
        onPageChange={setPage}
        onLimitChange={setLimit}
        toolbarChildren={
          <>
            <Select value={filters.role || 'ALL'} onValueChange={setRole}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Roles</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="TEACHER">Teacher</SelectItem>
                <SelectItem value="STAFF">Staff</SelectItem>
                <SelectItem value="STUDENT">Student</SelectItem>
              </SelectContent>
            </Select>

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
                <SelectItem value="role:asc">Role</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={() => createModal.open()}>
              <Plus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </>
        }
      />

      <CreateUserModal
        open={createModal.isOpen}
        onOpenChange={createModal.onOpenChange}
      />

      {/* <ViewUserModal
        user={viewModal.data}
        open={viewModal.isOpen}
        onOpenChange={viewModal.onOpenChange}
      /> */}

      <EditUserModal
        user={editModal.data}
        open={editModal.isOpen}
        onOpenChange={editModal.onOpenChange}
      />

      <DeleteUserModal
        user={deleteModal.data}
        open={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
      />
    </>
  )
}
