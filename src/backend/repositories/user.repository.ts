import { Prisma } from '@prisma/client'
import { prisma } from '@/backend/lib/prisma'
import type { UserRoleType } from '@/backend/types/auth.types'
import type {
  SortOrder,
  StaffPositionType,
  StudentStatusType,
  UserSortField,
} from '@/backend/types/user.types'

// Shared safe selection so passwordHash is never returned in standard queries
const safeUserSelect = {
  id: true,
  phone: true,
  firstName: true,
  lastName: true,
  role: true,
  dateOfBirth:true,
  address:true,
  createdAt: true,
  updatedAt: true,
  teacher: true,
  staff: true,
  student: true,
} satisfies Prisma.UserSelect

export interface RepositoryListParams {
  skip: number
  take: number
  search?: string
  role?: UserRoleType
  loginAccessOnly?: boolean
  sortBy: UserSortField
  sortOrder: SortOrder
}

function buildWhereClause(
  params: Omit<RepositoryListParams, 'skip' | 'take' | 'sortBy' | 'sortOrder'>
): Prisma.UserWhereInput {
  const { search, role, loginAccessOnly } = params
  const trimmedSearch = search?.trim()

  return {
    ...(role
      ? { role }
      : loginAccessOnly
        ? { role: { in: ['ADMIN', 'TEACHER'] } }
        : {}),
    ...(trimmedSearch
      ? {
          OR: [
            { firstName: { contains: trimmedSearch, mode: 'insensitive' } },
            { lastName: { contains: trimmedSearch, mode: 'insensitive' } },
            { phone: { contains: trimmedSearch } },
          ],
        }
      : {}),
  }
}

export async function findManyPaginated(params: RepositoryListParams) {
  const where = buildWhereClause(params)
  const orderBy: Prisma.UserOrderByWithRelationInput = {
    [params.sortBy]: params.sortOrder,
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: params.skip,
      take: params.take,
      orderBy,
      select: safeUserSelect,
    }),
    prisma.user.count({ where }),
  ])

  return { users, total }
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: safeUserSelect,
  })
}

export async function findUserByPhone(phone: string) {
  return prisma.user.findUnique({
    where: { phone },
    select: safeUserSelect,
  })
}

// Use ONLY inside auth.service when verifying login credentials
export async function findUserWithPasswordByPhone(phone: string) {
  return prisma.user.findUnique({
    where: { phone },
  })
}

export async function countUsers() {
  return prisma.user.count()
}

export async function createUserRecord(data: {
  phone: string
  passwordHash: string | null
  firstName: string
  lastName: string
  role: UserRoleType
  specialization?: string
  qualification?: string
  position?: StaffPositionType
  email?: string
  dateOfBirth?: Date | string
  address?: string
  status?: StudentStatusType
  guardianName?: string
  guardianPhone?: string
}) {
  return prisma.user.create({
    data: {
      phone: data.phone,
      passwordHash: data.passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
      address: data.address?.trim()||null,
      ...(data.role === 'TEACHER' && {
        teacher: {
          create: {
            specialization: data.specialization,
            qualification: data.qualification,
          },
        },
      }),
      ...(data.role === 'STAFF' && {
        staff: {
          create: {
            position: data.position ?? 'OTHER',
          },
        },
      }),
      ...(data.role === 'STUDENT' && {
        student: {
          create: {
            email: data.email,
            status: data.status ?? 'ACTIVE',
            guardianName: data.guardianName,
            guardianPhone: data.guardianPhone,
          },
        },
      }),
    },
    select: safeUserSelect,
  })
}

export async function updateUserRecord(
  id: string,
  data: {
    targetRole: UserRoleType
    phone?: string
    passwordHash?: string | null
    firstName?: string
    lastName?: string
    role?: UserRoleType
    specialization?: string
    qualification?: string
    position?: StaffPositionType
    email?: string
    dateOfBirth?: Date | string
    address?: string
    status?: StudentStatusType
    guardianName?: string
    guardianPhone?: string
  }
) {
  return prisma.user.update({
    where: { id },
    data: {
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.passwordHash !== undefined && { passwordHash: data.passwordHash }),
      ...(data.firstName !== undefined && { firstName: data.firstName }),
      ...(data.lastName !== undefined && { lastName: data.lastName }),
      ...(data.role !== undefined && { role: data.role }),
      ...(data.dateOfBirth !== undefined && {
          dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
          }),
      ...(data.address !== undefined && {
          address: data.address?.trim() || null,
          }),
      ...(data.targetRole === 'TEACHER' && {
        teacher: {
          upsert: {
            create: {
              specialization: data.specialization,
              qualification: data.qualification,
            },
            update: {
              ...(data.specialization !== undefined && { specialization: data.specialization }),
              ...(data.qualification !== undefined && { qualification: data.qualification }),
            },
          },
        },
      }),

      ...(data.targetRole === 'STAFF' && {
        staff: {
          upsert: {
            create: { position: data.position ?? 'OTHER' },
            update: {
              ...(data.position !== undefined && { position: data.position }),
            },
          },
        },
      }),

      ...(data.targetRole === 'STUDENT' && {
        student: {
          upsert: {
            create: {
              email: data.email,
              status: data.status ?? 'ACTIVE',
              guardianName: data.guardianName,
              guardianPhone: data.guardianPhone,
            },
            update: {
              ...(data.email !== undefined && { email: data.email }),
              ...(data.dateOfBirth !== undefined && {
                dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
              }),
              ...(data.address !== undefined && { address: data.address }),
              ...(data.status !== undefined && { status: data.status }),
              ...(data.guardianName !== undefined && { guardianName: data.guardianName }),
              ...(data.guardianPhone !== undefined && { guardianPhone: data.guardianPhone }),
            },
          },
        },
      }),
    },
    select: safeUserSelect,
  })
}

export async function deleteUserRecord(id: string) {
  return prisma.user.delete({
    where: { id },
    select: safeUserSelect,
  })
}