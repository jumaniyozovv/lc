
'use client'

import { usePathname } from 'next/navigation'
import { ChevronsUpDown, LogOut, UserRound } from 'lucide-react'

import { useAuth } from '@/shared/providers/AuthProvider'
import { getPageTitle } from '@/shared/lib/navigation'

import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ModeToggle } from '../theme'

export function TopNavbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const pageTitle = getPageTitle(pathname)

  const fullName = user
    ? `${user.firstName} ${user.lastName}`
    : 'User'

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`
    : 'U'

  return (
    <header className="flex  shrink-0 items-center justify-between gap-2 border-b px-4">
      {/* Left side */}
      <div className="flex items-center gap-3">
        <SidebarTrigger />

        <Separator orientation="vertical" className="h-5" />

        <h1 className="text-sm font-semibold">
          {pageTitle}
        </h1>
      </div>
      <div className='flex gap-1 items-center justify-center'>
    <ModeToggle/>
      {/* Right side */}
      {user && (
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-md px-2 py-1.5 outline-none hover:bg-accent">
            <Avatar className="size-8">
              <AvatarFallback>
                {initials.toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="hidden text-left sm:grid">
              <span className="text-sm font-medium">
                {fullName}
              </span>
              <span className="text-xs text-muted-foreground">
                {user.role}
              </span>
            </div>

            <ChevronsUpDown className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              My Account
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem disabled>
              <UserRound />
              <span>{fullName}</span>
            </DropdownMenuItem>

            <DropdownMenuItem disabled>
              <span>{user.phone}</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onSelect={() => void logout()}
              className="text-destructive focus:text-destructive"
            >
              <LogOut />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      </div>

    </header>
  )
}
