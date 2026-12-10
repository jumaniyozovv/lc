import type { StudentStatus, User, UserRole } from '@/features/auth/types/auth'

export type StudentSortField = 'firstName' | 'lastName' | 'createdAt'
export type SortOrder = 'asc' | 'desc'

export interface StudentFilters {
  page: number
  limit: number
  role: UserRole // locked via fixedRole (default: 'STUDENT')
  search?: string
  sortBy?: StudentSortField
  sortOrder?: SortOrder
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
}

export type StudentUser = User
export type { StudentStatus }