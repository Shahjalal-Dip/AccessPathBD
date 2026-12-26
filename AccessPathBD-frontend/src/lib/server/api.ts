import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, User } from "@/lib/types";

export const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:5001/api/v1";
export const TOKEN_COOKIE = "ap_token";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const messageOf = (body: any, fallback: string) =>
  Array.isArray(body?.message) ? body.message.join(", ") : body?.message ?? fallback;


export async function serverFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: { ...(init.headers ?? {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, messageOf(body, res.statusText));
  return body as T;
}


export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return null;
  try {
    return await serverFetch<User>("/auth/me");
  } catch {
    return null;
  }
});


export async function requireUser(roles?: Role[], next = "/dashboard"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (roles && !roles.includes(user.role)) redirect("/");
  return user;
}

export const isStaff = (u: User | null) => !!u && (u.role === "MODERATOR" || u.role === "ADMIN");
