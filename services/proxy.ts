import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { isCookieSecure } from "@/lib/auth-cookies";

async function tryRefreshTokens(
    cookieStore: Awaited<ReturnType<typeof cookies>>,
    cookieName: string
): Promise<string | null> {
    const refreshToken = cookieStore.get("bf_refresh")?.value;
    if (!refreshToken || !process.env.BACKEND_URL) return null;

    try {
        const refreshRes = await fetch(`${process.env.BACKEND_URL}/User/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken }),
            cache: "no-store",
        });

        if (!refreshRes.ok) {
            if (refreshRes.status === 400 || refreshRes.status === 401) {
                cookieStore.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 });
                cookieStore.set("bf_refresh", "", { httpOnly: true, path: "/", maxAge: 0 });
            }
            return null;
        }

        const data = (await refreshRes.json()) as {
            accessToken?: string;
            refreshToken?: string;
        };

        if (!data.accessToken) return null;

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

        return data.accessToken;
    } catch {
        return null;
    }
}

export async function proxyToBackend(req: NextRequest, backendPath: string) {
    const query = req.nextUrl.search || "";
    const method = req.method;
    const hasBody = !["GET", "HEAD"].includes(method);

    try {
        const cookieStore = await cookies();
        const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
        const token = cookieStore.get(cookieName)?.value;

        const buildHeaders = (bearer?: string) => {
            const h = new Headers();
            const incomingContentType = req.headers.get("content-type");
            if (incomingContentType) {
                h.set("Content-Type", incomingContentType);
            } else if (hasBody) {
                h.set("Content-Type", "application/json");
            }
            if (bearer) {
                h.set("Authorization", `Bearer ${bearer}`);
            }
            return h;
        };

        const body = hasBody ? await req.arrayBuffer() : undefined;
        const bodyPayload = body && body.byteLength > 0 ? body : undefined;
        const url = `${process.env.BACKEND_URL}${backendPath}${query}`;

        let res = await fetch(url, {
            method,
            headers: buildHeaders(token),
            body: bodyPayload,
            cache: "no-store",
        });

        // Transparently refresh and retry once on 401
        if (res.status === 401) {
            const newToken = await tryRefreshTokens(cookieStore, cookieName);
            if (newToken) {
                res = await fetch(url, {
                    method,
                    headers: buildHeaders(newToken),
                    body: bodyPayload,
                    cache: "no-store",
                });
            }
        }

        if (res.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        const resBuffer = await res.arrayBuffer();
        const outHeaders = new Headers();
        const contentType = res.headers.get("content-type");
        if (contentType) outHeaders.set("Content-Type", contentType);
        const contentDisposition = res.headers.get("content-disposition");
        if (contentDisposition) {
            outHeaders.set("Content-Disposition", contentDisposition);
        }

        return new NextResponse(resBuffer, {
            status: res.status,
            headers: outHeaders,
        });
    } catch (error) {
        console.error("Backend proxy error:", error);
        return NextResponse.json(
            { detail: "Não foi possível comunicar com o servidor." },
            { status: 502 }
        );
    }
}
