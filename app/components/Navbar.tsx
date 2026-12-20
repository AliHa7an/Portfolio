"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, Box } from "lucide-react";
import {whatsappLink} from "../story/content";
import Palette from "./Palette";
import ThemeToggle from "./ThemeToggle";

export default function Navbar(){
 const [open,setOpen]=useState(false);
 return <header className="vnav" onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}}>
  <nav aria-label="Main">
   <Link href="/" className="ali-mark" aria-label="Ali Hassan home" onClick={()=>setOpen(false)}>AH<span>.</span></Link>
   <div id="site-menu" data-open={open} className="vlinks">
    {[["Work","/#projects"],["Services","/#services"],["About","/about"],["Blog","/blog"],["Contact","/contact"],["3D Walk","/world"]].map(([name,url])=><Link key={name} href={url} prefetch={false} onClick={()=>setOpen(false)}>{url==="/world"&&<Box size={16}/>}{name}</Link>)}
    <a className="mobile-chat" target="_blank" rel="noreferrer" href={whatsappLink("Hi Ali, I found you through your portfolio.")}>WhatsApp</a>
   </div>
   <div className="vactions"><Palette/><ThemeToggle/><Link href="/#brief" className="btn btn-primary" onClick={()=>setOpen(false)}>Get a quote</Link>
    <button className="menu-toggle" aria-expanded={open} aria-controls="site-menu" aria-label={open?"Close menu":"Open menu"} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
   </div>
  </nav>
 </header>
}
