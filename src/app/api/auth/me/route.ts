import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/backend/middleware/with-auth'
import { prisma } from '@/backend/lib/prisma'

export async function GET(request: NextRequest) {
  return withAuth(async (_req, payload) => {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    })
  }, request)
}