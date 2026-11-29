import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET || "ibaskin-local-dev-only";
const SECRET_KEY = new TextEncoder().encode(JWT_SECRET);
const ADMIN_COOKIE = "cfg_admin_token";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // /locker itself is the login page; allow it to render without redirecting to itself
  if (pathname === "/locker" || pathname === "/locker/") {
    return NextResponse.next();
  }

  // Protect /locker/* sub-routes (not the login API itself)
  if (pathname.startsWith("/locker/") && !pathname.startsWith("/api/admin/auth")) {
    const token = req.cookies.get(ADMIN_COOKIE)?.value;
    if (!token) {
      return NextResponse.redirect(new URL("/locker", req.url));
    }
    try {
      const { payload } = await jwtVerify(token, SECRET_KEY);
      if (payload.role !== "admin" && payload.role !== "editor") {
        return NextResponse.redirect(new URL("/locker", req.url));
      }
    } catch {
      return NextResponse.redirect(new URL("/locker", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/locker/:path*"],
};
