import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  const sessionCookie = request.cookies.get("better-auth.session_token");

  // If user is trying to access auth pages while logged in, redirect to dashboard
  if (pathname.startsWith("/auth") && pathname !== "/auth/role-selection") {
    if (sessionCookie) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // Protect dashboard routes
  if (pathname.startsWith("/dashboard")) {
    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }
  }
  
  // Check if user is accessing home page without session
  if (pathname === "/" && !sessionCookie) {
    // Uncomment the line below to enable redirect to auth for unauthenticated users
    // return NextResponse.redirect(new URL("/auth", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};