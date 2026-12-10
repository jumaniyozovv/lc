// features/rooms/types/room.types.ts
export type RoomSortField = "name" | "createdAt";
export type SortOrder = "asc" | "desc";

export interface Room {
  id: string;
  name: string;
  location: string | null;
  _count: { schedules: number };
  createdAt: string;
  updatedAt: string;
}

export interface RoomFilters {
  page: number;
  limit: number;
  search?: string;
  sortBy?: RoomSortField;
  sortOrder?: SortOrder;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
}
