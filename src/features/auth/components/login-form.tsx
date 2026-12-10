
'use client'

import { useState } from 'react'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { useAuth } from '@/shared/providers/AuthProvider'
import {
  loginSchema,
  type LoginSchema,
} from '@/features/auth/schema/login.schema'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '@/components/ui/field'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function LoginForm() {
  const { login } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginSchema) => {
    setServerError(null)

    try {
      await login({
        phone: data.phone,
        password: data.password,
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(
          error.response?.data?.error || 'Invalid phone or password'
        )
      } else {
        setServerError(
          error instanceof Error ? error.message : 'Login failed'
        )
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
      <FieldSet>
        <FieldGroup>
          {/* Server error */}
          {serverError && (
            <Field>
              <FieldError>{serverError}</FieldError>
            </Field>
          )}

          {/* Phone number */}
          <Field data-invalid={!!form.formState.errors.phone}>
            <FieldLabel htmlFor="phone">
              Phone Number
            </FieldLabel>

            <Input
              id="phone"
              type="tel"
              placeholder="998940088022"
              autoComplete="username"
              aria-invalid={!!form.formState.errors.phone}
              {...form.register('phone')}
            />

            <FieldError>
              {form.formState.errors.phone?.message}
            </FieldError>
          </Field>

          {/* Password */}
          <Field data-invalid={!!form.formState.errors.password}>
            <FieldLabel htmlFor="password">
              Password
            </FieldLabel>

            <Input
              id="password"
              type="password"
              placeholder="Enter password"
              autoComplete="current-password"
              aria-invalid={!!form.formState.errors.password}
              {...form.register('password')}
            />

            <FieldError>
              {form.formState.errors.password?.message}
            </FieldError>
          </Field>

          {/* Submit */}
          <Field>
            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? 'Logging in...'
                : 'Sign In'}
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  )
}
