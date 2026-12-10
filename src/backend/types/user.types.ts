import type { User, UserRoleType } from './auth.types'

export type StaffPositionType =
  | 'CLEANER'
  | 'RECEPTIONIST'
  | 'ACCOUNTANT'
  | 'MANAGER'
  | 'OTHER'

export type StudentStatusType = 'ACTIVE' | 'INACTIVE' | 'GRADUATED'

export type UserSortField = 'firstName' | 'lastName' | 'role' | 'createdAt'
export type SortOrder = 'asc' | 'desc'

export interface UserFilters {
  page?: number
  limit?: number
  search?: string
  role?: UserRoleType
  loginAccessOnly?: boolean
  sortBy?: UserSortField
  sortOrder?: SortOrder
}

export interface CreateUserInput {
  phone: string
  password?: string // Required for ADMIN and TEACHER, optional for STAFF and STUDENT
  firstName: string
  lastName: string
  role?: UserRoleType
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

// export interface UpdateUserInput {
//   phone?: string
//   firstName?: string
//   lastName?: string
//   role?: UserRoleType
//   password?: string
//   specialization?: string
//   qualification?: string
//   email:string
//   dateOfBirth:string
//   address:string
//   status:StudentStatusType
//   guardianName:string
//   guardianPhone:string
//   position?: StaffPositionType
// }

export interface UpdateUserInput {
  phone?: string
  firstName?: string
  lastName?: string
  role?: UserRoleType
  password?: string
  // Teacher
  specialization?: string
  qualification?: string
  // Staff
  position?: StaffPositionType
  // Student
  email?: string
  dateOfBirth?: Date | string
  address?: string
  status?: StudentStatusType
  guardianName?: string
  guardianPhone?: string
}

export interface PaginatedUsersResponse {
  data: User[]
  total: number
}

export type ServiceResponse<T> =
  | {
      success: true
      statusCode: number
      data: T
      message?: string
    }
  | {
      success: false
      statusCode: number
      error: string
    }