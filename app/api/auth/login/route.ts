import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const cookieStore = await cookies();

    const body = await req.json();

    const route = `${process.env.BACKEND_URL}/user/login`

    console.log(route)

    const res = await fetch(route, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const msg = await res.text().catch(() => "Falha no login");
        return NextResponse.json({ message: msg }, { status: res.status });
    }

    const data = (await res.json()) as { accessToken?: string, expiresAt?: string };
    console.log("Login response data:", data);
    const token = data.accessToken;
    console.log("Extracted token:", token);

    if (!token) {
        return NextResponse.json(
            { message: "Backend não retornou token." },
            { status: 500 }
        );
    }

    const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";

    cookieStore.set(cookieName, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });

    return NextResponse.json({ ok: true });
}