// Exercise the production builders, including the software fallback camera.
const fs=require('fs'),assert=require('node:assert/strict'),ts=require('typescript'),THREE=require('three');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(module,path)=>module._compile(ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,path);
global.document={createElement:()=>({getContext:()=>null})};
const {createDisplay,frameDisplay,placeDisplay,displayScale}=require('../app/components/SceneCanvas.tsx');
const {articulate,present}=require('../app/guide/motion.ts');
for(const [aspect,portrait] of [[1.78,false],[.84,true],[1.18,false],[.68,true],[2.25,false]]) {
 const cam=new THREE.PerspectiveCamera(35,1,.075,48);
 frameDisplay(cam,aspect,portrait);
 for(let i=1;i<=6;i++){
  const bay=createDisplay(i),box=new THREE.Box3(),p=new THREE.Vector3();
  bay.scale.setScalar(displayScale(aspect,portrait));
  for(const t of [0,2.15,6.6]){
   placeDisplay(bay,i,t,0,0,false);bay.updateMatrixWorld(true);
   bay.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;
    for(let j=0;j<a.count;j++)box.expandByPoint(p.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld).project(cam))});
  }
  const ext=[box.min.x,box.max.x,box.min.y,box.max.y];
  console.log(aspect,i,...ext.map(x=>Number(x.toFixed(3))));
  assert(ext.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
 }
}
for(const [src,curves] of Object.entries(require('../app/story/articulation.json'))){
 assert(curves[0].length>20);
 for(let t=0;t<curves[0].length/50+1;t+=.02){
  const lips=articulate(src,t,'',0);
  assert(Object.values(lips).every(v=>v>=0&&v<=1));
 }
}
for(let i=1;i<=6;i++){
 const meet=present(i,1),explain=present(i,3);
 assert(meet.aim>explain.aim&&meet.turn>explain.turn);
 assert(Math.abs(explain.turn+explain.aim)<.1);
}
