import * as roomRepo from "@/backend/repositories/room.repository";
import type {
  CreateRoomInput,
  PaginatedRoomsResponse,
  RoomFilters,
  RoomItem,
  ServiceResponse,
  UpdateRoomInput,
} from "@/backend/types/room.types";

function normalizeLocation(value?: string | null): string | null | undefined {
  if (value === undefined) return undefined;
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export async function getAllRooms(
  filters: RoomFilters = {},
): Promise<ServiceResponse<PaginatedRoomsResponse>> {
  const page = Math.max(1, Math.floor(Number(filters.page) || 1));
  const limit = Math.min(
    100,
    Math.max(1, Math.floor(Number(filters.limit) || 50)),
  );
  const skip = (page - 1) * limit;

  const { rooms, total } = await roomRepo.findManyPaginated({
    skip,
    take: limit,
    search: filters.search,
    sortBy: filters.sortBy || "name",
    sortOrder: filters.sortOrder || "asc",
  });

  return {
    success: true,
    statusCode: 200,
    data: { data: rooms, total },
  };
}

export async function createRoom(
  data: CreateRoomInput,
): Promise<ServiceResponse<RoomItem>> {
  const name = data.name?.trim();
  if (!name) {
    return { success: false, statusCode: 400, error: "Room name is required" };
  }

  const existing = await roomRepo.findRoomByName(name);
  if (existing) {
    return {
      success: false,
      statusCode: 409,
      error: "Room with this name already exists",
    };
  }

  const created = await roomRepo.createRoomRecord({
    name,
    location: normalizeLocation(data.location) ?? null,
  });

  return {
    success: true,
    statusCode: 201,
    message: "Room created successfully",
    data: created,
  };
}

export async function updateRoom(
  id: string,
  data: UpdateRoomInput,
): Promise<ServiceResponse<RoomItem>> {
  const existing = await roomRepo.findRoomById(id);
  if (!existing) {
    return { success: false, statusCode: 404, error: "Room not found" };
  }

  const trimmedName = data.name?.trim();
  if (data.name !== undefined && !trimmedName) {
    return {
      success: false,
      statusCode: 400,
      error: "Room name cannot be empty",
    };
  }

  if (trimmedName) {
    const duplicate = await roomRepo.findRoomByName(trimmedName);
    if (duplicate && duplicate.id !== id) {
      return {
        success: false,
        statusCode: 409,
        error: "Room with this name already exists",
      };
    }
  }

  const updated = await roomRepo.updateRoomRecord(id, {
    ...(trimmedName !== undefined && { name: trimmedName }),
    ...(data.location !== undefined && {
      location: normalizeLocation(data.location),
    }),
  });

  return {
    success: true,
    statusCode: 200,
    message: "Room updated successfully",
    data: updated,
  };
}

export async function deleteRoom(
  id: string,
): Promise<ServiceResponse<{ id: string }>> {
  const existing = await roomRepo.findRoomById(id);
  if (!existing) {
    return { success: false, statusCode: 404, error: "Room not found" };
  }

  await roomRepo.deleteRoomRecord(id);

  return {
    success: true,
    statusCode: 200,
    message: "Room deleted successfully",
    data: { id },
  };
}
