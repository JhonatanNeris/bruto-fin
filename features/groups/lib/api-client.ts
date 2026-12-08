export async function apiRequest<T = void>(
    url: string,
    init: RequestInit = {}
): Promise<T> {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const res = await fetch(url, {
        ...init,
        headers,
    });

    if (res.status === 204) {
        return undefined as T;
    }

    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
        try {
            parsed = JSON.parse(text);
        } catch {
            parsed = text;
        }
    }

    if (!res.ok) {
        if (res.status === 401 && typeof window !== "undefined") {
            const currentPath = `${window.location.pathname}${window.location.search}`;
            const authUrl = `/auth?next=${encodeURIComponent(currentPath)}&reason=expired`;
            window.location.assign(authUrl);
            throw new Error("Sua sessão expirou. Redirecionando para login...");
        }

        const message =
            (parsed && typeof parsed === "object" && "detail" in parsed && typeof (parsed as { detail: unknown }).detail === "string"
                ? (parsed as { detail: string }).detail
                : null) ||
            (parsed && typeof parsed === "object" && "message" in parsed && typeof (parsed as { message: unknown }).message === "string"
                ? (parsed as { message: string }).message
                : null) ||
            (typeof parsed === "string" && parsed.trim().length > 0 ? parsed : null) ||
            `Erro na requisição (${res.status})`;

        throw new Error(message);
    }

    return parsed as T;
}
