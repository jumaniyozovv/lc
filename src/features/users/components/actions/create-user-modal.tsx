
'use client'

import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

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

import { useCreateUser } from '../../hooks/use-users'
import {
  createUserSchema,
  type CreateUserFormValues,
} from '../../schema/user.schema'

interface CreateUserModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const DEFAULT_VALUES: CreateUserFormValues = {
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
}

export function CreateUserModal({
  open,
  onOpenChange,
}: CreateUserModalProps) {
  const {
    mutate: createUser,
    isPending,
    error,
    reset: resetMutation,
  } = useCreateUser()

  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: DEFAULT_VALUES,
  })

  const selectedRole = form.watch('role')
  const canLogin = selectedRole === 'ADMIN' || selectedRole === 'TEACHER'

  useEffect(() => {
    if (!open) {
      form.reset(DEFAULT_VALUES)
      resetMutation()
    }
  }, [open, form, resetMutation])

  const onSubmit = (values: CreateUserFormValues) => {
    const payload: CreateUserFormValues = {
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
        position: values.position ?? 'OTHER',
      }),

      ...(values.role === 'STUDENT' && {
        email: values.email || undefined,
        guardianName: values.guardianName || undefined,
        guardianPhone: values.guardianPhone || undefined,
        status: values.status ?? 'ACTIVE',
      }),
    }

    createUser(payload, {
      onSuccess: () => onOpenChange(false),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>
            Create an account. Only Admins and Teachers can log in to the platform.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            {/* First name and last name */}
            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={!!form.formState.errors.firstName}>
                <FieldLabel htmlFor="firstName">First Name</FieldLabel>
                <Input
                  id="firstName"
                  placeholder="Ali"
                  aria-invalid={!!form.formState.errors.firstName}
                  {...form.register('firstName')}
                />
                <FieldError errors={[form.formState.errors.firstName]} />
              </Field>

              <Field data-invalid={!!form.formState.errors.lastName}>
                <FieldLabel htmlFor="lastName">Last Name</FieldLabel>
                <Input
                  id="lastName"
                  placeholder="Valiyev"
                  aria-invalid={!!form.formState.errors.lastName}
                  {...form.register('lastName')}
                />
                <FieldError errors={[form.formState.errors.lastName]} />
              </Field>
            </div>

            {/* Phone and role */}
            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={!!form.formState.errors.phone}>
                <FieldLabel htmlFor="phone">Phone</FieldLabel>
                <Input
                  id="phone"
                  placeholder="+998901234567"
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

            {/* Student fields */}
{selectedRole === 'STUDENT' && (
  <FieldGroup>
    {/* Email */}
    <Field data-invalid={!!form.formState.errors.email}>
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input
        id="email"
        type="email"
        placeholder="student@example.com"
        aria-invalid={!!form.formState.errors.email}
        {...form.register('email')}
      />
      <FieldError errors={[form.formState.errors.email]} />
    </Field>

    {/* Date of birth */}
    <Field data-invalid={!!form.formState.errors.dateOfBirth}>
      <FieldLabel htmlFor="dateOfBirth">Date of Birth</FieldLabel>
      <Input
        id="dateOfBirth"
        type="date"
        aria-invalid={!!form.formState.errors.dateOfBirth}
        {...form.register('dateOfBirth')}
      />
      <FieldError errors={[form.formState.errors.dateOfBirth]} />
    </Field>

    {/* Address */}
    <Field data-invalid={!!form.formState.errors.address}>
      <FieldLabel htmlFor="address">Address</FieldLabel>
      <Input
        id="address"
        placeholder="Student's home address"
        aria-invalid={!!form.formState.errors.address}
        {...form.register('address')}
      />
      <FieldError errors={[form.formState.errors.address]} />
    </Field>

    {/* Guardian information */}
    <div className="grid grid-cols-2 gap-3">
      <Field data-invalid={!!form.formState.errors.guardianName}>
        <FieldLabel htmlFor="guardianName">Guardian Name</FieldLabel>
        <Input
          id="guardianName"
          placeholder="Parent full name"
          aria-invalid={!!form.formState.errors.guardianName}
          {...form.register('guardianName')}
        />
        <FieldError errors={[form.formState.errors.guardianName]} />
      </Field>

      <Field data-invalid={!!form.formState.errors.guardianPhone}>
        <FieldLabel htmlFor="guardianPhone">Guardian Phone</FieldLabel>
        <Input
          id="guardianPhone"
          placeholder="+998901234567"
          aria-invalid={!!form.formState.errors.guardianPhone}
          {...form.register('guardianPhone')}
        />
        <FieldError errors={[form.formState.errors.guardianPhone]} />
      </Field>
    </div>

    {/* Student status */}
    <Controller
      control={form.control}
      name="status"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="status">Status</FieldLabel>
          <Select
            value={field.value}
            onValueChange={field.onChange}
          >
            <SelectTrigger id="status" aria-invalid={fieldState.invalid}>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  </FieldGroup>
)}

            {/* Password */}
            {canLogin && (
              <Field data-invalid={!!form.formState.errors.password}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  aria-invalid={!!form.formState.errors.password}
                  {...form.register('password')}
                />
                <FieldError errors={[form.formState.errors.password]} />
              </Field>
            )}

            {/* Teacher fields */}
            {selectedRole === 'TEACHER' && (
              <div className="grid grid-cols-2 gap-3">
                <Field data-invalid={!!form.formState.errors.specialization}>
                  <FieldLabel htmlFor="specialization">Specialization</FieldLabel>
                  <Input
                    id="specialization"
                    placeholder="IELTS / Math"
                    aria-invalid={!!form.formState.errors.specialization}
                    {...form.register('specialization')}
                  />
                  <FieldError errors={[form.formState.errors.specialization]} />
                </Field>

                <Field data-invalid={!!form.formState.errors.qualification}>
                  <FieldLabel htmlFor="qualification">Qualification</FieldLabel>
                  <Input
                    id="qualification"
                    placeholder="Bachelor / CELTA"
                    aria-invalid={!!form.formState.errors.qualification}
                    {...form.register('qualification')}
                  />
                  <FieldError errors={[form.formState.errors.qualification]} />
                </Field>
              </div>
            )}

            {/* Staff fields */}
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

            {/* Student fields */}
            {/* {selectedRole === 'STUDENT' && (
              <FieldGroup>
                <Field data-invalid={!!form.formState.errors.email}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    placeholder="student@example.com"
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
                      placeholder="Parent full name"
                      aria-invalid={!!form.formState.errors.guardianName}
                      {...form.register('guardianName')}
                    />
                    <FieldError errors={[form.formState.errors.guardianName]} />
                  </Field>

                  <Field data-invalid={!!form.formState.errors.guardianPhone}>
                    <FieldLabel htmlFor="guardianPhone">Guardian Phone</FieldLabel>
                    <Input
                      id="guardianPhone"
                      placeholder="+998901234567"
                      aria-invalid={!!form.formState.errors.guardianPhone}
                      {...form.register('guardianPhone')}
                    />
                    <FieldError errors={[form.formState.errors.guardianPhone]} />
                  </Field>
                </div>
              </FieldGroup>
            )} */}
          </FieldGroup>

          {error && (
            <p className="text-sm font-medium text-destructive">
              {error instanceof Error ? error.message : 'Failed to create user'}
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
              {isPending ? 'Creating...' : 'Create User'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
