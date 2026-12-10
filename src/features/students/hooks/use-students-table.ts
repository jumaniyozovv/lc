"use client"
import { useMemo, useState } from 'react'
import type { UserRole } from '@/features/auth/types/auth'
import { useDisclosure } from '@/hooks/use-disclosure'
import type {
  StudentFilters,
  StudentSortField,
  StudentUser,
} from '../types'
import { useStudents } from './use-students'
import { parseSortValue } from '@/features/groups/hooks/utils'
import { getStudentColumns } from '../components/student-columns'

export function useStudentsTable(fixedRole: UserRole = 'STUDENT') {
  const [filters, setFilters] = useState<StudentFilters>({
    page: 1,
    limit: 10,
    role: fixedRole,
    search: '',
    sortBy: 'firstName',
    sortOrder: 'asc',
  })

  const createModal = useDisclosure()
  const viewModal = useDisclosure<StudentUser>()
  const editModal = useDisclosure<StudentUser>()
  const deleteModal = useDisclosure<StudentUser>()

  const { data, isLoading } = useStudents({
    ...filters,
    role: fixedRole, // always enforced
  })

  const columns = useMemo(
    () =>
      getStudentColumns({
        onView: viewModal.open,
        onEdit: editModal.open,
        onDelete: deleteModal.open,
      }),
    [viewModal.open, editModal.open, deleteModal.open]
  )

  const setSearch = (search: string) =>
    setFilters((prev) => ({ ...prev, search, page: 1 }))

  const setSort = (value: string) => {
    const { sortBy, sortOrder } = parseSortValue<StudentSortField>(value)
    setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }))
  }

  const setPage = (page: number) =>
    setFilters((prev) => ({ ...prev, page }))

  const setLimit = (limit: number) =>
    setFilters((prev) => ({ ...prev, limit, page: 1 }))

  return {
    students: data?.data ?? [],
    total: data?.total ?? 0,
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
  }
}