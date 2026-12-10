"use client"
// actions/edit-schedule-modal.tsx
import { useEffect } from 'react'
import axios from 'axios'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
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
import { useGroupOptions, useUpdateSchedule } from '../../hooks/use-schedule'
import { minutesToTime, WEEK_DAYS } from '../../hooks/utils'
import {
  editScheduleSchema,
  type EditScheduleFormValues,
} from '../../schema/schedule.schema'
import type { Schedule } from '../../types'

export function EditScheduleModal({
  schedule,
  open,
  onOpenChange,
}: {
  schedule: Schedule | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { mutate: updateSchedule, isPending, error, reset } = useUpdateSchedule()
  const { data: groups = [] } = useGroupOptions()
  const { data: teachers = [] } = useTeacherOptions()
  const { data: roomsRes } = useRooms({ page: 1, limit: 100 })
  const rooms = roomsRes?.data ?? []

  const form = useForm<EditScheduleFormValues>({
    resolver: zodResolver(editScheduleSchema),
    defaultValues: {
      groupId: '',
      teacherId: '',
      roomId: 'NONE',
      dayOfWeek: 'MONDAY',
      startTime: '09:00',
      endTime: '10:30',
      effectiveFrom: '',
      effectiveTo: '',
      isActive: true,
    },
  })

  useEffect(() => {
    if (open && schedule) {
      form.reset({
        groupId: schedule.groupId,
        teacherId: schedule.teacherId,
        roomId: schedule.roomId ?? 'NONE',
        dayOfWeek: schedule.dayOfWeek,
        startTime: minutesToTime(schedule.startMinute),
        endTime: minutesToTime(schedule.endMinute),
        effectiveFrom: schedule.effectiveFrom.slice(0, 10),
        effectiveTo: schedule.effectiveTo ? schedule.effectiveTo.slice(0, 10) : '',
        isActive: schedule.isActive,
      })
      reset()
    }
  }, [open, schedule, form, reset])

  const apiError = axios.isAxiosError(error)
    ? (error.response?.data?.error ?? error.message)
    : error?.message

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-130">
        <DialogHeader>
          <DialogTitle>Edit Schedule Slot</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((values) => {
            if (!schedule) return
            updateSchedule(
              { id: schedule.id, values },
              { onSuccess: () => onOpenChange(false) }
            )
          })}
          className="space-y-4"
        >
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="groupId"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Group</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id={field.name}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {groups.map((g) => (
                          <SelectItem key={g.id} value={g.id}>
                            {g.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />

              <Controller
                name="teacherId"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Teacher</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id={field.name}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {teachers.map((u) => (
                          <SelectItem key={u.teacher!.id} value={u.teacher!.id}>
                            {u.firstName} {u.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="dayOfWeek"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Day</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id={field.name}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {WEEK_DAYS.map((d) => (
                          <SelectItem key={d.value} value={d.value}>
                            {d.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                        <SelectValue />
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
                name="isActive"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Status</FieldLabel>
                    <Select
                      value={field.value ? 'ACTIVE' : 'PAUSED'}
                      onValueChange={(v) => field.onChange(v === 'ACTIVE')}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="PAUSED">Paused</SelectItem>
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
              {isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}