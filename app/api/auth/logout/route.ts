import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();

  const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
  
  cookieStore.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 });

  return NextResponse.json({ ok: true });
}