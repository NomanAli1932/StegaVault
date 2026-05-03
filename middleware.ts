// middleware.ts
import { auth } from "./auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isAuthPage = nextUrl.pathname.startsWith("/auth");
  const isPublicPage = nextUrl.pathname === "/" || nextUrl.pathname === "/api";

  // Allow public pages
  if (isPublicPage) return NextResponse.next();

  // Redirect logged-in users away from auth pages
  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Protect private routes
  if (!isLoggedIn && (nextUrl.pathname.startsWith("/dashboard") || 
                      nextUrl.pathname.startsWith("/encode") || 
                      nextUrl.pathname.startsWith("/decode"))) {
    return NextResponse.redirect(new URL("/auth/signin", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/encode/:path*", "/decode/:path*", "/auth/:path*"],
};