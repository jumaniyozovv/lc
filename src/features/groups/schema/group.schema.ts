import { z } from 'zod'

export const groupStatusSchema = z.enum(['ACTIVE', 'INACTIVE', 'COMPLETED'])

export const groupFormSchema = z.object({
  name: z.string().trim().min(2, 'Group name is required'),
  code: z.string().trim().optional().or(z.literal('')),
  description: z.string().trim().optional().or(z.literal('')),
  status: groupStatusSchema,
  monthlyFee: z
    .number({ message: 'Monthly fee must be a number' })
    .min(0, 'Monthly fee must be 0 or greater'),
  subjectId: z.string().min(1, 'Subject is required'),
  teacherId: z.string().optional().or(z.literal('')),
})

export type GroupFormValues = z.infer<typeof groupFormSchema>

export function toGroupPayload(values: GroupFormValues) {
  return {
    name: values.name.trim(),
    code: values.code?.trim() || null,
    description: values.description?.trim() || null,
    status: values.status,
    monthlyFee: values.monthlyFee,
    subjectId: values.subjectId,
    teacherId:
      values.teacherId && values.teacherId !== 'NONE' ? values.teacherId : null,
  }
}