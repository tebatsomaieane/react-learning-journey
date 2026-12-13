// ============================================================================
// ModuleCard.jsx
// ----------------------------------------------------------------------------
// Reusable card for a single module. It renders as a link when the module is
// available, and as a non-interactive card when it is still planned. This is a
// classic example of conditional rendering driven by data (`module.path`).
// ============================================================================

import Badge from "../ui/Badge";
import Icon from "../ui/Icon";

export default function ModuleCard({ module, isComplete = false }) {
  const number = String(module.id).padStart(2, "0");

  const content = (
    <>
      <div className="module-card__top">
        <span className="module-card__number">Module {number}</span>
        {isComplete ? (
          <Badge variant="success">Completed</Badge>
        ) : module.status === "available" ? (
          <Badge variant="primary">Lesson</Badge>
        ) : (
          <Badge>Planned</Badge>
        )}
      </div>
      <h3 className="module-card__title">{module.title}</h3>
      <p className="module-card__desc">{module.short}</p>
      <div className="module-card__foot">
        <span className="module-card__link">
          {module.status === "available"
            ? isComplete
              ? "Review lesson"
              : "Open lesson"
            : "Coming soon"}
        </span>
        {module.status === "available" && <Icon name="arrowRight" size={16} />}
      </div>
    </>
  );

  if (!module.path) {
    return <div className="card module-card">{content}</div>;
  }

  return (
    <a className="card card--link module-card" href={`#${module.path}`}>
      {content}
    </a>
  );
}
