// features/rooms/hooks/use-rooms.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { RoomFormValues } from "../schema/room.schema";
import {
  createRoom,
  deleteRoom,
  getRooms,
  updateRoom,
} from "../services/room.service";
import type { RoomFilters } from "../types";

export const ROOMS_QUERY_KEY = "rooms";

export function useRooms(filters: RoomFilters) {
  return useQuery({
    queryKey: [ROOMS_QUERY_KEY, filters],
    queryFn: () => getRooms(filters),
    placeholderData: keepPreviousData,
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createRoom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOMS_QUERY_KEY] });
    },
  });
}

export function useUpdateRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: RoomFormValues }) =>
      updateRoom(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOMS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
  });
}

export function useDeleteRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteRoom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOMS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
  });
}
