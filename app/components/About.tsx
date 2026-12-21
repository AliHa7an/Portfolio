import { ArrowDown, GraduationCap } from "lucide-react";

const areas = [
  {
    title: "Full stack engineering",
    body: "React, Next.js, NestJS, Node and React Native, in modular codebases other people can pick up.",
  },
  {
    title: "AI in production",
    body: "Tool-using AI agents, RAG chatbots with human handoff, Vapi voice assistants, and MCP integrations.",
  },
  {
    title: "Cloud architecture",
    body: "Microservices on AWS and Azure, with CI/CD that ships a release in under 15 minutes.",
  },
  {
    title: "Data and APIs",
    body: "PostgreSQL, MongoDB and Redis behind GraphQL and REST, with schemas tuned for read-heavy load.",
  },
  {
    title: "Enterprise sign-in",
    body: "Auth0 and Azure AD single sign-on, OAuth 2.0 and JWT, hardened against the OWASP top 10.",
  },
  {
    title: "Mobile",
    body: "React Native apps for iOS and Android with in-app subscriptions, released through TestFlight and Play Console.",
  },
];

export default function About(){
 return <section id="about" className="section compact-about">
   <div className="container-x about-overview">
     <div><h2 className="display">From idea to production.</h2><p>I design the system, build the interface and own the deployment. I lead distributed teams and focus on features real customers use.</p><details className="about-more"><summary>Explore my engineering approach <ArrowDown size={16}/></summary><dl>{areas.map(a=><div key={a.title}><dt>{a.title}</dt><dd>{a.body}</dd></div>)}</dl></details></div>
     <aside className="about-education"><GraduationCap size={27}/><div><span>Education</span><h3>BS Computer Science</h3><p>Quaid-i-Azam University, Islamabad<br/>2016–2020</p></div></aside>
   </div>
 </section>
}
