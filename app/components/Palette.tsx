"use client";
import {useEffect,useState} from "react";
import {Palette as Icon} from "lucide-react";
const names=["Atelier","Moonlight","Aurora"];
export default function Palette(){
 const [index,select]=useState(0);
 useEffect(()=>{
  let n=0;
  try{n=names.indexOf(localStorage.getItem("studio-color")||names[0])}catch{}
  if(n<0)n=0;
  document.documentElement.dataset.studio=names[n];
  const frame=requestAnimationFrame(()=>select(n));
  return ()=>cancelAnimationFrame(frame);
 },[]);
 const label=names[index]+" theme. Switch to "+names[(index+1)%names.length];
 return <button type="button" className="palette-switch" title={label} aria-label={label} onClick={()=>{
  const n=(index+1)%names.length;
  select(n);document.documentElement.dataset.studio=names[n];
  try{localStorage.setItem("studio-color",names[n])}catch{}
 }}><Icon size={19}/></button>;
}
