type Activity = {
  id: number;
  action: string;
  actor: string;
  createdAt: string;
};

type Note = {
  id: number;
  title: string;
  body: string;
  status: "TODO" | "DOING" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
  activities: Activity[];
};

type PagedNotes = {
  content: Note[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

type Tokens = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
};

const ACCESS = "spring-notes:access";
const REFRESH = "spring-notes:refresh";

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
    const refreshRes = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: localStorage.getItem(REFRESH) }),
    });
    if (refreshRes.ok) {
      const tokens = (await refreshRes.json()) as Tokens;
      localStorage.setItem(ACCESS, tokens.accessToken);
      localStorage.setItem(REFRESH, tokens.refreshToken);
      return api<T>(path, init, false);
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = typeof body.message === "string" ? body.message : JSON.stringify(body);
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

async function subscribeNotes(onChanged: () => void): Promise<() => void> {
  const controller = new AbortController();
  const access = localStorage.getItem(ACCESS);
  const response = await fetch("/api/events/notes", {
    headers: access ? { Authorization: `Bearer ${access}` } : {},
    signal: controller.signal,
  });
  if (!response.ok || !response.body) {
    return () => controller.abort();
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  void (async () => {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";
      for (const frame of frames) {
        if (frame.includes("event: notes.changed")) onChanged();
      }
    }
  })().catch(() => undefined);

  return () => controller.abort();
}

export type { Activity, Note, PagedNotes, Tokens };
export { ACCESS, REFRESH, api, subscribeNotes };
