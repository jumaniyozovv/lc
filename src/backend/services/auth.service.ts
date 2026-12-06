import { prisma } from '@/backend/lib/prisma'
import { hashPassword, comparePassword } from '@/backend/lib/password'
import { generateAccessToken, generateRefreshToken } from '@/backend/lib/jwt'
import {
  storeRefreshToken,
  removeRefreshToken,
  validateRefreshToken,
} from '@/backend/repositories/refresh-token.repository'
import type { User, UserRoleType } from '@/backend/types/auth.types'
import { loginSchema, registerSchema } from '@/backend/validators/auth.validators'

export class AuthError extends Error {
  statusCode: number

  constructor(message: string, statusCode = 400) {
    super(message)
    this.name = 'AuthError'
    this.statusCode = statusCode
  }
}

export class AuthService {
  async login(
    phone: string,
    password: string
  ): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const result = loginSchema.safeParse({ phone, password })
    if (!result.success) {
      throw new AuthError('Invalid input data', 400)
    }

    // Override global omit so passwordHash can be verified
    const user = await prisma.user.findUnique({
      where: { phone: result.data.phone },
      omit: { passwordHash: false },
    })

    if (!user) {
      throw new AuthError('Invalid phone or password', 401)
    }

    const isPasswordValid = await comparePassword(
      result.data.password,
      user.passwordHash
    )
    if (!isPasswordValid) {
      throw new AuthError('Invalid phone or password', 401)
    }

    const tokenPayload = {
      userId: user.id,
      role: user.role as UserRoleType,
      phone: user.phone,
    }

    const accessToken = generateAccessToken(tokenPayload)
    const refreshToken = generateRefreshToken(tokenPayload)

    await storeRefreshToken(user.id, refreshToken)

    return {
      user: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role as UserRoleType,
      },
      accessToken,
      refreshToken,
    }
  }

  async register(
    phone: string,
    password: string,
    firstName: string,
    lastName: string,
    role?: UserRoleType
  ): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const userCount = await prisma.user.count()
    if (userCount > 0) {
      throw new AuthError('Public registration is closed', 403)
    }

    const result = registerSchema.safeParse({
      phone,
      password,
      firstName,
      lastName,
      role,
    })

    if (!result.success) {
      throw new AuthError('Invalid input data', 400)
    }

    const existingUser = await prisma.user.findUnique({
      where: { phone: result.data.phone },
    })

    if (existingUser) {
      throw new AuthError('User with this phone number already exists', 409)
    }

    const passwordHash = await hashPassword(result.data.password)

    // First user is always ADMIN
    const user = await prisma.user.create({
      data: {
        phone: result.data.phone,
        passwordHash,
        firstName: result.data.firstName,
        lastName: result.data.lastName,
        role: 'ADMIN',
      },
    })

    const tokenPayload = {
      userId: user.id,
      role: user.role as UserRoleType,
      phone: user.phone,
    }

    const accessToken = generateAccessToken(tokenPayload)
    const refreshToken = generateRefreshToken(tokenPayload)

    await storeRefreshToken(user.id, refreshToken)

    return {
      user: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role as UserRoleType,
      },
      accessToken,
      refreshToken,
    }
  }

  async refreshToken(
    token: string
  ): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const { valid, payload } = await validateRefreshToken(token)

    if (!valid || !payload) {
      throw new AuthError('Invalid or expired refresh token', 401)
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    })

    if (!user) {
      throw new AuthError('User not found', 401)
    }

    const tokenPayload = {
      userId: user.id,
      role: user.role as UserRoleType,
      phone: user.phone,
    }

    const accessToken = generateAccessToken(tokenPayload)
    const refreshToken = generateRefreshToken(tokenPayload)

    await storeRefreshToken(user.id, refreshToken)

    return {
      user: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role as UserRoleType,
      },
      accessToken,
      refreshToken,
    }
  }

  async logout(userId: string): Promise<void> {
    await removeRefreshToken(userId)
  }
}

export const authService = new AuthService()