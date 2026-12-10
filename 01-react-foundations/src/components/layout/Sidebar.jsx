// ============================================================================
// Sidebar.jsx
// ----------------------------------------------------------------------------
// The primary navigation. It is driven entirely by the curriculum data, so
// adding a module in one place automatically adds its link here.
//
// Navigation uses plain anchors with hash URLs (href="#/module/1"). The tiny
// router in useHashRoute listens for the resulting "hashchange" event, which is
// why ordinary links are enough - no custom onClick routing required.
// ============================================================================

import { modules, projects } from "../../data/curriculum";
import Icon from "../ui/Icon";
import ProgressBar from "../ui/ProgressBar";

function NavLink({ href, isActive, icon, index, label, done, onNavigate }) {
  return (
    <li>
      <a
        href={href}
        className={`nav-link${isActive ? " is-active" : ""}`}
        aria-current={isActive ? "page" : undefined}
        onClick={onNavigate}
      >
        {index != null ? (
          <span className="nav-link__index">{index}</span>
        ) : (
          <Icon name={icon} size={16} />
        )}
        <span className="nav-link__label">{label}</span>
        {done && <Icon name="check" size={14} className="nav-link__check" />}
      </a>
    </li>
  );
}

export default function Sidebar({ path, isOpen, onClose, completed }) {
  const availableModules = modules.filter((m) => m.status === "available");
  const availableProjects = projects.filter((p) => p.status === "available");
  const doneCount = availableModules.filter((m) => completed.includes(m.id)).length;
  const progress = availableModules.length
    ? (doneCount / availableModules.length) * 100
    : 0;

  const close = () => {
    if (onClose) onClose();
  };

  return (
    <>
      <div
        className={`sidebar-overlay${isOpen ? " is-open" : ""}`}
        onClick={close}
        aria-hidden="true"
      />
      <aside className={`sidebar${isOpen ? " is-open" : ""}`} aria-label="Course navigation">
        <a href="#/" className="brand" onClick={close} style={{ textDecoration: "none" }}>
          <span className="brand__mark">RFL</span>
          <span>
            <span className="brand__title">React Foundations</span>
            <span className="brand__subtitle">Lab · interactive course</span>
          </span>
        </a>

        <nav>
          <div className="sidebar__section-label">Course</div>
          <ul className="nav-list">
            <NavLink
              href="#/"
              isActive={path === "/"}
              icon="grid"
              label="Overview"
              onNavigate={close}
            />
            <NavLink
              href="#/roadmap"
              isActive={path === "/roadmap"}
              icon="book"
              label="Full roadmap"
              onNavigate={close}
            />
            <NavLink
              href="#/projects"
              isActive={path === "/projects"}
              icon="code"
              label="All projects"
              onNavigate={close}
            />
          </ul>
        </nav>

        <nav>
          <div className="sidebar__section-label">Modules 1 - 9</div>
          <ul className="nav-list">
            {availableModules.map((module) => (
              <NavLink
                key={module.id}
                href={`#${module.path}`}
                isActive={path === module.path}
                index={module.id}
                label={module.title}
                done={completed.includes(module.id)}
                onNavigate={close}
              />
            ))}
          </ul>
        </nav>

        <nav>
          <div className="sidebar__section-label">Beginner projects</div>
          <ul className="nav-list">
            {availableProjects.map((project) => (
              <NavLink
                key={project.id}
                href={`#${project.path}`}
                isActive={path === project.path}
                icon="code"
                label={project.title}
                onNavigate={close}
              />
            ))}
          </ul>
        </nav>

        <div className="sidebar__progress">
          <div className="sidebar__progress-text">
            <span>Course progress</span>
            <span>
              {doneCount}/{availableModules.length}
            </span>
          </div>
          <ProgressBar value={progress} />
          <p className="text-small text-muted" style={{ margin: "8px 0 0" }}>
            Mark lessons complete as you go. Progress is saved in your browser.
          </p>
        </div>
      </aside>
    </>
  );
}
