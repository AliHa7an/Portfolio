"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bot, Code, Workflow } from "lucide-react";
import Services from "../components/Services";
import Projects from "../components/Projects";
import Experience from "../components/Experience";
import Skills from "../components/Skills";
import Contact from "../components/Contact";
import { SoundToggle } from "../components/SoundProvider";

const DEMOS = [
  { title: "AI agents", Icon: Bot, steps: ["Receive a request", "Reason and choose tools", "Call APIs or search", "Return an answer"], description: "Agents for sales, support, voice and operations use the right tools to complete a task." },
  { title: "AI workflows", Icon: Workflow, steps: ["Trigger", "Read and decide", "Act", "Report"], description: "Connect software and automation to make recurring work more reliable." },
  { title: "Interactive web", Icon: Code, steps: ["Design", "Create the scene", "Add interaction", "Optimize and launch"], description: "Immersive interfaces with practical navigation and accessible alternatives." },
];

function DemoCard({ demo }: { demo: (typeof DEMOS)[number] }) {
  const [step, setStep] = useState(0);
  const Icon = demo.Icon;
  return <article className="world-demo-card">
    <span className="service-icon"><Icon size={24} aria-hidden /></span>
    <h3 className="display text-2xl">{demo.title}</h3>
    <p className="text-fg-soft">{demo.description}</p>
    <ol>{demo.steps.map((s, i) => <li key={s} data-current={i === step ? "1" : "0"}><button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>{s}</button></li>)}</ol>
    <button type="button" className="btn btn-quiet" onClick={() => setStep((s) => (s + 1) % demo.steps.length)}>Next step</button>
  </article>;
}

/** A complete, normally scrollable tour when WebGL is unavailable or motion is disabled. */
export default function WorldFallback({ reason, onRetry }: { reason: "motion" | "unavailable" | "manual"; onRetry: () => void }) {
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);
  return <div className="world-fallback">
    <header className="world-static-header">
      <Link href="/" className="font-semibold">Ali Hassan</Link>
      <nav aria-label="Tour sections"><a href="#skills">Skills</a><a href="#services">Services</a><a href="#experience">Experience</a><a href="#projects">Work</a><a href="#contact">Contact</a></nav>
      <div className="flex gap-2 items-center"><SoundToggle /><Link className="btn btn-quiet" href="/">Full site</Link></div>
    </header>
    <section className="world-static-hero">
      <div className="container-x">
        <p className="studio-kicker">Ali Hassan · Digital studio</p>
        <h1 className="display max-w-[12ch] text-[clamp(3rem,7vw,6rem)]">Explore what we can build.</h1>
        <p className="mt-5 max-w-[48ch] text-lg text-fg-soft">Software, mobile apps, AI systems and e-commerce. Take the interactive tour at your own pace.</p>
        <div className="mt-7 flex flex-wrap gap-3"><a className="btn btn-primary" href="#services">Explore services</a><a className="btn btn-quiet" href="#projects">See projects</a></div>
        <div className="world-render-notice" role="status">
          <p>{reason === "motion" ? "Reduced-motion tour is active." : reason === "unavailable" ? "3D rendering is unavailable on this device. All content and navigation are available below." : "You’re viewing the accessible tour."}</p>
          {reason !== "motion" && <button type="button" className="btn btn-quiet" onClick={onRetry}>Try live 3D</button>}
        </div>
      </div>
    </section>
    <section className="section">
      <div className="container-x"><h2 className="display text-4xl md:text-5xl mb-7">Inside the studio</h2><div className="world-demo-grid">{DEMOS.map((demo) => <DemoCard key={demo.title} demo={demo} />)}</div></div>
    </section>
    <Services />
    <Projects />
    <Skills />
    <Experience />
    <Contact />
    <footer className="container-x px-5 pb-10 text-sm text-muted"><Link href="/">Back to the full portfolio</Link></footer>
  </div>;
}
