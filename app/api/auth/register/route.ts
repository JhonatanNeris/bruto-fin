import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const res = await fetch(`${process.env.BACKEND_URL}/User/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            cache: "no-store",
        });

        const text = await res.text();
        if (!res.ok) {
            return new NextResponse(text || JSON.stringify({ detail: "Falha ao cadastrar." }), {
                status: res.status,
                headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
            });
        }

        return NextResponse.json({ ok: true, message: text || "Usuário cadastrado" });
    } catch {
        return NextResponse.json(
            { detail: "Não foi possível comunicar com o servidor." },
            { status: 502 }
        );
    }
}
