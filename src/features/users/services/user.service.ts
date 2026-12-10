import api from '@/shared/lib/axios'
import { cleanQueryParams } from '../hooks/utils'
import { CreateUser, PaginatedResponse, UserFilters } from '../types'
import { User } from '@/features/auth/types/auth'
import { UpdateUserInput } from '@/backend/types/user.types'

export async function getUsers(
  filters: UserFilters
): Promise<PaginatedResponse<User>> {
  const response = await api.get<PaginatedResponse<User>>('/api/users', {
    params: cleanQueryParams(filters),
  })
  return response.data
}

export async function getUserById(id: string): Promise<User> {
  const response = await api.get<User>(`/api/users/${id}`)
  return response.data
}

export async function createUser(payload: CreateUser): Promise<User> {
  const response = await api.post<User>('/api/users', payload)
  return response.data
}

export async function updateUser(
  id: string,
  payload: UpdateUserInput
): Promise<User> {
  const response = await api.patch<User>(`/api/users/${id}`, payload)
  return response.data
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/api/users/${id}`)
}