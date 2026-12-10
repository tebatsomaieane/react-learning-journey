// ============================================================================
// NotFound.jsx
// ----------------------------------------------------------------------------
// Catch-all page for unknown hash routes. Rendering a friendly 404 is part of
// good routing UX, even in a tiny custom router.
// ============================================================================

import Icon from "../components/ui/Icon";

export default function NotFound({ path }) {
  return (
    <div className="empty-state" style={{ marginTop: 40 }}>
      <strong style={{ fontSize: "1.2rem" }}>Page not found</strong>
      <p className="mb-0">
        No route matches <code>{path}</code>.
      </p>
      <div className="row" style={{ justifyContent: "center", marginTop: 18 }}>
        <a className="btn btn--ghost" href="#/">
          Go to overview
        </a>
        <a className="btn btn--ghost" href="#/module/1">
          Start Module 1
          <Icon name="arrowRight" size={16} />
        </a>
      </div>
    </div>
  );
}
