// Tests run with isolated provider stubs, without credentials or external traffic.
const ts=require("typescript"),assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require('node:crypto');
require.extensions[".ts"]=(module,path)=>module._compile(ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,path);
const {respond}=require("../app/lib/concierge.ts");
const {SERVICES}=require("../app/story/services.ts");
const {GET,POST}=require("../app/api/whatsapp/route.ts");
for(const key of Object.keys(process.env))if(/^(WA_|UPSTASH_|CONTACT_|RESEND_)/.test(key))delete process.env[key];
for(const [i,s] of SERVICES.entries())assert.equal(respond(String(i+1)).state.id,s.id);
for(const [question,id] of [["WhatsApp chatbot","chatbot"],["n8n","automation"],["$5 call","consultation"],["web app","webapp"],["AWS deployment","aws"],["price for Shopify","shopify"]])assert.equal(respond(question).state.id,id);
assert.match(respond("Give me a discount").reply,/Only Ali/);
assert.match(respond("what's your email?").reply,/alihexan/);
assert.equal(respond("ok",respond("stop").state).reply,"");
assert.match(respond("menu",respond("stop").state).reply,/assistant/);
const store=new Map(),out=[],emails=[];
global.fetch=async(url,opt)=>{
 const data=JSON.parse(opt.body);
 if(url==="https://redis.invalid"){
  const [op,k,v]=data;
  if(op==="GET")return Response.json({result:store.get(k)??null});
  if(op==="SET"){if(data.includes("NX")&&store.has(k))return Response.json({result:null});store.set(k,v);return Response.json({result:"OK"})}
  if(op==="EVAL"){store.delete(data[3]);return Response.json({result:1})}
 }
 if(url==="https://api.resend.com/emails"){emails.push(data);return Response.json({id:"mail"})}
 if(url==="https://graph.facebook.com/v23.0/567/messages"){out.push(data.text.body);return Response.json({messages:[{id:"reply"}]})}
 throw Error("Unexpected request");
};
const root="https://alihexan.com/api/whatsapp";
function msg(id,text,age=0,sign=true,number="567"){
 const body=JSON.stringify({object:"whatsapp_business_account",entry:[{changes:[{field:"messages",value:{metadata:{phone_number_id:number},messages:[{id,from:"15555555555",type:"text",timestamp:String(Math.floor(Date.now()/1000)-age),text:{body:text}}]}}]}]});
 const signature="sha256="+crypto.createHmac("sha256",sign?"SECRET":"bad").update(body).digest("hex");
 return POST(new Request(root,{method:"POST",headers:{"x-hub-signature-256":signature},body}));
}
(async()=>{
 assert.equal((await msg("0","Hello")).status,503);
 Object.assign(process.env,{WA_ENABLED:"true",WA_PHONE_NUMBER_ID:"567",WA_APP_SECRET:"SECRET",WA_ACCESS_TOKEN:"FAKE",WA_VERIFY_TOKEN:"TEST",WA_GRAPH_VERSION:"v23.0",RESEND_API_KEY:"TEST",CONTACT_FROM_EMAIL:"demo@example.com",UPSTASH_REDIS_REST_TOKEN:"TEST",UPSTASH_REDIS_REST_URL:"https://redis.invalid"});
 assert.equal(await GET(new Request(root+"?hub.mode=subscribe&hub.verify_token=TEST&hub.challenge=123")).text(),"123");
 assert.equal(GET(new Request(root)).status,403);
 assert.equal((await msg("1","Hello",0,false)).status,403);
 await msg("2","Hello",86500);await msg("3","Hello",0,true,"987");
 assert.equal(out.length,0);
 const turns=["AI chatbot","Answer shipping questions","$500","Next month","send"];
 for(const [i,text] of turns.entries())assert.equal((await msg(String(i+4),text)).status,200);
 assert.match(out[3],/Answer shipping questions/);
 assert.match(out[4],/No booking/);
 await msg("8","send");await msg("9","customer follow-up");
 assert.equal(emails.length,1);assert.equal(out.length,5);
 assert.match(emails[0].text,/\$500/);
 await msg("10","menu");await msg("11","human");assert.equal(emails.length,2);
 console.log("Assistant and simulated WhatsApp webhook passed. No messages sent.");
})().catch(e=>{console.error(e);process.exitCode=1});
const {projects,jobs}=require('../app/story/portfolio.ts');
for(const p of projects)assert.ok(respond("Tell me about "+p.title).reply.includes(p.title),p.title);
for(const j of jobs)assert.ok(respond(j.company).reply.includes(j.company),j.company);
assert.match(respond('How much for 20 Etsy listings?').reply,/\$100/);
assert.match(respond('what are your milestones?').reply,/Launch/);
const shopping=respond('Shopify').state;
const included=respond('What’s included?',shopping);
assert.match(included.reply,/revisions/);
assert.equal(included.state.step,'goal');
const inprogress=respond('Sell handmade mugs in Pakistan',included.state).state;
assert.equal(respond('how long will it take?',inprogress).state.step,'budget');
assert.match(respond('what was it built with?',respond("Lisa Law").state).reply,/React Native/);
const meeting=respond('Book a $5 call',{},true).state;
assert.equal(meeting.id,'consultation');
assert.equal(respond("Discuss app migration",meeting).state.step,"deadline");
assert.match(respond('can the bot hand off to a human?',{},true).reply,/handoff/);
assert.match(respond('3 hours of n8n automation').reply,/\$75/);
assert.match(respond("services & pricing").reply,/18\./);
assert.match(respond("past projects").reply,/11 projects/);
