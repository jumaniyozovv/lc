'use client'

import Link from 'next/link'
import { LayoutDashboard, LogOut, Moon, Sun, Trees } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/shared/providers/AuthProvider'
import { ModeToggle } from '@/components/common/theme'

export function AppMenu() {
  const { user, logout } = useAuth()

  return (
    <nav className="flex items-center justify-between border-b border-border px-4 py-3">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <Trees className="h-5 w-5" />
          <span>CRM-LC</span>
        </Link>

        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </Link>
      </div>

      <div className="flex items-center gap-2">
        {user && (
          <span className="text-sm text-muted-foreground">
            {user.firstName} {user.lastName} ({user.role})
          </span>
        )}

      <ModeToggle/>

        {user && (
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="mr-1.5 h-4 w-4" />
            Logout
          </Button>
        )}
      </div>
    </nav>
  )
}