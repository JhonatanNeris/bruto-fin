import { cookies, headers } from "next/headers";

export async function backendFetch(path: string, init: RequestInit = {}) {
    const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
    const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
    const refreshedToken = headerStore.get("x-bf-refreshed-token");
    const token = refreshedToken || cookieStore.get(cookieName)?.value;

    const reqHeaders = new Headers(init.headers);
    if (!reqHeaders.has("Content-Type") && !(init.body instanceof FormData)) {
        reqHeaders.set("Content-Type", "application/json");
    }
    if (token) {
        reqHeaders.set("Authorization", `Bearer ${token}`);
    }

    const url = `${process.env.BACKEND_URL}${path}`;
    return fetch(url, { ...init, headers: reqHeaders });
}
