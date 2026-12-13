// ============================================================================
// Badge.jsx
// ----------------------------------------------------------------------------
// A tiny presentational component. It receives a `variant` prop and maps it to
// a CSS class. This is the kind of "dumb" component you will build constantly:
// no state, no side effects, just a predictable visual.
// ============================================================================

export default function Badge({ children, variant = "default", className = "" }) {
  const classes = ["badge", variant !== "default" ? `badge--${variant}` : "", className]
    .filter(Boolean)
    .join(" ");

  return <span className={classes}>{children}</span>;
}
