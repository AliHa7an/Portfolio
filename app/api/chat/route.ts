import {advise,type Conversation} from "../../lib/advisor";
import {SERVICES} from "../../story/services";
import {projects} from "../../story/portfolio";
import {createHash} from "node:crypto";
export const runtime="nodejs";
const counts=new Map<string,number>();
let minute=0,total=0,active=0;
const short=(v:unknown,n:number)=>typeof v==="string"?v.slice(0,n):undefined;
function stateOf(raw:Conversation):Conversation{
 const s:Conversation={};
 if(projects.some(p=>p.title===raw.project))s.project=raw.project;
 if(SERVICES.some(x=>x.id===raw.id)){
   s.id=raw.id;
   if(["goal","budget","deadline","review","human"].includes(raw.step||""))s.step=raw.step;
   for(const key of ["goal","deadline","budget"] as const)s[key]=short(raw[key],600);
 }
 if(Array.isArray(raw.turns))s.turns=raw.turns.slice(-4).map(t=>({q:short(t?.q,600)||"",a:short(t?.a,500)||""}));
 return s;
}
export async function POST(req:Request){
 const error=(status:number)=>new Response(null,{status});
 const origin=req.headers.get("origin");
 if(req.headers.get("sec-fetch-site")==="cross-site")return error(403);
 if(origin&&origin!==new URL(req.url).origin&&origin!=="https://alihexan.com"&&origin!=="https://www.alihexan.com")return error(403);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return error(415);
 if(Number(req.headers.get("content-length"))>24000)return error(413);
 const time=Math.floor(Date.now()/60000);
 if(time!==minute){counts.clear();total=0;minute=time}
 const ip=createHash("sha256").update(req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"shared").digest("hex");
 const n=counts.get(ip)||0;
 if(n>=18||total>=60||active>=6)return error(429);
 counts.set(ip,n+1);total++;
 const reader=req.body?.getReader();
 if(!reader)return error(400);
 let raw=Buffer.alloc(0);
 while(true){
   const {value,done}=await reader.read();if(done)break;
   if(raw.length+value.length>24000){await reader.cancel();return error(413)}
   raw=Buffer.concat([raw,value]);
 }
 let body;
 try{body=JSON.parse(raw.toString())}catch{return error(400)}
 if(typeof body?.text!=="string"||!body.text.trim()||body.text.length>600)return error(400);
 active++;
 try{
  const {reply,state,engine}=await advise(body.text,stateOf(body.state||{}),true);
  return Response.json({reply,state,engine},{headers:{"Cache-Control":"private, no-store"}});
 }finally{active--}
}
