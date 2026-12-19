type Note = {
  id: number;
  title: string;
  body: string;
  status: "todo" | "doing" | "done";
  priority: "low" | "medium" | "high";
  due_date: string | null;
  created_at: string;
  updated_at: string;
  activities: { id: number; action: string; actor: { username: string }; created_at: string }[];
};
type Tokens = { access: string; refresh: string };

const ACCESS = "django-notes:access";
const REFRESH = "django-notes:refresh";

async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const access = localStorage.getItem(ACCESS);
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(access ? { Authorization: `Bearer ${access}` } : {}),
      ...(init.headers || {}),
    },
  });
  if (res.status === 401 && retry && localStorage.getItem(REFRESH)) {
    const refreshRes = await fetch("/api/auth/refresh/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: localStorage.getItem(REFRESH) }),
    });
    if (refreshRes.ok) {
      const tokens = (await refreshRes.json()) as Tokens;
      localStorage.setItem(ACCESS, tokens.access);
      return api<T>(path, init, false);
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = typeof body.detail === "string" ? body.detail : JSON.stringify(body);
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export type { Note, Tokens };
export { api, ACCESS, REFRESH };
