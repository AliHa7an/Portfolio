import {jobs,projects} from "../story/portfolio";
import {SERVICES, MILESTONES, APPROVAL_NOTE, type Service} from "../story/services";
import type {Session} from "./concierge";

export const aliases = [/mi+ndset|mental health/,/lisa law|legal assistant/,/stadium|shift schedul/,/log[. ]?fish|fishing/,/careflair|pnp community|ndis/,/seek my service|defense travel/,/influence network|influencer/,/vonza|creator platform/,/ahoy|telehealth/,/ipgen|patent/,/bosss/];
const advice:Record<string,string>={
 consultation:"Share the decision you need to make, a link or screenshot if useful, and two possible times with your time zone.",
 website:"Start with your page list, a reference site and the one action visitors should take. Do you already have a domain?",
 webapp:"Pick one user role and the first task they need to complete. That helps Ali separate the first release from later features.",
 mobile:"Which platform comes first? Mention login, payments, notifications and any existing backend.",
 "3d":"Describe one interaction you want visitors to try. Mention any 3D assets you own and which devices matter most.",
 fix:"Describe what you expected, what happened and how to repeat it. Remove personal data from example requests.",
 ai:"Choose an action the agent may take, the system it needs to access and a point where a person must confirm.",
 chatbot:"Start with five common questions, a source for the answers and a rule for connecting customers to a person.",
 automation:"Name the trigger, the destination and how to handle duplicates. A good example is a form submission that should create one CRM lead.",
 shopify:"Share your catalogue size, product variants, target market, shipping options and preferred payment provider.",
 "etsy-listing":"Prepare original product photos, dimensions, materials and a few details about your intended buyer.",
 "etsy-shop":"Decide on your shop name, products, shipping policy and returns process. Keep all identity checks in your own seller account.",
 daraz:"Mention your seller market, product category and any application feedback. Keep ID documents inside the platform.",
 "daraz-listing":"Collect the category, specifications, prices, stock levels and photos for each product.",
 aws:"Describe the current stack, release steps and acceptable downtime. Share an architecture summary without credentials.",
 play:"Mention the current testing track, build status and any Play Console feedback. Remove account identifiers.",
 apple:"Mention the TestFlight build, supported devices and any feedback from App Review.",
 architecture:"Describe your current hosting, busiest traffic period and the specific reliability or cost issue."
};
export function rate(item:Service){
 const unit=item.billing==="10 minutes"?" for 10 minutes":item.billing==="project"?" per project":" per "+item.billing;
 return item.rate===null?"Custom quote":(item.fixed?"":"From ")+"$"+item.rate+unit;
}
export function knowledge(q:string,s:Session,selected?:Service):string|undefined{
 const current=SERVICES.find(v=>v.id===s.id);
 const target=selected||current;
 const item=projects.find((p,i)=>q.includes(p.title.toLowerCase())||aliases[i]?.test(q));
 if(!item&&s.project&&/tech|stack|built with|used|platform|show me|details|describe|tell me more|which tools|what does it do/.test(q)){
  const project=projects.find(p=>p.title===s.project);
  if(project)return project.title+" uses "+project.tags.join(", ")+". "+project.blurb;
 }
 if(item)return item.title+"\n"+item.blurb.replace(/ — /g,", ")+"\n\nBuilt with "+item.tags.join(", ")+"."+(item.hideLink?" The project is private.":"");
 if(/\b(portfolio|samples?|examples? of (?:your|his) work|case studies|previous work|past work|show.*work|projects|built before)\b/.test(q)&&!/(website|build my|make me|price for)/.test(q)){
  const filter=/mobile|android|ios/.test(q)?/mobile|react native/i:/\bai\b/.test(q)?/\bai\b/i:/health/.test(q)?/health/i:null;
  const list=projects.filter(p=>!filter||filter.test(p.category+" "+p.tags.join(" ")));
  return "Here are "+list.length+" projects you can ask about.\n\n"+list.map(p=>p.title+" · "+p.category).join("\n")+"\n\nTry “Tell me about "+list[0].title+"”.";
 }
 const job=jobs.find(j=>q.includes(j.company.toLowerCase().split(" (")[0]))||jobs.find(j=>q.includes(j.company.toLowerCase().split(" ")[0].replace(".","")) && !/^creative|^hcr/i.test(j.company))||jobs.find(j=>q.includes(j.company.toLowerCase().split(" (")[0]));
 if(job)return job.company+" · "+job.role+"\n"+job.period+" · "+job.location+"\n\n"+job.bullets.slice(0,2).join(" ")+"\n\nTools include "+job.stack.slice(0,6).join(", ")+".";
 if(/where.*work|career|employment|employers|companies|work history/.test(q))return "Ali has worked with six teams. Ask about any company for details.\n\n"+jobs.map(j=>j.company+" · "+j.period).join("\n");
 if(/experience|who is ali|about ali|how long.*(?:coding|developer)|who are you|introduce yourself|about yourself/.test(q))return "I’m Ali’s automated studio assistant. Ali Hassan is an Applied AI Engineer with 7+ years in software engineering and a focus on production AI since 2023. He leads applied AI work at MateFi and builds agents, chatbots and the web and mobile apps they run in. Ask about Stadium People Jobs or Log.Fish for an example.";
 if(/educat|studied|degree|university|qualifications/.test(q))return "Ali earned a BS in Computer Science at Quaid-i-Azam University in Islamabad from 2016 to 2020.";
 if(/resume|résumé|\bcv\b|linkedin|github/.test(q))return "Find Ali’s résumé in the site footer. His GitHub profile is github.com/AliHa7an and his LinkedIn is linkedin.com/in/ali-ha7an.";
 if(/where.*(?:located|based|live)|time[ -]?zone|remote work|international clients/.test(q))return "Ali is based in Pakistan (UTC+5) and works remotely. Include your time zone and a preferred time when requesting a meeting.";
 if(/how much.*(?:hour|charge)|hourly rate/.test(q)&&!target)return "Full-stack web applications and workflow automation start at $25 per hour. Architecture consulting starts at $30 per hour. Ask about a specific service for project pricing.";
 if(/(?:what|which|do|does|can).*(?:payment.*integrat|payment gateway|stripe|paypal|twilio|auth0)/.test(q))return "Ali works with Stripe and PayPal for payments, Twilio for messaging and Auth0 for sign-in. He also supports Apple and Google in-app purchases. Which system do you already use?";
 if(/(?:where.*(?:read|blog)|blog|article|journal)/.test(q))return "The engineering journal has guides on AI agents, n8n, WhatsApp chatbots, REST APIs and cloud releases. Open Blog in the navigation, or visit alihexan.com/blog. The AI automation guide includes a break-even calculator.";
 if(/(?:what|which|do|does|can).*(?:ai tools|language models|openai|vapi|claude|codex)/.test(q))return "Ali uses OpenAI APIs for agents and Vapi for voice assistants. He uses Claude Code, Cursor and Codex during development, then reviews and tests the changes.";
 if(/skill|tech stack|technolog|framework|languages|what stack|what tools|which stack|work with react/.test(q))return "Ali builds web apps with React, Next.js, Node and NestJS, and mobile apps with React Native. His data stack includes PostgreSQL, MongoDB and Redis. For AI and deployment he uses OpenAI, Vapi, AWS and Azure.";
 if(/milestone|payment plan|payment schedule|split.*payment|how.*pay/.test(q))return "A possible milestone split is\n\n"+MILESTONES.map(m=>m.percent+"%  "+m.name).join("\n")+"\n\nAli confirms payment terms in your proposal. No payment is taken in chat.";
 if(/revision|changes included/.test(q))return "The $120 business website and store packages include unlimited revisions within the agreed scope. Extra features and other projects need an agreed revision plan.";
 if(/recurring|third.party|hosting cost|extra fees|subscription costs|domain included/.test(q))return "Allow separately for hosting, domains, platform fees, paid themes and API usage. Ali can estimate those once he knows your traffic and feature list.";
 if(/approval|rejection|rejected|submission.*guarantee/.test(q))return "Ali can review feedback and guide the next submission. "+APPROVAL_NOTE;
 if(/\b(nda|confidential|privacy|private data|sensitive)\b/.test(q))return "Share only a general outline here. Ali can discuss an NDA before reviewing private material. Never send credentials or personal records in a brief.";
 if(/turnaround|how (?:long|soon|fast)|delivery time|timeline|how many days|when can|availability|available now/.test(q))return "Ali confirms availability and delivery dates after reviewing the scope. "+(target?advice[target.id]:"Tell me what you want to launch and your preferred deadline.");
 if(/agent.*(?:vs|versus|difference|compare).*bot|bot.*(?:vs|versus|difference|compare).*agent|difference.*(?:bot|agent)|compare.*(?:bot|agent)/.test(q))return "A chatbot can answer “What is your cancellation policy?” An agent can look up a booking and request a change after confirmation. Use a workflow for fixed steps, like copying a new lead to your CRM. Which outcome do you need?";
 if(/(?:what is|explain|how does|what can).*n8n|n8n.*(?:example|work\b)/.test(q))return "n8n connects tools into a workflow. For instance, a form can trigger a duplicate check, add the lead to your CRM and alert sales. Ali’s automation work starts at $25 per hour. What should trigger your workflow?";
 if(/(?:what is|explain|what are).*(?:ai agents?|agentic ai|ai automation|chatbot|rest api)/.test(q))return /rest api/.test(q)?"A REST API lets apps exchange resources over HTTP. A shop, for example, can request an order by ID to show its delivery status. Ali can connect an existing API or build the backend.":"A chatbot answers questions, an AI agent can choose and use tools, and an automation runs a repeatable sequence. For a shop, that might mean answering a return question, checking the order, then alerting support.";
 if(/(?:shopify.*woocommerce|woocommerce.*shopify)/.test(q))return "Shopify suits a hosted storefront with less server upkeep. WooCommerce is worth considering if you already run WordPress and want control over hosting. Either storefront starts with Ali’s $120 package. Platform costs are separate.";
 if(/(?:android|google play).*(?:ios|apple|app store)|(?:ios|apple|app store).*(?:android|google play)/.test(q))return /publish|submi|play store|app store/.test(q)?"Google Play submission starts at $50 and Apple submission at $100. Budget from $150 for both tasks, plus platform fees. Review decisions stay with Google and Apple.":"Ali uses React Native for iOS and Android. Development starts at $300 per project. The quote depends on features, backend needs and release scope.";
 if(target && /what.*(?:need|provide|prepare|send|share)|requirements|how.*start|what.*next|first step|getting started/.test(q))return advice[target.id];
 if(target&&/tell me more|more details|explain more|how does it work/.test(q))return target.summary+" "+advice[target.id];
 if(target && /includ|deliverables|scope of work|what.*get/.test(q))return target.title+" · "+rate(target)+"\n\n"+target.included.map(v=>"• "+v).join("\n")+"\n\n"+advice[target.id];
 const amount=q.match(/\b(\d{1,4})\s*(?:etsy |daraz )?(hours?|hrs?|listings?|products?)\b/);
 if(amount && target?.rate && (target.billing==="hour"?/^h/.test(amount[2]):target.billing==="listing"&&!/^h/.test(amount[2])) && +amount[1]>0)
  return target.title+" starts at $"+target.rate+" per "+target.billing+". For "+amount[1]+" "+amount[2]+", that comes to $"+(+amount[1]*target.rate)+" before any extras. Ali confirms the final quote.";
 if(!selected&&!s.step&&/\b(budget|afford|under)\b/.test(q)&&/\d/.test(q)){
  const value=Number(q.replaceAll(",","").match(/\d+/)?.[0]);
  const candidates=SERVICES.filter(item=>item.rate&&item.billing==="project"&&item.rate<=value);
  return candidates.length?"These published project rates fit a $"+value+" starting budget.\n\n"+candidates.map(item=>item.title+" · "+rate(item)).join("\n")+"\n\nWhich one sounds closest?":"A 10-minute call costs $5. For a smaller task, describe the exact change you need and Ali can confirm whether it fits.";
 }
}
