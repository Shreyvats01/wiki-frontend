import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Define protected and public routes
  const isAuthRoute = pathname.startsWith('/auth')
  const isAppRoute = pathname.startsWith('/app')

  // Get the JWT from cookies
  const hasToken = request.cookies.get('jwt');

  // 1. If user is on an auth page but already has a token, send them to /app
  if (isAuthRoute && hasToken) {
    return NextResponse.redirect(new URL('/app', request.url))
  }

  // 2. If user is trying to access protected routes but has NO token, send to login
  if ((isAppRoute) && !hasToken) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  return NextResponse.next()
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|public).*)'],
}
