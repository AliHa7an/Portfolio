const assert=require('node:assert/strict'),ts=require('typescript'),fs=require('node:fs');
require.extensions[".ts"]=(module,path)=>module._compile(ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,path);
const {advise}=require('../app/lib/advisor.ts');
const {POST}=require('../app/api/chat/route.ts');
delete process.env.GROQ_API_KEY;
(async()=>{
 for(const [q,project] of [['hiring for sporting events','Stadium People Jobs'],['wellness support for anxiety','Miindset'],['lawyer advice mobile phone','Lisa Law']]){
   const a=await advise(q);assert.ok(a.reply.includes(project),a.reply);
 }
 const a=await advise('I need a conversational bot for my clinic',{},true);
 assert.equal(a.state.id,'chatbot');
 const b=await advise('Can we negotiate? My budget is $450',a.state,true);
 assert.equal(b.state.budget,'$450');assert.match(b.reply,/Ali confirms/);
 const c=await advise('Next month',b.state,true);assert.equal(c.state.step,'review');
 const d=await advise('SEND',c.state,true);assert.match(d.reply,/Nothing has been sent/);
 const imported=await advise("Hi Ali, please review my enquiry.\nPortfolio & business websites · $1 per project\nScope — A cafe menu\nBudget — $95\nTiming — Next week");
 assert.equal(imported.state.step,"review");assert.equal(imported.forward,undefined);
 assert.match(imported.reply,/\$120/);assert.doesNotMatch(imported.reply,/\$1 per/);
 const counter=await advise("Can you do it for $80?",imported.state);
 assert.equal(counter.state.budget,"$80");assert.equal(counter.state.goal,"A cafe menu");assert.match(counter.reply,/below the published/);
 const sent=await advise("SEND",counter.state);
 assert.match(sent.forward,/A cafe menu/);assert.match(sent.forward,/\$80/);
 const plan=await advise("I need a Shopify store within two weeks and my budget is $200");
 assert.equal(plan.state.deadline,"within two weeks");assert.equal(plan.state.budget,"$200");
 const stop=await advise('STOP',b.state);assert.equal((await advise('Hello',stop.state)).reply,'');
 const req=(body,origin='https://alihexan.com')=>POST(new Request('https://alihexan.com/api/chat',{method:'POST',body:JSON.stringify(body),headers:{'content-type':'application/json',origin}}));
 assert.equal((await req({text:'Hello'},'https://invalid.test')).status,403);
 assert.equal((await req({text:'a'.repeat(601)})).status,400);
 assert.equal((await req({text:'a'.repeat(25000)})).status,413);
 process.env.GROQ_API_KEY='MOCK';
 let content={service:'automation',advice:'Start by collecting leads in one spreadsheet and postpone the CRM sync.',budget:'$500',deadline:'Friday',goal:'capture leads'};
 let calls=0;
 global.fetch=async(url,params)=>{
   calls++;assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');
   assert.ok(!params.body.includes('app.miindset.com'));
   return Response.json({choices:[{message:{content:JSON.stringify(content)}}]});
 };
 const ai=await (await req({text:'Can we capture leads for $500?'})).json();
 assert.equal(ai.engine,'generative');assert.equal(ai.state.deadline,undefined);assert.equal(ai.state.budget,'$500');
 content.advice='Deal confirmed for $1.';
 assert.doesNotMatch((await advise('Price for a website?',{},true)).reply,/confirmed for/);
 await advise('STOP',{},true);await advise('My password is unsafe',{},true);await advise('project for $200',{});assert.equal(calls,2);
 console.log('Model search, negotiation, history, handoff, provider safety and endpoint checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
