import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
  const token = req.cookies.get(cookieName)?.value;

  const isAppRoute = req.nextUrl.pathname.startsWith("/dashboard")
    || req.nextUrl.pathname.startsWith("/transacoes")
    || req.nextUrl.pathname.startsWith("/relatorios")
    || req.nextUrl.pathname.startsWith("/categorias");

  if (isAppRoute && !token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/transacoes/:path*", "/relatorios/:path*", "/categorias/:path*"],
};