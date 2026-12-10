// ============================================================================
// useLocalStorage.js
// ----------------------------------------------------------------------------
// A tiny custom hook that behaves exactly like useState, but keeps the value
// in sync with localStorage. It is a great real-world example of:
//
//   - lazy initial state   -> useState(() => ...) runs only on first render
//   - useEffect            -> a side effect (writing to the browser) that runs
//                             after React has committed the change
//   - defensive coding     -> try/catch because storage can throw
//
// Usage:
//   const [tasks, setTasks] = useLocalStorage("tasks", [])
//   setTasks((prev) => [...prev, newTask])   // updater syntax still works
// ============================================================================

import { useEffect, useState } from "react";

export function useLocalStorage(key, initialValue) {
  // Lazy initialiser: only read storage once, on mount. If the stored JSON is
  // corrupt or storage is unavailable, fall back to the provided default.
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? initialValue : JSON.parse(stored);
    } catch {
      return initialValue;
    }
  });

  // Keep storage in sync whenever the key or value changes. We never read
  // storage inside this effect, so there is no feedback loop.
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be full or disabled (private mode). The UI must still work,
      // so we silently ignore persistence failures.
    }
  }, [key, value]);

  // Return the tuple shape that useState consumers already expect.
  return [value, setValue];
}
