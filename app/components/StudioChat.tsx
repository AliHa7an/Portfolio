"use client";
import {useRef,useState,useEffect} from "react";
import {ArrowUp,RotateCcw,ArrowUpRight,Maximize2,Minimize2,AudioLines,CalendarDays,Layers,BriefcaseBusiness,Workflow,LockKeyhole,CheckCheck} from "lucide-react";
import {brief,respond,type Session} from "../lib/concierge";
import {whatsappLink} from "../story/content";

type Message={text:string; mine?:boolean; time?:string};
const welcome:Message={text:"Hi, I’m Ali’s automated assistant. Tell me what you want to build and your budget. I can find similar work and suggest what to launch first. Ali confirms all terms."};
const starters=[
 {title:"Services & pricing",Icon:Layers},
 {title:"Past projects",Icon:BriefcaseBusiness},
 {title:"Explore n8n",Icon:Workflow,query:"n8n"},
 {title:"Book a $5 call",Icon:CalendarDays},
];
const now=()=>new Date().toLocaleTimeString("en",{hour:"numeric",minute:"2-digit"});
function suggestions(s:Session,last:string){
 if(s.step==="review")return ["Send","Edit","Cancel"];
 if(s.step==="deadline")return s.id==="consultation"?["Talk to Ali","Menu"]:["Within a month","Skip","Human"];
 if(s.step==="budget")return ["Under $500","$500–$1,500","Skip","Human"];
 if(s.step==="goal")return ["What’s included?","What do I need?","Menu","Human"];
 if(last.includes("Choose a service"))return ["AI chatbot","n8n","Mobile app","Web app","Shopify"];
 if(last.includes("projects you can ask"))return ["Log.Fish","Lisa Law","Stadium People Jobs"];
 return ["Services","Experience","Tech stack","$5 call","Human"];
}
export default function StudioChat(){
 const [history,setHistory]=useState<Message[]>([welcome]),[draft,write]=useState(""),[state,update]=useState<Session>({});
 const [pending,show]=useState<string|null>(null),[expanded,expand]=useState(false);
 const log=useRef<HTMLDivElement>(null),field=useRef<HTMLInputElement>(null),modal=useRef<HTMLDialogElement>(null);
 const pin=useRef(true),timer=useRef(0),active=useRef(false);
 const [engine,setEngine]=useState("Ready to help");
 const request=useRef<AbortController|null>(null);
 const busy=pending!==null;
 useEffect(()=>()=>{window.clearTimeout(timer.current);request.current?.abort()},[]);
 useEffect(()=>{
   if(expanded)modal.current?.showModal();else modal.current?.close();
   if(!expanded)return;
   const old=document.body.style.overflow;
   document.body.style.overflow="hidden";
   return ()=>{document.body.style.overflow=old};
 },[expanded]);
 useEffect(()=>{const el=log.current;if(el&&pin.current)el.scrollTop=el.scrollHeight},[history,pending,expanded]);
 function reset(){
   request.current?.abort();setEngine("Ready to help");
   window.clearTimeout(timer.current);active.current=false;pin.current=true;
   show(null);setHistory([welcome]);update({});write("");
   requestAnimationFrame(()=>field.current?.focus());
 }
 async function chat(raw:string){
   const text=raw.trim();
   if(!text||active.current)return;
   pin.current=true;active.current=true;
   const control=new AbortController();request.current=control;
   setHistory(old=>[...old,{text,mine:true,time:now()}]);
   write("");show("");
   let answer;
   try{
     const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.any([control.signal,AbortSignal.timeout(12500)]),body:JSON.stringify({text,state})});
     if(!r.ok)throw Error();
     const data=await r.json();
     if(control.signal.aborted)return;
     answer=data as {state:Session;reply:string};
     setEngine(data.engine==="generative"?"AI assistant":data.engine==="semantic"?"Portfolio AI":"Studio guide");
   }catch{
     if(control.signal.aborted)return;
     answer=respond(text,state,true);setEngine("Offline guide");
   }
   const finish=()=>{
     active.current=false;
     setHistory(old=>[...old,{text:answer.reply,time:now()}]);
     update(answer.state);show(null);
   };
   if(matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return}
   const parts=answer.reply.match(/\S+\s*/g)||[];
   const stride=Math.max(1,Math.ceil(parts.length/26));
   let count=0;
   const next=()=>{
     count+=stride;
     if(count>=parts.length){finish();return}
     show(parts.slice(0,count).join(""));
     timer.current=window.setTimeout(next,29);
   };
   timer.current=window.setTimeout(next,Math.min(740,340+answer.reply.length*1.6));
 }
 const handoff=state.step==="human";
 const panel=<section className="studio-chat" aria-label="Studio assistant">
  <header>
    <div className="chat-badge"><AudioLines size={24}/></div>
    <div><strong>Studio assistant</strong><span className="chat-status"><i/>{busy?(pending?"Typing…":"Thinking…"):handoff?"Chat paused":engine}</span></div>
    <div className="chat-actions">
      <button type="button" title="Restart conversation" aria-label="Restart conversation" onClick={reset}><RotateCcw size={17}/></button>
      <button type="button" aria-label={expanded?"Close expanded chat":"Expand chat"} onClick={()=>{pin.current=true;expand(!expanded)}}>{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
    </div>
  </header>
  <div className="chat-log" ref={log} tabIndex={0} aria-label="Conversation" onScroll={e=>{const el=e.currentTarget;pin.current=el.scrollHeight-el.clientHeight-el.scrollTop<55}}>
   <div role="log" aria-live="polite" aria-relevant="additions">{history.map((m,i)=>
     <div key={i} className={m.mine?"chat-msg sent":"chat-msg"}>
       <div className="bubble"><span className="sr-only">{m.mine?"You":"Studio assistant"}. </span>{m.text}</div>
       {m.time&&<small>{m.time}{m.mine&&<CheckCheck size={14} aria-label="Received by assistant"/>}</small>}
     </div>)}</div>
   {busy&&<div className="chat-msg" aria-hidden="true"><div className="bubble">{pending?<>{pending}<i className="chat-caret"/></>:<span className="dots"><i/><i/><i/></span>}</div></div>}
   {history.length===1&&<div className="chat-starts">{starters.map(({Icon,title,query})=><button key={title} onClick={()=>chat(query||title)}><Icon size={17}/>{title}</button>)}</div>}
  </div>
  {history.length>1&&!handoff&&<div className="chat-options">{!busy&&suggestions(state,history.at(-1)?.text||"").map(value=><button key={value} onClick={()=>chat(value)}>{value}</button>)}</div>}
  {handoff?<button className="chat-resume" onClick={reset}>Start a new conversation</button>:<form onSubmit={event=>{event.preventDefault();chat(draft)}}>
    <input ref={field} autoComplete="off" placeholder={state.step==="budget"?"Your budget in USD…":state.step==="deadline"?"Your preferred timing…":"Ask about your project…"} aria-label="Message the assistant" value={draft} maxLength={600} onChange={e=>write(e.target.value)}/>
    <button aria-label="Send message" disabled={busy||!draft.trim()}><ArrowUp size={20}/></button>
  </form>}
  <footer><small><LockKeyhole size={13}/>AI may assist · No sensitive info</small><a href={whatsappLink("Hi Ali, please review my enquiry.\n"+brief(state))} target="_blank" rel="noreferrer">{state.goal?"Review brief in WhatsApp":"Talk to Ali on WhatsApp"}<ArrowUpRight size={15}/></a></footer>
 </section>;
 return <><dialog className="chat-dialog" aria-label="Expanded studio assistant" ref={modal} onCancel={()=>expand(false)}>{expanded&&panel}</dialog>{!expanded?panel:<div aria-hidden="true"/>}</>
}
