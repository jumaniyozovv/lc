import { NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const accessToken = request.cookies.get('accessToken')?.value
  const refreshToken = request.cookies.get('refreshToken')?.value

  const isLoginPage = pathname === '/login'
  const isProtected =
    pathname === '/dashboard' || pathname.startsWith('/dashboard/')

  if (!accessToken && !refreshToken && isProtected) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (accessToken && isLoginPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/login', '/dashboard/:path*'],
}