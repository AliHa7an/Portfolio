import type { Metadata } from "next";
import About from "../components/About";
import Contact from "../components/Contact";
import Experience from "../components/Experience";
import Projects from "../components/Projects";
import Services from "../components/Services";
import Skills from "../components/Skills";

export const metadata: Metadata = {
  title: "Ali Hassan — experience, projects and services in full",
  description: "Everything behind the 3D walk: what Ali Hassan did at each company, every project, and how to hire him.",
};

/** The written record: every section in full, for readers who want the detail. */
export default function Details() {
  return (
    <div className="details-page pt-20">
      <About />
      <Skills />
      <Services />
      <Experience />
      <Projects />
      <Contact />
    </div>
  );
}
