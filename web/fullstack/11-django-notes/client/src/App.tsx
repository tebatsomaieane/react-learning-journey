import { FormEvent, useCallback, useEffect, useState } from "react";
import { ACCESS, api, Note, REFRESH, subscribeNotes, Tokens } from "./api";

export default function App() {
  const [username, setUsername] = useState("alice");
  const [password, setPassword] = useState("secret123");
  const [authed, setAuthed] = useState(!!localStorage.getItem(ACCESS));
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!localStorage.getItem(ACCESS)) return;
    setLoading(true);
    try {
      const query = status ? `?status=${status}` : "";
      setNotes(await api<Note[]>(`/notes/${query}`));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [status]);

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
      const tokens = await api<Tokens>(`/auth/${mode === "login" ? "login" : "register"}/`, {
        method: "POST",
        body: JSON.stringify(body),
      }, false);
      localStorage.setItem(ACCESS, tokens.access);
      localStorage.setItem(REFRESH, tokens.refresh);
      setAuthed(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api("/notes/", { method: "POST", body: JSON.stringify({ title, status: "todo", priority: "medium" }) });
      setTitle("");
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function change(note: Note, patch: Partial<Note>) {
    try {
      await api(`/notes/${note.id}/`, { method: "PATCH", body: JSON.stringify(patch) });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(note: Note) {
    try {
      await api(`/notes/${note.id}/`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function logout() {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
    setAuthed(false);
    setNotes([]);
  }

  if (!authed) {
    return (
      <div className="shell auth">
        <div className="card">
          <p className="eyebrow">11 / Django Full Stack</p>
          <h1>Team Notes</h1>
          <p className="muted">Django REST Framework with JWT, filters, signals, and SSE live updates.</p>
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
          <p className="eyebrow">11 / Django Full Stack</p>
          <h1>Team Notes</h1>
        </div>
        <button className="secondary" onClick={logout}>Log out</button>
      </header>
      <div className="card">
        <form className="row" onSubmit={(e) => void add(e)}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New note..." maxLength={120} />
          <button className="primary" type="submit">Add</button>
        </form>
        <div className="filters">
          {["", "todo", "doing", "done"].map((s) => (
            <button key={s} className={status === s ? "chip active" : "chip"} onClick={() => setStatus(s)}>
              {s || "All"}
            </button>
          ))}
        </div>
        {error && <p className="error" role="status">{error}</p>}
        {loading ? <p className="muted">Loading...</p> : (
          <ul className="list">
            {notes.map((note) => (
              <li key={note.id}>
                <div>
                  <strong>{note.title}</strong>
                  <div className="meta">
                    <select value={note.status} onChange={(e) => void change(note, { status: e.target.value } as Partial<Note>)}>
                      <option value="todo">todo</option>
                      <option value="doing">doing</option>
                      <option value="done">done</option>
                    </select>
                    <span className={`priority ${note.priority}`}>{note.priority}</span>
                  </div>
                </div>
                <button className="link" onClick={() => void remove(note)}>Delete</button>
              </li>
            ))}
            {notes.length === 0 && <p className="muted empty">No notes match this filter.</p>}
          </ul>
        )}
        <p className="muted hint">API docs: <a href="http://localhost:8000/api/docs/" target="_blank">/api/docs/</a></p>
      </div>
    </div>
  );
}
