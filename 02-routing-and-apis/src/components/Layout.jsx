import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <nav className="nav">
        <strong>Routing & APIs Lab</strong>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/users">Users (protected)</NavLink>
        <span className="spacer" />
        {user ? (
          <span className="row">
            <span className="muted">Hi, {user.name}</span>
            <button className="btn secondary" onClick={logout}>Log out</button>
          </span>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
      <Outlet />
    </div>
  );
}
