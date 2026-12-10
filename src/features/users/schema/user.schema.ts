import { z } from 'zod'

export const userRoleSchema = z.enum(['ADMIN', 'TEACHER', 'STAFF', 'STUDENT'])

export const staffPositionSchema = z.enum([
  'CLEANER',
  'RECEPTIONIST',
  'ACCOUNTANT',
  'MANAGER',
  'OTHER',
])

export const studentStatusSchema = z.enum(['ACTIVE', 'INACTIVE', 'GRADUATED'])

const baseUserSchema = z.object({
  firstName: z.string().trim().min(2, 'First name is required'),
  lastName: z.string().trim().min(2, 'Last name is required'),
  phone: z.string().trim().min(7, 'Valid phone number is required'),
  role: userRoleSchema,

  // Auth (ADMIN & TEACHER only)
  password: z.string().optional().or(z.literal('')),

  // TEACHER only
  specialization: z.string().trim().optional().or(z.literal('')),
  qualification: z.string().trim().optional().or(z.literal('')),

  // STAFF only
  position: staffPositionSchema.optional(),

  // STUDENT only
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  dateOfBirth: z.string().optional().or(z.literal('')),
  address: z.string().trim().optional().or(z.literal('')),
  status: studentStatusSchema.optional(),
  guardianName: z.string().trim().optional().or(z.literal('')),
  guardianPhone: z.string().trim().optional().or(z.literal('')),
})

export const createUserSchema = baseUserSchema.superRefine((data, ctx) => {
  const canLogin = data.role === 'ADMIN' || data.role === 'TEACHER'

  if (canLogin && (!data.password || data.password.length < 6)) {
    ctx.addIssue({
      code: 'custom',
      path: ['password'],
      message: 'Password (min 6 characters) is required for Admin and Teacher',
    })
  }

  if (data.role === 'STAFF' && !data.position) {
    ctx.addIssue({
      code: 'custom',
      path: ['position'],
      message: 'Staff position is required',
    })
  }
})

export const updateUserSchema = baseUserSchema.superRefine((data, ctx) => {
  const canLogin = data.role === 'ADMIN' || data.role === 'TEACHER'

  // On edit, password is optional—only validate length if user entered a new one
  if (canLogin && data.password && data.password.length < 6) {
    ctx.addIssue({
      code: 'custom',
      path: ['password'],
      message: 'New password must be at least 6 characters',
    })
  }

  if (data.role === 'STAFF' && !data.position) {
    ctx.addIssue({
      code: 'custom',
      path: ['position'],
      message: 'Staff position is required',
    })
  }
})

export type CreateUserFormValues = z.infer<typeof createUserSchema>
export type UpdateUserFormValues = z.infer<typeof updateUserSchema>

// Strips fields that do not belong to the selected role before calling the API
export function pickPayloadByRole(
  values: CreateUserFormValues | UpdateUserFormValues
) {
  const base = {
    firstName: values.firstName,
    lastName: values.lastName,
    phone: values.phone,
    role: values.role,
  }

  switch (values.role) {
    case 'ADMIN':
      return {
        ...base,
        ...(values.password ? { password: values.password } : {}),
      }

    case 'TEACHER':
      return {
        ...base,
        ...(values.password ? { password: values.password } : {}),
        specialization: values.specialization || undefined,
        qualification: values.qualification || undefined,
      }

    case 'STAFF':
      return {
        ...base,
        position: values.position ?? 'OTHER',
      }

    case 'STUDENT':
      return {
        ...base,
        email: values.email || undefined,
        dateOfBirth: values.dateOfBirth || undefined,
        address: values.address || undefined,
        status: values.status ?? 'ACTIVE',
        guardianName: values.guardianName || undefined,
        guardianPhone: values.guardianPhone || undefined,
      }
  }
}