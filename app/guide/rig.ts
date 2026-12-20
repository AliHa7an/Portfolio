import {parts,vert,rotate,type Pose,type Part,type P} from "./model";
import layout from "./layout.json";
const clamp=(v:number,l=0,h=1)=>Math.min(h,Math.max(l,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)};
const sq=(x:number)=>x*x;
function pose(p:P,part:Part,s:Pose){
 const k=part.side,t=s.time,y=p.y;
 const breath=(Math.sin(t*1.49)+.19*Math.sin(t*3.19))*1.35;
 const emphasis=(s.mouth*.55+s.talk*.45)*(.6+.4*Math.sin(t*3.19));
 const weight=Math.sin(t*.78)*1.75+Math.sin(t*.46)*1.55;
 if(part.bone==="arm"){
  const gesture=(k===1 ? .8:.36)*emphasis*(.46+.5*Math.sin(t*1.96+k*.72));
  rotate(p,"x","y",k*110,226,-k*(.008*Math.sin(t*1.4)+.127*gesture));
  rotate(p,"y","z",220,0,.016*Math.sin(t*1.36)+.245*gesture);
 }
 if(p.face||part.bone==="ear"){
  if(p.face&&p.front>0){
   const lip=smooth((18.3-Math.abs(p.x-1.5))/9.5)*smooth((p.z-30)/21);
   const open=s.mouth*(1-.21*s.round);
   const local=lip*smooth((y-121.5)/7.5)*smooth((148-y)/12);
   if(y>=130.7){
    const jaw=smooth((y-130)/10)*smooth((p.z-6)/33);
    p.y+=open*(5.95*local+2.45*jaw);
    p.z-=open*jaw*1.05;
   }else p.y-=open*1.35*local;
   p.z+=s.round*local*2.52;
   p.x+=((s.wide||0)*.155-s.round*.19)*local*(p.x-1.5);
   // Fractional brow lift on stressed syllables. Anchor the cheeks.
   p.y-=emphasis*.88*smooth((y-70)/9)*smooth((90-y)/9)*smooth((p.z-20)/25);
  }
  rotate(p,"y","z",157,0,.011*Math.sin(t*1.37)+s.talk*.013*Math.sin(t*3.19)-.027*emphasis);
  rotate(p,"z","x",0,0,s.aim+.011*Math.sin(t*1.09)+s.talk*.022*Math.sin(t*1.78));
  rotate(p,"x","y",0,160,.011*Math.sin(t*1.8)+s.talk*.009*Math.sin(t*.81));
 }
 p.y+=breath*smooth((506-y)/230);
 p.x+=weight;
 rotate(p,"x","y",0,506,.005*Math.sin(t*.96)*smooth((525-y)/180));
 rotate(p,"z","x",0,0,.012*Math.sin(t*.93)*smooth((540-y)/260));
 rotate(p,"z","x",0,0,s.turn);
}
function pixels(img:HTMLImageElement){
 const cvs=document.createElement("canvas");cvs.width=img.naturalWidth;cvs.height=img.naturalHeight;
 const c=cvs.getContext("2d",{willReadFrequently:true})!;c.drawImage(img,0,0);
 return c.getImageData(0,0,cvs.width,cvs.height).data
}
type Skin={part:Part;points:P[];rest:P[];maps:Uint8ClampedArray[];w:number;h:number};
let cache:ReturnType<typeof prepare>|undefined;
function prepare(atlas:HTMLImageElement,expressions:HTMLImageElement){
 const sheet=pixels(atlas),faces=pixels(expressions);
 const result=parts.map((part,index):Skin=>{
  const [x,y,w,h]=layout[index],bytes=new Uint8ClampedArray(w*h*3);
  for(let v=0,d=0;v<h;v++){
   let j=((v+y)*atlas.naturalWidth+x)*4;
   for(let i=0;i<w;i++,j+=4){bytes[d++]=sheet[j];bytes[d++]=sheet[j+1];bytes[d++]=sheet[j+2]}
  }
  const first=part.rows[0][0],last=part.rows.at(-1)![0];
  const rest=part.rows.flatMap(row=>Array.from({length:part.segments+1},(_,i)=>{
   const p=vert(part,row,(i/part.segments-.5)*Math.PI*2);
   p.u=i*(w-1)/part.segments;p.v=(row[0]-first)*(h-1)/(last-first);return p;
  }));
  return {part,rest,points:[],maps:[bytes],w,h}
 });
 return {result,faces};
}
export function makeGuide(canvas:HTMLCanvasElement,atlas:HTMLImageElement,expressions:HTMLImageElement){
 const {result:templates,faces}=cache??=prepare(atlas,expressions);
 const skins=templates.map(skin=>({...skin,points:skin.rest.map(p=>({...p}))}));
 const ctx=canvas.getContext("2d",{alpha:true})!;
 let frame:ImageData,depth:Float32Array,width=0,height=0;
 function render(state:Pose,close=true){
  if(width!==canvas.width||height!==canvas.height){
   width=canvas.width;height=canvas.height;frame=ctx.createImageData(width,height);depth=new Float32Array(width*height)
  }
  frame.data.fill(0);depth.fill(-1e4);
  const scale=height/(close?373:457),pitch=state.turn;
  const profileWeight=smooth((Math.abs(Math.sin(pitch+state.aim))-.79)/.145);
  for(const skin of skins){
   const {points,rest,part,w,h,maps}=skin;
   const n=part.segments+1;
   for(let k=0;k<points.length;k++){
    const p=points[k],base=rest[k];p.x=base.x;p.y=base.y;p.z=base.z;
    pose(p,part,state);p.x=width*.5+p.x*scale;p.y=(p.y+(close?6:2))*scale;
    const angle=pitch+base.u/(w-1)*Math.PI*2-Math.PI+(part.bone==="head"?state.aim:0);
    p.shade=.87+.155*Math.cos(angle+.36)+.25*Math.exp(-sq((Math.abs(Math.sin(angle))-.99)/.059));
   }
   const target=frame.data;
   const head=part.bone==="head";
   function tri(a:P,b:P,c:P){
    const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(width-1,Math.ceil(Math.max(a.x,b.x,c.x)));
    const y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(height-1,Math.ceil(Math.max(a.y,b.y,c.y)));
    const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y,det=dx*ey-dy*ex;
    if(det<=.0001||x1<x0||y1<y0)return;
    const ia=ey/det,ib=-ex/det,ic=-dy/det,id=dx/det;
    for(let y=y0;y<=y1;y++){
     let u=(x0-a.x)*ia+(y-a.y)*ib,v=(x0-a.x)*ic+(y-a.y)*id;
     for(let x=x0;x<=x1;x++,u+=ia,v+=ic){
      if(u<-.0001||v<-.0001||u+v>1.0001)continue;
      const d=1-u-v,z=a.z*d+b.z*u+c.z*v,j=y*width+x;
      if(depth[j]>z)continue;
      depth[j]=z;
      const texU=a.u*d+b.u*u+c.u*v,texV=a.v*d+b.v*u+c.v*v;
      const uv=3*(Math.min(h-1,Math.round(texV))*w+Math.min(w-1,Math.round(texU)));
      const light=a.shade*d+b.shade*u+c.shade*v;
      const front=head?(a.front*d+b.front*u+c.front*v):-1;
      if(front>.03){
        // Project the original, native-resolution camera texture. Neither the
        // cheek nor the jaw gets blended with an independently posed face.
        const fx=clamp(a.fx*d+b.fx*u+c.fx*v,145,520),fy=clamp(a.fy*d+b.fy*u+c.fy*v,2,536);
        
        const edge=smooth((front-.07)/.33)*(1-profileWeight);
        const ref=4*(Math.round(fy)*1254+Math.round(fx));let second=ref,amount=0,roundMix=0,roundRef=ref;
        const dx=fx-335;
        if(fy>373&&fy<446&&Math.abs(dx)<73&&state.mouth>0){
          const mask=smooth((67-Math.abs(dx))/20)*smooth((fy-374)/12)*smooth((446-fy)/14);
          // The teeth and inner lip come from the open-mouth reference.
          // Match its two lip boundaries to the separate upper/lower rings.
          const t=clamp((fy-405.77)/.52);
          const arch=sq(dx/60);
          const top=403+7*arch,base=434-19*arch;
          const yOpen=fy<405.77?top+(fy-405.77)*.87:fy>406.29?base+(fy-406.29)*.82:top+(base-top)*t;
          second=4*(Math.round(yOpen)*1254+Math.round(962+dx*.9));
          amount=mask*(t>0&&t<1?smooth(state.mouth/.135):state.mouth*.53);
          const roundedY=fy<405.77?1041+(fy-405.77)*1.06:fy>406.29?1048+(fy-406.29):1041+7*t;
          roundRef=4*(Math.round(roundedY)*1254+Math.round(340+dx*.82));
          roundMix=mask*state.round*.75*smooth(state.mouth/.18);
        }else if(fy>238&&fy<328&&state.blink>0){
          amount=state.blink*smooth((fy-239)/20)*smooth((328-fy)/24)*smooth((132-Math.abs(dx))/24);
          second=4*((Math.round(fy)+632)*1254+Math.round(fx+626));
        }
        for(let c=0;c<3;c++){
          const px=fx|0,py=fy|0,ax=fx-px,ay=fy-py;
          const r=(py*1254+px)*4+c,below=r+5016;
          const neutral=(faces[r]*(1-ax)+faces[r+4]*ax)*(1-ay)+(faces[below]*(1-ax)+faces[below+4]*ax)*ay;
          let value=neutral+amount*(faces[second+c]-neutral);
          if(roundMix>0)value+=roundMix*(faces[roundRef+c]-value);
          target[4*j+c]=(maps[0][uv+c]*(1-edge)+value*edge)*(.43+.57*light);
        }
      }else if(close&&(part.bone==="chest"||part.bone==="ear"||part.bone==="arm"||part.bone==="neck"||head)&&texU<w-1&&texU>=0&&texV>=0){
       const U=texU|0,V=texV|0,du=texU-U,dv=texV-V,m=maps[0];
       for(let c=0;c<3;c++){
        const k=(V*w+U)*3+c,l=k+w*3;
        target[4*j+c]=((m[k]*(1-du)+m[k+3]*du)*(1-dv)+(m[l]*(1-du)+m[l+3]*du)*dv)*light;
       }
      }else{
       for(let channel=0;channel<3;channel++)target[4*j+channel]=maps[0][uv+channel]*light;
      }
      const rim=clamp((light-1.045)*8);
      if(rim>0){
       target[4*j]+=rim*(x<width/2?27:15);
       target[4*j+1]+=rim*(x<width/2?14:9);
       target[4*j+2]+=rim*(x<width/2?3:28);
      }
      target[j*4+3]=255;
     }
    }
   }
   for(let i=0;i<points.length-n;i++){
    if((i+1)%n===0||Math.min(points[i].y,points[i+1].y,points[i+n].y)>height)continue;
    tri(points[i],points[i+1],points[i+n]);tri(points[i+1],points[i+n+1],points[i+n]);
   }
  }
  ctx.putImageData(frame,0,0)
 }
 return render
}
