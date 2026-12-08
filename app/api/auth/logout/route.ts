import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
    const cookieStore = await cookies();
    const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
    const token = cookieStore.get(cookieName)?.value;
    const refreshToken = cookieStore.get("bf_refresh")?.value;

    if (token && refreshToken) {
        try {
            await fetch(`${process.env.BACKEND_URL}/User/logout`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ refreshToken }),
                cache: "no-store",
            });
        } catch {
            // limpa cookies locais mesmo se backend estiver indisponível
        }
    }

    cookieStore.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 });
    cookieStore.set("bf_refresh", "", { httpOnly: true, path: "/", maxAge: 0 });

    return NextResponse.json({ ok: true });
}
