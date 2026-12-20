"use client";

import {useEffect,useRef,useState} from "react";
import {ArrowLeft,ArrowRight,ArrowUpRight,Expand,Pause,Play,X,Lock} from "lucide-react";
import {projects} from "../story/portfolio";
import Exhibit from "./Exhibit";

const visuals=[2,1,0,1,0,0,0,3,1,5,0];
const colors=["#de8d8f","#aa9dfa","#77ddc3","#8ec6ee","#edb882","#aab4cf","#fb9ec7","#bd96ed","#8ba9f6","#7bd2df","#f1ab79"];
const wrap=(x:number,n:number)=>((x%n)+n)%n;
export default function ProjectOrb(){
 const stage=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const controls=useRef({phase:0,hover:false,focus:false,drag:false,paused:false,open:false,seek:null as number|null,wake:()=>{},distance:0,x:0,suppress:0});
 const [paused,setPaused]=useState(false),[active,setActive]=useState(0),[project,setProject]=useState<number|null>(null);
 const [reduced,setReduced]=useState(false);
 const n=projects.length;
 useEffect(()=>{
  const el=stage.current!,s=controls.current,cards=[...el.querySelectorAll<HTMLElement>("[data-project-index]")];
  let visible=false,frame=0,last=0,prior=-1;
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const changed=()=>{setReduced(media.matches);if(media.matches){s.paused=true;setPaused(true)}wake()};
  function tick(t:number){
   frame=0;if(!visible||document.hidden)return;
   const dt=last?Math.min(48,t-last):16;last=t;
   if(s.seek!==null){const d=s.seek-s.phase;if(Math.abs(d)<.002){s.phase=s.seek;s.seek=null}else s.phase+=d*(1-Math.exp(-dt*.009));}
   else if(!s.paused&&!s.hover&&!s.focus&&!s.drag&&!s.open&&!media.matches)s.phase+=dt/4600;
   const index=wrap(Math.round(s.phase),n);
   if(index!==prior){prior=index;setActive(index)}
   const w=el.clientWidth,cw=cards[0]?.offsetWidth||300;
   cards.forEach((c,i)=>{
    const d=wrap(i-s.phase+n/2,n)-n/2,a=Math.abs(d);
    const spacing=w<650?cw*.67:Math.min(cw*.9,w*.225);
    const x=d*spacing,scale=1-Math.min(.29,a*.115);
    const visible=a<2.8;
    c.style.transform=`translate(-50%,-50%) translate3d(${x.toFixed(2)}px,${(a*10).toFixed(2)}px,${(-a*72).toFixed(2)}px) rotateY(${(-d*14).toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    c.style.opacity=visible?String(Math.max(0,1-Math.max(0,a-.18)*.24-Math.max(0,a-2.05)*.55)):"0";
    c.style.zIndex=String(100-Math.round(a*20));
    c.style.pointerEvents=visible&&a<2.35?"auto":"none";
    c.dataset.front=a<.5?"true":"false";
   });
   if(s.seek!==null||(!s.paused&&!s.hover&&!s.focus&&!s.drag&&!s.open&&!media.matches))wake();
  }
  function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
  s.wake=wake;
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible)wake();else if(frame){cancelAnimationFrame(frame);frame=0}});
  io.observe(el);
  const ro=new ResizeObserver(wake);ro.observe(el);
  media.addEventListener("change",changed);changed();
  document.addEventListener("visibilitychange",wake);
  return()=>{cancelAnimationFrame(frame);io.disconnect();ro.disconnect();media.removeEventListener("change",changed);document.removeEventListener("visibilitychange",wake)};
 },[n]);
 function move(dir:number){const s=controls.current;s.seek=Math.round(s.seek??s.phase)+dir;s.wake()}
 function select(i:number,stamp:number){const s=controls.current;if(stamp<s.suppress)return;s.open=true;setProject(i);dialog.current?.showModal();s.wake()}
 function close(){dialog.current?.close()}
 const p=project!==null?projects[project]:null;
 return <div className="work-showcase">
  <div className="work-gallery-top">
   <div className="work-picker"><span className="work-indicator"/><select aria-label="Jump to project" value={active} onChange={e=>{const i=Number(e.target.value),s=controls.current;const d=wrap(i-s.phase+n/2,n)-n/2;s.seek=s.phase+d;s.wake()}}>{projects.map((p,i)=><option key={p.title} value={i}>{p.title}</option>)}</select><span>{String(active+1).padStart(2,"0")} / {n}</span></div>
   <div className="work-controls">
    <button onClick={()=>move(-1)} aria-label="Previous project"><ArrowLeft size={18}/></button>
    <button onClick={()=>{controls.current.paused=!paused;setPaused(!paused);controls.current.wake()}} disabled={reduced} aria-label={paused?"Resume project circulation":"Pause project circulation"}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>
    <button onClick={()=>move(1)} aria-label="Next project"><ArrowRight size={18}/></button>
   </div>
  </div>
  <div ref={stage} className="work-stage" role="group" aria-label="Circulating portfolio. Hover or focus to pause, drag to browse and select a project for details."
   onPointerEnter={()=>{controls.current.hover=true}} onPointerLeave={()=>{controls.current.hover=false;controls.current.wake()}}
   onFocusCapture={e=>{controls.current.focus=(e.target as HTMLElement).matches(":focus-visible")}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node)){controls.current.focus=false;controls.current.wake()}}}
   onPointerDown={e=>{if(e.button!==0)return;const s=controls.current;s.drag=true;s.distance=0;s.x=e.clientX;s.seek=null;}}
   onPointerMove={e=>{const s=controls.current;if(!s.drag||!e.buttons)return;const delta=e.clientX-s.x;s.x=e.clientX;s.distance+=Math.abs(delta);if(s.distance>7){if(!e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.setPointerCapture(e.pointerId);s.phase-=delta/240;s.wake()}}}
   onPointerUp={e=>{const s=controls.current;s.drag=false;if(s.distance>7){s.suppress=e.timeStamp+350;s.seek=Math.round(s.phase)}s.wake()}}
   onPointerCancel={()=>{controls.current.drag=false;controls.current.wake()}}
   onLostPointerCapture={()=>{controls.current.drag=false;controls.current.wake()}}>
   <div className="work-floor" aria-hidden="true"/>
   {projects.map((item,i)=><button key={item.title} className="work-card" data-project-index={i} data-front={i===0} style={{"--project-color":colors[i]} as React.CSSProperties}
    onClick={e=>select(i,e.timeStamp)} onFocus={e=>{if(!e.currentTarget.matches(":focus-visible"))return;const s=controls.current;const d=wrap(i-s.phase+n/2,n)-n/2;s.seek=s.phase+d;s.wake()}}
    aria-label={"Explore "+item.title}>
    <div className="work-art">
     <Exhibit cell={visuals[i]}/>
     <span className="work-card-kind">{item.category}</span>
    </div>
    <div className="work-card-body"><span>{item.title}</span><Expand size={17}/></div>
    <p>{item.tags.slice(0,3).join(" · ")}</p>
   </button>)}
  </div>
  <p className="work-hint">Drag to explore · Hover to pause · Select to enlarge</p>
  <dialog className="project-modal" ref={dialog} aria-label={p?.title||"Project details"} onClose={()=>{controls.current.open=false;controls.current.focus=false;setProject(null);controls.current.wake()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
   {p&&project!==null&&<div className="project-modal-inner" style={{"--project-color":colors[project]} as React.CSSProperties}>
    <button className="project-modal-close" onClick={close} aria-label="Close project details"><X size={23}/></button>
    <div className="project-modal-art"><Exhibit cell={visuals[project]} eager/><small>Illustrative concept</small></div>
    <div className="project-modal-copy"><span className="project-kind">{p.category}</span><h3>{p.title}</h3><p>{p.blurb}</p><div className="project-tags">{p.tags.map(t=><span key={t}>{t}</span>)}</div>
     <div className="project-modal-actions">{!p.hideLink&&p.url?<a className="btn btn-primary" href={p.url} target="_blank" rel="noreferrer">View product <ArrowUpRight size={17}/></a>:<span className="project-private"><Lock size={16}/> Private, under NDA</span>}
     <button className="btn tour-btn" onClick={close}>Back to gallery</button></div>
     <a href="#brief" onClick={close} className="project-enquire">Discuss a similar project <ArrowUpRight size={16}/></a>
    </div>
   </div>}
  </dialog>
 </div>
}
