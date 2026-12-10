"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTeacherOptions } from "@/features/groups/hooks/use-groups";
import { useGroupOptions } from "@/features/schedules/hooks/use-schedule";
import { useOpenOrCreateSession } from "@/features/attendance/hooks/use-attendance";
import {
  createExtraSessionSchema,
  type CreateExtraSessionFormValues,
} from "@/features/attendance/schema/attendance.schema";

interface CreateExtraSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate: string;
  defaultGroupId?: string;
  defaultTeacherId?: string;
  isTeacherUser?: boolean;
  onCreated?: (sessionId: string) => void;
}

export function CreateExtraSessionModal({
  open,
  onOpenChange,
  defaultDate,
  defaultGroupId,
  defaultTeacherId,
  isTeacherUser = false,
  onCreated,
}: CreateExtraSessionModalProps) {
  const { data: groups = [] } = useGroupOptions();
  const { data: teachers = [] } = useTeacherOptions();
  const { mutateAsync: createSession, isPending } = useOpenOrCreateSession();

  const form = useForm<CreateExtraSessionFormValues>({
    resolver: zodResolver(createExtraSessionSchema),
    defaultValues: {
      groupId: defaultGroupId ?? "",
      teacherId: defaultTeacherId ?? "",
      date: defaultDate,
      startTime: "14:00",
      endTime: "15:30",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      const matchedGroup = defaultGroupId
        ? groups.find((g) => g.id === defaultGroupId)
        : undefined;
      form.reset({
        groupId: defaultGroupId ?? "",
        teacherId: defaultTeacherId ?? matchedGroup?.teacher?.id ?? "",
        date: defaultDate,
        startTime: "14:00",
        endTime: "15:30",
        notes: "",
      });
    }
  }, [open, defaultDate, defaultGroupId, defaultTeacherId, groups, form]);

  const handleGroupChange = (groupId: string) => {
    form.setValue("groupId", groupId, { shouldValidate: true });
    if (!isTeacherUser) {
      const selected = groups.find((g) => g.id === groupId);
      if (selected?.teacher?.id) {
        form.setValue("teacherId", selected.teacher.id, {
          shouldValidate: true,
        });
      }
    }
  };

  const onSubmit = async (values: CreateExtraSessionFormValues) => {
    const startsAt = new Date(`${values.date}T${values.startTime}:00`);
    const endsAt = new Date(`${values.date}T${values.endTime}:00`);

    const res = await createSession({
      groupId: values.groupId,
      teacherId: values.teacherId,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      notes: values.notes || null,
    });

    onOpenChange(false);
    onCreated?.(res.data.id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Extra Lesson Session</DialogTitle>
          <DialogDescription>
            Log an extra or makeup class session to take attendance.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <Controller
              name="groupId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Group</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={handleGroupChange}
                    disabled={Boolean(defaultGroupId)}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                    >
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
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              name="teacherId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Teacher</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isTeacherUser}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                    >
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
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              name="date"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Date</FieldLabel>
                  <Input
                    id={field.name}
                    type="date"
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="startTime"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Start Time</FieldLabel>
                    <Input
                      id={field.name}
                      type="time"
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                name="endTime"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>End Time</FieldLabel>
                    <Input
                      id={field.name}
                      type="time"
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>

            <Controller
              name="notes"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Topic / Notes (optional)
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    rows={2}
                    placeholder="Makeup lesson, exam prep..."
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
