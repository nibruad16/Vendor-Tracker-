import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  canAccessCallCenter,
  canAccessForm,
  canAccessManagerPages,
  getDashboardPath,
} from "@/lib/routes";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

const fieldPaths = ["/dashboard", "/form", "/profile", "/manager"];
const callCenterPaths = ["/call-center"];
const authPaths = ["/login", "/register", "/forgot-password", "/reset-password"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const user = token ? await verifySessionToken(token) : null;

  const isFieldApp = fieldPaths.some((path) => pathname.startsWith(path));
  const isCallCenterApp = callCenterPaths.some((path) => pathname.startsWith(path));
  const isAuthPage = authPaths.some((path) => pathname.startsWith(path));

  if ((isFieldApp || isCallCenterApp) && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user?.role === "call_center" && isFieldApp) {
    return NextResponse.redirect(new URL("/call-center", request.url));
  }

  if (user && !canAccessCallCenter(user.role) && isCallCenterApp) {
    return NextResponse.redirect(new URL(getDashboardPath(user.role), request.url));
  }

  if (pathname.startsWith("/manager") && user && !canAccessManagerPages(user.role)) {
    return NextResponse.redirect(new URL(getDashboardPath(user.role), request.url));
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
    "/forgot-password",
    "/reset-password",
    "/dashboard/:path*",
    "/form/:path*",
    "/profile/:path*",
    "/manager/:path*",
    "/call-center/:path*",
  ],
};
