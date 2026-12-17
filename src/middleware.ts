import { NextRequest, NextResponse } from "next/server";
import { canAccessPath, UserRole } from "@/constants/roles";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/areas",
  "/customers",
  "/bills",
  "/payments",
  "/messages",
  "/rates",
  "/audit",
];

function decodeSessionCookie(raw?: string): { role: UserRole } | null {
  if (!raw) return null;
  const [payload] = raw.split(".");
  if (!payload) return null;
  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(normalized);
    return JSON.parse(json) as { role: UserRole };
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("ecocollect_session")?.value;
  const session = decodeSessionCookie(sessionCookie);

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (!canAccessPath(session.role, pathname)) {
    const fallbackUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(fallbackUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/areas/:path*",
    "/customers/:path*",
    "/bills/:path*",
    "/payments/:path*",
    "/messages/:path*",
    "/rates/:path*",
    "/audit/:path*",
  ],
};
