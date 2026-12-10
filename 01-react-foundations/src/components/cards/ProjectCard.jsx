// ============================================================================
// ProjectCard.jsx
// ----------------------------------------------------------------------------
// Reusable project card. The `thumb` field in the data selects a gradient, and
// `path` decides whether the card is a live link or a "planned" placeholder.
// ============================================================================

import Badge from "../ui/Badge";
import Icon from "../ui/Icon";

const THUMB_CLASSES = {
  taskpocket: "project-card__thumb",
  weather: "project-card__thumb project-card__thumb--alt",
  budget: "project-card__thumb project-card__thumb--budget",
  muted: "project-card__thumb project-card__thumb--muted",
};

export default function ProjectCard({ project }) {
  const isAvailable = Boolean(project.path);

  const content = (
    <>
      <div className={THUMB_CLASSES[project.thumb] ?? "project-card__thumb"}>
        {isAvailable ? "Live demo" : "Planned"}
      </div>

      <div className="row row--between" style={{ marginBottom: 4 }}>
        <h3 className="project-card__title">{project.title}</h3>
        <Badge variant={isAvailable ? "accent" : "default"}>{project.level}</Badge>
      </div>
      <p className="project-card__desc">{project.summary}</p>

      <ul className="project-card__features">
        {project.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>

      <div className="module-card__foot">
        <span className="module-card__link">
          {isAvailable ? "Open project" : "Coming in a later folder"}
        </span>
        {isAvailable && <Icon name="arrowRight" size={16} />}
      </div>
    </>
  );

  if (!isAvailable) {
    return <div className="card project-card">{content}</div>;
  }

  return (
    <a className="card card--link project-card" href={`#${project.path}`}>
      {content}
    </a>
  );
}
