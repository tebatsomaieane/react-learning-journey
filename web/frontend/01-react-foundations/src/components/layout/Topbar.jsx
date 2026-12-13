// ============================================================================
// Topbar.jsx
// ----------------------------------------------------------------------------
// Sticky app header. On desktop it only shows the current page label and the
// theme toggle; on small screens the menu button becomes visible so the
// off-canvas sidebar can be opened.
//
// Notice how the theme button is fully controlled by props. Topbar does not own
// any state - App does. This is "lifting state up", covered in Module 6.
// ============================================================================

import Icon from "../ui/Icon";

export default function Topbar({ title, theme, onToggleTheme, onOpenMenu }) {
  const nextTheme = theme === "light" ? "dark" : "light";

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar__menu"
        onClick={onOpenMenu}
        aria-label="Open navigation"
      >
        <Icon name="menu" />
      </button>

      <span className="topbar__hint">{title}</span>
      <div className="topbar__spacer" />

      <button
        type="button"
        className="icon-btn"
        onClick={onToggleTheme}
        aria-label={`Switch to ${nextTheme} mode`}
        title={`Switch to ${nextTheme} mode`}
      >
        <Icon name={theme === "light" ? "moon" : "sun"} />
      </button>
    </header>
  );
}
