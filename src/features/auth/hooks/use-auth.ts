'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMe, login, logout } from '@/features/auth/services/auth.service'
import type { User } from '@/features/auth/types/auth'
import type { AuthResponse, LoginCredentials } from '@/features/auth/types/auth'

export const authKeys = {
  me: ['me'] as const,
}

export function useMe() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: ()=>getMe(),
    staleTime: 60 * 1000,
    retry: false,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation<AuthResponse, Error, LoginCredentials>({
    mutationFn: async (credentials: LoginCredentials) => {
      const data = await login(credentials)
      if (!data.success || !data.user) {
        throw new Error(data.error || 'Login failed')
      }
      return data
    },
    retry: false,
    onSuccess: (data) => {
      if (data.user) {
        queryClient.setQueryData(authKeys.me, data.user)
      }
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, void>({
    mutationFn: () => logout(),
    retry: false,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: authKeys.me })
    },
  })
}