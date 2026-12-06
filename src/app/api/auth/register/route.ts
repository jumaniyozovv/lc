import { NextRequest, NextResponse } from 'next/server'
import { authService, AuthError } from '@/backend/services/auth.service'
import {
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_MAX_AGE,
  COOKIE_OPTIONS,
} from '@/backend/config'

export async function POST(request: NextRequest) {
  try {
    const { phone, password, firstName, lastName, role } = await request.json()

    const result = await authService.register(
      phone,
      password,
      firstName,
      lastName,
      role
    )

    const response = NextResponse.json(
      { success: true, user: result.user },
      { status: 201 }
    )

    response.cookies.set('accessToken', result.accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: ACCESS_TOKEN_MAX_AGE,
    })

    response.cookies.set('refreshToken', result.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: REFRESH_TOKEN_MAX_AGE,
    })

    return response
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.statusCode }
      )
    }

    console.error('REGISTER ERROR:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}