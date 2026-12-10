// ============================================================================
// useTheme.js
// ----------------------------------------------------------------------------
// Small custom hook that owns the light/dark theme.
//
// It combines three ideas from the course:
//   - useLocalStorage  -> remember the choice between visits
//   - useEffect        -> reflect the choice onto <html data-theme="...">
//   - derived helpers  -> expose a toggleTheme callback for the UI
//
// Because CSS variables are defined for both themes in index.css, changing the
// data attribute re-themes the entire app without re-rendering every component.
// ============================================================================

import { useCallback, useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";

export function useTheme() {
  const [theme, setTheme] = useLocalStorage("rfl-theme", "light");

  // Side effect: keep the DOM attribute in sync with state. The attribute is
  // what the CSS actually reacts to (see [data-theme="dark"] in index.css).
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }, [setTheme]);

  return { theme, setTheme, toggleTheme };
}
