/** Browser-side API helper. Calls our own /bff proxy; the JWT lives in an httpOnly cookie. */
export class ClientApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function apiFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;
  const res = await fetch(`/bff/api${path}`, {
    ...init,
    headers: { ...(isForm || !init.body ? {} : { "Content-Type": "application/json" }), ...(init.headers ?? {}) },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = Array.isArray(body?.message) ? body.message.join(". ") : body?.message ?? "Something went wrong";
    throw new ClientApiError(res.status, msg);
  }
  return body as T;
}

export const jsonBody = (data: unknown): RequestInit => ({ body: JSON.stringify(data) });
export const errorText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");
