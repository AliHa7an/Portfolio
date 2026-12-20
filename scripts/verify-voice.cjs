const fs=require('node:fs'),ts=require('typescript'), assert=require('node:assert/strict');
require.extensions[".ts"]=(module,path)=>module._compile(ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,path);
const plan=require('../app/story/narration.json'),voice=require('../app/story/kokoro.json'),skills=require('../app/story/content.ts').SKILL_GROUPS;
const clips=[...Object.values(voice),...Object.values(require('../app/story/skillVoice.json'))];
const speech=require('../app/story/speech.ts'),cues=require('../app/story/visemes.json'),{mouthAt}=require('../app/guide/speaking.ts');
assert.deepStrictEqual(speech.guideLines,Object.values(plan));
assert.equal(clips.length,17);
let current="";
global.Audio=class {set src(v){current=v} play(){return new Promise(()=>{})}pause(){}};
global.cancelAnimationFrame=()=>{};
for(const [i,text] of [...Object.values(plan),...skills.map(g=>g.say)].entries()){
 const c=clips.find(c=>c.text===text);
 assert.ok(c && c.src.startsWith('/voice/kokoro-'));
 assert.ok(fs.statSync("public"+c.src).size>30000);
 assert(speech.speak(text));assert.equal(current,c.src);
 assert.equal(speech.duration(text),c.d);
 assert.equal(c.env.length,Math.ceil(c.d*20));
 const track=cues[c.src];assert.ok(track.length>20);
 assert(Math.abs(track.at(-1)[1]-c.d)<.002);
 assert(track.every(([a,b],j)=>b>a&&a>=0&&(!j||a>=track[j-1][1]-.0001)));
 let openings=new Set();
 for(let t=0;t<c.d;t+=.02){
  const frame=mouthAt(c.src,t,"",Number(c.env[Math.floor(t/.05)]||0)/9);
  assert(frame.opening>=0&&frame.opening<=15&&frame.width>=0&&frame.width<=4);
  openings.add(frame.opening);
 }
 assert(openings.size>=7);
 console.log(i,c.src,c.d,track.length,openings.size);
}
