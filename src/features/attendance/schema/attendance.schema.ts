import { z } from "zod";

export const createExtraSessionSchema = z
  .object({
    groupId: z.string().min(1, "Select a group"),
    teacherId: z.string().min(1, "Select a teacher"),
    date: z.string().min(1, "Select a date"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    notes: z.string().max(500, "Notes are too long").optional(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export type CreateExtraSessionFormValues = z.infer<
  typeof createExtraSessionSchema
>;
