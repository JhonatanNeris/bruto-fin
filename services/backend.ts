import { cookies } from "next/headers";

export async function backendFetch(path: string, init: RequestInit = {}) {
    const cookieStore = await cookies();
    const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
    const token = cookieStore.get(cookieName)?.value;

    const headers = new Headers(init.headers);
    headers.set("Content-Type", headers.get("Content-Type") ?? "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const url = `${process.env.BACKEND_URL}${path}`;
    return fetch(url, { ...init, headers });
}