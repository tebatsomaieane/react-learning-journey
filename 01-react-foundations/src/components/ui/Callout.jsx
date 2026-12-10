// ============================================================================
// Callout.jsx
// ----------------------------------------------------------------------------
// Used across lessons for tips, warnings and "common mistakes". It accepts
// children so callers can mix paragraphs, lists and inline <code>.
//
// The `variant` prop is a good example of conditional class names: the base
// class is always applied, and the variant class is added only when provided.
// ============================================================================

const ICONS = {
  info: "i",
  success: "ok",
  warning: "!",
  danger: "x",
};

export default function Callout({ variant = "info", title, children }) {
  return (
    <div className={`callout callout--${variant}`}>
      <span className="callout__icon" aria-hidden="true">
        {ICONS[variant] ?? "i"}
      </span>
      <div>
        {title && <p className="callout__title">{title}</p>}
        <div className="callout__body">{children}</div>
      </div>
    </div>
  );
}
