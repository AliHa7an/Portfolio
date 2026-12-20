"use client";
import {useEffect,useState} from "react";
import {Volume2,Square,Code2,Server,Bot,Workflow,WandSparkles,ShoppingBag,Database,Cloud,Plug,ArrowUpRight} from "lucide-react";
import {SKILL_GROUPS} from "../story/content";
import {speech} from "../story/speech";
import {useSound} from "./SoundProvider";
const icons=[Code2,Server,Bot,Workflow,WandSparkles,ShoppingBag,Database,Cloud,Plug];
const captions=["Interfaces & applications","APIs & business logic","Intelligent products","Tools that work for you","Engineering acceleration","Digital commerce","Reliable data","Infrastructure & delivery","Connected systems"];
const colors=["#95c3ff","#81dcc9","#c1a5fe","#f4be88","#bbbcff","#f4b9b5","#8cd0dd","#9abaee","#e4cda5"];
export default function Skills(){
 const [index,setIndex]=useState(0);
 const [listening,setListening]=useState(false);
 const {say,hush}=useSound();
 const group=SKILL_GROUPS[index],Icon=icons[index];
 useEffect(()=>{const unsub=speech.subscribe(()=>{const v=speech.get();setListening(v.active&&v.text===group.say)});return()=>{unsub()}},[group.say]);
 useEffect(()=>{const onRow=(e:Event)=>{const label=(e as CustomEvent<{label:string|null}>).detail?.label;const i=SKILL_GROUPS.findIndex(g=>g.label===label);if(i>=0)setIndex(i)};window.addEventListener("guide:row",onRow);return()=>window.removeEventListener("guide:row",onRow)},[]);
 function pick(i:number){if(speech.get().text===group.say)hush();setIndex(i);setListening(false)}
 return <section id="skills" className="section compact-skills bg-surface">
  <div className="container-x">
   <header className="compact-heading"><div><h2 className="display">What I work with</h2><p>Choose a capability to explore the technologies behind my work.</p></div></header>
   <div className="skills-workbench">
    <div className="skills-selector" role="tablist" aria-label="Skill groups" onKeyDown={e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();const d=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:e.key==="ArrowDown"?3:-3;const n=(index+d+SKILL_GROUPS.length)%SKILL_GROUPS.length;pick(n);document.getElementById("skill-tab-"+n)?.focus()}}}>
     {SKILL_GROUPS.map((g,i)=>{const Glyph=icons[i];return <button key={g.label} id={"skill-tab-"+i} role="tab" aria-selected={index===i} aria-controls="skill-panel" tabIndex={index===i?0:-1} onClick={()=>pick(i)} style={{"--skill-color":colors[i]} as React.CSSProperties}><Glyph size={25}/><span>{g.label}</span><ArrowUpRight className="skill-arrow" size={15}/></button>})}
    </div>
    <article id="skill-panel" role="tabpanel" tabIndex={0} aria-labelledby={"skill-tab-"+index} className="skill-panel" style={{"--skill-color":colors[index]} as React.CSSProperties}>
     <div key={group.label} className="panel-enter">
      <div className="skill-panel-top"><span className="skill-emblem"><Icon size={30}/></span><div><p>{captions[index]}</p><h3>{group.label}</h3></div></div>
      <div className="skill-chips">{group.items.map(item=><span key={item}>{item}</span>)}</div>
      <div className="skill-panel-bottom"><button className="btn btn-quiet" onClick={()=>{if(listening)hush();else say(group.say,{force:true})}} aria-label={(listening?"Stop audio on ":"Listen to Ali on ")+group.label}>{listening?<Square size={16}/>:<Volume2 size={18}/>} {listening?"Stop audio":"Listen to Ali"}</button>{listening&&<span role="status">Playing explanation…</span>}</div>
     </div>
    </article>
   </div>
  </div>
 </section>
}
