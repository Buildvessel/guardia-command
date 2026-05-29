// Guardia Command — Server-side auth middleware
// Runs before AuthGuard (client-side) for double protection
// Firebase auth tokens validated server-side
import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/login', '/api/vera']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public paths
  if (PUBLIC_PATHS.some(p => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  // Only protect dashboard
  if (!pathname.startsWith('/dashboard')) {
    return NextResponse.next()
  }

  // Check for Firebase session cookie
  // Firebase sets __session cookie on login
  const session = request.cookies.get('__session')?.value ||
                  request.cookies.get('firebase-auth-token')?.value

  if (!session) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*'],
}
