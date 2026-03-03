import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
  const token = cookieStore.get(cookieName)?.value;

  return NextResponse.json({ authenticated: !!token });
}