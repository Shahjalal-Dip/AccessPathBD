import { NextRequest, NextResponse } from "next/server";
import { BACKEND_URL, TOKEN_COOKIE } from "@/lib/server/api";

export async function POST(req: NextRequest, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  if (!["login", "register", "logout"].includes(action))
    return NextResponse.json({ message: "Not found" }, { status: 404 });

  const token = req.cookies.get(TOKEN_COOKIE)?.value;

  if (action === "logout") {
    if (token)
      await fetch(`${BACKEND_URL}/auth/logout`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
    const res = NextResponse.json({ message: "Logged out" });
    res.cookies.delete(TOKEN_COOKIE);
    return res;
  }

  const body = await req.json().catch(() => ({}));
  const upstream = await fetch(`${BACKEND_URL}/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await upstream.json().catch(() => ({ message: "Unexpected server response" }));
  if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });

  const res = NextResponse.json({ user: data.user });
  res.cookies.set(TOKEN_COOKIE, data.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: data.expiresIn,
  });
  return res;
}
