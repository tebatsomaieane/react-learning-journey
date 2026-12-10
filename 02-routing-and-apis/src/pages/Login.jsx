import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const [name, setName] = useState("");
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/users";

  function handleSubmit(e) {
    e.preventDefault();
    login(name);
    navigate(from, { replace: true });
  }

  if (user) return <p>You are logged in as {user.name}.</p>;

  return (
    <div className="card" style={{ maxWidth: 420 }}>
      <h1>Log in</h1>
      <p className="muted">Fake auth for learning protected routes. Any name works.</p>
      <form onSubmit={handleSubmit} className="stack">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        <button className="btn" type="submit">Log in</button>
      </form>
    </div>
  );
}
