import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export type UserRole = "buyer" | "seller" | "courier" | "admin";

export interface AuthSession {
  user: {
    id: string;
    name?: string;
    email: string;
    role?: UserRole;
  };
}

/**
 * Get session from request headers
 */
export async function getSession(request: NextRequest): Promise<AuthSession | null> {
  try {
    // Try to get session using headers
    const session = await auth.api.getSession({ headers: request.headers });
    return session as AuthSession | null;
  } catch (error) {
    console.error("Session retrieval error:", error);
    return null;
  }
}

/**
 * Create error response with standard format
 */
export function createErrorResponse(message: string, status: number = 400) {
  return NextResponse.json(
    { success: false, error: message },
    { status }
  );
}

/**
 * Create success response with standard format
 */
export function createSuccessResponse(data: any, status: number = 200) {
  return NextResponse.json(
    { success: true, data },
    { status }
  );
}

/**
 * Middleware untuk require authentication
 */
export async function requireAuth(
  request: NextRequest,
  handler: (request: NextRequest, session: AuthSession) => Promise<NextResponse>
): Promise<NextResponse> {
  const session = await getSession(request);

  if (!session?.user) {
    return createErrorResponse("Unauthorized - Please login first", 401);
  }

  return handler(request, session);
}

/**
 * Middleware untuk require specific user role
 */
export async function requireRole(
  request: NextRequest,
  allowedRoles: UserRole[],
  handler: (request: NextRequest, session: AuthSession) => Promise<NextResponse>
): Promise<NextResponse> {
  const session = await getSession(request);

  if (!session?.user) {
    return createErrorResponse("Unauthorized - Please login first", 401);
  }

  const userRole = (session.user.role || "buyer") as UserRole;

  if (!allowedRoles.includes(userRole)) {
    return createErrorResponse(
      `Forbidden - Required role: ${allowedRoles.join(" or ")}. Your role: ${userRole}`,
      403
    );
  }

  return handler(request, session);
}

/**
 * Middleware untuk require seller role
 */
export async function requireSeller(
  request: NextRequest,
  handler: (request: NextRequest, session: AuthSession) => Promise<NextResponse>
): Promise<NextResponse> {
  return requireRole(request, ["seller", "admin"], handler);
}

/**
 * Middleware untuk require courier role
 */
export async function requireCourier(
  request: NextRequest,
  handler: (request: NextRequest, session: AuthSession) => Promise<NextResponse>
): Promise<NextResponse> {
  return requireRole(request, ["courier", "admin"], handler);
}

/**
 * Middleware untuk require admin role
 */
export async function requireAdmin(
  request: NextRequest,
  handler: (request: NextRequest, session: AuthSession) => Promise<NextResponse>
): Promise<NextResponse> {
  return requireRole(request, ["admin"], handler);
}
