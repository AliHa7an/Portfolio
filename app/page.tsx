import About from "./components/About";
import BlogSection from "./components/BlogSection";
import Contact from "./components/Contact";
import Depth from "./components/Depth";
import Experience from "./components/Experience";
import HallHero from "./components/HallHero";
import Projects from "./components/Projects";
import Services from "./components/Services";
import Skills from "./components/Skills";
import Brief from "./components/Brief";

export const metadata = {alternates:{canonical:"/"}};
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
        "@context":"https://schema.org","@type":"ProfilePage",url:"https://alihexan.com/",
        mainEntity:{"@type":"Person","@id":"https://alihexan.com/#ali",name:"Ali Hassan",url:"https://alihexan.com/",jobTitle:"Full stack and AI engineer",
          sameAs:["https://github.com/AliHa7an"],knowsAbout:["Full stack development","AI agents","Chatbots","Workflow automation","Mobile apps","AWS deployments"]}
      })}}/>
      <HallHero />
      <div className="details-page">
        <Brief />
        <Projects />
        <Services />
        <About />
        <Skills />
        <Experience />
        <BlogSection />
        <Contact />
      </div>
      <Depth />
    </>
  );
}
