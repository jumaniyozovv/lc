"use client"
// actions/create-schedule-modal.tsx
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
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTeacherOptions } from '@/features/groups/hooks/use-groups'
import { useRooms } from '@/features/rooms/hooks/use-rooms'
import { useCreateSchedules, useGroupOptions } from '../../hooks/use-schedule'
import { WEEK_DAYS } from '../../hooks/utils'
import {
  createScheduleSchema,
  type CreateScheduleFormValues,
} from '../../schema/schedule.schema'
import type { DayOfWeek } from '../../types'

interface CreateScheduleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultGroupId?: string
}

export function CreateScheduleModal({
  open,
  onOpenChange,
  defaultGroupId = '',
}: CreateScheduleModalProps) {
  const { mutate: createSchedules, isPending, error, reset } = useCreateSchedules()
  const { data: groups = [] } = useGroupOptions()
  const { data: teachers = [] } = useTeacherOptions()
  const { data: roomsRes } = useRooms({ page: 1, limit: 100 })
  const rooms = roomsRes?.data ?? []

  const form = useForm<CreateScheduleFormValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: {
      groupId: defaultGroupId,
      teacherId: '',
      roomId: 'NONE',
      daysOfWeek: ['MONDAY', 'WEDNESDAY', 'FRIDAY'],
      startTime: '09:00',
      endTime: '10:30',
      effectiveFrom: '',
      effectiveTo: '',
      isActive: true,
    },
  })

  useEffect(() => {
    if (!open) {
      form.reset({
        groupId: defaultGroupId,
        teacherId: '',
        roomId: 'NONE',
        daysOfWeek: ['MONDAY', 'WEDNESDAY', 'FRIDAY'],
        startTime: '09:00',
        endTime: '10:30',
        effectiveFrom: '',
        effectiveTo: '',
        isActive: true,
      })
      reset()
    }
  }, [open, defaultGroupId, form, reset])

  const selectedDays = form.watch('daysOfWeek')

  const toggleDay = (day: DayOfWeek) => {
    const next = selectedDays.includes(day)
      ? selectedDays.filter((d) => d !== day)
      : [...selectedDays, day]
    form.setValue('daysOfWeek', next, { shouldValidate: true })
  }

  const apiError = axios.isAxiosError(error)
    ? (error.response?.data?.error ?? error.message)
    : error?.message

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-135">
        <DialogHeader>
          <DialogTitle>Add Class Schedule</DialogTitle>
          <DialogDescription>
            Conflicts for teachers, rooms, groups, and students are checked
            automatically.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((values) =>
            createSchedules(values, { onSuccess: () => onOpenChange(false) })
          )}
          className="space-y-4"
        >
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="groupId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Group</FieldLabel>
                    <Select
                      value={field.value}
                      onValueChange={(groupId) => {
                        field.onChange(groupId)
                        const picked = groups.find((g) => g.id === groupId)
                        if (picked?.teacherId) {
                          form.setValue('teacherId', picked.teacherId)
                        }
                      }}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Select group" />
                      </SelectTrigger>
                      <SelectContent>
                        {groups.map((g) => (
                          <SelectItem key={g.id} value={g.id}>
                            {g.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="teacherId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Teacher</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Select teacher" />
                      </SelectTrigger>
                      <SelectContent>
                        {teachers.map((u) => (
                          <SelectItem key={u.teacher!.id} value={u.teacher!.id}>
                            {u.firstName} {u.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="daysOfWeek"
              control={form.control}
              render={({ fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Days of Week</FieldLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {WEEK_DAYS.map((day) => {
                      const active = selectedDays.includes(day.value)
                      return (
                        <Button
                          key={day.value}
                          type="button"
                          size="sm"
                          variant={active ? 'default' : 'outline'}
                          onClick={() => toggleDay(day.value)}
                        >
                          {day.short}
                        </Button>
                      )
                    })}
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <div className="grid grid-cols-3 gap-3">
              <Controller
                name="startTime"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Start Time</FieldLabel>
                    <Input {...field} id={field.name} type="time" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="endTime"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>End Time</FieldLabel>
                    <Input {...field} id={field.name} type="time" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="roomId"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Room</FieldLabel>
                    <Select
                      value={field.value || 'NONE'}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue placeholder="Room" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE">No room</SelectItem>
                        {rooms.map((r) => (
                          <SelectItem key={r.id} value={r.id}>
                            {r.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
            </div>
          </FieldGroup>

          {apiError && (
            <p className="rounded-md bg-destructive/10 p-2.5 text-sm font-medium text-destructive">
              {apiError}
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
              {isPending ? 'Saving...' : 'Save Schedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}