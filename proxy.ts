import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isCookieSecure } from "@/lib/auth-cookies";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/transactions",
  "/accounts",
  "/credit-cards",
  "/budgets",
  "/goals",
  "/recurrings",
  "/reports",
  "/categories",
  "/groups",
  "/settings",
  // Legacy PT prefixes kept protected
  "/transacoes",
  "/relatorios",
  "/categorias",
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isJwtExpiringSoon(token: string, skewSeconds = 30): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(
      Buffer.from(padded, "base64").toString("utf8")
    ) as { exp?: number };
    if (typeof payload.exp !== "number") return false;
    const nowSeconds = Math.floor(Date.now() / 1000);
    return payload.exp <= nowSeconds + skewSeconds;
  } catch {
    return false;
  }
}

function redirectToAuth(req: NextRequest, expired = false) {
  const url = req.nextUrl.clone();
  url.pathname = "/auth";
  url.search = "";
  const nextPath = `${req.nextUrl.pathname}${req.nextUrl.search}`;
  url.searchParams.set("next", nextPath);
  if (expired) {
    url.searchParams.set("reason", "expired");
  }
  return NextResponse.redirect(url);
}

export async function proxy(req: NextRequest) {
  if (!isProtectedPath(req.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
  const token = req.cookies.get(cookieName)?.value;
  const refreshToken = req.cookies.get("bf_refresh")?.value;

  // No credentials at all -> redirect to login
  if (!token && !refreshToken) {
    return redirectToAuth(req, false);
  }

  // Access token exists and is still fresh -> continue immediately
  if (token && !isJwtExpiringSoon(token)) {
    return NextResponse.next();
  }

  // Access token missing or expired: try silent refresh if refreshToken exists
  if (refreshToken && process.env.BACKEND_URL) {
    try {
      const refreshRes = await fetch(`${process.env.BACKEND_URL}/User/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });

      if (refreshRes.ok) {
        const data = (await refreshRes.json()) as {
          accessToken?: string;
          refreshToken?: string;
        };

        if (data.accessToken) {
          const requestHeaders = new Headers(req.headers);
          requestHeaders.set("x-bf-refreshed-token", data.accessToken);

          const res = NextResponse.next({
            request: { headers: requestHeaders },
          });

          const secure = isCookieSecure();
          res.cookies.set(cookieName, data.accessToken, {
            httpOnly: true,
            secure,
            sameSite: "lax",
            path: "/",
          });

          if (data.refreshToken) {
            res.cookies.set("bf_refresh", data.refreshToken, {
              httpOnly: true,
              secure,
              sameSite: "lax",
              path: "/",
            });
          }

          return res;
        }
      }

      // Backend explicitly rejected the refresh token -> clear stale cookies & redirect
      if (refreshRes.status === 400 || refreshRes.status === 401) {
        const res = redirectToAuth(req, true);
        res.cookies.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 });
        res.cookies.set("bf_refresh", "", { httpOnly: true, path: "/", maxAge: 0 });
        return res;
      }
    } catch {
      // Backend temporarily unreachable: avoid wiping cookies abruptly if access token exists
      if (token) {
        return NextResponse.next();
      }
    }
  }

  // Token expired and cannot be refreshed -> clear and redirect
  const res = redirectToAuth(req, true);
  res.cookies.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set("bf_refresh", "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/transactions/:path*",
    "/accounts/:path*",
    "/credit-cards/:path*",
    "/budgets/:path*",
    "/goals/:path*",
    "/recurrings/:path*",
    "/reports/:path*",
    "/categories/:path*",
    "/groups/:path*",
    "/settings/:path*",
    "/transacoes/:path*",
    "/relatorios/:path*",
    "/categorias/:path*",
  ],
};
