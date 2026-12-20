"use client";
import { useState } from "react";
import { SERVICES,rateLabel } from "../story/services";
import { MessagesSquare,Workflow,Code2, Smartphone, Bot, ShoppingBag, Layers, CalendarDays } from "lucide-react";
const choices=[
 {id:"webapp",label:"Web software",icon:Code2},
 {id:"mobile",label:"Mobile app",icon:Smartphone},
 {id:"ai",label:"AI agent",icon:Bot},
 {id:"chatbot",label:"Chatbot or WhatsApp bot",icon:MessagesSquare},
 {id:"automation",label:"AI automation",icon:Workflow},
 {id:"shopify",label:"Online store",icon:ShoppingBag},
 {id:"play",label:"App publishing",icon:Layers},
 {id:"consultation",label:"Advice",icon:CalendarDays}
];
export default function Brief(){
 const [choice,choose]=useState("webapp");
 const picked=SERVICES.find(item=>item.id===choice)!;
 return <section className="section" id="brief">
  <div className="container-x brief-grid">
   <div><p className="studio-kicker">Project finder</p><h2 className="display">What can I build for you?</h2>
    <div className="brief-choices" role="group" aria-label="Project type">{choices.map(({id,label,icon:Icon})=><button type="button" key={id} aria-pressed={choice===id} onClick={()=>choose(id)}><Icon size={20}/>{label}</button>)}</div>
    <a href="#services" className="link">See all {SERVICES.length} services</a>
   </div>
   <div className="quote-ticket" aria-live="polite">
    <h3>{picked.title}</h3><p>{picked.summary}</p>
    <strong>{rateLabel(picked)} {picked.rate!==null&&<small>/ {picked.billing}</small>}</strong>
    <a className="btn" href="#estimate" onClick={()=>window.dispatchEvent(new CustomEvent("plan",{detail:choice}))}>{choice==="consultation"?"Choose a call length":"Plan my project"}</a>
   </div>
  </div>
 </section>
}
