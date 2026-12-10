export type EnrollmentStatusType = 'ACTIVE' | 'COMPLETED' | 'WITHDRAWN'
export type EnrollmentSortField = 'enrolledAt' | 'status'
export type SortOrder = 'asc' | 'desc'

export interface EnrollmentFilters {
  page?: number
  limit?: number
  groupId?: string
  studentId?: string
  status?: EnrollmentStatusType
  search?: string
  sortBy?: EnrollmentSortField
  sortOrder?: SortOrder
}

export interface CreateEnrollmentInput {
  studentId: string
  groupId: string
  monthlyFee?: number | null
}

export interface UpdateEnrollmentInput {
  status?: EnrollmentStatusType
  monthlyFee?: number | null
}

export interface EnrollmentItem {
  id: string
  studentId: string
  groupId: string
  status: EnrollmentStatusType
  enrolledAt: Date
  leftAt: Date | null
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

export interface PaginatedEnrollmentsResponse {
  data: EnrollmentItem[]
  total: number
}

export type ServiceResponse<T> =
  | { success: true; statusCode: number; data: T; message?: string }
  | { success: false; statusCode: number; error: string }