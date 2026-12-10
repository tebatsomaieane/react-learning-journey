import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        setStatus("loading");
        const res = await fetch("https://jsonplaceholder.typicode.com/users", { signal: controller.signal });
        if (!res.ok) throw new Error("Failed to load users");
        const data = await res.json();
        setUsers(data);
        setStatus("ready");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message);
        setStatus("error");
      }
    }
    load();
    return () => controller.abort();
  }, []);

  if (status === "loading") return <p className="muted">Loading users...</p>;
  if (status === "error") return <p className="error">Error: {error}</p>;

  return (
    <div>
      <h1>Users</h1>
      <p className="muted">Fetched from a real public API. Click a user for details.</p>
      <div className="grid">
        {users.map((u) => (
          <Link key={u.id} to={`/users/${u.id}`} className="card">
            <strong>{u.name}</strong>
            <div className="meta">@{u.username}</div>
            <div className="meta">{u.email}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
