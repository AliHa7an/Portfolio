import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { whatsappLink } from "../story/content";
import About from "./About";
import Experience from "./Experience";
import Contact from "./Contact";
import StudioChat from "./StudioChat";
import {blogPosts} from "../story/blog";
import Exhibit from "./Exhibit";

const root="https://alihexan.com";
export const pages={
  about:["About Ali Hassan","Full stack developer and AI engineer","Meet Ali Hassan, a full stack developer building web and mobile apps, AI agents and cloud systems for teams across four continents."],
  contact:["Contact Ali Hassan","What do you want to build?","Contact Ali Hassan for a web app, AI chatbot, workflow automation or a $5 consultation. Prepare a project brief or ask for a quote."],
  privacy:["Privacy policy","How I handle your information","How alihexan.com handles project enquiries, browser preferences, messages and information shared through WhatsApp."],
  disclaimer:["Disclaimer","Estimates and project terms","Read what pricing, project examples, third-party approvals, automated replies and technical guides mean on this site."],
  "site-map":["Site map","Explore the studio","Find Ali Hassan’s work, development services, studio tour, contact details and all engineering journal articles."]
};
export type PageKey=keyof typeof pages;
export function pageMeta(key:PageKey){
 const [label,,description]=pages[key],title=key==="about"?"About Ali Hassan | Full Stack Developer & AI Engineer":key==="contact"?"Contact Ali Hassan | Project Quotes & Consultations":label+" | Ali Hassan";
 return {title,description,alternates:{canonical:"/"+key},openGraph:{title,description,url:"/"+key,type:"website" as const},twitter:{title,description,card:"summary" as const}};
}
const legal={
 privacy:[
 ["What you choose to share","You can browse this portfolio without an account. The site uses browser storage for theme, sound and temporary project selections. Clear site data in your browser to remove those preferences. Your device and hosting provider may also process network information such as IP address, browser and request time to serve and protect the site."],
 ["Enquiries and drafts","If you submit the contact form directly, I use your name, email, interest, budget and project details to answer your request and discuss the work. Resend handles email delivery when enabled. The form uses short-lived request counters based on hashed network and email identifiers to limit abuse. Email and WhatsApp draft buttons pass your draft to the chosen app, where you decide whether to send it."],
 ["Assistant and WhatsApp","Your browser sends your question, brief and up to four recent exchanges to my server. The assistant uses a local search model. When remote AI is configured, Groq processes this context to draft a reply. Website chat history is kept in the tab and cleared on reload. The server uses short-lived counters for abuse prevention. Opening a WhatsApp draft shares the prefilled text with WhatsApp. When you send a WhatsApp message, WhatsApp and Meta process it under their own terms. If automated replies are enabled, my server uses your message and sender ID to reply through the same assistant. Groq processing on WhatsApp is separately optional, with recent messages, brief details and pseudonymous routing records held in Redis for up to 24 hours after activity. A request for review or a human sends your contact number and available brief to my inbox. Type HUMAN for help or STOP to pause automated replies. Do not share passwords, payment details or confidential records here."],
 ["Retention and your choices","I keep enquiry emails for follow-up and project administration while needed, subject to applicable recordkeeping duties. You can contact me to request access, corrections or deletion. If we work together, our agreement may cover further processing. External services, including WhatsApp, LinkedIn and GitHub, have their own privacy practices."]
 ],
 disclaimer:[
 ["Project scope and payment","Prices are in US dollars. Starting rates, estimates and milestone breakdowns depend on scope. The $5 consultation covers ten minutes. A submitted form or chat is a request. Work, appointments and payment obligations require separate confirmation."],
 ["Automated replies and studio media","The studio uses a photo-based avatar, recorded narration and illustrative 3D models. The assistant uses published service information and can misunderstand your request. Please confirm important details with Ali before relying on a reply."],
 ["Third-party decisions","Apple, Google, Daraz, Etsy and other platforms control their own approvals, fees and policies. I can help prepare applications and respond to review feedback. I cannot promise approval, search rankings, traffic or sales. Brand names identify the services discussed. They do not imply sponsorship."],
 ["Technical articles","The journal includes examples and hypothetical figures for learning and planning. Verify current documentation, test changes in a safe environment and adapt the examples to your product before use."]
 ]
};
export default function StudioPage({page}:{page:PageKey}){
 const [label,title,description]=pages[page];
 const type=page==="about"?"AboutPage":page==="contact"?"ContactPage":page==="site-map"?"CollectionPage":"WebPage";
 const schema={"@context":"https://schema.org","@type":type,name:label,url:root+"/"+page,description,about:{"@type":"Person","@id":root+"/#ali",name:"Ali Hassan",url:root+"/about"}};
 return <div className="studio-page details-page">
   <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
   <div className="container-x">
     <Link className="link text-sm text-muted" href="/">← Portfolio</Link>
     <div className={"studio-intro "+(page==="contact"||page==="about"?"studio-pair":"")}>
       <header><p className="studio-kicker">{label}</p><h1 className="display">{title}</h1>
       {page==="about"&&<>
         <p>I’m Ali Hassan. I work with founders and engineering teams from the first product sketch through deployment. My work spans seven years, six companies and clients on four continents.</p>
         <p>I’ve built shift scheduling for Stadium People Jobs, mobile catch logging for Log.Fish and tools that connect AI assistants to the systems a business already uses.</p>
         <div className="flex flex-wrap gap-3"><Link href="/#projects" className="btn btn-primary">Selected work <ArrowUpRight size={18}/></Link><Link href="/contact" className="btn btn-quiet">Contact me</Link></div></>}
       {page==="contact"&&<>
         <p>Ask the assistant about pricing, choose a $5 call or send me your project details directly. I confirm every quote and booking personally.</p>
         <div className="flex flex-wrap gap-3"><a href="#contact" className="btn btn-primary"><Mail size={17}/> Send an enquiry</a><a className="btn btn-quiet" target="_blank" rel="noreferrer" href={whatsappLink("Hi Ali, I’d like to discuss a project.")}><MessageCircle size={17}/> WhatsApp</a></div>
         <a href="mailto:alihexan@gmail.com" className="link">alihexan@gmail.com</a></>}
       </header>
       {page==="contact"&&<StudioChat/>}
       {page==="about"&&<div className="about-feature"><Exhibit cell={0} eager/></div>}
     </div>
     {(page==="privacy"||page==="disclaimer")&&<article className="policy-copy">
       <p>Updated 20 December 2026</p>
       {legal[page].map(([heading,body])=><section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
       <p>Questions or privacy requests? Email <a className="link underline" href="mailto:alihexan@gmail.com">alihexan@gmail.com</a>.</p>
     </article>}
     {page==="site-map"&&<div className="map-index">
       <section><h2>Portfolio</h2>{[["Home","/"],["Selected work","/#projects"],["Services and pricing","/#services"],["3D walk","/world"],["About Ali","/about"],["Contact and chat","/contact"],["Privacy policy","/privacy"],["Disclaimer","/disclaimer"],["Facebook app privacy","/fbprivacypolicy"],["Facebook data deletion","/fbdatadeletion"]].map(([name,url])=><Link prefetch={false} key={url} href={url}>{name}<ArrowUpRight size={16}/></Link>)}</section>
       <section><h2><Link href="/blog">Engineering journal</Link></h2>{blogPosts.map(post=><Link key={post.slug} prefetch={false} href={"/blog/"+post.slug}>{post.title}<ArrowUpRight size={16}/></Link>)}</section></div>}
   </div>
   {page==="about"&&<><About/><Experience/></>}
   {page==="contact"&&<Contact/>}
 </div>
}
