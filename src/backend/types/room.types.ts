export type RoomSortField = "name" | "createdAt";
export type SortOrder = "asc" | "desc";

export interface RoomFilters {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: RoomSortField;
  sortOrder?: SortOrder;
}

export interface CreateRoomInput {
  name: string;
  location?: string | null;
}

export interface UpdateRoomInput {
  name?: string;
  location?: string | null;
}

export interface RoomItem {
  id: string;
  name: string;
  location: string | null;
  _count: {
    schedules: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedRoomsResponse {
  data: RoomItem[];
  total: number;
}

export type ServiceResponse<T> =
  | { success: true; statusCode: number; data: T; message?: string }
  | { success: false; statusCode: number; error: string };
