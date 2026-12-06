import { NextResponse } from "next/server";
import { auth } from "./src/lib/auth";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ["/login", "/signup", "/", "/robots.txt"];
  const isPublicRoute = publicRoutes.includes(pathname);

  // Redirect authenticated users trying to access login/signup pages
  if (isLoggedIn && ["/login", "/signup"].includes(pathname)) {
    return NextResponse.redirect(new URL("/assistants", req.url));
  }

  // Redirect unauthenticated users trying to access protected pages
  if (!isLoggedIn && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
});

// Specify which routes should be processed by the middleware
export const config = {
  matcher: ["/", "/login", "/signup", "/pricing", "/test", "/dashboard/:path*", "/assistants/:path*", "/contact-list/:path*", "/campaigns/:path*", "/incoming-calls/:path*", "/knowledge-bases/:path*", "/phone-number/:path*", "/call-history/:path*"],
};