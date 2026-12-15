import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, USER_COOKIE } from "@/lib/auth-cookie";
import { normalizeMediaPath } from "@/lib/media";

/**
 * 1. Media: files from the media library are served from clean URLs that mirror their
 *    folder path (e.g. /products/images/mug-01.webp). Those requests are rewritten to the
 *    internal streaming handler at /api/media/…
 * 2. Admin: optimistic redirect to the login page when there is no session cookie.
 *    The session itself is verified on the server in every admin page / action.
 * 3. Customer account (/users) and checkout: same optimistic redirect to /login?next=…
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/admins")) {
    const isLogin = pathname === "/admins/login";
    const hasSession = request.cookies.has(ADMIN_COOKIE);
    if (!isLogin && !hasSession) {
      const url = new URL("/admins/login", request.url);
      if (pathname !== "/admins") url.searchParams.set("next", pathname + search);
      return NextResponse.redirect(url);
    }
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  if (pathname === "/users" || pathname.startsWith("/users/") || pathname.startsWith("/checkout")) {
    if (!request.cookies.has(USER_COOKIE)) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname + search);
      return NextResponse.redirect(url);
    }
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return NextResponse.next();
  }
  const mediaPath = normalizeMediaPath(decoded);
  if (mediaPath) {
    return NextResponse.rewrite(new URL(`/api/media/${mediaPath}`, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admins",
    "/admins/:path*",
    "/users",
    "/users/:path*",
    "/checkout",
    "/checkout/:path*",
    // anything that looks like a media file, except framework/static/api paths
    "/((?!_next/|api/|images/|fonts/).+\\.(?:jpg|jpeg|png|webp|avif|gif|mp4|webm|mp3|ogg|pdf))",
  ],
};
