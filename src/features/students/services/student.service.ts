import api from '@/shared/lib/axios'
import {
  toStudentPayload,
  type StudentFormValues,
} from '../schema/student.schema'
import type {
  PaginatedResponse,
  StudentFilters,
  StudentUser,
} from '../types'
import { cleanQueryParams } from '@/features/groups/hooks/utils'

export async function getStudents(
  filters: StudentFilters
): Promise<PaginatedResponse<StudentUser>> {
  const response = await api.get<PaginatedResponse<StudentUser>>('/api/users', {
    params: cleanQueryParams(filters),
  })
  return response.data
}

export async function createStudent(
  values: StudentFormValues
): Promise<StudentUser> {
  const response = await api.post<StudentUser>(
    '/api/users',
    toStudentPayload(values, 'STUDENT')
  )
  return response.data
}

export async function updateStudent(
  id: string,
  values: StudentFormValues
): Promise<StudentUser> {
  const response = await api.patch<StudentUser>(
    `/api/users/${id}`,
    toStudentPayload(values, 'STUDENT')
  )
  return response.data
}

export async function deleteStudent(id: string): Promise<void> {
  await api.delete(`/api/users/${id}`)
}