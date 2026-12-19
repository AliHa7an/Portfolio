import About from "./components/About";
import Contact from "./components/Contact";
import Depth from "./components/Depth";
import Experience from "./components/Experience";
import HallHero from "./components/HallHero";
import Projects from "./components/Projects";
import Services from "./components/Services";
import Skills from "./components/Skills";

/** The home page: the film of the hall, then the full record. The 3D walk has its own tab at /world. */
export default function Home() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/home/hall-night-still.webp"
        imageSrcSet="/home/hall-night-still-800.webp 800w, /home/hall-night-still.webp 1920w"
        imageSizes="100vw"
        fetchPriority="high"
      />
      <HallHero />
      <div className="details-page">
        <Services />
        <Projects />
        <About />
        <Skills />
        <Experience />
        <Contact />
      </div>
      <Depth />
    </>
  );
}
