import { z } from 'zod'

export const studentStatusSchema = z.enum(['ACTIVE', 'INACTIVE', 'GRADUATED'])

export const studentFormSchema = z.object({
  firstName: z.string().trim().min(2, 'First name is required'),
  lastName: z.string().trim().min(2, 'Last name is required'),
  phone: z.string().trim().min(7, 'Valid phone number is required'),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  dateOfBirth: z.string().optional().or(z.literal('')),
  address: z.string().trim().optional().or(z.literal('')),
  status: studentStatusSchema,
  guardianName: z.string().trim().optional().or(z.literal('')),
  guardianPhone: z.string().trim().optional().or(z.literal('')),
})

export type StudentFormValues = z.infer<typeof studentFormSchema>

export function toStudentPayload(
  values: StudentFormValues,
  fixedRole: 'STUDENT' = 'STUDENT'
) {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    phone: values.phone.trim(),
    role: fixedRole,
    email: values.email?.trim() || undefined,
    dateOfBirth: values.dateOfBirth || undefined,
    address: values.address?.trim() || undefined,
    status: values.status,
    guardianName: values.guardianName?.trim() || undefined,
    guardianPhone: values.guardianPhone?.trim() || undefined,
  }
}