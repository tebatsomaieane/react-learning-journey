import { useState } from "react";
import { AuthContext } from "../hooks/useAuth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("r2-user");
    return raw ? JSON.parse(raw) : null;
  });

  function login(name) {
    const next = { name: name.trim() || "Learner" };
    localStorage.setItem("r2-user", JSON.stringify(next));
    setUser(next);
  }

  function logout() {
    localStorage.removeItem("r2-user");
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

