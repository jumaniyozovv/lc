import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { StudentFormValues } from '../schema/student.schema'
import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from '../services/student.service'
import type { StudentFilters } from '../types'

export const STUDENTS_QUERY_KEY = 'students'

export function useStudents(filters: StudentFilters) {
  return useQuery({
    queryKey: [STUDENTS_QUERY_KEY, filters],
    queryFn: () => getStudents(filters),
    placeholderData: keepPreviousData,
  })
}

export function useCreateStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STUDENTS_QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export function useUpdateStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: StudentFormValues }) =>
      updateStudent(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STUDENTS_QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export function useDeleteStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STUDENTS_QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}