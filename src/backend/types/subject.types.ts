export type SubjectSortField = 'name' | 'createdAt'
export type SortOrder = 'asc' | 'desc'

export interface SubjectFilters {
  page?: number
  limit?: number
  search?: string
  sortBy?: SubjectSortField
  sortOrder?: SortOrder
}

export interface CreateSubjectInput {
  name: string
  description?: string | null
}

export interface UpdateSubjectInput {
  name?: string
  description?: string | null
}

export interface SubjectItem {
  id: string
  name: string
  description: string | null
  _count: {
    groups: number
  }
  createdAt: Date
  updatedAt: Date
}

export interface PaginatedSubjectsResponse {
  data: SubjectItem[]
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