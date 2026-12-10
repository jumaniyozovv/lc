import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { SubjectFormValues } from '../schema/subject.schema'
import {
  createSubject,
  deleteSubject,
  getSubjects,
  updateSubject,
} from '../services/subject.service'
import type { SubjectFilters } from '../types'

export const SUBJECTS_QUERY_KEY = 'subjects'

export function useSubjects(filters: SubjectFilters) {
  return useQuery({
    queryKey: [SUBJECTS_QUERY_KEY, filters],
    queryFn: () => getSubjects(filters),
    placeholderData: keepPreviousData,
  })
}

export function useCreateSubject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createSubject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SUBJECTS_QUERY_KEY] })
    },
  })
}

export function useUpdateSubject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: SubjectFormValues }) =>
      updateSubject(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SUBJECTS_QUERY_KEY] })
    },
  })
}

export function useDeleteSubject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteSubject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SUBJECTS_QUERY_KEY] })
    },
  })
}