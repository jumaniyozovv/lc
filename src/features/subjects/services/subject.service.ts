import api from '@/shared/lib/axios'
import { toSubjectPayload, type SubjectFormValues } from '../schema/subject.schema'
import type {
  PaginatedResponse,
  Subject,
  SubjectFilters,
} from '../types'
import { cleanQueryParams } from '@/features/groups/hooks/utils'

export async function getSubjects(
  filters: SubjectFilters
): Promise<PaginatedResponse<Subject>> {
  const response = await api.get<PaginatedResponse<Subject>>('/api/subjects', {
    params: cleanQueryParams(filters),
  })
  return response.data
}

export async function createSubject(values: SubjectFormValues): Promise<Subject> {
  const response = await api.post<Subject>(
    '/api/subjects',
    toSubjectPayload(values)
  )
  return response.data
}

export async function updateSubject(
  id: string,
  values: SubjectFormValues
): Promise<Subject> {
  const response = await api.patch<Subject>(
    `/api/subjects/${id}`,
    toSubjectPayload(values)
  )
  return response.data
}

export async function deleteSubject(id: string): Promise<void> {
  await api.delete(`/api/subjects/${id}`)
}