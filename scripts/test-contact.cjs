// Run with node scripts/test-contact.cjs. No external requests are made.
const ts=require("typescript"),assert=require("node:assert/strict"),fs=require("node:fs");
require.extensions[".ts"]=(module,path)=>module._compile(ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,path);
for(const key of Object.keys(process.env)) if(/^(UPSTASH_|CONTACT_|RESEND_)/.test(key))delete process.env[key];
const {POST}=require("../app/api/contact/route.ts");
const base="https://alihexan.com",data={name:"Test",email:"visitor@example.com",details:"A new workflow",interest:"AI workflow automation",budget:"Not decided"};
const post=(body={},origin=base)=>POST(new Request(base+"/api/contact",{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify({...data,...body})}));
let calls=0;const bodies=[];
global.fetch=async(url,options)=>{
 assert.equal(url,"https://api.resend.com/emails");
 bodies.push(JSON.parse(options.body));calls++;
 return Response.json(calls===1?{id:"test-id"}:{},{status:calls===3?400:200});
};
(async()=>{
 assert.equal((await post({},'https://example.com')).status,403);
 assert.equal((await post({email:"abc"})).status,400);
 assert.equal((await post({website:"spam"})).status,400);
 assert.equal((await post()).status,503);
 assert.equal(calls,0);
 process.env.RESEND_API_KEY="mock";
 process.env.CONTACT_FROM_EMAIL="contact@example.com";
 assert.equal((await post()).status,200);
 assert.equal(bodies[0].reply_to,data.email);
 assert.equal(bodies[0].to[0],"alihexan@gmail.com");
 assert.equal((await post()).status,502);
 assert.equal((await post()).status,502);
 assert.equal((await post()).status,429);
 assert.equal(calls,3);
 console.log("Contact route checks passed. No email sent.");
})().catch(e=>{console.error(e);process.exitCode=1});
