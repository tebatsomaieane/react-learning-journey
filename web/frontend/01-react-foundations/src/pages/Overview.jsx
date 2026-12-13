// ============================================================================
// Overview.jsx
// ----------------------------------------------------------------------------
// The landing page. It gives the learner the big picture: what this repository
// is, where to start, how far they have progressed, and what the lessons and
// projects look like.
//
// All the content comes from src/data/curriculum.js, so this page is mostly
// "data in, UI out" - a good example of keeping components declarative.
// ============================================================================

import {
  courseMeta,
  learningMethod,
  modules,
  projects,
  techStack,
} from "../data/curriculum";
import ModuleCard from "../components/cards/ModuleCard";
import ProjectCard from "../components/cards/ProjectCard";
import Badge from "../components/ui/Badge";
import Callout from "../components/ui/Callout";
import Icon from "../components/ui/Icon";
import ProgressBar from "../components/ui/ProgressBar";

export default function Overview({ completed }) {
  const availableModules = modules.filter((m) => m.status === "available");
  const availableProjects = projects.filter((p) => p.status === "available");
  const doneCount = availableModules.filter((m) => completed.includes(m.id)).length;
  const progress = availableModules.length
    ? (doneCount / availableModules.length) * 100
    : 0;

  // The "continue" button points at the first unfinished lesson, or the first
  // lesson again once everything is complete.
  const nextModule =
    availableModules.find((m) => !completed.includes(m.id)) ?? availableModules[0];

  return (
    <div>
      <section className="hero">
        <span className="hero__eyebrow">Course 01 · React foundations</span>
        <h1>Learn React by building and reading real code.</h1>
        <p>{courseMeta.description}</p>

        <div className="hero__actions">
          <a className="btn" href={`#${nextModule.path}`}>
            {doneCount === availableModules.length && doneCount > 0
              ? "Review Module 1"
              : `Continue: Module ${nextModule.id}`}
            <Icon name="arrowRight" size={16} />
          </a>
          <a className="btn btn--ghost" href="#/projects">
            Explore the projects
          </a>
        </div>

        <div className="stats">
          <div className="stat">
            <div className="stat__value">{modules.length}</div>
            <div className="stat__label">Modules on the roadmap</div>
          </div>
          <div className="stat">
            <div className="stat__value">{availableModules.length}</div>
            <div className="stat__label">Interactive lessons</div>
          </div>
          <div className="stat">
            <div className="stat__value">{availableProjects.length}</div>
            <div className="stat__label">Runnable projects</div>
          </div>
          <div className="stat">
            <div className="stat__value">
              {doneCount}/{availableModules.length}
            </div>
            <div className="stat__label">Lessons completed</div>
          </div>
        </div>
      </section>

      <section className="section" style={{ marginTop: 40 }}>
        <div className="section__header">
          <div>
            <div className="section__eyebrow">Your progress</div>
            <h2 className="section__title">Pick up where you left off</h2>
            <p className="section__desc">
              Progress is stored in your browser with localStorage. Mark a lesson
              complete at the bottom of any lesson page.
            </p>
          </div>
        </div>
        <div className="card">
          <ProgressBar value={progress} label="Foundation course progress" />
          <div className="row" style={{ marginTop: 14 }}>
            <Badge variant="primary">
              {doneCount} of {availableModules.length} lessons complete
            </Badge>
            <a className="module-card__link" href="#/roadmap">
              See the full 15-module roadmap
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__header">
          <div>
            <div className="section__eyebrow">Learning modules</div>
            <h2 className="section__title">Nine interactive foundation lessons</h2>
            <p className="section__desc">
              Each lesson explains the concept, shows the syntax, walks through
              the code, then gives you something to build.
            </p>
          </div>
          <a className="btn btn--ghost btn--sm" href="#/module/1">
            Start at the beginning
            <Icon name="arrowRight" size={14} />
          </a>
        </div>

        <div className="grid grid--3">
          {availableModules.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              isComplete={completed.includes(module.id)}
            />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__header">
          <div>
            <div className="section__eyebrow">Practical projects</div>
            <h2 className="section__title">Two beginner projects you can run now</h2>
            <p className="section__desc">
              Projects are where concepts stick. Both are interactive, commented
              and saved locally so you can experiment safely.
            </p>
          </div>
          <a className="btn btn--ghost btn--sm" href="#/projects">
            All five projects
            <Icon name="arrowRight" size={14} />
          </a>
        </div>

        <div className="grid grid--2">
          {availableProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__header">
          <div>
            <div className="section__eyebrow">Study method</div>
            <h2 className="section__title">Every lesson follows the same structure</h2>
            <p className="section__desc">
              The goal is understanding, not memorising syntax. You should always
              be able to explain what each line does.
            </p>
          </div>
        </div>
        <ol className="method-list">
          {learningMethod.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="section">
        <div className="section__header">
          <div>
            <div className="section__eyebrow">Tooling</div>
            <h2 className="section__title">What this repository uses</h2>
          </div>
        </div>
        <div className="grid grid--2">
          {techStack.map((tool) => (
            <div className="card" key={tool.name}>
              <div className="row row--between">
                <strong>{tool.name}</strong>
                <Badge>Tool</Badge>
              </div>
              <p className="text-small text-muted" style={{ margin: "6px 0 0" }}>
                {tool.role}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Callout variant="info" title="This is folder 01 of the journey">
        <p style={{ margin: 0 }}>
          Modules 1-9 and the three beginner projects live here. Modules 10-15 and
          the intermediate/advanced projects appear on the roadmap and will be
          built in later folders. Open the{" "}
          <a href="#/roadmap">full roadmap</a> to see the whole path.
        </p>
      </Callout>
    </div>
  );
}
