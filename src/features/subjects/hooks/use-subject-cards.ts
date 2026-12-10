import { useState } from 'react'
import { useDisclosure } from '@/hooks/use-disclosure'
import type {
  Subject,
  SubjectFilters,
  SubjectSortField,
} from '../types'
import { useSubjects } from './use-subjects'
import { parseSortValue } from '@/features/groups/hooks/utils'

const INITIAL_FILTERS: SubjectFilters = {
  page: 1,
  limit: 50,
  search: '',
  sortBy: 'name',
  sortOrder: 'asc',
}

export function useSubjectsCards() {
  const [filters, setFilters] = useState<SubjectFilters>(INITIAL_FILTERS)

  const createModal = useDisclosure()
  const editModal = useDisclosure<Subject>()
  const deleteModal = useDisclosure<Subject>()

  const { data, isLoading } = useSubjects(filters)

  const setSearch = (search: string) =>
    setFilters((prev) => ({ ...prev, search, page: 1 }))

  const setSort = (value: string) => {
    const { sortBy, sortOrder } = parseSortValue<SubjectSortField>(value)
    setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }))
  }

  return {
    subjects: data?.data ?? [],
    total: data?.total ?? 0,
    isLoading,
    filters,
    createModal,
    editModal,
    deleteModal,
    setSearch,
    setSort,
  }
}