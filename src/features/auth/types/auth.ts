export interface User {
  id: string
  phone: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'TEACHER'
}

export interface AuthResponse {
  success: boolean
  user?: User
  error?: string
}