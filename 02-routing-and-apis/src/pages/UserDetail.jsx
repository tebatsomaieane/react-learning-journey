import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

export default function UserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        setStatus("loading");
        const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, { signal: controller.signal });
        if (!res.ok) throw new Error("User not found");
        setUser(await res.json());
        setStatus("ready");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message);
        setStatus("error");
      }
    }
    load();
    return () => controller.abort();
  }, [id]);

  if (status === "loading") return <p className="muted">Loading user...</p>;
  if (status === "error") return <p className="error">Error: {error}</p>;

  return (
    <div className="stack">
      <Link to="/users">&larr; Back to users</Link>
      <div className="card">
        <h1>{user.name}</h1>
        <p className="meta">@{user.username} · {user.email}</p>
        <p><strong>Company:</strong> {user.company?.name}</p>
        <p><strong>City:</strong> {user.address?.city}</p>
        <p><strong>Website:</strong> {user.website}</p>
      </div>
      <p className="muted">This page is driven by the URL param <code>:id</code> = {id}.</p>
    </div>
  );
}
