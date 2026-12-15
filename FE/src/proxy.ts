import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-session";

const ADMIN_LOGIN_ROUTE = "/superadmin/login";
const ADMIN_PANEL_ROUTE = "/superadmin";

function notFound(request: NextRequest) {
  const halaman404 = NextResponse.rewrite(new URL("/halaman-tidak-ditemukan", request.url), { status: 404 });
  halaman404.headers.set("Cache-Control", "no-store");
  halaman404.headers.set("X-Robots-Tag", "noindex, nofollow");
  return halaman404;
}

// Halaman superadmin tidak punya URL publik. Login hanya lewat path rahasia ADMIN_LOGIN_PATH
// (di .env.local), dan halaman /superadmin lainnya dibalas 404 kecuali sesi admin valid,
// sehingga keberadaan panel admin tidak terlihat oleh pengunjung umum.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const secretPath = process.env.ADMIN_LOGIN_PATH;
  const loggedIn = isValidAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);

  // Selalu tampilkan halaman login di alamat rahasia; halaman itu sendiri yang mengalihkan ke panel bila
  // sesinya benar-benar sah menurut backend (cookie lama atau yang sudah dicabut tetap bisa login ulang).
  if (secretPath && pathname === `/${secretPath}`) {
    const halamanLogin = NextResponse.rewrite(new URL(ADMIN_LOGIN_ROUTE, request.url));
    halamanLogin.headers.set("Cache-Control", "no-store");
    halamanLogin.headers.set("X-Robots-Tag", "noindex, nofollow");
    return halamanLogin;
  }

  if (pathname === ADMIN_LOGIN_ROUTE || pathname.startsWith(`${ADMIN_LOGIN_ROUTE}/`)) {
    return notFound(request);
  }

  if (pathname === ADMIN_PANEL_ROUTE || pathname.startsWith(`${ADMIN_PANEL_ROUTE}/`)) {
    return loggedIn ? NextResponse.next() : notFound(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
