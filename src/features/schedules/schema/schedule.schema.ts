// features/schedules/schema/schedule.schema.ts
import { z } from "zod";
import { timeToMinutes } from "../hooks/utils";

export const dayOfWeekSchema = z.enum([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
]);

const baseScheduleFields = {
  groupId: z.string().min(1, "Group is required"),
  teacherId: z.string().min(1, "Teacher is required"),
  roomId: z.string().optional().or(z.literal("")),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  effectiveFrom: z.string().optional().or(z.literal("")),
  effectiveTo: z.string().optional().or(z.literal("")),
  isActive: z.boolean(),
};

export const createScheduleSchema = z
  .object({
    ...baseScheduleFields,
    daysOfWeek: z.array(dayOfWeekSchema).min(1, "Select at least one day"),
  })
  .refine((d) => timeToMinutes(d.endTime) > timeToMinutes(d.startTime), {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export const editScheduleSchema = z
  .object({
    ...baseScheduleFields,
    dayOfWeek: dayOfWeekSchema,
  })
  .refine((d) => timeToMinutes(d.endTime) > timeToMinutes(d.startTime), {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export type CreateScheduleFormValues = z.infer<typeof createScheduleSchema>;
export type EditScheduleFormValues = z.infer<typeof editScheduleSchema>;
