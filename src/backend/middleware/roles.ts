import { NextRequest, NextResponse } from 'next/server'
import type { Payload } from '@/backend/lib/jwt'
import type { UserRoleType } from '@/backend/types/auth.types'
import type { AuthenticatedHandler } from './with-auth'

export const ADMIN: UserRoleType = 'ADMIN'
export const TEACHER: UserRoleType = 'TEACHER'

export const rolePermissions: Record<UserRoleType, string[]> = {
  ADMIN: ['*'],
  TEACHER: [
    'lessons:view',
    'lessons:create',
    'lessons:update',
    'attendances:view',
    'attendances:mark',
    'students:view',
    'groups:view',
  ],
}

export function requireRole(allowedRoles: UserRoleType[]) {
  return function (handler: AuthenticatedHandler): AuthenticatedHandler {
    return async function (req: NextRequest, user: Payload) {
      if (!allowedRoles.includes(user.role)) {
        return NextResponse.json(
          { success: false, error: 'Access denied - insufficient permissions' },
          { status: 403 }
        )
      }

      return handler(req, user)
    }
  }
}

export function requirePermission(requiredPermission: string) {
  return function (handler: AuthenticatedHandler): AuthenticatedHandler {
    return async function (req: NextRequest, user: Payload) {
      const permissions = rolePermissions[user.role] || []

      if (!permissions.includes('*') && !permissions.includes(requiredPermission)) {
        return NextResponse.json(
          {
            success: false,
            error: `Access denied - missing permission: ${requiredPermission}`,
          },
          { status: 403 }
        )
      }

      return handler(req, user)
    }
  }
}