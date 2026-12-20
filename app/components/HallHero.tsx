"use client";
import Link from "next/link";
import {ArrowUpRight,AudioLines,Box,CalendarDays,Rotate3D,Square} from "lucide-react";
import {useRef,useEffect,useSyncExternalStore} from "react";
import Guide from "./Guide";
import { useSound } from "./SoundProvider";
import { guideLines,speech } from "../story/speech";
const intro=()=>speech.get().text===guideLines[0];

export default function HallHero(){
 const {say,hush}=useSound();

 const playing=useSyncExternalStore(speech.subscribe,intro,()=>false);
 useEffect(()=>()=>{if(intro())hush()},[hush]);
 const visual = useRef<HTMLDivElement>(null);
 return <section className="launch" id="top" onPointerMove={e=>{
  if(e.pointerType!=="mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const box=e.currentTarget.getBoundingClientRect();
  visual.current?.style.setProperty("--dx", ((e.clientX/box.width-.5)*16)+"px");
  visual.current?.style.setProperty("--dy", (((e.clientY-box.top)/box.height-.5)*11)+"px");
 }}>
  <div className="horizon" ref={visual}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img alt="" width={1672} height={941} src="/studio/stage-room.webp" srcSet="/studio/stage-room-s.webp 930w, /studio/stage-room.webp 1672w" sizes="100vw" fetchPriority="high"/>
  </div>
  <div className="launch-body">
   <div className="launch-copy">
    <p className="availability"><i/>Available for projects</p>
    <h1>Ali Hassan<span>.</span></h1>
    <p className="role-line">Full-stack &amp; <em>AI engineer</em></p>
    <p className="launch-pitch">I build web and mobile apps, AI agents and online stores that help teams win customers and spend less time on repetitive tasks.</p>
    <div className="launch-actions">
     <a href="#brief" className="btn btn-primary">Start a project<ArrowUpRight size={20}/></a>
     <Link href="/world" prefetch={false} className="btn tour-btn"><Box size={20}/>Enter 3D walk</Link>
    </div>
    <a className="call-link" href="#estimate" onClick={()=>window.dispatchEvent(new CustomEvent("plan",{detail:"consultation"}))}><CalendarDays size={17}/>Book a 10-minute call · $5</a>
    {playing&&<p className="intro-caption">{guideLines[0]}</p>}
   </div>
   <div className="hero-art">
    <Guide close active={playing}/>
    <div className="hero-sound">
     <button aria-pressed={playing} onClick={()=>{if(playing)hush();else {window.dispatchEvent(new Event("studio:front"));say(guideLines[0],{force:true})}}}>{playing?<Square size={13} fill="currentColor"/>:<AudioLines size={19}/>}{playing?"Stop intro":"Hear Ali"}</button>
     <button className="quarter-turn" title="Choose the next quarter-turn view" onClick={()=>window.dispatchEvent(new Event("studio:turn"))}><Rotate3D size={17}/> Turn 90°</button>
    </div>
   </div>
  </div>
  <dl className="record-strip">{[["7 years","in engineering"],["11 products","shipped"],["6 companies","worked with"],["4 continents","served"]].map(([num,label])=><div key={num}><dt>{num}</dt><dd>{label}</dd></div>)}</dl>
 </section>
}
