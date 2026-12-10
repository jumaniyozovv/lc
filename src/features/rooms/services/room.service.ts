// features/rooms/service/room.service.ts
import api from "@/shared/lib/axios";
import { toRoomPayload, type RoomFormValues } from "../schema/room.schema";
import type { PaginatedResponse, Room, RoomFilters } from "../types";
import { cleanQueryParams } from "@/features/groups/hooks/utils";

export async function getRooms(
  filters: RoomFilters,
): Promise<PaginatedResponse<Room>> {
  const response = await api.get<PaginatedResponse<Room>>("/api/rooms", {
    params: cleanQueryParams(filters),
  });
  return response.data;
}

export async function createRoom(values: RoomFormValues): Promise<Room> {
  const response = await api.post<Room>("/api/rooms", toRoomPayload(values));
  return response.data;
}

export async function updateRoom(
  id: string,
  values: RoomFormValues,
): Promise<Room> {
  const response = await api.patch<Room>(
    `/api/rooms/${id}`,
    toRoomPayload(values),
  );
  return response.data;
}

export async function deleteRoom(id: string): Promise<void> {
  await api.delete(`/api/rooms/${id}`);
}
