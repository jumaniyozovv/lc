
import type { ReactNode } from 'react'

import {
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/common/sidebar/app-sidebar'
import { TopNavbar } from '@/components/common/sidebar/top-navbar'
import { TooltipProvider } from '@/components/ui/tooltip'


export function MainLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <TooltipProvider>
    <SidebarProvider className='h-svh py-2 pr-1 bg-background overflow-hidden'>
      <AppSidebar />
      <SidebarInset className='bg-card rounded-2xl border min-h-0 min-w-0 overflow-hidden'>
        <TopNavbar />
        <div className="flex flex-1 flex-col p-3 overflow-auto">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
    </TooltipProvider>
  )
}
