export type UserRole = 'ADMIN' | 'TEACHER' | 'STAFF' | 'STUDENT'

export const USER_ROLES = {
  ADMIN: 'ADMIN',
  TEACHER: 'TEACHER',
  STAFF: 'STAFF',
  STUDENT: 'STUDENT',
} as const

export type StaffPosition =
  | 'CLEANER'
  | 'RECEPTIONIST'
  | 'ACCOUNTANT'
  | 'MANAGER'
  | 'OTHER'

export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED'

export interface TeacherProfile {
  id: string
  userId: string
  specialization: string | null
  qualification: string | null
}

export interface StaffProfile {
  id: string
  userId: string
  position: StaffPosition
}

export interface StudentProfile {
  id: string
  userId: string
  email: string | null
  status: StudentStatus
  guardianName: string | null
  guardianPhone: string | null
}

export interface User {
  id: string
  phone: string
  firstName: string
  lastName: string
  role: UserRole
  dateOfBirth?: string | null
  address?: string | null
  teacher?: TeacherProfile | null
  staff?: StaffProfile | null
  student?: StudentProfile | null
  createdAt?: string
  updatedAt?: string
}

export type UserSession = User

export interface LoginCredentials {
  phone: string
  password: string
}

export interface RegisterCredentials {
  phone: string
  password: string
  firstName: string
  lastName: string
  role?: UserRole
}

export interface AuthResponse {
  success: boolean
  user?: User
  error?: string
}

export interface AuthContextValue {
  user: UserSession | null
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}