import { Prisma } from '@prisma/client'
import { prisma } from '@/backend/lib/prisma'
import type {
  GroupListItem,
  GroupSortField,
  GroupStatusType,
  SortOrder,
} from '@/backend/types/group.types'

const groupInclude = {
  subject: {
    select: {
      id: true,
      name: true,
    },
  },
  teacher: {
    select: {
      id: true,
      specialization: true,
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
    },
  },
  _count: {
    select: {
      enrollments: true,
      schedules: true,
    },
  },
} satisfies Prisma.GroupInclude

type RawGroupWithRelations = Prisma.GroupGetPayload<{
  include: typeof groupInclude
}>

function mapGroup(group: RawGroupWithRelations): GroupListItem {
  return {
    ...group,
    monthlyFee: group.monthlyFee.toNumber(),
  }
}

export interface GroupRepoListParams {
  skip: number
  take: number
  search?: string
  status?: GroupStatusType
  subjectId?: string
  teacherId?: string
  sortBy: GroupSortField
  sortOrder: SortOrder
}

function buildWhereClause(
  params: Omit<GroupRepoListParams, 'skip' | 'take' | 'sortBy' | 'sortOrder'>
): Prisma.GroupWhereInput {
  const trimmedSearch = params.search?.trim()

  return {
    ...(params.status && { status: params.status }),
    ...(params.subjectId && { subjectId: params.subjectId }),
    ...(params.teacherId && { teacherId: params.teacherId }),
    ...(trimmedSearch
      ? {
          OR: [
            { name: { contains: trimmedSearch, mode: 'insensitive' } },
            { code: { contains: trimmedSearch, mode: 'insensitive' } },
            { subject: { name: { contains: trimmedSearch, mode: 'insensitive' } } },
          ],
        }
      : {}),
  }
}

export async function findManyPaginated(params: GroupRepoListParams) {
  const where = buildWhereClause(params)
  const orderBy: Prisma.GroupOrderByWithRelationInput = {
    [params.sortBy]: params.sortOrder,
  }

  const [rows, total] = await Promise.all([
    prisma.group.findMany({
      where,
      skip: params.skip,
      take: params.take,
      orderBy,
      include: groupInclude,
    }),
    prisma.group.count({ where }),
  ])

  return {
    groups: rows.map(mapGroup),
    total,
  }
}

export async function findGroupById(id: string) {
  const group = await prisma.group.findUnique({
    where: { id },
    include: groupInclude,
  })

  return group ? mapGroup(group) : null
}

export async function findGroupByCode(code: string) {
  return prisma.group.findUnique({
    where: { code },
    select: { id: true, code: true },
  })
}

export async function subjectExists(subjectId: string) {
  const subject = await prisma.subject.findUnique({
    where: { id: subjectId },
    select: { id: true },
  })
  return Boolean(subject)
}

export async function teacherExists(teacherId: string) {
  const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
    select: { id: true },
  })
  return Boolean(teacher)
}

export async function hasGroupDependencies(id: string) {
  const group = await prisma.group.findUnique({
    where: { id },
    select: {
      _count: {
        select: {
          enrollments: true,
          schedules: true,
          sessions: true,
        },
      },
    },
  })

  if (!group) return false

  return (
    group._count.enrollments > 0 ||
    group._count.schedules > 0 ||
    group._count.sessions > 0
  )
}

export async function createGroupRecord(data: {
  name: string
  code?: string | null
  description?: string | null
  status?: GroupStatusType
  monthlyFee: number
  subjectId: string
  teacherId?: string | null
}) {
  const created = await prisma.group.create({
    data: {
      name: data.name,
      code: data.code ?? null,
      description: data.description ?? null,
      status: data.status ?? 'ACTIVE',
      monthlyFee: new Prisma.Decimal(data.monthlyFee),
      subjectId: data.subjectId,
      teacherId: data.teacherId ?? null,
    },
    include: groupInclude,
  })

  return mapGroup(created)
}

export async function updateGroupRecord(
  id: string,
  data: {
    name?: string
    code?: string | null
    description?: string | null
    status?: GroupStatusType
    monthlyFee?: number
    subjectId?: string
    teacherId?: string | null
  }
) {
  const updated = await prisma.group.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.code !== undefined && { code: data.code }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.monthlyFee !== undefined && {
        monthlyFee: new Prisma.Decimal(data.monthlyFee),
      }),
      ...(data.subjectId !== undefined && { subjectId: data.subjectId }),
      ...(data.teacherId !== undefined && { teacherId: data.teacherId }),
    },
    include: groupInclude,
  })

  return mapGroup(updated)
}

export async function deleteGroupRecord(id: string) {
  return prisma.group.delete({
    where: { id },
    select: { id: true },
  })
}