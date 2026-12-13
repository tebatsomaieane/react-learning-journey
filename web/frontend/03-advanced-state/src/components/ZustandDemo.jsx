import { useState } from "react";
import { useTodoStore } from "../store/useTodoStore";

export default function ZustandDemo() {
  const [text, setText] = useState("");
  const todos = useTodoStore((s) => s.todos);
  const filter = useTodoStore((s) => s.filter);
  const addTodo = useTodoStore((s) => s.addTodo);
  const toggleTodo = useTodoStore((s) => s.toggleTodo);
  const removeTodo = useTodoStore((s) => s.removeTodo);
  const setFilter = useTodoStore((s) => s.setFilter);
  const clearDone = useTodoStore((s) => s.clearDone);

  const visible = todos.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  function onSubmit(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    addTodo(value);
    setText("");
  }

  return (
    <div className="card">
      <h2>Zustand (Todo)</h2>
      <p className="muted">Tiny global store, no provider needed.</p>
      <form className="row" onSubmit={onSubmit} style={{ marginBottom: 12 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New todo" />
        <button className="btn" type="submit">Add</button>
      </form>
      <div className="row" style={{ marginBottom: 12 }}>
        {["all", "active", "done"].map((f) => (
          <button key={f} className={"btn " + (filter === f ? "" : "secondary")} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <ul className="list">
        {visible.length === 0 && <li className="muted">Nothing here.</li>}
        {visible.map((t) => (
          <li key={t.id}>
            <label className="row" style={{ gap: 8 }}>
              <input type="checkbox" checked={t.done} onChange={() => toggleTodo(t.id)} />
              <span style={{ textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>
            </label>
            <button className="btn secondary" onClick={() => removeTodo(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <div className="row" style={{ marginTop: 12, justifyContent: "space-between" }}>
        <span className="muted">{todos.filter((t) => !t.done).length} left</span>
        <button className="btn secondary" onClick={clearDone}>Clear done</button>
      </div>
    </div>
  );
}
