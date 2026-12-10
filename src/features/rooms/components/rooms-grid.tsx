// rooms-grid.tsx & app/(protected)/rooms/page.tsx
"use client";

import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { RoomCard } from "./room-card";
import { CreateRoomModal } from "./actions/create-room-modal";
import { EditRoomModal } from "./actions/edit-room-modal";
import { DeleteRoomModal } from "./actions/delete-room-modal";
import { useRoomsCards } from "../hooks/use-rooms-cards";

export function RoomsGrid() {
  const {
    rooms,
    isLoading,
    filters,
    createModal,
    editModal,
    deleteModal,
    setSearch,
    setSort,
  } = useRoomsCards();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search ?? ""}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rooms..."
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={`${filters.sortBy ?? "name"}:${filters.sortOrder ?? "asc"}`}
            onValueChange={setSort}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name:asc">Name (A–Z)</SelectItem>
              <SelectItem value="name:desc">Name (Z–A)</SelectItem>
              <SelectItem value="createdAt:desc">Newest first</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={() => createModal.open()}>
            <Plus className="mr-2 h-4 w-4" /> Add Room
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <div className="flex h-44 flex-col items-center justify-center rounded-lg border border-dashed text-center">
          <p className="text-sm text-muted-foreground">No rooms found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onEdit={editModal.open}
              onDelete={deleteModal.open}
            />
          ))}
        </div>
      )}

      <CreateRoomModal
        open={createModal.isOpen}
        onOpenChange={createModal.onOpenChange}
      />
      <EditRoomModal
        room={editModal.data}
        open={editModal.isOpen}
        onOpenChange={editModal.onOpenChange}
      />
      <DeleteRoomModal
        room={deleteModal.data}
        open={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
      />
    </div>
  );
}
