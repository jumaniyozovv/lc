import jwt from 'jsonwebtoken'
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from '../config'
import type { UserRoleType } from '@/backend/types/auth.types'

export interface Payload {
  userId: string
  role: UserRoleType
  phone: string
}

function getAccessSecret(): string {
  const secret = process.env.ACCESS_TOKEN_SECRET
  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET is not configured')
  }
  return secret
}

function getRefreshSecret(): string {
  const secret = process.env.REFRESH_TOKEN_SECRET
  if (!secret) {
    throw new Error('REFRESH_TOKEN_SECRET is not configured')
  }
  return secret
}

export function generateAccessToken(payload: Payload): string {
  return jwt.sign(
    {
      userId: payload.userId,
      role: payload.role,
      phone: payload.phone,
    },
    getAccessSecret(),
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
  )
}

export function generateRefreshToken(payload: Payload): string {
  return jwt.sign(
    {
      userId: payload.userId,
      role: payload.role,
      phone: payload.phone,
    },
    getRefreshSecret(),
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  )
}

export function verifyAccessToken(token: string): Payload {
  return jwt.verify(token, getAccessSecret()) as Payload
}

export function verifyRefreshToken(token: string): Payload {
  return jwt.verify(token, getRefreshSecret()) as Payload
}