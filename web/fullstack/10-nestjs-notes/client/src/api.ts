type ApiEnvelope<T> = { ok: true; data: T };
type AuthResult = { accessToken: string; user: { id: number; email: string; name: string } };
type Note = { id: number; title: string; body: string; done: boolean; updatedAt: string };

const TOKEN_KEY = "nest-notes:token";

function token() {
  return localStorage.getItem(TOKEN_KEY);
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(typeof body.message === "string" ? body.message : `Request failed (${res.status})`);
  }
  const envelope = (await res.json()) as ApiEnvelope<T>;
  return envelope.data;
}

export type { AuthResult, Note };
export { api, token, TOKEN_KEY };
