export type EnrollmentStatus = 'ACTIVE' | 'COMPLETED' | 'WITHDRAWN'
export type EnrollmentSortField = 'enrolledAt' | 'status'
export type SortOrder = 'asc' | 'desc'

export interface Enrollment {
  id: string
  studentId: string
  groupId: string
  status: EnrollmentStatus
  enrolledAt: string
  leftAt: string | null
  monthlyFee: number | null
  effectiveFee: number
  student: {
    id: string
    status: string
    guardianName: string | null
    guardianPhone: string | null
    user: {
      id: string
      firstName: string
      lastName: string
      phone: string
    }
  }
  group: {
    id: string
    name: string
    monthlyFee: number
  }
  _count: {
    payments: number
  }
}

export interface EnrollmentFilters {
  page: number
  limit: number
  groupId: string
  status?: EnrollmentStatus | ''
  search?: string
  sortBy?: EnrollmentSortField
  sortOrder?: SortOrder
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
}

export interface StudentOption {
  id: string
  firstName: string
  lastName: string
  phone: string
  student: {
    id: string
    status: string
  } | null
}