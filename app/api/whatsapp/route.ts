import {createHmac,timingSafeEqual,randomUUID} from "node:crypto";
import {advise,type Conversation as Session} from "../../lib/advisor";
import {CONTACT_EMAIL} from "../../lib/contact";
export const runtime="nodejs";
const env=process.env;
const status=(code=200)=>new Response(null,{status:code});
export function GET(req:Request){
 const params=new URL(req.url).searchParams;
 if(!env.WA_VERIFY_TOKEN||params.get("hub.mode")!=="subscribe"||params.get("hub.verify_token")!==env.WA_VERIFY_TOKEN)return status(403);
 const challenge=params.get("hub.challenge");
 return challenge && /^\d+$/.test(challenge)?new Response(challenge,{headers:{"Content-Type":"text/plain","Cache-Control":"no-store"}}):status(400);
}
async function request(url:string,token:string,body:unknown,extra:Record<string,string>={}){
 const r=await fetch(url,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json",...extra},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw Error("Provider rejected request");
 return await r.json();
}
async function redis(...args:(string|number)[]){
 const data=await request(env.UPSTASH_REDIS_REST_URL!,env.UPSTASH_REDIS_REST_TOKEN!,args);
 if(!data||data.error||!("result" in data))throw Error("Chat state unavailable");
 return data.result;
}
type Inbound={id:string;from:string;timestamp:string;type:string;text?:{body?:string}};
const digest=(s:string)=>createHmac("sha256",env.WA_APP_SECRET!).update(s).digest("hex");
async function receive(m:Inbound){
 if(!m?.id||!/^\d{6,16}$/.test(m.from))return;
 const age=Date.now()/1000-Number(m.timestamp);
 if(!Number.isFinite(age)||age< -120||age>23*3600+55*60)return;
 const key="studio:wa:"+digest(m.from),dedup="studio:event:"+digest(m.id),lock=key+":lock",owner=randomUUID();
 if(await redis("GET",dedup))return;
 if(!await redis("SET",lock,owner,"NX","EX",60))throw Error("Busy");
 try{
   if(await redis("GET",dedup))return;
   const session:Session=JSON.parse(await redis("GET",key)||"{}");
   const body=m.type==="text"?m.text?.body?.trim():"";
   const answer=body?await advise(body,session):{state:session,forward:undefined,reply:session.step==="human"?"":"I can read text messages. Please type your question or HUMAN for Ali."};
   if(answer.forward){
     const result=await request("https://api.resend.com/emails",env.RESEND_API_KEY!,{
       from:"Ali Hassan Studio <"+env.CONTACT_FROM_EMAIL+">",to:[env.CONTACT_TO_EMAIL||CONTACT_EMAIL],
       subject:"WhatsApp enquiry for review",text:answer.forward+"\nReply to the customer at https://wa.me/"+m.from
     },{"Idempotency-Key":"wa-"+digest(m.id)});
     if(!result?.id)throw Error("No handoff confirmation");
   }
   if(answer.reply){
     // Reserve before the external side effect. Ambiguous network timeouts require operator review.
     if(!await redis("SET",dedup,"pending","NX","EX",86400))return;
     try{
       const result=await request("https://graph.facebook.com/"+env.WA_GRAPH_VERSION+"/"+env.WA_PHONE_NUMBER_ID+"/messages",env.WA_ACCESS_TOKEN!,{
         messaging_product:"whatsapp",to:m.from,type:"text",text:{preview_url:false,body:answer.reply}
       });
       if(!result?.messages?.[0]?.id)throw Error("No WhatsApp receipt");
     }catch{
       console.error("WhatsApp delivery needs review",digest(m.id).slice(0,12));
       throw Error("WhatsApp delivery failed");
     }
   }
   await redis("SET",key,JSON.stringify(answer.state),"EX",86400);
   await redis("SET",dedup,"complete","EX",86400);
 }finally{
   await redis("EVAL","if redis.call('get',KEYS[1]) == ARGV[1] then return redis.call('del',KEYS[1]) end return 0",1,lock,owner);
 }
}
export async function POST(req:Request){
 if(env.WA_ENABLED!=="true"||!env.WA_APP_SECRET)return status(503);
 if(Number(req.headers.get("content-length")||0)>524288)return status(413);
 const raw=Buffer.from(await req.arrayBuffer());
 if(raw.length>524288)return status(413);
 const sig=req.headers.get("x-hub-signature-256")||"";
 const expected="sha256="+createHmac("sha256",env.WA_APP_SECRET).update(raw).digest("hex");
 if(!/^sha256=[a-f0-9]{64}$/.test(sig)||!timingSafeEqual(Buffer.from(expected),Buffer.from(sig)))return status(403);
 if(!env.WA_ACCESS_TOKEN||!/^\d+$/.test(env.WA_PHONE_NUMBER_ID||"")||!/^v\d+\.\d+$/.test(env.WA_GRAPH_VERSION||"")||!env.RESEND_API_KEY||!env.CONTACT_FROM_EMAIL||!env.UPSTASH_REDIS_REST_URL?.startsWith("https://")||!env.UPSTASH_REDIS_REST_TOKEN)return status(503);
 let payload;
 try{payload=JSON.parse(raw.toString("utf8"))}catch{return status(400)}
 if(payload?.object!=="whatsapp_business_account"||!Array.isArray(payload.entry))return status(400);
 try{
   for(const entry of payload.entry)for(const change of entry.changes||[]){
     if(change.field!=="messages"||change.value?.metadata?.phone_number_id!==env.WA_PHONE_NUMBER_ID)continue;
     for(const message of change.value.messages||[])await receive(message);
   }
   return status();
 }catch{return status(503)}
}
