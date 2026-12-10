import { Prisma } from '@prisma/client'
import { prisma } from '@/backend/lib/prisma'
import type {
  EnrollmentItem,
  EnrollmentSortField,
  EnrollmentStatusType,
  SortOrder,
} from '@/backend/types/enrollment.types'

const enrollmentInclude = {
  student: {
    select: {
      id: true,
      status: true,
      guardianName: true,
      guardianPhone: true,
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
  group: {
    select: {
      id: true,
      name: true,
      monthlyFee: true,
    },
  },
  _count: {
    select: {
      payments: true,
    },
  },
} satisfies Prisma.EnrollmentInclude

type RawEnrollment = Prisma.EnrollmentGetPayload<{
  include: typeof enrollmentInclude
}>

// In enrollment.repository.ts
export async function findStudentScheduleConflict(
  studentId: string,
  targetGroupId: string
): Promise<string | null> {
  const [targetSchedules, existingEnrollments] = await Promise.all([
    prisma.schedule.findMany({
      where: { groupId: targetGroupId, isActive: true },
    }),
    prisma.enrollment.findMany({
      where: {
        studentId,
        status: 'ACTIVE',
        groupId: { not: targetGroupId },
      },
      select: {
        group: {
          select: {
            name: true,
            schedules: { where: { isActive: true } },
          },
        },
      },
    }),
  ])

  const fmt = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

  for (const target of targetSchedules) {
    for (const enrollment of existingEnrollments) {
      for (const other of enrollment.group.schedules) {
        const sameDay = target.dayOfWeek === other.dayOfWeek
        const timeOverlap =
          target.startMinute < other.endMinute &&
          target.endMinute > other.startMinute
        const dateOverlap =
          (!target.effectiveTo || other.effectiveFrom <= target.effectiveTo) &&
          (!other.effectiveTo || other.effectiveTo >= target.effectiveFrom)

        if (sameDay && timeOverlap && dateOverlap) {
          return `Schedule conflict on ${target.dayOfWeek} (${fmt(other.startMinute)}–${fmt(other.endMinute)}) with group "${enrollment.group.name}"`
        }
      }
    }
  }

  return null
}

function mapEnrollment(row: RawEnrollment): EnrollmentItem {
  const groupFee = row.group.monthlyFee.toNumber()
  const customFee = row.monthlyFee ? row.monthlyFee.toNumber() : null

  return {
    id: row.id,
    studentId: row.studentId,
    groupId: row.groupId,
    status: row.status,
    enrolledAt: row.enrolledAt,
    leftAt: row.leftAt,
    monthlyFee: customFee,
    effectiveFee: customFee ?? groupFee,
    student: row.student,
    group: {
      ...row.group,
      monthlyFee: groupFee,
    },
    _count: row._count,
  }
}

export interface EnrollmentRepoListParams {
  skip: number
  take: number
  groupId?: string
  studentId?: string
  status?: EnrollmentStatusType
  search?: string
  sortBy: EnrollmentSortField
  sortOrder: SortOrder
}

function buildWhereClause(
  params: Omit<EnrollmentRepoListParams, 'skip' | 'take' | 'sortBy' | 'sortOrder'>
): Prisma.EnrollmentWhereInput {
  const trimmedSearch = params.search?.trim()

  return {
    ...(params.groupId && { groupId: params.groupId }),
    ...(params.studentId && { studentId: params.studentId }),
    ...(params.status && { status: params.status }),
    ...(trimmedSearch
      ? {
          student: {
            user: {
              OR: [
                { firstName: { contains: trimmedSearch, mode: 'insensitive' } },
                { lastName: { contains: trimmedSearch, mode: 'insensitive' } },
                { phone: { contains: trimmedSearch } },
              ],
            },
          },
        }
      : {}),
  }
}

export async function findManyPaginated(params: EnrollmentRepoListParams) {
  const where = buildWhereClause(params)
  const orderBy: Prisma.EnrollmentOrderByWithRelationInput = {
    [params.sortBy]: params.sortOrder,
  }

  const [rows, total] = await Promise.all([
    prisma.enrollment.findMany({
      where,
      skip: params.skip,
      take: params.take,
      orderBy,
      include: enrollmentInclude,
    }),
    prisma.enrollment.count({ where }),
  ])

  return { enrollments: rows.map(mapEnrollment), total }
}

export async function findEnrollmentById(id: string) {
  const row = await prisma.enrollment.findUnique({
    where: { id },
    include: enrollmentInclude,
  })
  return row ? mapEnrollment(row) : null
}

export async function findByStudentAndGroup(studentId: string, groupId: string) {
  const row = await prisma.enrollment.findUnique({
    where: { studentId_groupId: { studentId, groupId } },
    include: enrollmentInclude,
  })
  return row ? mapEnrollment(row) : null
}

export async function studentExists(studentId: string) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { id: true },
  })
  return Boolean(student)
}

export async function groupExists(groupId: string) {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    select: { id: true },
  })
  return Boolean(group)
}

export async function createEnrollmentRecord(data: {
  studentId: string
  groupId: string
  monthlyFee?: number | null
}) {
  const created = await prisma.enrollment.create({
    data: {
      studentId: data.studentId,
      groupId: data.groupId,
      monthlyFee:
        data.monthlyFee !== undefined && data.monthlyFee !== null
          ? new Prisma.Decimal(data.monthlyFee)
          : null,
    },
    include: enrollmentInclude,
  })

  return mapEnrollment(created)
}

export async function updateEnrollmentRecord(
  id: string,
  data: {
    status?: EnrollmentStatusType
    monthlyFee?: number | null
    enrolledAt?: Date
    leftAt?: Date | null
  }
) {
  const updated = await prisma.enrollment.update({
    where: { id },
    data: {
      ...(data.status !== undefined && { status: data.status }),
      ...(data.monthlyFee !== undefined && {
        monthlyFee:
          data.monthlyFee !== null ? new Prisma.Decimal(data.monthlyFee) : null,
      }),
      ...(data.enrolledAt !== undefined && { enrolledAt: data.enrolledAt }),
      ...(data.leftAt !== undefined && { leftAt: data.leftAt }),
    },
    include: enrollmentInclude,
  })

  return mapEnrollment(updated)
}

export async function deleteEnrollmentRecord(id: string) {
  return prisma.enrollment.delete({
    where: { id },
    select: { id: true },
  })
}