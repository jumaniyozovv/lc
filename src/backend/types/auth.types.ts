export type UserRoleType = 'ADMIN' | 'TEACHER'

export interface User {
  id: string
  phone: string
  firstName: string
  lastName: string
  role: UserRoleType
}

export interface Tokens {
  accessToken: string
  refreshToken: string
}

export interface LoginInput {
  phone: string
  password: string
}

export interface LoginOutput {
  user: User
  accessToken: string
  refreshToken: string
}

export interface RegisterInput {
  phone: string
  password: string
  firstName: string
  lastName: string
  role?: UserRoleType
}

export interface RegisterOutput {
  user: User
  accessToken: string
  refreshToken: string
}

export interface RefreshTokenInput {
  refreshToken: string
}

export interface RefreshTokenOutput {
  user: User
  accessToken: string
  refreshToken: string
}

export interface MeOutput {
  user: User
}