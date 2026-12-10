export type UserRoleType = 'ADMIN' | 'TEACHER' | 'STAFF' | 'STUDENT'

export interface User {
  id: string
  phone: string
  firstName: string
  lastName: string
  role: UserRoleType
  createdAt?: Date
  updatedAt?: Date
}

export interface TokenPayload {
  userId: string
  role: UserRoleType
  phone: string
}

export interface Tokens {
  accessToken: string
  refreshToken: string
}

export interface LoginCredentials {
  phone: string
  password: string
}

export interface RegisterCredentials {
  phone: string
  password: string
  firstName: string
  lastName: string
  role?: UserRoleType
}

export interface RefreshTokenInput {
  refreshToken: string
}

export interface LogoutInput {
  userId: string
}

export interface AuthResult {
  user: User
  accessToken: string
  refreshToken: string
}

export interface StoreRefreshTokenInput {
  userId: string
  token: string
}

export interface ValidateRefreshTokenResult {
  valid: boolean
  payload?: TokenPayload
}