import { NextResponse, type NextRequest } from "next/server";

// Next 16 proxy (formerly middleware): optimistic session-cookie gate only.
// Real role gates live in server layouts + Express middleware.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies
    .getAll()
    .some((c) => c.name === "better-auth.session_token" || c.name.endsWith("session_token"));

  // "/become-seller" is the public marketing page; the gated form lives at
  // "/dashboard/user/become-seller". Its CTA handles guests server-side.
  const privatePrefixes = ["/dashboard", "/checkout", "/payment"];
  const isPrivate = privatePrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (isPrivate && !hasSession) {
    const url = new URL("/login", request.url);
    url.searchParams.set("redirect", pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  }

  if ((pathname === "/login" || pathname === "/register") && hasSession) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*", "/payment/:path*", "/login", "/register"],
};
