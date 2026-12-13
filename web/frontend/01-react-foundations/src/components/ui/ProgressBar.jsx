// ============================================================================
// ProgressBar.jsx
// ----------------------------------------------------------------------------
// A purely presentational progress bar. `value` is a percentage (0-100); it is
// clamped so a bad caller can never overflow the bar.
// ============================================================================

export default function ProgressBar({ value = 0, label }) {
  const percent = Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div>
      {label && (
        <div className="row row--between text-small text-muted" style={{ marginBottom: 6 }}>
          <span>{label}</span>
          <span>{percent}%</span>
        </div>
      )}
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || "Progress"}
      >
        <div className="progress__bar" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
