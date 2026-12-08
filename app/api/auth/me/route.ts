import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isCookieSecure } from "@/lib/auth-cookies";

export async function GET() {
    const cookieStore = await cookies();
    const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
    let token = cookieStore.get(cookieName)?.value;
    const refreshToken = cookieStore.get("bf_refresh")?.value;

    if (!token && !refreshToken) {
        return NextResponse.json({ authenticated: false, user: null });
    }

    const fetchMe = (bearer: string) =>
        fetch(`${process.env.BACKEND_URL}/User/me`, {
            headers: { Authorization: `Bearer ${bearer}` },
            cache: "no-store",
        });

    try {
        let res = token ? await fetchMe(token) : null;

        if ((!res || res.status === 401) && refreshToken) {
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
                    token = data.accessToken;
                    const secure = isCookieSecure();
                    cookieStore.set(cookieName, data.accessToken, {
                        httpOnly: true,
                        secure,
                        sameSite: "lax",
                        path: "/",
                    });
                    if (data.refreshToken) {
                        cookieStore.set("bf_refresh", data.refreshToken, {
                            httpOnly: true,
                            secure,
                            sameSite: "lax",
                            path: "/",
                        });
                    }
                    res = await fetchMe(token);
                }
            } else if (refreshRes.status === 400 || refreshRes.status === 401) {
                cookieStore.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 });
                cookieStore.set("bf_refresh", "", { httpOnly: true, path: "/", maxAge: 0 });
                return NextResponse.json({ authenticated: false, user: null });
            }
        }

        if (!res || !res.ok) {
            return NextResponse.json({ authenticated: false, user: null });
        }

        const user = await res.json();
        return NextResponse.json({ authenticated: true, user });
    } catch {
        return NextResponse.json({ authenticated: false, user: null }, { status: 503 });
    }
}
