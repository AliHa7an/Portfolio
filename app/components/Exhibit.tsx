"use client";
import {useEffect,useRef} from "react";
let release:(()=>void)|undefined;
const images=Array.from({length:6},(_,i)=>"/studio/display-"+i+".webp");
export default function Exhibit({cell,eager=false}:{cell:number;eager?:boolean}){
 const ref=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
   const host=ref.current;
   if(!host)return;
   const owner=host.closest<HTMLElement>(".blog-card,.work-card,.about-feature,.project-modal-art")||host;
   const point={x:0,y:0};
   let dispose:(()=>void)|undefined,delay=0,serial=0,expiry=0;
   const reduced=matchMedia("(prefers-reduced-motion: reduce)");
   function stop(){
    serial++;clearTimeout(delay);clearTimeout(expiry);
    dispose?.();dispose=undefined;host!.classList.remove("inspecting");
    if(release===stop)release=undefined;
   }
   function move(e:PointerEvent){
    const box=host!.getBoundingClientRect();
    point.x=Math.max(-1,Math.min(1,(e.clientX-box.left)*2/box.width-1));
    point.y=Math.max(-1,Math.min(1,(e.clientY-box.top)*2/box.height-1));
    host!.style.setProperty("--rx",point.y*11+"deg");host!.style.setProperty("--ry",point.x*20+"deg");
   }
   function start(e:Event){
    if(reduced.matches||release===stop)return;
    if(e instanceof PointerEvent&&e.pointerType==="touch"&&e.type!=="pointerdown")return;
    release?.();release=stop;
    const current=++serial;
    host!.classList.add("inspecting");
    if(e instanceof PointerEvent&&e.pointerType==="touch")expiry=window.setTimeout(stop,4500);
    if(host!.closest(".lite-object")||(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData)return;
    delay=window.setTimeout(async()=>{
      try{
       const {inspectProduct}=await import("./SceneCanvas");
       if(current===serial&&host?.isConnected)dispose=inspectProduct(host.querySelector(".model-layer")!,cell,point);
      }catch{/* Keep the full-resolution perspective illustration on unsupported GPUs. */}
    },200);
   }
   function leave(e:PointerEvent){if(e.pointerType!=="touch")stop()}
   const image=host.querySelector("img");
   let preload:IntersectionObserver|undefined;
   if(image&&!eager){
    const load=()=>{image.src=images[cell];preload?.disconnect()};
    preload=new IntersectionObserver(entries=>{if(entries[0].isIntersecting)load()},{rootMargin:"280px"});
    preload.observe(owner);
   }
   const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&release===stop)stop()});
   observer.observe(owner);
   owner.addEventListener("pointerenter",start);owner.addEventListener("pointermove",move);
   owner.addEventListener("pointerdown",start);owner.addEventListener("pointerleave",leave);
   owner.addEventListener("focusin",start);owner.addEventListener("focusout",stop);reduced.addEventListener("change",stop);
   return ()=>{stop();preload?.disconnect();observer.disconnect();owner.removeEventListener("pointerenter",start);owner.removeEventListener("pointermove",move);
    owner.removeEventListener("pointerdown",start);owner.removeEventListener("pointerleave",leave);
    owner.removeEventListener("focusin",start);owner.removeEventListener("focusout",stop);reduced.removeEventListener("change",stop)};
 },[cell,eager]);
 return <span ref={ref} className="exhibit-image" aria-hidden="true">
  {/* eslint-disable-next-line @next/next/no-img-element */}
  <img src={eager?images[cell]:undefined} data-src={images[cell]} alt="" width={1024} height={768} decoding="async" loading={eager?"eager":"lazy"}/>
  <span className="model-layer"/>
 </span>
}
