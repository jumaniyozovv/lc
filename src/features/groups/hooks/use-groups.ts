import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { GroupFormValues } from '../schema/group.schema'
import {
  createGroup,
  deleteGroup,
  getGroupById,
  getGroups,
  getSubjectOptions,
  getTeacherOptions,
  updateGroup,
} from '../services/group.service'
import type { GroupFilters } from '../types'

export const GROUPS_QUERY_KEY = 'groups'

export function useGroups(filters: GroupFilters) {
  return useQuery({
    queryKey: [GROUPS_QUERY_KEY, filters],
    queryFn: () => getGroups(filters),
    placeholderData: keepPreviousData,
  })
}

export function useSubjectOptions() {
  return useQuery({
    queryKey: ['subjects', 'options'],
    queryFn: getSubjectOptions,
  })
}

export function useTeacherOptions() {
  return useQuery({
    queryKey: ['teachers', 'options'],
    queryFn: getTeacherOptions,
  })
}

export function useGroup(id: string) {
  return useQuery({
    queryKey: [GROUPS_QUERY_KEY, id],
    queryFn: () => getGroupById(id),
    enabled: Boolean(id),
  })
}

export function useCreateGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [GROUPS_QUERY_KEY] })
    },
  })
}

export function useUpdateGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: GroupFormValues }) =>
      updateGroup(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [GROUPS_QUERY_KEY] })
    },
  })
}

export function useDeleteGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [GROUPS_QUERY_KEY] })
    },
  })
}