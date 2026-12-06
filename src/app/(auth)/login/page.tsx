import { LoginForm } from '@/features/auth/components/login-form'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <div className="w-full max-w-md space-y-6 rounded-lg border border-border bg-card p-6 shadow-sm">
        <h2 className="text-center text-2xl font-bold text-foreground">
          Sign In
        </h2>
        <LoginForm />
      </div>
    </div>
  )
}