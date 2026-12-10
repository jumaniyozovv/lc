
'use client'

import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { User } from '@/features/auth/types/auth'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { useUpdateUser } from '../../hooks/use-users'
import {
  updateUserSchema,
  type UpdateUserFormValues,
} from '../../schema/user.schema'

interface EditUserModalProps {
  user: User | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditUserModal({
  user,
  open,
  onOpenChange,
}: EditUserModalProps) {
  const {
    mutate: updateUser,
    isPending,
    error,
    reset: resetMutation,
  } = useUpdateUser()

  const form = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      role: 'TEACHER',
      password: '',
      specialization: '',
      qualification: '',
      position: 'OTHER',
      email: '',
      guardianName: '',
      guardianPhone: '',
      status: 'ACTIVE',
    },
  })

  const selectedRole = form.watch('role')
  const canLogin = selectedRole === 'ADMIN' || selectedRole === 'TEACHER'

  useEffect(() => {
    if (open && user) {
      form.reset({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        password: '',
        specialization: user.teacher?.specialization ?? '',
        qualification: user.teacher?.qualification ?? '',
        position: user.staff?.position ?? 'OTHER',
        email: user.student?.email ?? '',
        guardianName: user.student?.guardianName ?? '',
        guardianPhone: user.student?.guardianPhone ?? '',
        status: user.student?.status ?? 'ACTIVE',
      })

      resetMutation()
    }
  }, [open, user, form, resetMutation])

  const onSubmit = (values: UpdateUserFormValues) => {
    if (!user) return

    const payload: UpdateUserFormValues = {
      firstName: values.firstName,
      lastName: values.lastName,
      phone: values.phone,
      role: values.role,

      ...(canLogin && values.password
        ? { password: values.password }
        : {}),

      ...(values.role === 'TEACHER' && {
        specialization: values.specialization || undefined,
        qualification: values.qualification || undefined,
      }),

      ...(values.role === 'STAFF' && {
        position: values.position,
      }),

      ...(values.role === 'STUDENT' && {
        email: values.email || undefined,
        guardianName: values.guardianName || undefined,
        guardianPhone: values.guardianPhone || undefined,
        status: values.status,
      }),
    }

    updateUser(
      { id: user.id, data: payload },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>
            Update details for {user?.firstName} {user?.lastName}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={!!form.formState.errors.firstName}>
                <FieldLabel htmlFor="firstName">First Name</FieldLabel>
                <Input
                  id="firstName"
                  aria-invalid={!!form.formState.errors.firstName}
                  {...form.register('firstName')}
                />
                <FieldError errors={[form.formState.errors.firstName]} />
              </Field>

              <Field data-invalid={!!form.formState.errors.lastName}>
                <FieldLabel htmlFor="lastName">Last Name</FieldLabel>
                <Input
                  id="lastName"
                  aria-invalid={!!form.formState.errors.lastName}
                  {...form.register('lastName')}
                />
                <FieldError errors={[form.formState.errors.lastName]} />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={!!form.formState.errors.phone}>
                <FieldLabel htmlFor="phone">Phone</FieldLabel>
                <Input
                  id="phone"
                  aria-invalid={!!form.formState.errors.phone}
                  {...form.register('phone')}
                />
                <FieldError errors={[form.formState.errors.phone]} />
              </Field>

              <Controller
                control={form.control}
                name="role"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="role">Role</FieldLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="role" aria-invalid={fieldState.invalid}>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                        <SelectItem value="TEACHER">Teacher</SelectItem>
                        <SelectItem value="STAFF">Staff</SelectItem>
                        <SelectItem value="STUDENT">Student</SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>

            {canLogin && (
              <Field data-invalid={!!form.formState.errors.password}>
                <FieldLabel htmlFor="password">
                  New Password (optional)
                </FieldLabel>
                <Input
                  id="password"
                  type="password"
                  placeholder="Leave blank to keep current password"
                  aria-invalid={!!form.formState.errors.password}
                  {...form.register('password')}
                />
                <FieldError errors={[form.formState.errors.password]} />
              </Field>
            )}

            {selectedRole === 'TEACHER' && (
              <div className="grid grid-cols-2 gap-3">
                <Field data-invalid={!!form.formState.errors.specialization}>
                  <FieldLabel htmlFor="specialization">Specialization</FieldLabel>
                  <Input
                    id="specialization"
                    aria-invalid={!!form.formState.errors.specialization}
                    {...form.register('specialization')}
                  />
                  <FieldError errors={[form.formState.errors.specialization]} />
                </Field>

                <Field data-invalid={!!form.formState.errors.qualification}>
                  <FieldLabel htmlFor="qualification">Qualification</FieldLabel>
                  <Input
                    id="qualification"
                    aria-invalid={!!form.formState.errors.qualification}
                    {...form.register('qualification')}
                  />
                  <FieldError errors={[form.formState.errors.qualification]} />
                </Field>
              </div>
            )}

            {selectedRole === 'STAFF' && (
              <Controller
                control={form.control}
                name="position"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="position">Position</FieldLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="position" aria-invalid={fieldState.invalid}>
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MANAGER">Manager</SelectItem>
                        <SelectItem value="RECEPTIONIST">Receptionist</SelectItem>
                        <SelectItem value="ACCOUNTANT">Accountant</SelectItem>
                        <SelectItem value="CLEANER">Cleaner</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            )}

            {selectedRole === 'STUDENT' && (
              <FieldGroup>
                <Field data-invalid={!!form.formState.errors.email}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    aria-invalid={!!form.formState.errors.email}
                    {...form.register('email')}
                  />
                  <FieldError errors={[form.formState.errors.email]} />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field data-invalid={!!form.formState.errors.guardianName}>
                    <FieldLabel htmlFor="guardianName">Guardian Name</FieldLabel>
                    <Input
                      id="guardianName"
                      aria-invalid={!!form.formState.errors.guardianName}
                      {...form.register('guardianName')}
                    />
                    <FieldError errors={[form.formState.errors.guardianName]} />
                  </Field>

                  <Field data-invalid={!!form.formState.errors.guardianPhone}>
                    <FieldLabel htmlFor="guardianPhone">Guardian Phone</FieldLabel>
                    <Input
                      id="guardianPhone"
                      aria-invalid={!!form.formState.errors.guardianPhone}
                      {...form.register('guardianPhone')}
                    />
                    <FieldError errors={[form.formState.errors.guardianPhone]} />
                  </Field>
                </div>
              </FieldGroup>
            )}
          </FieldGroup>

          {error && (
            <p className="text-sm font-medium text-destructive">
              {error instanceof Error ? error.message : 'Failed to update user'}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
