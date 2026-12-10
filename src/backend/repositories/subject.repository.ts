import { Prisma } from '@prisma/client'
import { prisma } from '@/backend/lib/prisma'
import type { SortOrder, SubjectSortField } from '@/backend/types/subject.types'

const subjectSelect = {
  id: true,
  name: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      groups: true,
    },
  },
} satisfies Prisma.SubjectSelect

export interface SubjectRepoListParams {
  skip: number
  take: number
  search?: string
  sortBy: SubjectSortField
  sortOrder: SortOrder
}

function buildWhereClause(search?: string): Prisma.SubjectWhereInput {
  const trimmed = search?.trim()
  if (!trimmed) return {}

  return {
    OR: [
      { name: { contains: trimmed, mode: 'insensitive' } },
      { description: { contains: trimmed, mode: 'insensitive' } },
    ],
  }
}

export async function findManyPaginated(params: SubjectRepoListParams) {
  const where = buildWhereClause(params.search)
  const orderBy: Prisma.SubjectOrderByWithRelationInput = {
    [params.sortBy]: params.sortOrder,
  }

  const [subjects, total] = await Promise.all([
    prisma.subject.findMany({
      where,
      skip: params.skip,
      take: params.take,
      orderBy,
      select: subjectSelect,
    }),
    prisma.subject.count({ where }),
  ])

  return { subjects, total }
}

export async function findSubjectById(id: string) {
  return prisma.subject.findUnique({
    where: { id },
    select: subjectSelect,
  })
}

export async function findSubjectByName(name: string) {
  return prisma.subject.findFirst({
    where: {
      name: { equals: name, mode: 'insensitive' },
    },
    select: { id: true, name: true },
  })
}

export async function createSubjectRecord(data: {
  name: string
  description: string | null
}) {
  return prisma.subject.create({
    data,
    select: subjectSelect,
  })
}

export async function updateSubjectRecord(
  id: string,
  data: {
    name?: string
    description?: string | null
  }
) {
  return prisma.subject.update({
    where: { id },
    data,
    select: subjectSelect,
  })
}

export async function deleteSubjectRecord(id: string) {
  return prisma.subject.delete({
    where: { id },
    select: { id: true },
  })
}