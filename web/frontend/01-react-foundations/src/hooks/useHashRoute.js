// ============================================================================
// useHashRoute.js
// ----------------------------------------------------------------------------
// A dependency-free router. Real projects usually use React Router (Module 11),
// but building a tiny router by hand is an excellent way to understand what a
// router actually does:
//
//   1. Read the current location (here: window.location.hash).
//   2. Re-render when the location changes (the "hashchange" event).
//   3. Provide a navigate() function that updates the location.
//
// Hash URLs look like:  index.html#/module/6
// The full path is everything after the "#", e.g. "/module/6".
// ============================================================================

import { useCallback, useEffect, useState } from "react";

function readPath() {
  // Strip the leading "#" and fall back to "/" for the home route.
  return window.location.hash.replace(/^#/, "") || "/";
}

export function useHashRoute() {
  const [path, setPath] = useState(readPath);

  // Subscribe to browser navigation (back/forward buttons, manual URL edits).
  useEffect(() => {
    const handleChange = () => setPath(readPath());
    window.addEventListener("hashchange", handleChange);

    // Always clean up listeners you add. Otherwise you leak them on unmount.
    return () => window.removeEventListener("hashchange", handleChange);
  }, []);

  // useCallback keeps the same function identity between renders. This is a
  // small optimisation, but it models the pattern used across React codebases.
  const navigate = useCallback((to) => {
    const next = to.startsWith("/") ? to : `/${to}`;
    window.location.hash = next;
  }, []);

  return { path, navigate };
}
