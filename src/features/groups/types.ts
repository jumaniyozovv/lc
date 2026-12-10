export type GroupStatus = 'ACTIVE' | 'INACTIVE' | 'COMPLETED'
export type GroupSortField = 'name' | 'monthlyFee' | 'status' | 'createdAt'
export type SortOrder = 'asc' | 'desc'

export interface Group {
  id: string
  name: string
  code: string | null
  description: string | null
  status: GroupStatus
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
  createdAt: string
  updatedAt: string
}

export interface GroupFilters {
  page: number
  limit: number
  search?: string
  status?: GroupStatus | ''
  subjectId?: string
  teacherId?: string
  sortBy?: GroupSortField
  sortOrder?: SortOrder
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
}

export interface SubjectOption {
  id: string
  name: string
}

export interface TeacherUserOption {
  id: string
  firstName: string
  lastName: string
  teacher: {
    id: string
    specialization: string | null
  } | null
}