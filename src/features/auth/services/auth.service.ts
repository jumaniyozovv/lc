import api from '@/shared/lib/axios'
import type { AuthResponse, User } from '@/features/auth/types/auth'

export const authService = {
  async login(phone: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/login', {
      phone,
      password,
    })
    return response.data
  },

  async register(
    phone: string,
    password: string,
    firstName: string,
    lastName: string,
    role?: 'ADMIN' | 'TEACHER'
  ): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/register', {
      phone,
      password,
      firstName,
      lastName,
      role,
    })
    return response.data
  },

  async refreshToken(): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/refresh')
    return response.data
  },

  async logout(): Promise<void> {
    await api.post('/api/auth/logout')
  },

  async getMe(): Promise<{ success: boolean; user: User }> {
    const response = await api.get<{ success: boolean; user: User }>(
      '/api/auth/me'
    )
    return response.data
  },
}