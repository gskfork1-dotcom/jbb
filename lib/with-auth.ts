import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function withAuth(request: NextRequest, handler: (request: NextRequest, session: { user: { id: string; role?: string } }) => Promise<NextResponse>) {
  try {
    // Try to get session using multiple methods
    let session;
    
    // Method 1: Using Authorization header if present
    const authHeader = request.headers.get("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.substring(7);
        const headersWithAuth = new Headers();
        headersWithAuth.set("Authorization", `Bearer ${token}`);
        
        session = await auth.api.getSession({ headers: headersWithAuth });
      } catch {
        console.error("Error getting session from Authorization header");
      }
    }
    
    // Method 2: Using headers if no session from Authorization header
    if (!session) {
      try {
        session = await auth.api.getSession({ headers: request.headers });
      } catch {
        console.error("Error getting session from headers");
      }
    }
    
    // Method 3: Using cookies directly if method 2 fails
    if (!session) {
      try {
        const sessionToken = request.cookies.get("better-auth.session_token")?.value;
        
        if (sessionToken) {
          const headersWithCookie = new Headers();
          headersWithCookie.set("Cookie", `better-auth.session_token=${sessionToken}`);
          
          session = await auth.api.getSession({ headers: headersWithCookie });
        }
      } catch {
        console.error("Error getting session from cookies");
      }
    }
    
    // Method 4: Try with all cookies
    if (!session) {
      try {
        const allCookies = request.cookies.getAll();
        
        if (allCookies.length > 0) {
          const cookieString = allCookies.map(c => `${c.name}=${c.value}`).join('; ');
          const headersWithAllCookies = new Headers();
          headersWithAllCookies.set("Cookie", cookieString);
          
          session = await auth.api.getSession({ headers: headersWithAllCookies });
        }
      } catch {
        console.error("Error getting session from all cookies");
      }
    }
    
    if (!session?.user) {
      return NextResponse.json({
        error: "Unauthorized"
      }, { status: 401 });
    }
    
    return await handler(request, session);
  } catch (error) {
    console.error("Authentication error:", error);
    return NextResponse.json({
      error: "Internal server error"
    }, { status: 500 });
  }
}