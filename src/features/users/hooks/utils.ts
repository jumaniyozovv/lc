export interface PaginationMeta {
  totalPages: number
  startItem: number
  endItem: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

export function getPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const safeLimit = Math.max(1, limit)
  const totalPages = Math.max(1, Math.ceil(total / safeLimit))
  const safePage = Math.min(Math.max(1, page), totalPages)

  return {
    totalPages,
    startItem: total === 0 ? 0 : (safePage - 1) * safeLimit + 1,
    endItem: Math.min(safePage * safeLimit, total),
    hasPrevPage: safePage > 1,
    hasNextPage: safePage < totalPages,
  }
}

export function parseSortValue<TField extends string>(
  value: string
): { sortBy: TField; sortOrder: 'asc' | 'desc' } {
  const [sortBy, sortOrder] = value.split(':') as [TField, 'asc' | 'desc']
  return { sortBy, sortOrder }
}

// Removes undefined, null, and '' so Axios sends clean query params
export function cleanQueryParams(params: object) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  )
}