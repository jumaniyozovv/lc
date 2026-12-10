import api from '@/shared/lib/axios'
import type { AuthResponse, LoginCredentials, RegisterCredentials, User } from '@/features/auth/types/auth'

export async function login(login:LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/login', login)
    return response.data
  }

 export async function register(register:RegisterCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/register', register)
    return response.data
  }

  export async function refreshToken(): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/refresh')
    return response.data
  }

 export async function logout(): Promise<void> {
    await api.post('/api/auth/logout')
  }

  export async function getMe(): Promise<AuthResponse> {
    const response = await api.get<AuthResponse>(
      '/api/auth/me'
    )
    return response.data
  }