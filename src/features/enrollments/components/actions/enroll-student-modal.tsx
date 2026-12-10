// actions/enroll-student-modal.tsx
import { useEffect } from 'react'
import axios from 'axios'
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
  FieldDescription,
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
import {
  useEnrollStudent,
  useStudentOptions,
} from '../../hooks/use-enrollments'
import {
  enrollStudentSchema,
  type EnrollStudentFormValues,
} from '../../schema/enrollment.schema'

interface EnrollStudentModalProps {
  groupId: string
  groupMonthlyFee: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EnrollStudentModal({
  groupId,
  groupMonthlyFee,
  open,
  onOpenChange,
}: EnrollStudentModalProps) {
  const {
    mutate: enroll,
    isPending,
    error,
    reset: resetMutation,
  } = useEnrollStudent(groupId)
  const { data: students = [] } = useStudentOptions()

  const form = useForm<EnrollStudentFormValues>({
    resolver: zodResolver(enrollStudentSchema),
    defaultValues: { studentId: '', monthlyFeeInput: '' },
  })

  useEffect(() => {
    if (!open) {
      form.reset({ studentId: '', monthlyFeeInput: '' })
      resetMutation()
    }
  }, [open, form, resetMutation])

  const apiError = axios.isAxiosError(error)
    ? (error.response?.data?.error ?? error.message)
    : error?.message

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-110">
        <DialogHeader>
          <DialogTitle>Add Student to Group</DialogTitle>
          <DialogDescription>
            Select a student and optionally set a custom discounted fee.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((values) =>
            enroll(values, { onSuccess: () => onOpenChange(false) })
          )}
          className="space-y-4"
        >
          <FieldGroup>
            <Controller
              name="studentId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Student</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((u) => (
                        <SelectItem key={u.student!.id} value={u.student!.id}>
                          {u.firstName} {u.lastName} ({u.phone})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="monthlyFeeInput"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Custom Monthly Fee (optional)
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="number"
                    min={0}
                    step="any"
                    placeholder={`Default: ${groupMonthlyFee.toLocaleString()}`}
                  />
                  <FieldDescription>
                    Leave blank to use the group fee (
                    {groupMonthlyFee.toLocaleString()}).
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          {apiError && (
            <p className="text-sm font-medium text-destructive">{apiError}</p>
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
              {isPending ? 'Enrolling...' : 'Enroll Student'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}