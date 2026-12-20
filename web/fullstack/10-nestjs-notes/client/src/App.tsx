import { FormEvent, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { api, AuthResult, Note, TOKEN_KEY, token } from "./api";

export default function App() {
  const [email, setEmail] = useState("alice@example.com");
  const [password, setPassword] = useState("secret1");
  const [auth, setAuth] = useState<AuthResult | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadNotes() {
    if (!token()) return;
    setLoading(true);
    try {
      setNotes(await api<Note[]>("/notes"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token()) {
      setAuth({ accessToken: token()!, user: { id: 0, email: "", name: "" } });
      void loadNotes();
      const socket = io({ path: "/socket.io", auth: { token: token() } });
      socket.on("notes:changed", () => void loadNotes());
      return () => {
        socket.disconnect();
      };
    }
  }, []);

  async function authenticate(e: FormEvent, mode: "login" | "register") {
    e.preventDefault();
    setError("");
    try {
      const result = await api<AuthResult>(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify({ email, password, ...(mode === "register" ? { name: email.split("@")[0] } : {}) }),
      });
      localStorage.setItem(TOKEN_KEY, result.accessToken);
      setAuth(result);
      await loadNotes();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function addNote(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setError("");
    try {
      await api("/notes", { method: "POST", body: JSON.stringify({ title }) });
      setTitle("");
      await loadNotes();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function toggle(note: Note) {
    try {
      await api(`/notes/${note.id}`, { method: "PATCH", body: JSON.stringify({ done: !note.done }) });
      await loadNotes();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(note: Note) {
    try {
      await api(`/notes/${note.id}`, { method: "DELETE" });
      await loadNotes();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setAuth(null);
    setNotes([]);
  }

  if (!auth) {
    return (
      <div className="shell auth">
        <div className="card">
          <p className="eyebrow">10 / NestJS Full Stack</p>
          <h1>Team Notes</h1>
          <p className="muted">Sign in to a NestJS API with JWT auth and live updates.</p>
          <form onSubmit={(e) => void authenticate(e, "login")}>
            <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
            <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
            <div className="row">
              <button className="primary" type="submit">Log in</button>
              <button className="secondary" type="button" onClick={(e) => void authenticate(e as unknown as FormEvent, "register")}>Register</button>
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
          <p className="eyebrow">10 / NestJS Full Stack</p>
          <h1>Team Notes</h1>
        </div>
        <button className="secondary" onClick={logout}>Log out</button>
      </header>
      <div className="card">
        <form className="row" onSubmit={(e) => void addNote(e)}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New note..." maxLength={120} />
          <button className="primary" type="submit">Add</button>
        </form>
        {error && <p className="error" role="status">{error}</p>}
        {loading ? <p className="muted">Loading...</p> : (
          <ul className="list">
            {notes.map((note) => (
              <li key={note.id}>
                <label className="note">
                  <input type="checkbox" checked={note.done} onChange={() => void toggle(note)} />
                  <span className={note.done ? "done" : ""}>{note.title}</span>
                </label>
                <button className="link" onClick={() => void remove(note)}>Delete</button>
              </li>
            ))}
            {notes.length === 0 && <p className="muted empty">No notes yet. Add your first one.</p>}
          </ul>
        )}
        <p className="muted hint">API docs: <a href="http://localhost:4001/api/docs" target="_blank">/api/docs</a></p>
      </div>
    </div>
  );
}
