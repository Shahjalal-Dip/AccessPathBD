import { NextRequest, NextResponse } from "next/server";
import { BACKEND_URL, TOKEN_COOKIE } from "@/lib/server/api";

async function handler(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  const url = `${BACKEND_URL}/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`;

  const headers: Record<string, string> = {};
  const ct = req.headers.get("content-type");
  if (ct) headers["Content-Type"] = ct;
  if (token) headers.Authorization = `Bearer ${token}`;

  const hasBody = !["GET", "HEAD"].includes(req.method);
  const upstream = await fetch(url, {
    method: req.method,
    headers,
    body: hasBody ? await req.arrayBuffer() : undefined,
    cache: "no-store",
  }).catch(() => null);
  if (!upstream) return NextResponse.json({ message: "Backend is unreachable" }, { status: 502 });

  const out = new Headers();
  for (const h of ["content-type", "cache-control", "content-disposition"]) {
    const v = upstream.headers.get(h);
    if (v) out.set(h, v);
  }
  return new NextResponse(upstream.body, { status: upstream.status, headers: out });
}

type Ctx = { params: Promise<{ path: string[] }> };
export async function GET(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
export async function POST(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
export async function PUT(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
export async function PATCH(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
export async function DELETE(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
