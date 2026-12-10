import { z } from 'zod'

export const enrollmentStatusSchema = z.enum([
  'ACTIVE',
  'COMPLETED',
  'WITHDRAWN',
])

const optionalFeeString = z
  .string()
  .trim()
  .refine((val) => val === '' || (!Number.isNaN(Number(val)) && Number(val) >= 0), {
    message: 'Fee must be 0 or greater',
  })

export const enrollStudentSchema = z.object({
  studentId: z.string().min(1, 'Please select a student'),
  monthlyFeeInput: optionalFeeString,
})

export const editEnrollmentSchema = z.object({
  status: enrollmentStatusSchema,
  monthlyFeeInput: optionalFeeString,
})

export type EnrollStudentFormValues = z.infer<typeof enrollStudentSchema>
export type EditEnrollmentFormValues = z.infer<typeof editEnrollmentSchema>