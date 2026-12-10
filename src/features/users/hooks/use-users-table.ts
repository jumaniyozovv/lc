"use client"
import { useMemo, useState } from 'react'
import { USER_ROLES, type User } from '@/features/auth/types/auth'
import { useDisclosure } from '@/hooks/use-disclosure'
import type { UserFilters, UserRole, UserSortField } from '../types'
import { useUsers } from './use-users'
import { parseSortValue } from './utils'
import { getUserColumns } from '../components/teachers/teacher-column'


export function useUsersTable(ufilters:UserFilters) {
  const [filters, setFilters] = useState<UserFilters>(ufilters)

  const createModal = useDisclosure()
  const viewModal = useDisclosure<User>()
  const editModal = useDisclosure<User>()
  const deleteModal = useDisclosure<User>()

  const { data, isLoading } = useUsers(filters)

  const columns = useMemo(
    () =>
      getUserColumns({
        onView: viewModal.open,
        onEdit: editModal.open,
        onDelete: deleteModal.open,
      }),
    [viewModal.open, editModal.open, deleteModal.open]
  )

  const setSearch = (search: string) =>
    setFilters((prev) => ({ ...prev, search, page: 1 }))

  const setRole = (value: string) =>
    setFilters((prev) => ({
      ...prev,
      role: value === 'ALL' ? '' : (value as UserRole),
      page: 1,
    }))

  const setSort = (value: string) => {
    const { sortBy, sortOrder } = parseSortValue<UserSortField>(value)
    setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }))
  }

  const setPage = (page: number) =>
    setFilters((prev) => ({ ...prev, page }))

  const setLimit = (limit: number) =>
    setFilters((prev) => ({ ...prev, limit, page: 1 }))

  return {
    users: data?.data ?? [],
    total: data?.total ?? 0,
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
  }
}