import { hashPassword } from '@/backend/lib/password'
import * as userRepo from '@/backend/repositories/user.repository'
import type { User, UserRoleType } from '@/backend/types/auth.types'
import type {
  CreateUserInput,
  PaginatedUsersResponse,
  ServiceResponse,
  UpdateUserInput,
  UserFilters,
} from '@/backend/types/user.types'

const LOGIN_ROLES: UserRoleType[] = ['ADMIN', 'TEACHER']

export async function getAllUsers(
  filters: UserFilters = {}
): Promise<ServiceResponse<PaginatedUsersResponse>> {
  const page = Math.max(1, Math.floor(Number(filters.page) || 1))
  const limit = Math.min(100, Math.max(1, Math.floor(Number(filters.limit) || 10)))
  const skip = (page - 1) * limit

  const { users, total } = await userRepo.findManyPaginated({
    skip,
    take: limit,
    search: filters.search,
    role: filters.role,
    loginAccessOnly: filters.loginAccessOnly,
    sortBy: filters.sortBy || 'firstName',
    sortOrder: filters.sortOrder || 'asc',
  })

  return {
    success: true,
    statusCode: 200,
    data: {
      data: users,
      total,
    },
  }
}

export async function getUserById(id: string): Promise<ServiceResponse<User>> {
  const user = await userRepo.findUserById(id)

  if (!user) {
    return { success: false, statusCode: 404, error: 'User not found' }
  }

  return {
    success: true,
    statusCode: 200,
    data: user,
  }
}

export async function createUser(
  data: CreateUserInput
): Promise<ServiceResponse<User>> {
  const existingUser = await userRepo.findUserByPhone(data.phone)
  if (existingUser) {
    return {
      success: false,
      statusCode: 409,
      error: 'User with this phone number already exists',
    }
  }

  const userCount = await userRepo.countUsers()
  const role: UserRoleType = userCount === 0 ? 'ADMIN' : data.role || 'TEACHER'
  const requiresPassword = LOGIN_ROLES.includes(role)

  if (requiresPassword && !data.password) {
    return {
      success: false,
      statusCode: 400,
      error: 'Password is required for Admin and Teacher accounts',
    }
  }

  const passwordHash =
    requiresPassword && data.password ? await hashPassword(data.password) : null

const created = await userRepo.createUserRecord({
    phone: data.phone,
    passwordHash,
    firstName: data.firstName,
    lastName: data.lastName,
    role,
    dateOfBirth: data.dateOfBirth,
    address: data.address,
    specialization: data.specialization,
    qualification: data.qualification,
    position: data.position,
    email: data.email,
    status: data.status,
    guardianName: data.guardianName,
    guardianPhone: data.guardianPhone,
  })

  return {
    success: true,
    statusCode: 201,
    message: 'User created successfully',
    data: created,
  }
}

export async function updateUser(
  id: string,
  data: UpdateUserInput
): Promise<ServiceResponse<User>> {
  const existingUser = await userRepo.findUserById(id)
  if (!existingUser) {
    return { success: false, statusCode: 404, error: 'User not found' }
  }

  if (data.phone && data.phone !== existingUser.phone) {
    const phoneOwner = await userRepo.findUserByPhone(data.phone)
    if (phoneOwner && phoneOwner.id !== id) {
      return {
        success: false,
        statusCode: 409,
        error: 'User with this phone number already exists',
      }
    }
  }

  const nextRole = data.role ?? existingUser.role
  const allowsLogin = LOGIN_ROLES.includes(nextRole)
  let nextPasswordHash: string | null | undefined

  if (!allowsLogin) {
    nextPasswordHash = null
  } else if (data.password) {
    nextPasswordHash = await hashPassword(data.password)
  }

const updated = await userRepo.updateUserRecord(id, {
    targetRole: nextRole,
    ...(data.phone !== undefined && { phone: data.phone }),
    ...(data.firstName !== undefined && { firstName: data.firstName }),
    ...(data.lastName !== undefined && { lastName: data.lastName }),
    ...(data.role !== undefined && { role: data.role }),
    ...(nextPasswordHash !== undefined && { passwordHash: nextPasswordHash }),
    specialization: data?.specialization,
    qualification: data.qualification,
    position: data.position,
    email: data.email,
    dateOfBirth: data.dateOfBirth,
    address: data.address,
    status: data.status,
    guardianName: data.guardianName,
    guardianPhone: data.guardianPhone,
  })

  return {
    success: true,
    statusCode: 200,
    message: 'User updated successfully',
    data: updated,
  }
}

export async function deleteUser(id: string): Promise<ServiceResponse<{ id: string }>> {
  const existingUser = await userRepo.findUserById(id)
  if (!existingUser) {
    return { success: false, statusCode: 404, error: 'User not found' }
  }

  await userRepo.deleteUserRecord(id)

  return {
    success: true,
    statusCode: 200,
    message: 'User deleted successfully',
    data: { id },
  }
}