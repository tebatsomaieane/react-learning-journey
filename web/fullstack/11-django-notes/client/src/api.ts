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

async function subscribeNotes(onChanged: () => void): Promise<() => void> {
  const controller = new AbortController();

  const connect = async () => {
    while (!controller.signal.aborted) {
      const access = localStorage.getItem(ACCESS);
      if (!access) return;
      try {
        const response = await fetch("/api/events/notes/", {
          headers: { Authorization: `Bearer ${access}` },
          signal: controller.signal,
        });
        if (response.status === 401 || response.status === 403) return;
        if (!response.ok || !response.body) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          continue;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (!controller.signal.aborted) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split("\n\n");
          buffer = frames.pop() ?? "";
          for (const frame of frames) {
            if (frame.includes("event: notes.changed")) onChanged();
          }
        }
      } catch {
        if (controller.signal.aborted) return;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
  };

  void connect();
  return () => controller.abort();
}

export type { Note, Tokens };
export { api, ACCESS, REFRESH, subscribeNotes };
