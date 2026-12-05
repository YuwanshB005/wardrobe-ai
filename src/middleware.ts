import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth';

const protectedRoutes = ['/closet', '/canvas', '/stylist', '/lookbook', '/profile'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  const isOnboarding = pathname === '/onboarding';
  
  if (isProtectedRoute || isOnboarding) {
    const token = request.cookies.get('auth-token')?.value;
    
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // If user hasn't completed onboarding, redirect to onboarding
    // (unless they're already on the onboarding page)
    if (!payload.onboarded && !isOnboarding) {
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }

    // If user is onboarded but trying to access onboarding page, redirect to closet
    if (payload.onboarded && isOnboarding) {
      return NextResponse.redirect(new URL('/closet', request.url));
    }
  }
  
  // Redirect logged in users away from auth pages
  if (pathname === '/login' || pathname === '/signup') {
    const token = request.cookies.get('auth-token')?.value;
    if (token) {
      const payload = await verifyToken(token);
      if (payload) {
        if (!payload.onboarded) {
          return NextResponse.redirect(new URL('/onboarding', request.url));
        }
        return NextResponse.redirect(new URL('/closet', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|fashion).*)'],
};
