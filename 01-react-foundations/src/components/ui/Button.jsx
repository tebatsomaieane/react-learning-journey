// ============================================================================
// Button.jsx
// ----------------------------------------------------------------------------
// A small wrapper around <button> that applies the project's design-system
// classes. It demonstrates the "spread the rest props" pattern: callers can
// still pass onClick, disabled, type, aria-* and so on.
// ============================================================================

export default function Button({
  children,
  variant = "primary",
  size,
  block = false,
  className = "",
  type = "button",
  ...rest
}) {
  const classes = [
    "btn",
    variant !== "primary" ? `btn--${variant}` : "",
    size === "sm" ? "btn--sm" : "",
    block ? "btn--block" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
