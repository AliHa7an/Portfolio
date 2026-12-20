import ProjectOrb from "./ProjectOrb";
import SectionHeader from "./SectionHeader";

import {projects} from "../story/portfolio";
export {projects};

export default function Projects() {
  return (
    <section id="projects" className="section bg-surface dark:border-y dark:border-line">
      <div className="container-x">
        <SectionHeader
          title="Selected work"
          description="Products with real users: AI assistants, marketplaces, healthcare platforms and creator tools."
        />
        <ProjectOrb />
      </div>
    </section>
  );
}
