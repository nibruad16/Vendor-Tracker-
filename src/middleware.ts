import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { canAccessForm, getDashboardPath } from "@/lib/routes";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

const protectedPaths = ["/dashboard", "/form", "/profile"];
const authPaths = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const user = token ? await verifySessionToken(token) : null;

  const isProtected = protectedPaths.some((path) => pathname.startsWith(path));
  const isAuthPage = authPaths.some((path) => pathname.startsWith(path));

  if (isProtected && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/form") && user && !canAccessForm(user.role)) {
    return NextResponse.redirect(new URL(getDashboardPath(user.role), request.url));
  }

  if (isAuthPage && user) {
    return NextResponse.redirect(new URL(getDashboardPath(user.role), request.url));
  }

  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(user ? getDashboardPath(user.role) : "/login", request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/register/:path*",
    "/dashboard/:path*",
    "/form/:path*",
    "/profile/:path*",
  ],
};
