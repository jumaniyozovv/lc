import { Prisma } from "@prisma/client";
import { prisma } from "@/backend/lib/prisma";
import type { RoomSortField, SortOrder } from "@/backend/types/room.types";

const roomSelect = {
  id: true,
  name: true,
  location: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      schedules: true,
    },
  },
} satisfies Prisma.RoomSelect;

export interface RoomRepoListParams {
  skip: number;
  take: number;
  search?: string;
  sortBy: RoomSortField;
  sortOrder: SortOrder;
}

function buildWhereClause(search?: string): Prisma.RoomWhereInput {
  const trimmed = search?.trim();
  if (!trimmed) return {};

  return {
    OR: [
      { name: { contains: trimmed, mode: "insensitive" } },
      { location: { contains: trimmed, mode: "insensitive" } },
    ],
  };
}

export async function findManyPaginated(params: RoomRepoListParams) {
  const where = buildWhereClause(params.search);
  const orderBy: Prisma.RoomOrderByWithRelationInput = {
    [params.sortBy]: params.sortOrder,
  };

  const [rooms, total] = await Promise.all([
    prisma.room.findMany({
      where,
      skip: params.skip,
      take: params.take,
      orderBy,
      select: roomSelect,
    }),
    prisma.room.count({ where }),
  ]);

  return { rooms, total };
}

export async function findRoomById(id: string) {
  return prisma.room.findUnique({
    where: { id },
    select: roomSelect,
  });
}

export async function findRoomByName(name: string) {
  return prisma.room.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
    select: { id: true, name: true },
  });
}

export async function createRoomRecord(data: {
  name: string;
  location: string | null;
}) {
  return prisma.room.create({
    data,
    select: roomSelect,
  });
}

export async function updateRoomRecord(
  id: string,
  data: { name?: string; location?: string | null },
) {
  return prisma.room.update({
    where: { id },
    data,
    select: roomSelect,
  });
}

export async function deleteRoomRecord(id: string) {
  return prisma.room.delete({
    where: { id },
    select: { id: true },
  });
}
