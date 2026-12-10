import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  EditEnrollmentFormValues,
  EnrollStudentFormValues,
} from '../schema/enrollment.schema'
import {
  deleteEnrollment,
  enrollStudent,
  getEnrollments,
  getStudentOptions,
  updateEnrollment,
} from '../service/enrollment.service'
import type { EnrollmentFilters } from '../types'

export const ENROLLMENTS_QUERY_KEY = 'enrollments'

export function useEnrollments(filters: EnrollmentFilters) {
  return useQuery({
    queryKey: [ENROLLMENTS_QUERY_KEY, filters],
    queryFn: () => getEnrollments(filters),
    placeholderData: keepPreviousData,
  })
}

export function useStudentOptions() {
  return useQuery({
    queryKey: ['students', 'options'],
    queryFn: getStudentOptions,
  })
}

export function useEnrollStudent(groupId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: EnrollStudentFormValues) =>
      enrollStudent(groupId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ENROLLMENTS_QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: ['groups'] })
    },
  })
}

export function useUpdateEnrollment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string
      values: EditEnrollmentFormValues
    }) => updateEnrollment(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ENROLLMENTS_QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: ['groups'] })
    },
  })
}

export function useDeleteEnrollment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteEnrollment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ENROLLMENTS_QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: ['groups'] })
    },
  })
}