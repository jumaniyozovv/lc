import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { authService } from '@/backend/services/auth.service'
import type { User } from '@/backend/types/auth.types'

// POST /api/auth/login - Login by phone number
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phone, password } = body

    // Attempt login
    const loginResult = await authService.login(phone, password)

    return NextResponse.json({
      user: loginResult.user,
      accessToken: loginResult.accessToken,
      refreshToken: loginResult.refreshToken,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET /api/auth/me - Get current user info
export async function GET(request: NextRequest) {
  try {
    // In a real implementation, we'd verify the token from the request
    // For now, return a placeholder user
    const user: User = {
      id: 'user-id',
      phone: '',
      firstName: '',
      lastName: '',
      role: 'TEACHER',
    }

    // In a real implementation, we'd get the access token from the cookie/header
    const accessToken = 'dummy-access-token'
    const refreshValue = 'dummy-refresh-token'

    return NextResponse.json({
      user,
      accessToken,
      refreshValue,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/auth/logout - Logout
export async function DELETE(request: NextRequest) {
  try {
    // In a real implementation, we'd get the user ID from the token
    // and call authService.logout(userId)
    return NextResponse.json({
      message: 'Logged out successfully',
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/auth/refresh - Refresh access token
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const bodyRefreshToken = body.refreshToken

    // In a real implementation, we'd call authService.refreshToken(bodyRefreshToken)
    const user: User = {
      id: 'user-id',
      phone: '',
      firstName: '',
      lastName: '',
      role: 'TEACHER',
    }

    const accessToken = 'new-access-token'
    const newRefreshToken = 'new-refresh-token'

    return NextResponse.json({
      user,
      accessToken,
      refreshToken: newRefreshToken,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}