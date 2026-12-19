# Focus Timer

A small Pomodoro-style timer for practicing focused work. Built as a Stage 7 frontend project to apply React hooks, derived state, persistence, and browser APIs in a tight, useful scope.

## What it does

- **Focus / Short break / Long break** modes with configurable durations.
- **Accurate countdown** based on a target end time (not a drifting tick counter).
- **Session tracking**: counts completed focus sessions per day and suggests a long break every N sessions.
- **Task label** so you can name what you are working on.
- **Persistence** via `localStorage` (settings, task, mode, today's count).
- **Finishing cue**: a small Web Audio chime and an optional desktop notification.
- **Document title** shows the remaining time, so the timer is visible in a background tab.

## Run

```bash
cd web/frontend/07-focus-timer
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## Concepts practiced

- `useState` / `useEffect` / `useRef` / custom hooks (`useTimer`, `useLocalStorage`)
- Derived values (progress, formatted time, daily count) computed at render time, not stored
- Interval cleanup and a ref-stable callback to avoid stale closures
- Persisting and rehydrating state safely
- Small, accessible UI (labels, `aria-live` time readout, keyboard/focus styles)

## Structure

```text
src/
  App.jsx                 UI + mode/session logic
  hooks/
    useTimer.js           countdown driven by a target end timestamp
    useLocalStorage.js    persisted state
  utils.js                time formatting + chime
  index.css               styles
  main.jsx                entry
```

## Notes

- No backend, no accounts - intentionally small and self-contained.
- Notifications require permission and only fire when the tab is allowed to show them.
