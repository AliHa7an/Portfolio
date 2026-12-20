import {projects} from "../story/portfolio";
import {aliases,knowledge,rate} from "./answers";
import { SERVICES } from "../story/services";

export type Session = {
  id?: string; project?:string; goal?: string; budget?: string; deadline?: string;
  step?: "goal"|"budget"|"deadline"|"review"|"human";
};
export type Answer = {reply:string; state:Session; forward?:string};
const address="alihexan@gmail.com";
const menu="I’m Ali’s automated studio assistant. I can explain services, estimate a project or help you request a $5 call. Try “WhatsApp chatbot”, “n8n”, “online store”, “web app”, “mobile app” or “all services”. Type HUMAN for Ali or STOP to pause replies.";
const patterns:[string,RegExp][]=[
 ["consultation",/\b(meeting|consultation|consult|zoom|meet|discovery call|book a call)\b|^call$|\$5 call/],
 ["ai",/voice (?:agents?|bots?|assistants?)|vapi/],
 ["chatbot",/chat[ -]?bots?|whatsapp|telegram|\bbots?\b/],
 ["automation",/n8n|workflow|automat|zapier|crm/],
 ["ai",/agents?\b|voice (?:bot|agent|assistant)|\bai\b|artificial intelligence/],
 ["3d",/3d|three\.js/],["aws",/deploy|\baws\b|ci.cd/],
 ["architecture",/architect|cloud consult/],["play",/google play|play (store|console)/],
 ["apple",/testflight|app store|apple store/],["mobile",/mobile|android|\bios\b|react native|iphone/],
 ["etsy-shop",/etsy.*(shop|account|setup)/],["etsy-listing",/etsy/],
 ["daraz-listing",/daraz.*list/],["daraz",/daraz/],
 ["shopify",/stores?\b|shopify|woo ?commerce|e.?commerce|shopping/],
 ["fix",/\bfix|bug|integrat|rest api|api integration/],["webapp",/web ?app|full[ -]?stack|platform|saas|full.?stack|software|dashboard|backend/],
 ["website",/web ?site|landing page|web design/],["consultation",/\bcall\b/]
];
function price(id:string){
 const service=SERVICES.find(s=>s.id===id)!;
 return service.title+" · "+rate(service);
}
export function brief(state:Session){
 if(!state.id)return "General project enquiry";
 return [price(state.id),state.goal&&"Scope — "+state.goal,state.budget&&"Budget — "+state.budget,state.deadline&&"Timing — "+state.deadline].filter(Boolean).join("\n");
}
export function respond(input:string,s:Session={},demo=false):Answer{
 const clean=input.trim().slice(0,600),q=clean.toLowerCase().replace(/[?.!]+$/g,"").trim();
 const result=(reply:string,state:Session=s):Answer=>({reply,state});
 if(/^(stop|unsubscribe|cancel|reset|restart|menu|start over)$/.test(q))
   return result(/stop|unsubscribe/.test(q)?"Automated replies paused. Send MENU to restart.":menu,/stop|unsubscribe/.test(q)?{step:"human"}:{});
 if(s.step==="human")return result("");
 if(/^(?:human|person|representative|agent please)$|(?:connect me|speak|talk|chat|transfer me) (?:to|with) (?:a )?(?:real )?(?:human|person|ali|representative)|contact ali|human please/.test(q)){
   return {reply:demo?"Use the WhatsApp link below to speak with Ali. You can also email "+address+".":"I’m passing your request to Ali. You can also reach him at "+address+". Send MENU to restart the assistant.",state:{...s,step:"human"},forward:brief(s)+"\nHuman help requested."};
 }
 if(/\b(password|otp|pin code|card number|api key)\b|(?:\d[ -]?){13,19}/i.test(clean))return result("Please leave out credentials and payment details. Describe the project in general terms.");
 if(/^(all services|services( & pricing)?|prices|pricing|price list|rates)$|what (?:do you|does ali) (?:do|offer|build)|what services/.test(q))
   return result("Choose a service by name or number. All rates are in USD.\n\n"+SERVICES.map((item,i)=>(i+1)+". "+price(item.id)).join("\n"),{});
 if(/\b(contact details|phone number|whatsapp number|your email|email address|reach ali)\b|^email$/.test(q))return result("Email "+address+" or message Ali on WhatsApp at +92 311 542 7994. Type HUMAN for a handoff.");
 if(/\b(discount|guarantee|guaranteed|negotiate|deal|approve|contract|pay now|refund)\b/.test(q))
   return result("Only Ali can approve special terms, rates and dates. External platforms decide app and seller approvals. Type HUMAN to discuss this with Ali.");
 if(/^(thank you so much|thanks|thank you|great|awesome|cool)$/.test(q))return result("You’re welcome. I can help with a project brief or connect you with Ali.");
 if(/^(hi|hello|hey|salam|assalam.*|help)$/.test(q)||!q)return result(menu);
 if(/flutter/.test(q))return result("Ali’s mobile portfolio highlights React Native. For an existing Flutter project, ask Ali to confirm the fit before agreeing on a scope.");
 const id=!s.step&&/^\d{1,2}$/.test(q)?SERVICES[Number(q)-1]?.id:patterns.find(([,pattern])=>pattern.test(q))?.[0];
 const offer=SERVICES.find(item=>item.id===id);
 const question=clean.endsWith("?")||/^(what|who|where|when|how|does|do|are|is|which|can|could|will|tell me|show me|compare|explain)\b/.test(q);
 const continuation=s.step==="goal"?"What should Ali build or change?":s.step==="budget"?"What’s your budget in USD?":s.step==="deadline"?"What date works for you?":"";
 const found=projects.find((p,i)=>q.includes(p.title.toLowerCase())||aliases[i]?.test(q));
 const info=knowledge(q,s,offer);
 if(found&&info)return result(info,{...s,project:found.title});
 if(info)return result(info+(continuation?"\n\n"+continuation:""));
 if(s.id && /^(pricing details|how much would that cost|and the price|and the cost|pricing for that|what does it cost|price|how much|cost|rate|what is the price|how much does (?:it|that) cost|how much is (?:it|that))$/.test(q))
   return result(price(s.id)+"\n\n"+continuation);
 if(/^(quote|get a quote|request a quote|how much|project quote)$/.test(q))return result(s.id?continuation||"Review your brief or request a change.":"Which service would you like to price? Try web app, chatbot, n8n, mobile app or Shopify.");
 if(offer&&(!s.step||question||/^(web app|ai chatbot|n8n|mobile app|shopify|\$5 call|aws deployment|website)$/.test(q))){
   const prompt=offer.id==="consultation"?"What would you like to discuss?":"What do you want Ali to build or change?";
   const explain=price(offer.id)+"\n"+offer.summary+"\n\n"+offer.included.map(v=>"• "+v).join("\n");
   if(s.step&&s.step!=="goal")return result(explain+"\n\nYour current brief is still open. "+continuation);
   return result(explain+"\n\n"+prompt,{id:offer.id,step:"goal"});
 }
 if(question && s.step && s.step!=="goal")return result("I don’t have a confirmed answer for that. Type HUMAN to ask Ali directly. Your brief is still open.");
 if(s.step==="review"){
   if(/^(yes|send|confirm|submit)$/.test(q)){
     const summary=brief(s);
     return {reply:demo?"Your brief is ready. Review it in WhatsApp and send it to Ali. Nothing has been sent yet.":"Thanks. I’m passing your brief to Ali for review. He’ll confirm the scope, price and availability personally. No booking or payment has been made. Email "+address+" for direct help.",state:{...s,step:"human"},forward:summary};
   }
   if(q==="edit")return result("What should the project accomplish?",{id:s.id,step:"goal"});
   return result("Type SEND to request Ali’s review, EDIT to revise the brief, or CANCEL to discard it.");
 }
 if(s.id && s.step){

   if(s.step==="goal"){
     if(clean.length<4)return result("Please describe the result you want in a sentence.");
     if(s.id==="consultation")return result("What day and time works for you? Include your time zone.",{...s,goal:clean,budget:"$5 for 10 minutes",step:"deadline"});
     return result("What budget are you considering in USD? You can type SKIP.",{...s,goal:clean,step:"budget"});
   }
   if(s.step==="budget")return result("When would you like it ready? An approximate date or SKIP is fine.",{...s,budget:q==="skip"?"Open":clean,step:"deadline"});
   const review:Session={...s,deadline:q==="skip"?"Flexible":clean,step:"review"};
   return result(brief(review)+"\n\nThis is a request for review. Ali confirms all terms. Type SEND, EDIT or CANCEL.",review);
 }
 return result("I couldn’t match that to Ali’s portfolio. Try a project name, a service like Shopify, or a question about rates, milestones or past work. Type HUMAN to ask Ali directly.");
}
