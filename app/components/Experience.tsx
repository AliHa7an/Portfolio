"use client";
import {useState} from "react";
import {ArrowLeft,ArrowRight,BriefcaseBusiness,MapPin,CalendarDays,Check,ChevronRight} from "lucide-react";

import {jobs} from "../story/portfolio";
export {jobs};

export default function Experience(){
 const [selected,setSelected]=useState(0);
 const job=jobs[selected];
 const step=(n:number)=>setSelected(i=>(i+n+jobs.length)%jobs.length);
 return <section id="experience" className="section compact-experience">
   <div className="container-x">
    <header className="compact-heading"><div><h2 className="display">Where I&apos;ve worked</h2><p>Explore my career from 2018 to today.</p></div><div className="career-nav"><button aria-label="Previous company" onClick={()=>step(-1)}><ArrowLeft size={18}/></button><span>{selected+1} / {jobs.length}</span><button aria-label="Next company" onClick={()=>step(1)}><ArrowRight size={18}/></button></div></header>
    <div className="career-workbench">
     <div className="career-timeline" role="tablist" aria-label="Companies" aria-orientation="vertical" onKeyDown={e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"||e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const n=(selected+(e.key==="ArrowDown"||e.key==="ArrowRight"?1:-1)+jobs.length)%jobs.length;setSelected(n);document.getElementById("career-tab-"+n)?.focus()}}}>
      {jobs.map((j,i)=><button key={j.company} type="button" role="tab" id={"career-tab-"+i} aria-controls="career-panel" tabIndex={selected===i?0:-1} aria-selected={selected===i} onClick={()=>setSelected(i)}><span className="career-mark"><BriefcaseBusiness size={17}/></span><span><strong>{j.company.replace(" (formerly EdgeLabs)","")}</strong><small>{j.period}</small></span><ChevronRight size={16} className="career-chevron"/></button>)}
     </div>
     <article id="career-panel" role="tabpanel" aria-labelledby={"career-tab-"+selected} tabIndex={0} className="career-panel">
      <div key={job.company} className="panel-enter">
       <div className="career-meta"><span><CalendarDays size={15}/>{job.period}</span><span><MapPin size={15}/>{job.location}</span></div>
       <h3>{job.company}</h3><p className="career-role">{job.role}</p>
       <ul>{job.bullets.map(b=><li key={b}><Check size={16}/><span>{b}</span></li>)}</ul>
       <div className="skill-chips">{job.stack.map(t=><span key={t}>{t}</span>)}</div>
      </div>
     </article>
    </div>
   </div>
 </section>
}
