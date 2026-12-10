"use client"
import { useMemo, useState } from 'react'
import { getGroupColumns } from '../components/group-columns'
import type {
  Group,
  GroupFilters,
  GroupSortField,
  GroupStatus,
} from '../types'
import { useGroups, useSubjectOptions } from './use-groups'
import { parseSortValue } from './utils'
import { useDisclosure } from '@/hooks/use-disclosure'

const INITIAL_FILTERS: GroupFilters = {
  page: 1,
  limit: 10,
  search: '',
  status: '',
  subjectId: '',
  sortBy: 'name',
  sortOrder: 'asc',
}

export function useGroupTable() {
  const [filters, setFilters] = useState<GroupFilters>(INITIAL_FILTERS)

  const createModal = useDisclosure()
  const viewModal = useDisclosure<Group>()
  const editModal = useDisclosure<Group>()
  const deleteModal = useDisclosure<Group>()

  const { data, isLoading } = useGroups(filters)
  const { data: subjects = [] } = useSubjectOptions()

  const columns = useMemo(
    () =>
      getGroupColumns({
        onView: viewModal.open,
        onEdit: editModal.open,
        onDelete: deleteModal.open,
      }),
    [viewModal.open, editModal.open, deleteModal.open]
  )

  const setSearch = (search: string) =>
    setFilters((prev) => ({ ...prev, search, page: 1 }))

  const setStatus = (value: string) =>
    setFilters((prev) => ({
      ...prev,
      status: value === 'ALL' ? '' : (value as GroupStatus),
      page: 1,
    }))

  const setSubjectId = (value: string) =>
    setFilters((prev) => ({
      ...prev,
      subjectId: value === 'ALL' ? '' : value,
      page: 1,
    }))

  const setSort = (value: string) => {
    const { sortBy, sortOrder } = parseSortValue<GroupSortField>(value)
    setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }))
  }

  const setPage = (page: number) =>
    setFilters((prev) => ({ ...prev, page }))

  const setLimit = (limit: number) =>
    setFilters((prev) => ({ ...prev, limit, page: 1 }))

  return {
    groups: data?.data ?? [],
    total: data?.total ?? 0,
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
  }
}