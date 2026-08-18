import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Gate access to /dashboard/**: only checks that a session cookie is
// present (fast, edge-safe). Full JWT verification and user lookup happens
// server-side in getCurrentUser()/requireCurrentUser() for anything that
// actually reads or writes data.
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("session");
  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
