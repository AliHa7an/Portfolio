"use client";
import Guide from "./Guide";
import Palette from "./Palette";
import {duration,guideLines,speech} from "../story/speech";
import Exhibit from "./Exhibit";
import Link from "next/link";
import { Component,lazy,Suspense,useCallback,useEffect,useRef,useState,type ReactNode } from "react";
import { Box, ChevronDown, Layers, Maximize2, Pause, Play, RotateCcw, X, Volume2, VolumeX } from "lucide-react";
import { studioScenes } from "../story/studio";
import { useSound } from "./SoundProvider";

const Walk=lazy(()=>import("./SceneCanvas"));
class Boundary extends Component<{children:ReactNode; onError:()=>void},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onError()}
 render(){return this.state.failed?null:this.props.children}
}
const plans=["consultation","webapp","mobile","ai","shopify","aws",""];
const labels=["Meet Ali","Web","Mobile","AI","Commerce","Deployments","Journal"];
const copy=[
 ["Inside my studio.","Join me for a guided tour of the software, AI agents and stores I build. Pick any exhibit to explore it at your own pace."],
 ["Web platforms","For Stadium People Jobs, I brought shift planning, recruiting and payroll into one platform."],
 ["Mobile apps","With Log.Fish, anglers can log a catch in one tap and see the local conditions alongside it."],
 ["AI & automation","My chatbots and voice agents answer questions, qualify leads and keep the conversation going."],
 ["Online stores","I design Shopify and WooCommerce stores, write Etsy listings and help sellers get started on Daraz."],
 ["Cloud releases","I automate AWS deployments, set up release checks and prepare mobile builds for App Store and Google Play review."],
 ["Engineering journal","Read how I build reliable agents, ship mobile apps and keep 3D sites fast. Or tell me about your project."]
];
const rooms=["Server gallery","Development desk","Development desk","Server gallery","Commerce studio","Server gallery","Studio library"];
const plates=["/studio/lab.webp","/studio/stage-room.webp"];
const sequences=[0,1,1,0,1,0,1];
function StudioInterior({index}:{index:number}){
 const room=sequences[index];
 return <div className="interior" aria-hidden="true" data-room={room}>
  {plates.map((src,i)=>
   /* eslint-disable-next-line @next/next/no-img-element */
   <img key={src} alt="" src={src} width={1672} height={941} decoding="async" fetchPriority={i===room?"high":"low"}
   style={{opacity:i===room?1:0,transform:"scale("+[1.04,1.09,1.28,1.37,1.13,1.17,1.05][index]+") translate3d("+[0,-2,7,4,5,-5,-2][index]+"%,0,0)"}}/>)}
  <div className="room-shade"/>
  {index!==0&&<div className="doorway" key={index}><i/><i/><i/></div>}
 </div>
}
export default function StudioExperience(){
 const [index,setIndex]=useState(0),[auto,setAuto]=useState(false),[mode,setMode]=useState<"loading"|"live"|"lite"|"error">("loading");
 const details=useRef<HTMLDialogElement>(null);
 const timerRef=useRef(0),entered=useRef(0);
 const [detail,setDetail]=useState(false);
 const [resetKey,reset]=useState(0);
 const {voice,toggleVoice,say,hush}=useSound();
 const cancelLine=useRef<()=>void>(()=>{});
 const swipe=useRef<{x:number;y:number}|null>(null);
 const scene=studioScenes[index],plan=plans[index];
 const ready=useCallback(()=>setMode("live"),[]),fail=useCallback(()=>setMode("error"),[]);
 const move=useCallback((n:number)=>{setAuto(false);setIndex(i=>Math.max(0,Math.min(i+n,copy.length-1)))},[]);
 useEffect(()=>{
  if(!auto)return;
  const timer=setTimeout(()=>{if(index<copy.length-1)setIndex(index+1);else setAuto(false)},voice?Math.max(6900,1000*(duration(guideLines[index+1])+(index?2.31:1.08))):7200);
  return ()=>clearTimeout(timer);
 },[index,auto,voice]);
 useEffect(()=>{
  if(index!==entered.current){
   entered.current=index;
   timerRef.current=performance.now()+(matchMedia("(prefers-reduced-motion: reduce)").matches?0:1410)
  }
  const rest=timerRef.current-performance.now();
  let timer=0;
  if(voice){
   if(rest<=0)say(guideLines[index+1]);
   else timer=window.setTimeout(()=>{if(!details.current?.open&&!document.hidden)say(guideLines[index+1])},rest);
  }
  cancelLine.current=()=>{clearTimeout(timer);hush()};
  return cancelLine.current;
 },[index,voice,say,hush]);
 useEffect(()=>{
  let last=-1000;
  const wheel=(e:WheelEvent)=>{
   if(details.current?.open||e.ctrlKey||e.target instanceof Element&&e.target.closest(".walk-map")||Math.abs(e.deltaY)<6)return;
   e.preventDefault();
   if(performance.now()-last<820)return;
   last=performance.now();move(Math.sign(e.deltaY));
  };
  const key=(e:KeyboardEvent)=>{
   if(details.current?.open||e.metaKey||e.ctrlKey||e.altKey||e.target instanceof HTMLSelectElement)return;
   if(["ArrowDown","ArrowRight","w","W","ArrowUp","ArrowLeft","s","S"].includes(e.key)){
    e.preventDefault();move(["ArrowDown","ArrowRight","w","W"].includes(e.key)?1:-1);
   }
  };
  const hide=()=>{if(document.hidden)setAuto(false)};
  document.addEventListener("visibilitychange",hide);
  window.addEventListener("wheel",wheel,{passive:false});window.addEventListener("keydown",key);
  return ()=>{window.removeEventListener("wheel",wheel);window.removeEventListener("keydown",key);document.removeEventListener("visibilitychange",hide)};
 },[move]);
 useEffect(()=>{document.getElementById("stop-"+index)?.scrollIntoView({inline:"center",block:"nearest"})},[index]);
 return <section className="walk-room" aria-label="Interactive 3D walk" data-view={mode} data-present={index>0}
 onTouchStart={e=>{if(details.current?.open||(e.target as Element).closest("button,a,.walk-map"))return;const t=e.touches[0];swipe.current={x:t.clientX,y:t.clientY}}}
 onTouchEnd={e=>{const start=swipe.current;swipe.current=null;if(!start)return;const t=e.changedTouches[0],d=start.y-t.clientY;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(start.x-t.clientX))move(Math.sign(d))}}>
   <div className="walk-scene" data-stop={index}>
   <StudioInterior index={index}/>
    {index>0&&<div className="bay-light" key={"bay"+index} aria-hidden="true"/>}
    {mode!=="live"&&<div className="showroom" aria-hidden="true">
      {index!==0&&<div key={scene.id} className="showpiece">
       <Exhibit cell={index-1} eager/>
      </div>}
    </div>}
    {(mode==="loading"||mode==="live")&&<Boundary onError={fail}><Suspense fallback={null}><Walk scene={scene.id} resetKey={resetKey} onReady={ready} onError={fail}/></Suspense></Boundary>}
    <div className="host">
     <Guide index={index} resetKey={resetKey} active={voice}/>
    </div>
    {index!==0&&<button className="inspect" key={index} onClick={()=>{setAuto(false);cancelLine.current();setDetail(true);details.current?.showModal()}}><Maximize2 size={14}/>View detail</button>}
   </div>
   <dialog ref={details} className="detail-stage" aria-label="Studio exhibit" onClose={()=>setDetail(false)} onClick={e=>{if(e.target===details.current)details.current.close()}}>
    <div><strong>{copy[index][0]}</strong><button onClick={()=>details.current?.close()} aria-label="Close exhibit"><X size={23}/></button></div>
    {index>0&&detail&&<Exhibit cell={index-1} eager/>}
   </dialog>
   <header className="walk-head"><Link className="ali-mark" href="/">AH<span>.</span></Link><div>
     <Palette/>
     <button className="narration" onClick={toggleVoice} aria-label={voice?"Mute tour":"Narrate tour"} aria-pressed={voice}>{voice?<Volume2 size={19}/>:<VolumeX size={19}/>}<span>{voice?"Mute":"Narrate"}</span></button>
     {mode==="live"&&<button onClick={()=>reset(k=>k+1)} aria-label="Reset viewing angle"><RotateCcw size={18}/></button>}
     <button onClick={()=>setMode(mode==="live"||mode==="loading"?"lite":"loading")}>{mode==="live"||mode==="loading"?"Lite view":"Try 3D"}</button>
     <Link href="/"><X size={18}/>Exit</Link>
   </div></header>
   <div className="walk-story" aria-live="polite" key={scene.id}>
    <p className="walk-tag"><Layers size={17}/>0{index+1} / 07 &nbsp; · &nbsp; {rooms[index]}</p>
    <h1>{copy[index][0]}</h1><p>{copy[index][1]}</p>
    {index===0&&<button className="start-guided btn btn-primary" onClick={()=>{if(!auto&&!voice)toggleVoice();if(!auto&&voice&&!speech.get().active)say(guideLines[1]);if(auto)cancelLine.current();setAuto(!auto)}}>{auto?<Pause size={16}/>:<Play size={16}/>}{auto?"Pause tour":"Start guided tour"}</button>}
    <Link href={plan?"/#estimate":"/blog"} prefetch={false} className={index?"btn btn-primary":"intro-book"} onClick={()=>{try{if(plan)sessionStorage.setItem("walkPlan",plan)}catch{}}}>{index===0?"Request a $5 call":plan?"Estimate this project":"Read the journal"}</Link>
   </div>
   <footer className="walk-base">
    <div className="walk-controls">
     <div className="walk-steps"><button disabled={!index} onClick={()=>move(-1)}>Back</button>
      <button className="forward" onClick={()=>{if(index===6){setIndex(0);setAuto(false)}else move(1)}}>{index===6?"Start over":"Next exhibit"}</button></div>
     <span>{mode==="error"?"Lite walk · Change Ali’s viewing angle":mode==="loading"?"Opening gallery…":mode==="live"?"Drag Ali to change views · Drag an exhibit to rotate":"Change Ali’s angle · Swipe to explore"}</span>
     {index>0?<button title={auto?"Pause guided tour":"Start the guided tour with audio"} onClick={()=>{if(!auto&&!voice)toggleVoice();if(!auto&&index===6)setIndex(0);if(!auto&&voice&&!speech.get().active&&index!==6){cancelLine.current();say(guideLines[index+1])}if(auto)cancelLine.current();setAuto(!auto)}}>{auto?<Pause size={15}/>:<Play size={15}/>}{auto?"Pause":"Guided tour"}</button>:<span className="control-spacer"/>}
    </div>
    <label className="walk-picker">Jump to
     <select aria-label="Walk destination" value={index} onChange={e=>{setAuto(false);setIndex(Number(e.target.value))}}>
      {labels.map((name,i)=><option key={name} value={i}>{name}</option>)}
     </select><ChevronDown size={16}/>
    </label>
    <nav className="walk-map" aria-label="Walk destinations">{labels.map((label,i)=><button id={"stop-"+i} key={label} aria-current={i===index?"step":undefined} onClick={()=>{setAuto(false);setIndex(i)}}>{i===index&&<Box size={16}/>}{label}</button>)}</nav>
   </footer>
 </section>
}
