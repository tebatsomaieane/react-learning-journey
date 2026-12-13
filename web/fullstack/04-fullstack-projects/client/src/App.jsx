import { useEffect, useState } from "react";

const API = "/api/notes";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(API);
        if (!res.ok) throw new Error("Failed to load notes");
        const data = await res.json();
        if (!active) return;
        setNotes(data);
        setStatus("ready");
      } catch (err) {
        if (!active) return;
        setError(err.message);
        setStatus("error");
      }
    })();
    return () => { active = false; };
  }, []);

  async function addNote(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), body: body.trim() }),
    });
    if (!res.ok) { setError("Failed to add note"); return; }
    const created = await res.json();
    setNotes((n) => [created, ...n]);
    setTitle("");
    setBody("");
  }

  async function removeNote(id) {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) { setError("Failed to delete note"); return; }
    setNotes((n) => n.filter((note) => note.id !== id));
  }

  return (
    <div className="shell">
      <h1>Full-Stack Notes</h1>
      <p className="muted">React client + Express API + JSON file storage. A minimal end-to-end CRUD app.</p>

      <form className="card stack" onSubmit={addNote}>
        <strong>New note</strong>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Details (optional)" />
        <div><button className="btn" type="submit">Add note</button></div>
      </form>

      {error && <p className="error">Error: {error}</p>}
      {status === "loading" && <p className="muted">Loading...</p>}
      {status === "ready" && notes.length === 0 && <p className="muted">No notes yet. Add one above.</p>}

      <div className="stack">
        {notes.map((note) => (
          <div key={note.id} className="card note">
            <div>
              <h3>{note.title}</h3>
              {note.body && <p>{note.body}</p>}
            </div>
            <button className="btn danger" onClick={() => removeNote(note.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
