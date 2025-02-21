import { NextResponse } from "next/server";
import { auth } from "./src/lib/auth";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ["/login", "/signup", "/"];
  const isPublicRoute = publicRoutes.includes(pathname);

  // Redirect authenticated users trying to access login/signup pages
  if (isLoggedIn && isPublicRoute) {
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
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};