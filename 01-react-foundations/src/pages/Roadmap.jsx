// ============================================================================
// Roadmap.jsx
// ----------------------------------------------------------------------------
// Shows all 15 modules so the learner can see the destination, not just the
// next step. Available modules link to their lesson; planned modules are shown
// honestly as not-yet-built.
// ============================================================================

import { modules, projects } from "../data/curriculum";
import ModuleCard from "../components/cards/ModuleCard";
import ProjectCard from "../components/cards/ProjectCard";
import PageHeader from "../components/ui/PageHeader";
import Badge from "../components/ui/Badge";
import Callout from "../components/ui/Callout";
import Icon from "../components/ui/Icon";

export default function Roadmap({ completed = [] }) {
  return (
    <div>
      <PageHeader
        eyebrow="Course map"
        title="The complete React roadmap"
        intro="Fifteen modules take you from 'what is React?' to professional, full-stack React. This folder implements Modules 1-9 and all three beginner projects; the rest are the next milestones."
        meta={
          <>
            <Badge variant="primary">{modules.length} modules</Badge>
            <Badge variant="accent">{projects.length} projects</Badge>
          </>
        }
      />

      <Callout variant="info" title="How to read this page">
        <p style={{ margin: 0 }}>
          Modules marked <strong>Lesson</strong> are fully implemented and
          interactive. Modules marked <strong>Planned</strong> belong to later
          folders in the journey. The order matters: each module assumes the ones
          before it.
        </p>
      </Callout>

      <section className="section">
        <div className="section__header">
          <div>
            <div className="section__eyebrow">Modules</div>
            <h2 className="section__title">From foundations to full-stack</h2>
          </div>
        </div>

        <div>
          {modules.map((module) => (
            <div
              key={module.id}
              className={`roadmap-item${module.status === "available" ? " is-available" : ""}`}
            >
              <div className="roadmap-item__index">{String(module.id).padStart(2, "0")}</div>
              <div className="roadmap-item__body">
                <h3 className="roadmap-item__title">
                  {module.title}
                  {completed.includes(module.id) && <Badge variant="success">Completed</Badge>}
                  {module.status === "planned" && <Badge>Planned</Badge>}
                </h3>
                <p className="roadmap-item__desc">{module.short}</p>
                <div className="row" style={{ marginTop: 8 }}>
                  {module.concepts.map((concept) => (
                    <span className="tag" key={concept}>
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
              <div className="roadmap-item__actions">
                {module.path ? (
                  <a className="btn btn--subtle btn--sm" href={`#${module.path}`}>
                    Open lesson
                    <Icon name="arrowRight" size={14} />
                  </a>
                ) : (
                  <span className="text-small text-muted">Later folder</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__header">
          <div>
            <div className="section__eyebrow">Projects</div>
            <h2 className="section__title">Six projects, increasing in difficulty</h2>
            <p className="section__desc">
              The three beginner projects are built. The remaining three are the
              practical targets for the intermediate and advanced modules.
            </p>
          </div>
        </div>
        <div className="grid grid--2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__header">
          <div>
            <div className="section__eyebrow">Also in the lesson set</div>
            <h2 className="section__title">Modules at a glance</h2>
          </div>
        </div>
        <div className="grid grid--3">
          {modules.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              isComplete={completed.includes(module.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
