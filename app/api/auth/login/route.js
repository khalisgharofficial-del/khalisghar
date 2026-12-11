import { NextResponse } from "next/server";
import { checkPassword, COOKIE, SESSION_MS, signToken } from "@/lib/auth.mjs";

export async function POST(request) {
  let body = null;
  try {
    body = await request.json();
  } catch {}
  const secret = process.env.AUTH_SECRET;
  if (!process.env.ADMIN_PASSWORD || !secret || secret.length < 32) {
    return NextResponse.json({ error: "Admin login is not set up (ADMIN_PASSWORD / AUTH_SECRET)" }, { status: 500 });
  }
  if (!(await checkPassword(body?.password, process.env.ADMIN_PASSWORD))) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }
  const exp = Date.now() + SESSION_MS;
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await signToken(secret, exp), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(exp),
  });
  return res;
}
