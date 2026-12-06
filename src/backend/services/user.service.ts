import { prisma } from '@/backend/lib/prisma'
import { hashPassword } from '@/backend/lib/password'
import type { User, UserRoleType } from '@/backend/types/auth.types'

export class UserService {
  async getAllUsers(
    filters: {
      role?: UserRoleType
      page?: number
      limit?: number
    } = {}
  ): Promise<{ users: User[]; total: number; page: number; totalPages: number }> {
    const page = filters.page || 1
    const limit = filters.limit || 10
    const skip = (page - 1) * limit

    const where = {
      ...(filters.role && { role: filters.role }),
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { firstName: 'asc' },
      }),
      prisma.user.count({ where }),
    ])

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getUserById(id: string): Promise<{ user: User | null; error?: string }> {
    const user = await prisma.user.findUnique({
      where: { id },
    })

    if (!user) {
      return { user: null, error: 'User not found' }
    }

    return { user }
  }

  async createUser(data: {
    phone: string
    password: string
    firstName: string
    lastName: string
    role?: UserRoleType
  }): Promise<{ user: User | null; error?: string }> {
    const existingUser = await prisma.user.findUnique({
      where: { phone: data.phone },
    })

    if (existingUser) {
      return { user: null, error: 'User with this phone number already exists' }
    }

    const passwordHash = await hashPassword(data.password)
    const userCount = await prisma.user.count()
    const role: UserRoleType = userCount === 0 ? 'ADMIN' : data.role || 'TEACHER'

    const user = await prisma.user.create({
      data: {
        phone: data.phone,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role,
      },
    })

    return { user }
  }

  async updateUser(
    id: string,
    data: {
      phone?: string
      firstName?: string
      lastName?: string
      role?: UserRoleType
    }
  ): Promise<{ user: User | null; error?: string }> {
    if (data.phone) {
      const existingUser = await prisma.user.findUnique({
        where: { phone: data.phone },
      })

      if (existingUser && existingUser.id !== id) {
        return { user: null, error: 'User with this phone number already exists' }
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data,
    })

    return { user }
  }

  async deleteUser(id: string): Promise<{ success: boolean; error?: string }> {
    await prisma.user.delete({
      where: { id },
    })
    return { success: true }
  }
}

export const userService = new UserService()