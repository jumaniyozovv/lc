import { NextRequest, NextResponse } from 'next/server'
import { authService } from '@/backend/services/auth.service'
import { verifyAccessToken, verifyRefreshToken } from '@/backend/lib/jwt'
import { COOKIE_OPTIONS } from '@/backend/config'

export async function POST(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('accessToken')?.value
    const refreshToken = request.cookies.get('refreshToken')?.value

    let userId: string | undefined

    if (accessToken) {
      try {
        userId = verifyAccessToken(accessToken).userId
      } catch {
        // Ignore expired/invalid access token during logout
      }
    }

    if (!userId && refreshToken) {
      try {
        userId = verifyRefreshToken(refreshToken).userId
      } catch {
        // Ignore expired/invalid refresh token during logout
      }
    }

    if (userId) {
      await authService.logout(userId)
    }

    const response = NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    })

    response.cookies.set('accessToken', '', { ...COOKIE_OPTIONS, maxAge: 0 })
    response.cookies.set('refreshToken', '', { ...COOKIE_OPTIONS, maxAge: 0 })

    return response
  } catch (error) {
    console.error('LOGOUT ERROR:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}