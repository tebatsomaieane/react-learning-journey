// ============================================================================
// ModulePage.jsx
// ----------------------------------------------------------------------------
// The shared frame around every lesson. Individual module files contain only
// the teaching content; this wrapper adds the header, the "mark complete"
// control and the previous/next navigation.
//
// It receives the already-selected components as `children`, which keeps the
// routing logic in App.jsx and the presentation here.
// ============================================================================

import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import PageHeader from "../components/ui/PageHeader";

export default function ModulePage({
  module,
  isComplete,
  onToggleComplete,
  previous,
  next,
  children,
}) {
  return (
    <article>
      <PageHeader
        eyebrow={`Module ${module.id} · Interactive lesson`}
        title={module.title}
        intro={module.short}
        meta={
          <>
            <Badge variant={isComplete ? "success" : "primary"}>
              {isComplete ? "Completed" : "In progress"}
            </Badge>
            <span className="lesson-header__number">Read + practice · ~15 minutes</span>
          </>
        }
        actions={
          <Button
            variant={isComplete ? "ghost" : "subtle"}
            onClick={() => onToggleComplete(module.id)}
          >
            <Icon name={isComplete ? "check" : "book"} size={16} />
            {isComplete ? "Completed - click to undo" : "Mark lesson complete"}
          </Button>
        }
      />

      {children}

      <div className="lesson-next">
        {previous ? (
          <a className="btn btn--ghost" href={`#${previous.path}`}>
            <Icon name="chevronRight" size={16} style={{ transform: "rotate(180deg)" }} />
            {previous.title}
          </a>
        ) : (
          <span />
        )}

        {next ? (
          <a className="btn" href={`#${next.path}`}>
            {next.title}
            <Icon name="arrowRight" size={16} />
          </a>
        ) : (
          <a className="btn" href="#/roadmap">
            See what is next
            <Icon name="arrowRight" size={16} />
          </a>
        )}
      </div>
    </article>
  );
}
