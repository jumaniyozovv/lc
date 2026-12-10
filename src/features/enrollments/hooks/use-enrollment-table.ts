import { useMemo, useState } from 'react'
import { useDisclosure } from '@/hooks/use-disclosure'
import { getEnrollmentColumns } from '../components/enrollment-column'
import type {
  Enrollment,
  EnrollmentFilters,
  EnrollmentStatus,
} from '../types'
import { useEnrollments } from './use-enrollments'

export function useGroupEnrollmentsTable(groupId: string) {
  const [filters, setFilters] = useState<EnrollmentFilters>({
    page: 1,
    limit: 10,
    groupId,
    status: '',
    search: '',
    sortBy: 'enrolledAt',
    sortOrder: 'desc',
  })

  const enrollModal = useDisclosure()
  const editModal = useDisclosure<Enrollment>()
  const deleteModal = useDisclosure<Enrollment>()

  const { data, isLoading } = useEnrollments({ ...filters, groupId })

  const columns = useMemo(
    () =>
      getEnrollmentColumns({
        onEdit: editModal.open,
        onDelete: deleteModal.open,
      }),
    [editModal.open, deleteModal.open]
  )

  const setSearch = (search: string) =>
    setFilters((prev) => ({ ...prev, search, page: 1 }))

  const setStatus = (value: string) =>
    setFilters((prev) => ({
      ...prev,
      status: value === 'ALL' ? '' : (value as EnrollmentStatus),
      page: 1,
    }))

  const setPage = (page: number) =>
    setFilters((prev) => ({ ...prev, page }))

  const setLimit = (limit: number) =>
    setFilters((prev) => ({ ...prev, limit, page: 1 }))

  return {
    enrollments: data?.data ?? [],
    total: data?.total ?? 0,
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
  }
}