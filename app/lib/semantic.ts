import {readFileSync} from "node:fs";
import {join} from "node:path";
import {jobs,projects} from "../story/portfolio";
import {SERVICES} from "../story/services";
import {rate} from "./answers";

// minishlab/potion-base-8M. Keep inference and the weights entirely on the server.
const directory=join(process.cwd(),"semantic");
const D=256;
function load(){
 const words:string[]=JSON.parse(readFileSync(join(directory,"words.json"),"utf8"));
 const ids=new Map(words.map((w,i)=>[w,i]));
 const factors=readFileSync(join(directory,"scale.bin"));
 const weights=new Int8Array(Buffer.concat(Array.from({length:Math.ceil(words.length/1200)},(_,i)=>readFileSync(join(directory,String(i).padStart(2,"0")+".bin")))));
 if(weights.length!==words.length*D||factors.length!==words.length*4)throw Error("Invalid model");
 function encode(text:string){
   const vector=new Float32Array(D);
   for(const word of text.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").match(/[\p{L}\d]+/gu)||[]){
     let start=0;
     if(word.length>100)continue;
     while(start<word.length){
       let end=word.length,id;
       for(;end>start;end--){
         id=ids.get((start?"##":"")+word.slice(start,end));
         if(id!==undefined)break;
       }
       if(id===undefined)break;
       const k=factors.readFloatLE(id*4);
       for(let j=0;j<D;j++)vector[j]+=k*weights[id*D+j];
       start=end;
     }
   }
   const length=Math.hypot(...vector)||1;
   return vector.map(v=>v/length);
 }
 const docs=[
  ...projects.map(p=>({kind:"project",key:p.title,body:p.title+" · "+p.category+"\n"+p.blurb+"\n"+p.tags.join(", "),query:p.title+" "+p.category+" "+p.blurb})),
  ...jobs.flatMap(j=>j.bullets.map(b=>({kind:"job",key:j.company,body:j.role+" at "+j.company+" ("+j.period+"). "+b,query:b+" "+j.company}))),
  ...SERVICES.map(s=>({kind:"service",key:s.id,body:s.title+" · "+rate(s)+"\n"+s.summary+" "+s.included.join(", ")+".",query:s.title+" "+s.summary+" "+s.included.join(" ")}))
 ].map(d=>({...d,v:encode(d.query)}));
 return (input:string)=>{
   const v=encode(input);
   return docs.map(({kind,key,body,v:u})=>({kind,key,body,score:u.reduce((n,x,i)=>n+x*v[i],0)})).sort((a,b)=>b.score-a.score);
 };
}
let model:ReturnType<typeof load>|undefined;
export function rank(input:string){return (model??=load())(input)}
