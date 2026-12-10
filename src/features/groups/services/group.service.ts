import api from '@/shared/lib/axios'
import type { GroupFormValues } from '../schema/group.schema'
import { toGroupPayload } from '../schema/group.schema'
import type {
  Group,
  GroupFilters,
  PaginatedResponse,
  SubjectOption,
  TeacherUserOption,
} from '../types'
import { cleanQueryParams } from '../hooks/utils'
import { USER_ROLES } from '@/features/auth/types/auth'

export async function getGroups(
  filters: GroupFilters
): Promise<PaginatedResponse<Group>> {
  const response = await api.get<PaginatedResponse<Group>>('/api/groups', {
    params: cleanQueryParams(filters),
  })
  return response.data
}

export async function getGroupById(id: string): Promise<Group> {
  const response = await api.get<Group>(`/api/groups/${id}`)
  return response.data
}

export async function createGroup(values: GroupFormValues): Promise<Group> {
  const response = await api.post<Group>('/api/groups', toGroupPayload(values))
  return response.data
}

export async function updateGroup(
  id: string,
  values: GroupFormValues
): Promise<Group> {
  const response = await api.patch<Group>(
    `/api/groups/${id}`,
    toGroupPayload(values)
  )
  return response.data
}

export async function deleteGroup(id: string): Promise<void> {
  await api.delete(`/api/groups/${id}`)
}

export async function getSubjectOptions(): Promise<SubjectOption[]> {
  const response = await api.get<PaginatedResponse<SubjectOption>>(
    '/api/subjects',
    { params: { page: 1, limit: 100 } }
  )
  return response.data.data
}

export async function getTeacherOptions(): Promise<TeacherUserOption[]> {
  const response = await api.get<PaginatedResponse<TeacherUserOption>>(
    '/api/users',
    { params: { role: USER_ROLES.TEACHER, page: 1, limit: 100 } }
  )
  return response.data.data.filter((u) => Boolean(u.teacher))
}
/**
 * 
 * 
 */