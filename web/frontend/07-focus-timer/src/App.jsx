import { useEffect, useMemo, useCallback } from "react";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useTimer } from "./hooks/useTimer";
import { formatTime, playChime } from "./utils";

const DEFAULTS = { focus: 25, short: 5, long: 15, longEvery: 4 };
const MODES = [
  { id: "focus", label: "Focus" },
  { id: "short", label: "Short break" },
  { id: "long", label: "Long break" },
];

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export default function App() {
  const [settings, setSettings] = useLocalStorage("focus-timer:settings", DEFAULTS);
  const [task, setTask] = useLocalStorage("focus-timer:task", "");
  const [stats, setStats] = useLocalStorage("focus-timer:stats", { date: todayKey(), completed: 0 });
  const [mode, setMode] = useLocalStorage("focus-timer:mode", "focus");
  const [soundOn, setSoundOn] = useLocalStorage("focus-timer:sound", true);

  // reset daily count when the day changes
  useEffect(() => {
    if (stats.date !== todayKey()) {
      setStats({ date: todayKey(), completed: 0 });
    }
  }, [stats.date, setStats]);

  const durationMinutes = settings[mode] ?? DEFAULTS[mode];
  const durationSeconds = durationMinutes * 60;

  const handleComplete = useCallback(() => {
    if (soundOn) playChime();
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      const msg = mode === "focus" ? "Focus session done. Time for a break." : "Break over. Ready to focus?";
      new Notification("Focus Timer", { body: msg });
    }
    if (mode === "focus") {
      const base = stats.date === todayKey() ? stats : { date: todayKey(), completed: 0 };
      const nextCount = base.completed + 1;
      const nextMode = nextCount % (settings.longEvery || 4) === 0 ? "long" : "short";
      setStats({ date: todayKey(), completed: nextCount });
      setMode(nextMode);
    } else {
      setMode("focus");
    }
  }, [mode, settings.longEvery, setMode, setStats, soundOn, stats]);

  const { remaining, running, start, pause, reset } = useTimer(durationSeconds, handleComplete);

  useEffect(() => {
    document.title = `${formatTime(remaining)} - ${mode === "focus" ? "Focus" : "Break"} | Focus Timer`;
  }, [remaining, mode]);

  const progress = durationSeconds === 0 ? 0 : (durationSeconds - remaining) / durationSeconds;
  const radius = 108;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const modeLabel = MODES.find((m) => m.id === mode)?.label ?? "Focus";

  function switchMode(next) {
    setMode(next);
  }

  function updateSetting(key, value) {
    const limits = { focus: [1, 90], short: [1, 30], long: [1, 60], longEvery: [2, 8] };
    const [min, max] = limits[key];
    const n = clamp(Number(value) || min, min, max);
    setSettings((s) => ({ ...s, [key]: n }));
  }

  async function requestNotifications() {
    if (typeof Notification === "undefined") return;
    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
  }

  const completedToday = stats.date === todayKey() ? stats.completed : 0;
  const goalDots = useMemo(() => {
    const every = settings.longEvery || 4;
    return Array.from({ length: every }, (_, i) => i < (completedToday % every));
  }, [completedToday, settings.longEvery]);

  return (
    <div className={`app mode-${mode}`}>
      <div className="shell">
        <header className="header">
          <div>
            <p className="eyebrow">07 / Focus Timer</p>
            <h1>Focus Timer</h1>
            <p className="sub">A small Pomodoro timer to practice focused work.</p>
          </div>
          <button className="ghost" onClick={requestNotifications} title="Enable desktop notifications">
            Enable alerts
          </button>
        </header>

        <main className="card">
          <nav className="modes" aria-label="Timer mode">
            {MODES.map((m) => (
              <button
                key={m.id}
                className={`mode-btn ${mode === m.id ? "active" : ""}`}
                onClick={() => switchMode(m.id)}
                aria-pressed={mode === m.id}
              >
                {m.label}
              </button>
            ))}
          </nav>

          <div className="timer-wrap">
            <svg className="ring" viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r={radius} className="ring-track" />
              <circle
                cx="120"
                cy="120"
                r={radius}
                className="ring-progress"
                style={{ strokeDasharray: circumference, strokeDashoffset: dashOffset }}
                transform="rotate(-90 120 120)"
              />
            </svg>
            <div className="timer-readout" aria-live="polite">
              <span className="time">{formatTime(remaining)}</span>
              <span className="mode-label">{modeLabel}</span>
            </div>
          </div>

          <div className="controls">
            {running ? (
              <button className="primary" onClick={pause}>Pause</button>
            ) : (
              <button className="primary" onClick={start}>Start</button>
            )}
            <button className="secondary" onClick={reset}>Reset</button>
          </div>

          <label className="task-label">
            <span>What are you working on?</span>
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="e.g. Read React docs"
              maxLength={80}
            />
          </label>

          <div className="stats" aria-label="Session progress">
            <div className="dots" aria-hidden="true">
              {goalDots.map((done, i) => (
                <span key={i} className={`dot ${done ? "done" : ""}`} />
              ))}
            </div>
            <p className="stats-text">
              <strong>{completedToday}</strong> focus session{completedToday === 1 ? "" : "s"} today
              <span className="muted"> · long break every {settings.longEvery}</span>
            </p>
          </div>
        </main>

        <details className="settings card-sub">
          <summary>Settings</summary>
          <div className="settings-grid">
            <label>
              <span>Focus (min)</span>
              <input type="number" min="1" max="90" value={settings.focus}
                onChange={(e) => updateSetting("focus", e.target.value)} />
            </label>
            <label>
              <span>Short break (min)</span>
              <input type="number" min="1" max="30" value={settings.short}
                onChange={(e) => updateSetting("short", e.target.value)} />
            </label>
            <label>
              <span>Long break (min)</span>
              <input type="number" min="1" max="60" value={settings.long}
                onChange={(e) => updateSetting("long", e.target.value)} />
            </label>
            <label>
              <span>Long break every</span>
              <input type="number" min="2" max="8" value={settings.longEvery}
                onChange={(e) => updateSetting("longEvery", e.target.value)} />
            </label>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={soundOn} onChange={(e) => setSoundOn(e.target.checked)} />
            <span>Play sound when a session ends</span>
          </label>
          <p className="muted note">Settings apply to the next start/reset. Your task and stats are saved locally.</p>
        </details>

        <footer className="footer">
          <span>Built with React + Vite</span>
          <span className="muted">No account. No server. Just focus.</span>
        </footer>
      </div>
    </div>
  );
}
