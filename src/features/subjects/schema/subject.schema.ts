import { z } from 'zod'

export const subjectFormSchema = z.object({
  name: z.string().trim().min(2, 'Subject name must be at least 2 characters'),
  description: z.string().trim().optional().or(z.literal('')),
})

export type SubjectFormValues = z.infer<typeof subjectFormSchema>

export function toSubjectPayload(values: SubjectFormValues) {
  return {
    name: values.name.trim(),
    description: values.description?.trim() || null,
  }
}