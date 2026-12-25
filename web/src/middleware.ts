import { NextRequest, NextResponse } from 'next/server';

const AUTH_ROUTES = ['/login', '/forgot-password', '/reset-password'];
const REFRESH_COOKIE_NAME = 'srms_refresh_token';

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const hasRefreshCookie = Boolean(
    request.cookies.get(REFRESH_COOKIE_NAME)?.value,
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (!hasRefreshCookie && !isAuthRoute) {
    const loginUrl = new URL('/login', request.url);
    const nextPath = `${pathname}${search}`;
    if (nextPath && nextPath !== '/') {
      loginUrl.searchParams.set('next', nextPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (hasRefreshCookie && isAuthRoute) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
