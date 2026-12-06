import { ReactNode } from 'react'
import { AppMenu } from '@/shared/components/menu'

type ProtectedLayoutProps = {
  children: ReactNode
}

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <AppMenu />
      <main className="p-4">{children}</main>
    </div>
  )
}