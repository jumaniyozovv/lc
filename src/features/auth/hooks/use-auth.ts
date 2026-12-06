'use client'

import { useQuery } from '@tanstack/react-query'
import { authService } from '@/features/auth/services/auth.service'
import type { User } from '@/features/auth/types/auth'

export { useAuth, type UserSession } from '@/shared/providers/AuthProvider'

export const authKeys = {
  me: ['me'] as const,
}

export function useMe() {
  return useQuery<User, Error>({
    queryKey: authKeys.me,
    queryFn: async () => {
      const data = await authService.getMe()
      return data.user
    },
    staleTime: 60 * 1000,
    retry: false,
  })
}