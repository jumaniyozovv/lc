import { NextRequest, NextResponse } from 'next/server'
import { refreshToken, AuthError } from '@/backend/services/auth.service'
import {
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_MAX_AGE,
  COOKIE_OPTIONS,
} from '@/backend/config'

function clearAuthCookies(response: NextResponse) {
  response.cookies.set('accessToken', '', { ...COOKIE_OPTIONS, maxAge: 0 })
  response.cookies.set('refreshToken', '', { ...COOKIE_OPTIONS, maxAge: 0 })
  return response
}

export async function POST(request: NextRequest) {
  try {
    const cookieToken = request.cookies.get('refreshToken')?.value
    let token = cookieToken

    if (!token) {
      const body = await request.json().catch(() => ({}))
      token = body?.refreshToken
    }

    if (!token) {
      return clearAuthCookies(
        NextResponse.json(
          { success: false, error: 'Refresh token is required' },
          { status: 401 }
        )
      )
    }

    const result = await refreshToken({refreshToken:token})

    const response = NextResponse.json({
      success: true,
      user: result.user,
    })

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
      return clearAuthCookies(
        NextResponse.json(
          { success: false, error: error.message },
          { status: error.statusCode }
        )
      )
    }

    console.error('REFRESH ERROR:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}