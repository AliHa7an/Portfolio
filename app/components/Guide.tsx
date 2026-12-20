"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {RotateCcw,RotateCw} from "lucide-react";
import {speech,duration} from "../story/speech";
import {gestureAt,mouthAt} from "../guide/speaking";
const angles = [
 "/studio/standing-ali.webp", "/studio/standing-2.webp",
 "/studio/standing-4.webp", "/studio/standing-6.webp",
];
const smallAvatar="/studio/standing-small.webp 600w, /studio/standing-ali.webp 1060w";
const mouthAtlas = "/studio/standing-ali-lips.webp";
const gestures=["","/studio/standing-gesture-1.webp","/studio/standing-gesture-2.webp"];
const labels = ["Front", "Right profile", "Back", "Left profile"];
type Options={index?:number;close?:boolean;resetKey?:number;onReady?:()=>void;active?:boolean};
const wrap=(n:number)=>((n % angles.length) + angles.length) % angles.length;
export default function Guide({index=0,close=false,resetKey=0,active=false,onReady}:Options){
 const root=useRef<HTMLDivElement>(null),main=useRef<HTMLImageElement>(null),canvas=useRef<HTMLCanvasElement>(null);
 const [angle,setAngle]=useState(0),[engaged,setEngaged]=useState(false),[loadedAngle,setLoadedAngle]=useState(0);
 const drag=useRef<{x:number;y:number;start:number;last:number;didMove:boolean}|null>(null);
 const current=useRef(0),requested=useRef(0),preloaded=useRef<Map<string,HTMLImageElement>>(new Map());
 const [canAnimate,setCanAnimate]=useState(false);
 const fetchImage=useCallback((src:string)=>{let img=preloaded.current.get(src);if(!img){img=new Image();img.src=src;preloaded.current.set(src,img)}return img},[]);
 const step=(n:number)=>{requested.current=wrap(requested.current+n);setAngle(requested.current);setEngaged(true)};
 useEffect(()=>{requested.current=0;current.current=0;const task=requestAnimationFrame(()=>{setAngle(0);setLoadedAngle(0)});return()=>cancelAnimationFrame(task)},[index,resetKey]);
 useEffect(()=>{
  if(!active || matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  let stopped=false;
  const run=()=>Promise.all([angles[0],mouthAtlas,...gestures.slice(1)].map(src=>fetchImage(src).decode().catch(()=>{}))).then(()=>{if(!stopped)setCanAnimate(true)});
  void run();
  return()=>{stopped=true};
 },[active,fetchImage]);
 useEffect(()=>{
  if(!engaged)return;
  let stopped=false;
  // No texture projection. Every angle is a separately photographed or rendered plate.
  const src=angles[angle];const image=fetchImage(src);
  image.decode().then(()=>{if(!stopped){current.current=angle;setLoadedAngle(angle);onReady?.()}}).catch(()=>{});
  // Prefetch neighbours as soon as the visitor chooses to rotate.
  void fetchImage(angles[wrap(angle+1)]);
  void fetchImage(angles[wrap(angle-1)]);
  return()=>{stopped=true};
 },[angle,engaged,onReady,fetchImage]);
 useEffect(()=>{
  if(!canAnimate)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let running=0,last=-1000,visible=true,lastKey="",arm=0,armAmount=0;
  const ready=(src:string)=>{const img=preloaded.current.get(src);return img?.complete&&img.naturalWidth>0?img:null};
  const frame=(now:number)=>{
   running=requestAnimationFrame(frame);
   if(document.hidden||!visible||now-last<23)return;
   const dt=Math.min(.12,(now-last)/1000);last=now;
   const el=canvas.current,base=main.current,img=ready(angles[0]);
   if(!el||!base)return;
   if(current.current!==0||reduced.matches||!img){el.style.opacity="0";base.style.opacity="1";lastKey="";return}
   const ctx=el.getContext("2d");if(!ctx)return;
   const voice=speech.get(),t=voice.t||0;
   const ch=voice.text?.charAt(Math.floor(voice.pos)).toLowerCase()||" ";
   const target=voice.active?gestureAt(t,duration(voice.text||""),index):{pose:0,amount:0};
   if(target.pose&&target.pose!==arm&&armAmount<.12)arm=target.pose;
   const goal=target.pose===arm?target.amount:0;
   armAmount+=(goal-armAmount)*Math.min(1,dt*11);
   if(armAmount<.025)armAmount=0;
   const f=Math.round(armAmount*12);
   const mouth = mouthAt(voice.src || "", t, ch, voice.level);
   const key = [arm, f, mouth.opening, mouth.width].join(":");
   if (key === lastKey) return;
   lastKey = key;
   ctx.clearRect(0, 0, 1060, 2000);
   ctx.drawImage(img, 0, 0);
   const atlas = f > 0 ? ready(gestures[arm]) : null;
   if (atlas) {
     ctx.clearRect(0, 340, 1060, 920);
     ctx.drawImage(atlas, (f % 4)*530, Math.floor(f/4)*460, 530, 460, 0, 340, 1060, 920);
   }
   const lips = ready(mouthAtlas);
   if (lips && mouth.opening > 0) {
     ctx.drawImage(lips, mouth.opening*96, mouth.width*60, 96, 60, 476, 220, 96, 60);
   }
   el.style.opacity="1";base.style.opacity="0";
  };
  const obs=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});
  if(root.current)obs.observe(root.current);
  running=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(running);obs.disconnect()};
 },[canAnimate,index]);
 useEffect(()=>{
  if(!close)return;
  const turn=()=>{requested.current=wrap(requested.current+1);setAngle(requested.current);setEngaged(true)};
  const reset=()=>{requested.current=0;setAngle(0);setEngaged(true)};
  window.addEventListener("studio:turn",turn);window.addEventListener("studio:front",reset);
  return()=>{window.removeEventListener("studio:turn",turn);window.removeEventListener("studio:front",reset)};
 },[close]);
 return <div ref={root} className={"standing-guide "+(close?"standing-home":"standing-tour")} aria-label={"Ali Hassan. "+labels[loadedAngle]+". Four-angle photo-based turntable. Drag or use arrow keys to rotate."} tabIndex={0}
 onKeyDown={e=>{
  if(["ArrowLeft","ArrowRight","Home"].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==="Home"){requested.current=0;setAngle(0);setEngaged(true)}else step(e.key==="ArrowLeft"?-1:1)}
 }}
 onPointerDown={e=>{if((e.target as Element).closest("button"))return;drag.current={x:e.clientX,y:e.clientY,start:requested.current,last:requested.current,didMove:false};setEngaged(true)}}
 onPointerMove={e=>{const d=drag.current;if(!d||!e.buttons)return;const delta=e.clientX-d.x;if(Math.abs(delta)<12||Math.abs(e.clientY-d.y)>Math.abs(delta)&&!d.didMove)return;if(!e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.setPointerCapture(e.pointerId);d.didMove=true;const n=wrap(d.start+Math.round(delta/48));if(n!==d.last){d.last=n;requested.current=n;setAngle(n)}}}
 onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}}
 onDoubleClick={()=>{requested.current=0;setAngle(0);setEngaged(true)}}>
  <span className="standing-shadow" aria-hidden="true"/>
  {/* eslint-disable-next-line @next/next/no-img-element */}
  <img ref={main} className="standing-person" src={angles[loadedAngle]} srcSet={loadedAngle===0?smallAvatar:undefined} sizes="(max-width:760px) 54vw, min(43vw, 440px)" alt="" width={530} height={1000} draggable={false} fetchPriority={close?"high":"auto"}/>
  {canAnimate&&<canvas ref={canvas} className="standing-person standing-puppet" width={1060} height={2000} aria-hidden="true"/>}
  <div className="standing-controls">
   <button type="button" aria-label="Previous avatar angle" onClick={()=>step(-1)}><RotateCcw size={16}/></button>
   <span aria-live="polite">{labels[loadedAngle]}</span>
   <button type="button" aria-label="Next avatar angle" onClick={()=>step(1)}><RotateCw size={16}/></button>
  </div>
 </div>
}
