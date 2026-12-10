export type GroupStatusType = 'ACTIVE' | 'INACTIVE' | 'COMPLETED'
export type GroupSortField = 'name' | 'monthlyFee' | 'status' | 'createdAt'
export type SortOrder = 'asc' | 'desc'

export interface GroupFilters {
  page?: number
  limit?: number
  search?: string
  status?: GroupStatusType
  subjectId?: string
  teacherId?: string
  sortBy?: GroupSortField
  sortOrder?: SortOrder
}

export interface CreateGroupInput {
  name: string
  code?: string | null
  description?: string | null
  status?: GroupStatusType
  monthlyFee: number
  subjectId: string
  teacherId?: string | null
}

export interface UpdateGroupInput {
  name?: string
  code?: string | null
  description?: string | null
  status?: GroupStatusType
  monthlyFee?: number
  subjectId?: string
  teacherId?: string | null
}

export interface GroupListItem {
  id: string
  name: string
  code: string | null
  description: string | null
  status: GroupStatusType
  monthlyFee: number
  subjectId: string
  teacherId: string | null
  subject: {
    id: string
    name: string
  }
  teacher: {
    id: string
    specialization: string | null
    user: {
      id: string
      firstName: string
      lastName: string
      phone: string
    }
  } | null
  _count: {
    enrollments: number
    schedules: number
  }
  createdAt: Date
  updatedAt: Date
}

export interface PaginatedGroupsResponse {
  data: GroupListItem[]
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