// ============================================================================
// PageHeader.jsx
// ----------------------------------------------------------------------------
// Shared header used by every page and lesson. Keeping it in one place means
// spacing, typography and metadata stay consistent across the app.
// ============================================================================

export default function PageHeader({ eyebrow, title, intro, meta, actions }) {
  return (
    <header className="lesson-header">
      {eyebrow && <span className="section__eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {meta && <div className="lesson-header__meta">{meta}</div>}
      {intro && <p className="lesson-header__intro">{intro}</p>}
      {actions && <div className="row" style={{ marginTop: 16 }}>{actions}</div>}
    </header>
  );
}
