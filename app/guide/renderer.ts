import * as THREE from "three";

/** Canvas rendering for the studio's opaque meshes. Shares positions, UVs,
 * animation and camera projection with the GPU renderer. Three softboxes
 * approximate the room reflections on a CPU. No off-site assets are needed. */
export function softwareRenderer(){
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d")!;
 if(!ctx)throw Error("No canvas");
 const textures=new WeakMap<THREE.Texture,ImageData>();
 let buffer:ImageData,z:Float32Array,ratio=1,w=0,h=0;
 const pos=new THREE.Vector3(),normal=new THREE.Vector3(),color=new THREE.Color();
 const mvp=new THREE.Matrix4(),view=new THREE.Matrix4(),normals=new THREE.Matrix3();
 let verts=new Float32Array(0);
 function render(scene:THREE.Scene,camera:THREE.PerspectiveCamera){
  const out=buffer.data;
  out.fill(0);z.fill(100);
  camera.updateMatrixWorld();scene.updateMatrixWorld();
  scene.traverseVisible(obj=>{
   if(!(obj instanceof THREE.Mesh))return;
   const mat=obj.material as THREE.MeshStandardMaterial;
   const g=obj.geometry as THREE.BufferGeometry,index=g.index?.array;
   const attr=g.attributes.position,n=attr.count;
   const unlit=mat instanceof THREE.MeshBasicMaterial;
   const metal=mat.metalness||0,gloss=1-(mat.roughness||0);
   color.copy(mat.color).convertLinearToSRGB().multiplyScalar(255);
   let tex:ImageData|undefined;
   if(mat.map){
    tex=textures.get(mat.map);
    if(!tex){
     const c=mat.map.image as HTMLCanvasElement;
     tex=c.getContext("2d")!.getImageData(0,0,c.width,c.height);textures.set(mat.map,tex)
    }
   }
   view.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld);
   normals.getNormalMatrix(view);mvp.multiplyMatrices(camera.projectionMatrix,view);
   if(verts.length<n*8)verts=new Float32Array(n*8);
   const v=verts;
   for(let j=0;j<n;j++){
    const k=8*j;
    pos.fromBufferAttribute(attr,j).applyMatrix4(mvp);
    v[k]=(pos.x+1)*w*.5;v[k+1]=(1-pos.y)*h*.5;v[k+2]=pos.z;
    if(tex){
     v[k+3]=g.attributes.uv.getX(j)*(tex.width-1);
     v[k+4]=(1-g.attributes.uv.getY(j))*(tex.height-1);
     v[k+5]=1/(1-pos.z+.00313);
     continue;
    }
    let brightness=1,shine=0,blue=0;
    if(!unlit){
     normal.fromBufferAttribute(g.attributes.normal,j).applyNormalMatrix(normals);
     const {x,y,z:nz}=normal;
     const diffuse=Math.max(0,-.39*x+.74*y+.55*nz);
     const rim=Math.pow(1-Math.abs(nz),3);
     brightness=.50+.55*diffuse+.12*y+.16*rim;
     const light=Math.max(0,-.36*x+.48*y+.80*nz);
     shine=Math.pow(light,12+gloss*34)*(.45+metal)*95+rim*metal*72;
     blue=Math.pow(Math.max(0,.87*x+.44*y+.18*nz),9)*154+rim*51;
     if(metal>.42){
      shine+=Math.exp(-(((2*nz*y-.44)*8)**2))*metal*65;
      brightness*=.96+.19*Math.sin(8*nz*y);
     }
    }
    v[k+3]=color.r*brightness+shine+.2*blue;v[k+4]=color.g*brightness+shine+.7*blue;v[k+5]=color.b*brightness+shine+blue;
   }
   const count=index?.length||n;
   for(let j=0;j<count;j+=3){
    const a=8*(index?index[j]:j),b=8*(index?index[j+1]:j+1),c=8*(index?index[j+2]:j+2);
    const x=v[a],y=v[a+1],dx=v[b]-x,dy=v[b+1]-y,ex=v[c]-x,ey=v[c+1]-y;
    const det=dx*ey-ex*dy;
    if(det>=-.00001)continue;
    const l=Math.max(0,Math.floor(Math.min(x,v[b],v[c]))),r=Math.min(w-1,Math.ceil(Math.max(x,v[b],v[c])));
    const t=Math.max(0,Math.floor(Math.min(y,v[b+1],v[c+1]))),bottom=Math.min(h-1,Math.ceil(Math.max(y,v[b+1],v[c+1])));
    const du=ey/det,dv=-dy/det;
    for(let row=t;row<=bottom;row++){
     let u=(l+.5-x)*du-(row+.5-y)*ex/det,f=(l+.5-x)*dv+(row+.5-y)*dx/det;
     for(let col=l;col<=r;col++,u+=du,f+=dv){
      const d=1-u-f;
      if(u<-.00001||f<-.00001||d<-.00001)continue;
      const i=row*w+col,k=4*i,depth=d*v[a+2]+u*v[b+2]+f*v[c+2];
      if(depth>=z[i])continue;
      z[i]=depth;
      if(tex){
       const p=d/v[a+5],q=u/v[b+5],s=f/v[c+5],inv=1/(p+q+s);
       const X=Math.round((p*v[a+3]+q*v[b+3]+s*v[c+3])*inv),Y=Math.round((p*v[a+4]+q*v[b+4]+s*v[c+4])*inv);
       const src=(Y*tex.width+X)*4;
       out[k]=tex.data[src];out[k+1]=tex.data[src+1];out[k+2]=tex.data[src+2];
      }else{
       const shift=(col/w-.74)*2.4;
       const spec=unlit?0:metal*(Math.exp(-((shift+.16)**2)*275)*46+Math.exp(-((shift-.22)**2)*330)*28);
       for(let e=0;e<3;e++){
        const value=(d*v[a+3+e]+u*v[b+3+e]+f*v[c+3+e])*(unlit?1:.93-shift*.21)+spec;
        out[k+e]=value>215?215+40*(1-Math.exp(-(value-215)*.025)):value;
       }
      }
      out[k+3]=255;
     }
    }
   }
  });
  ctx.putImageData(buffer,0,0);
 }
 return {domElement:canvas,setPixelRatio(n:number){ratio=n},setSize(width:number,height:number,updateStyle=false){
  w=canvas.width=Math.round(width*ratio);h=canvas.height=Math.round(height*ratio);
  if(updateStyle){canvas.style.width=width+"px";canvas.style.height=height+"px"}
  buffer=ctx.createImageData(w,h);z=new Float32Array(w*h);
 },render,dispose(){canvas.width=canvas.height=0;verts=new Float32Array(0)}}
}
