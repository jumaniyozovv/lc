import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken, type Payload } from '@/backend/lib/jwt'

export type AuthenticatedHandler = (
  req: NextRequest,
  user: Payload
) => Promise<Response>

export async function withAuth(
  handler: AuthenticatedHandler,
  request: NextRequest
): Promise<Response> {
  try {
    const cookieToken = request.cookies.get('accessToken')?.value
    const authHeader = request.headers.get('authorization')
    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : undefined

    const token = cookieToken || bearerToken

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const payload = verifyAccessToken(token)
    return handler(request, payload)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid or expired token' },
      { status: 401 }
    )
  }
}