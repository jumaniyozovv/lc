import api from '@/shared/lib/axios'
import type {
  EditEnrollmentFormValues,
  EnrollStudentFormValues,
} from '../schema/enrollment.schema'
import type {
  Enrollment,
  EnrollmentFilters,
  PaginatedResponse,
  StudentOption,
} from '../types'
import { cleanQueryParams } from '@/features/groups/hooks/utils'

export async function getEnrollments(
  filters: EnrollmentFilters
): Promise<PaginatedResponse<Enrollment>> {
  const response = await api.get<PaginatedResponse<Enrollment>>(
    '/api/enrollments',
    { params: cleanQueryParams(filters) }
  )
  return response.data
}

export async function enrollStudent(
  groupId: string,
  values: EnrollStudentFormValues
): Promise<Enrollment> {
  const response = await api.post<Enrollment>('/api/enrollments', {
    groupId,
    studentId: values.studentId,
    monthlyFee:
      values.monthlyFeeInput === '' ? null : Number(values.monthlyFeeInput),
  })
  return response.data
}

export async function updateEnrollment(
  id: string,
  values: EditEnrollmentFormValues
): Promise<Enrollment> {
  const response = await api.patch<Enrollment>(`/api/enrollments/${id}`, {
    status: values.status,
    monthlyFee:
      values.monthlyFeeInput === '' ? null : Number(values.monthlyFeeInput),
  })
  return response.data
}

export async function deleteEnrollment(id: string): Promise<void> {
  await api.delete(`/api/enrollments/${id}`)
}

export async function getStudentOptions(): Promise<StudentOption[]> {
  const response = await api.get<PaginatedResponse<StudentOption>>('/api/users', {
    params: { role: 'STUDENT', page: 1, limit: 100 },
  })
  return response.data.data.filter((u) => Boolean(u.student))
}