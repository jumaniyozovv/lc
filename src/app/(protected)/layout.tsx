"use client"
import { ReactNode, useEffect } from 'react'
import {  MainLayout } from '@/shared/components/main-layout'
import { useAuth } from '@/shared/providers/AuthProvider';
import { useRouter } from 'next/navigation';

type ProtectedLayoutProps = {
  children: ReactNode
}

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!isLoading && !user) {
        router.replace("/login");
      }
    }, [isLoading, user, router]);

    if (isLoading || !user) {
      return (
        <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
          Loading...
        </div>
      );
    }
  return (
<MainLayout>
  {children}
</MainLayout>
  )
}