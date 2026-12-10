import { StaffPositionType, StudentStatusType } from "@/backend/types/user.types"

export type UserRole = 'ADMIN' | 'TEACHER' | 'STAFF' | 'STUDENT'
export type UserSortField = 'firstName' | 'lastName' | 'role' | 'createdAt'
export type SortOrder = 'asc' | 'desc'

export interface UserItem {
  id: string
  phone: string
  firstName: string
  lastName: string
  role: UserRole
  canLogin: boolean
  createdAt: string
}
export interface CreateUser {
  phone: string
  password?: string // Required for ADMIN and TEACHER, optional for STAFF and STUDENT
  firstName: string
  lastName: string
  role?: UserRole
  // Teacher fields
  specialization?: string
  qualification?: string
  // Staff fields
  position?: StaffPositionType
  // Student fields
  email?: string
  dateOfBirth?: Date | string
  address?: string
  status?: StudentStatusType
  guardianName?: string
  guardianPhone?: string
}

export interface UserFilters {
  page: number
  limit: number
  search?: string
  role?: UserRole | ''
  sortBy?: UserSortField
  sortOrder?: SortOrder
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
}

export interface ApiResponse<T> {
  success: boolean
  statusCode: number
  data?: T
  message?: string
  error?: string
}