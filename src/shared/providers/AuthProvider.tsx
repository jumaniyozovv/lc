'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import { authService } from '@/features/auth/services/auth.service'
import type { User } from '@/features/auth/types/auth'

export type UserSession = User

type AuthContextValue = {
  user: UserSession | null
  isLoading: boolean
  login: (phone: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserSession | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const refreshUser = useCallback(async () => {
    try {
      const data = await authService.getMe()
      if (data.success && data.user) {
        setUser(data.user)
        localStorage.setItem('user', JSON.stringify(data.user))
        return
      }
      setUser(null)
      localStorage.removeItem('user')
    } catch {
      setUser(null)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user')
      }
    }
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      await refreshUser()
      setIsLoading(false)
    }

    initAuth()
  }, [refreshUser])

  const login = async (phone: string, password: string) => {
    const data = await authService.login(phone, password)

    if (data.success && data.user) {
      setUser(data.user)
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(data.user))
      }
      router.push('/dashboard')
    } else {
      throw new Error(data.error || 'Login failed')
    }
  }

  const logout = async () => {
    try {
      await authService.logout()
    } finally {
      setUser(null)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user')
      }
      router.push('/login')
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const AuthContextProvider = AuthProvider