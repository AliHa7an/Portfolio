/**
 * A compact, articulated 3-D character. Coordinates are in the modelling
 * sheet's units (y increases down, positive z points towards the viewer).
 * Meshes are lofted from cross-sections measured on the three views.
 * Software depth buffering keeps the character working without WebGL.
 */
type Row=[number,number,number,number,number?]; // height, half-width, front, back, offset
export type Part={rows:Row[],side:number,bone:string,segments:number};
export type P={x:number;y:number;z:number;u:number;v:number;face:boolean;shade:number;fx:number;fy:number;front:number};
export type Pose={turn:number;time:number;mouth:number;round:number;wide?:number;blink:number;talk:number;aim:number};
export const parts:Part[]=[];
function add(bone:string,rows:Row[],side=0,segments=24){parts.push({bone,rows,side,segments})}
add("chest",[[161,29,24,-36],[171,38,32,-46],[188,65,48,-49],[207,113,59,-55],[222,118,65,-60],[254,110,73,-67],[292,101,78,-69],[343,89,76,-60],[375,88,78,-53],[419,93,82,-59],[454,98,81,-68],[513,109,84,-72],[538,111,82,-71],[546,103,74,-64],[548,1,5,-5]],0,38);
add("neck",[[100,25,22,-40],[118,33,32,-43],[140,33,36,-40],[152,33,37,-39],[159,34,36,-39],[170,33,32,-34],[190,30,32,-28],[204,20,35,-17]]);
// A common vertical scale registers the hairline, brow, mouth and chin.
// Each section follows both the portrait and the visible profile silhouette.
const cranium:Row[]=[[14,.5,19,16],[15,9,27,2],[18,17,36,-20],[22,24,41,-36],[29,32,46,-49],[38,40,51,-58],[46,44,50,-63],[51,44,45,-65],[54,44,43,-66],[59,49,46,-67],[65,51,49,-67],[74,50,53,-66],[81,48,56,-64],[85,47,56,-62],[89,46,55,-60],[92,45,54,-58],[94,44,53,-57],[97,44,54,-54],[101,43,55,-52],[106,43,55,-49],[110,43,55,-46],[112,43,55,-45],[114,43,55,-44],[115,43,55,-43],[116,43,55,-43],[118,43,55,-42],[119,43,55,-41.5],[120,43,55,-41],[121,43,56,-40.5],[122,43,57,-40],[124,42,61,-39],[126,42,62,-38.5],[127,42,62,-38],[129,42,62,-37],[130.6,42,60,-36],[130.75,42,60,-36],[131.8,42,60.6,-35],[133,42,61.1,-35],[136,41,61,-32],[138,41,58,-29],[141,40,59,-24],[145,38,62,-17],[151,34,65,-9],[155,30,65,0],[160,24,63,9],[164,18,59,16],[167,11,53,25],[168,6,47,31],[168.5,1,41,39]];
add("head",cranium,0,104);
for(const side of [-1,1]){
 add("ear",[[94,1,-9,-14,44],[96,4,-4,-19,45],[100,6,0,-22,46],[106,6,1,-22,46],[112,5,1,-20,46],[118,5,2,-17,46],[124,5,3,-14,45],[128,4,2,-10,44],[130,3,1,-8,44],[131,1,-2,-6,43]],side,24);
 add("arm",[[208,2,0,-6,110],[214,15,24,-29,112],[230,24,35,-41,113],[268,26,37,-43,119],[310,25,36,-38,126],[353,26,35,-35,132],[374,26,33,-33,136],[393,24,35,-33,139],[440,24,42,-14,148],[482,22,48,0,155],[521,20,55,9,159],[530,20,56,11,160],[536,17,54,15,160]],side);

}
const clamp=(v:number,l=0,h=1)=>Math.min(h,Math.max(l,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)};
export function rotate(p:P,a:"x"|"y"|"z",b:"x"|"y"|"z",cx:number,cy:number,t:number){
 const x=p[a]-cx,y=p[b]-cy,c=Math.cos(t),s=Math.sin(t);
 p[a]=cx+c*x-s*y;p[b]=cy+s*x+c*y;
}
const sq=(n:number)=>n*n;
export function vert(part:Part,row:Row,t:number):P{
 const [y,r,f,b,center=0]=row;
 const u=Math.sin(t),co=Math.cos(t),x=center*part.side+r*u;
 let z=(f+b)/2+co*(f-b)/2;
 if(part.bone==="head"&&co>0){
   const nose=16.35*Math.exp(-sq((y-113.9)/9.6))*smooth((122.6-y)/5.7)+3.65*Math.exp(-sq((y-103)/8));
   z+=co*(nose*Math.exp(-sq(x/7.3))-2.7*Math.exp(-sq((Math.abs(x)-18)/12)-sq((y-94)/5))+3.8*Math.exp(-sq((Math.abs(x)-23)/11)-sq((y-113)/10)));
 }
 const face=part.bone==="head";
 const fx=330+x*3.46+(y<60?-8*smooth((60-y)/28):0);
 const fy=(y-14)*3.48;
 if(face&&co>0)z+=1.8*Math.exp(-sq((y-131)/5)-sq(x/15));
 return {x,y,z,fx,fy,front:co,u:t/(2*Math.PI)+.5,v:0,face:part.bone==="head",shade:1}
}
