import { prisma } from '@/backend/lib/prisma'
import type { User, UserRoleType } from '@/backend/types/auth.types'

export interface UserFilters {
  role?: UserRoleType
}

export async function findUserByPhone(phone: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { phone },
  })
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      teacher: true,
      staff: true,
    },
  })
}

export async function createUser(
  data: {
    phone: string
    passwordHash: string
    firstName: string
    lastName: string
    role?: UserRoleType
  },
  isFirstUser = false
) {
  const role: UserRoleType = isFirstUser ? 'ADMIN' : data.role || 'TEACHER'

  return prisma.user.create({
    data: {
      phone: data.phone,
      passwordHash: data.passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role,
    },
    include: {
      teacher: true,
      staff: true,
    },
  })
}

export async function getAllUsers(filters: UserFilters = {}) {
  const where = {
    ...(filters.role && { role: filters.role }),
  }

  return prisma.user.findMany({
    where,
    include: {
      teacher: true,
      staff: true,
    },
    orderBy: {
      firstName: 'asc',
    },
  })
}

export async function updateUser(
  id: string,
  data: {
    phone?: string
    firstName?: string
    lastName?: string
    role?: UserRoleType
  }
) {
  return prisma.user.update({
    where: { id },
    data,
    include: {
      teacher: true,
      staff: true,
    },
  })
}

export async function deleteUser(id: string) {
  return prisma.user.delete({
    where: { id },
  })
}