import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="card">
      <h1>404 - Page not found</h1>
      <p className="muted">The page you asked for doesn&apos;t exist.</p>
      <Link className="btn" to="/">Go home</Link>
    </div>
  );
}
