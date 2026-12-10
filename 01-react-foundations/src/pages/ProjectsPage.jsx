// ============================================================================
// ProjectsPage.jsx
// ----------------------------------------------------------------------------
// The projects index. Available projects open the live app; planned projects
// remain visible so the learner can see what they are working towards.
// ============================================================================

import { projects } from "../data/curriculum";
import ProjectCard from "../components/cards/ProjectCard";
import PageHeader from "../components/ui/PageHeader";
import Badge from "../components/ui/Badge";
import Callout from "../components/ui/Callout";

export default function ProjectsPage() {
  const available = projects.filter((p) => p.status === "available").length;

  return (
    <div>
      <PageHeader
        eyebrow="Practical projects"
        title="Projects turn concepts into skill"
        intro="Each project applies the modules before it. Read the code, change it, break it, then rebuild it yourself without looking."
        meta={
          <>
            <Badge variant="accent">{available} live</Badge>
            <Badge>{projects.length - available} planned</Badge>
          </>
        }
      />

      <Callout variant="success" title="Projects are part of the course">
        <p style={{ margin: 0 }}>
          Do not just read the source. Close the file, reopen the project page,
          and rebuild the feature from scratch. That is where the learning
          happens.
        </p>
      </Callout>

      <section className="section" style={{ marginTop: 28 }}>
        <div className="grid grid--2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </div>
  );
}
