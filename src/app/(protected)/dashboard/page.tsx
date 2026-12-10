'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/shared/providers/AuthProvider'

export default function DashboardPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login')
    }
  }, [isLoading, user, router])

  if (isLoading || !user) {
    return <div className="min-h-screen p-6 text-center">Loading...</div>
  }

  return (
    <div className="min-h-screen p-6">
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>

      <div className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-8 shadow-sm">
        <h2 className="mb-4 text-xl font-medium">
          Welcome, {user.firstName} {user.lastName}
        </h2>

        <p className="text-muted-foreground">
          You have successfully logged in. Your current role is:{' '}
          <span className="font-semibold text-foreground">{user.role}</span>
        </p>

        <div className="mt-6 rounded-lg border border-border bg-muted/40 p-6">
          <h3 className="mb-2 font-medium">Note</h3>
          <p className="text-sm text-muted-foreground">
            Staff members do not have access to academic management features.
            Administrators and teachers can manage lessons, attendance,
            students, and other academic operations.
          </p>
        </div>
      </div>
    </div>
  )
}