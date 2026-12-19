import { FormEvent, useCallback, useEffect, useState } from "react";
import { ACCESS, api, Note, PagedNotes, REFRESH, subscribeNotes, Tokens } from "./api";

type Status = "" | "TODO" | "DOING" | "DONE";
type Priority = "LOW" | "MEDIUM" | "HIGH";

export default function App() {
  const [username, setUsername] = useState("alice");
  const [password, setPassword] = useState("secret123");
  const [authed, setAuthed] = useState(!!localStorage.getItem(ACCESS));
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [status, setStatus] = useState<Status>("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!localStorage.getItem(ACCESS)) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (query.trim()) params.set("q", query.trim());
      const page = await api<PagedNotes>(`/notes?${params.toString()}`);
      setNotes(page.content);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [status, query]);

  useEffect(() => {
    if (!authed) return;
    void load();

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    subscribeNotes(() => {
      if (!cancelled) void load();
    })
      .then((close) => {
        if (cancelled) close();
        else unsubscribe = close;
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [authed, load]);

  async function auth(mode: "login" | "register") {
    setError("");
    try {
      const body = mode === "login"
        ? { username, password }
        : { username, password, email: `${username}@example.com` };
      const tokens = await api<Tokens>(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      localStorage.setItem(ACCESS, tokens.accessToken);
      localStorage.setItem(REFRESH, tokens.refreshToken);
      setAuthed(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api("/notes", {
        method: "POST",
        body: JSON.stringify({ title, body: "", status: "TODO", priority }),
      });
      setTitle("");
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function change(note: Note, patch: Partial<Note>) {
    try {
      await api(`/notes/${note.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: note.title,
          body: note.body,
          status: patch.status ?? note.status,
          priority: patch.priority ?? note.priority,
          dueDate: patch.dueDate ?? note.dueDate,
        }),
      });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(note: Note) {
    try {
      await api(`/notes/${note.id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function logout() {
    const refresh = localStorage.getItem(REFRESH);
    if (refresh) {
      try {
        await api("/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refreshToken: refresh }),
        });
      } catch {
        setError("Local session cleared; the server could not revoke the token.");
      }
    }
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
    setAuthed(false);
    setNotes([]);
  }

  if (!authed) {
    return (
      <div className="shell auth">
        <div className="card">
          <p className="eyebrow">12 / Spring Full Stack</p>
          <h1>Team Notes</h1>
          <p className="muted">Spring Boot with JPA, JWT, validation, filters, AOP, pagination, and SSE.</p>
          <form onSubmit={(e) => { e.preventDefault(); void auth("login"); }}>
            <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} required /></label>
            <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
            <div className="row">
              <button className="primary" type="submit">Log in</button>
              <button className="secondary" type="button" onClick={() => void auth("register")}>Register</button>
            </div>
          </form>
          {error && <p className="error" role="status">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="shell">
      <header>
        <div>
          <p className="eyebrow">12 / Spring Full Stack</p>
          <h1>Team Notes</h1>
        </div>
        <button className="secondary" onClick={() => void logout()}>Log out</button>
      </header>
      <div className="card">
        <form className="row" onSubmit={(e) => void add(e)}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New note..." maxLength={120} />
          <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} aria-label="Priority">
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          <button className="primary" type="submit">Add</button>
        </form>
        <div className="filters">
          {(["", "TODO", "DOING", "DONE"] as Status[]).map((s) => (
            <button key={s} className={status === s ? "chip active" : "chip"} onClick={() => setStatus(s)}>
              {s || "All"}
            </button>
          ))}
          <input
            className="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or body..."
            aria-label="Search notes"
          />
        </div>
        {error && <p className="error" role="status">{error}</p>}
        {loading ? <p className="muted">Loading...</p> : (
          <ul className="list">
            {notes.map((note) => (
              <li key={note.id}>
                <div>
                  <strong>{note.title}</strong>
                  <div className="meta">
                    <select
                      value={note.status}
                      onChange={(e) => void change(note, { status: e.target.value as Note["status"] })}
                      aria-label={`Status for ${note.title}`}
                    >
                      <option value="TODO">todo</option>
                      <option value="DOING">doing</option>
                      <option value="DONE">done</option>
                    </select>
                    <span className={`priority ${note.priority.toLowerCase()}`}>{note.priority.toLowerCase()}</span>
                    <span className="muted small">v{note.version} · {note.activities.length} events</span>
                  </div>
                </div>
                <button className="link" onClick={() => void remove(note)}>Delete</button>
              </li>
            ))}
            {notes.length === 0 && <p className="muted empty">No notes match this filter.</p>}
          </ul>
        )}
        <p className="muted hint">API docs: <a href="http://localhost:8081/api/docs/" target="_blank">/api/docs/</a></p>
      </div>
    </div>
  );
}
