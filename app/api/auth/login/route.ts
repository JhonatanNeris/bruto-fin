import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isCookieSecure } from "@/lib/auth-cookies";

export async function POST(req: Request) {
    const cookieStore = await cookies();
    const body = await req.json();

    const route = `${process.env.BACKEND_URL}/User/login`;

    const res = await fetch(route, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "Falha no login");
        return new NextResponse(text, {
            status: res.status,
            headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
        });
    }

    const data = (await res.json()) as {
        accessToken?: string;
        refreshToken?: string;
    };

    if (!data.accessToken) {
        return NextResponse.json(
            { detail: "Backend não retornou token." },
            { status: 500 }
        );
    }

    const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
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

    return NextResponse.json({ ok: true });
}
