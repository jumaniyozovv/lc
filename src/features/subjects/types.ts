export type SubjectSortField = 'name' | 'createdAt'
export type SortOrder = 'asc' | 'desc'

export interface Subject {
  id: string
  name: string
  description: string | null
  _count: {
    groups: number
  }
  createdAt: string
  updatedAt: string
}

export interface SubjectFilters {
  page: number
  limit: number
  search?: string
  sortBy?: SubjectSortField
  sortOrder?: SortOrder
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
}