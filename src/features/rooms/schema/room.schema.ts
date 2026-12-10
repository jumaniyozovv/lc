// features/rooms/schema/room.schema.ts
import { z } from "zod";

export const roomFormSchema = z.object({
  name: z.string().trim().min(1, "Room name is required"),
  location: z.string().trim().optional().or(z.literal("")),
});

export type RoomFormValues = z.infer<typeof roomFormSchema>;

export function toRoomPayload(values: RoomFormValues) {
  return {
    name: values.name.trim(),
    location: values.location?.trim() || null,
  };
}
