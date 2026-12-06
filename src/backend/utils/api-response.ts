// API response helper utilities
export const successResponse = (
  data: unknown,
  status = 200
): {
  success: boolean
  data: unknown
  statusCode: number
} => ({
  success: true,
  data,
  statusCode: status,
})

export const errorResponse = (
  message: string,
  status = 500,
  errors?: unknown
): {
  success: boolean
  message: string
  statusCode: number
  errors?: unknown
} => ({
  success: false,
  message,
  statusCode: status,
  errors,
})

export const validationErrorResponse = (
  errors: Record<string, string[]>
): {
  success: boolean
  message: string
  statusCode: number
  errors: Record<string, string[]>
} => ({
  success: false,
  message: 'Validation failed',
  statusCode: 422,
  errors,
})