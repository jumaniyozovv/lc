// features/rooms/hooks/use-rooms-cards.ts
import { useState } from "react";
import { useDisclosure } from "@/hooks/use-disclosure";
import type { Room, RoomFilters, RoomSortField } from "../types";
import { useRooms } from "./use-rooms";
import { parseSortValue } from "@/features/groups/hooks/utils";

const INITIAL_FILTERS: RoomFilters = {
  page: 1,
  limit: 50,
  search: "",
  sortBy: "name",
  sortOrder: "asc",
};

export function useRoomsCards() {
  const [filters, setFilters] = useState<RoomFilters>(INITIAL_FILTERS);
  const createModal = useDisclosure();
  const editModal = useDisclosure<Room>();
  const deleteModal = useDisclosure<Room>();

  const { data, isLoading } = useRooms(filters);

  const setSearch = (search: string) =>
    setFilters((prev) => ({ ...prev, search, page: 1 }));

  const setSort = (value: string) => {
    const { sortBy, sortOrder } = parseSortValue<RoomSortField>(value);
    setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }));
  };

  return {
    rooms: data?.data ?? [],
    isLoading,
    filters,
    createModal,
    editModal,
    deleteModal,
    setSearch,
    setSort,
  };
}
