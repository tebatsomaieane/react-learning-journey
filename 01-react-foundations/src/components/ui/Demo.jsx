// ============================================================================
// Demo.jsx
// ----------------------------------------------------------------------------
// A labelled container for the live, interactive part of a lesson. Wrapping it
// keeps all "try it yourself" areas visually distinct from the prose.
// ============================================================================

export default function Demo({ label = "Try it", children }) {
  return (
    <div className="demo">
      <span className="demo__label">{label}</span>
      {children}
    </div>
  );
}
