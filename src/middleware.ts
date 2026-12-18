import { NextRequest, NextResponse } from "next/server";
import {
  getDashboardPathForRole,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isTeacherRoute = pathname.startsWith("/teacher");
  const isPortalRoute = pathname.startsWith("/portal");

  if (!isAdminRoute && !isTeacherRoute && !isPortalRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (
    (isAdminRoute && session.role !== "admin") ||
    (isTeacherRoute && session.role !== "teacher") ||
    (isPortalRoute && session.role !== "portal")
  ) {
    return NextResponse.redirect(
      new URL(getDashboardPathForRole(session.role), request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/teacher/:path*", "/portal/:path*"],
};
