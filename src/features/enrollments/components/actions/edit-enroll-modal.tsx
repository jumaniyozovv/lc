// actions/edit-enrollment-modal.tsx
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
import { useUpdateEnrollment } from '../../hooks/use-enrollments'
import {
  editEnrollmentSchema,
  type EditEnrollmentFormValues,
} from '../../schema/enrollment.schema'
import type { Enrollment } from '../../types'

export function EditEnrollmentModal({
  enrollment,
  open,
  onOpenChange,
}: {
  enrollment: Enrollment | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const {
    mutate: updateEnrollment,
    isPending,
    error,
    reset: resetMutation,
  } = useUpdateEnrollment()

  const form = useForm<EditEnrollmentFormValues>({
    resolver: zodResolver(editEnrollmentSchema),
    defaultValues: { status: 'ACTIVE', monthlyFeeInput: '' },
  })

  useEffect(() => {
    if (open && enrollment) {
      form.reset({
        status: enrollment.status,
        monthlyFeeInput:
          enrollment.monthlyFee !== null ? String(enrollment.monthlyFee) : '',
      })
      resetMutation()
    }
  }, [open, enrollment, form, resetMutation])

  const apiError = axios.isAxiosError(error)
    ? (error.response?.data?.error ?? error.message)
    : error?.message

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Edit Enrollment</DialogTitle>
          <DialogDescription>
            {enrollment?.student.user.firstName}{' '}
            {enrollment?.student.user.lastName}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((values) => {
            if (!enrollment) return
            updateEnrollment(
              { id: enrollment.id, values },
              { onSuccess: () => onOpenChange(false) }
            )
          })}
          className="space-y-4"
        >
          <FieldGroup>
            <Controller
              name="status"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Status</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={field.name}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                      <SelectItem value="WITHDRAWN">Withdrawn</SelectItem>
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
                    placeholder={`Default: ${enrollment?.group.monthlyFee.toLocaleString() ?? ''}`}
                  />
                  <FieldDescription>
                    Clear this field to reset back to the group default fee.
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
              {isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}