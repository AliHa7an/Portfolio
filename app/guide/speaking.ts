import timings from "../story/visemes.json";
import {articulate} from "./motion";
type Cue=[number,number,string];
const tracks=timings as unknown as Record<string,Cue[]>;
const smooth=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function gestureAt(t:number,d:number,index:number){
 if(d<=0)return {pose:0,amount:0};
 const first=index===0?2:1;
 const spans=[{start:.22,end:d*.43,pose:first},{start:d*.46,end:d*.76,pose:3-first},{start:d*.79,end:d-.12,pose:first}];
 for(const s of spans){
  if(t<s.start||t>s.end||s.end-s.start<.8)continue;
  const ease=Math.min(.58,(s.end-s.start)*.36);
  return {pose:s.pose,amount:smooth((t-s.start)/ease)*smooth((s.end-t)/ease)*(.94+.06*Math.sin(t*3))};
 }
 return {pose:0,amount:0};
}
// Blend neighbouring speech sounds over 110 ms. A closure at the centre
// of a bilabial sound still seals the lips even between two vowels.
const shapes: Record<string, [number, number]> = {
  C: [0, 0], M: [0, 0], F: [.16, .25], N: [.34, 0],
  A: [.94, .08], O: [.67, -1], E: [.51, 1],
};

export function mouthAt(src: string, seconds: number, letter: string, level: number) {
  const rest = {opening: 0, width: 2};
  if (!src || !Number.isFinite(level) || seconds <= 0) return rest;
  const acoustic = articulate(src, seconds, letter, level);
  const track = tracks[src];
  const sampleTime = seconds + .025;
  let opening = 0, width = 0, weight = 0;
  for (const [start, end, shape] of track || []) {
    if (start > sampleTime + .055) break;
    if (end < sampleTime - .055) continue;
    const overlap = Math.min(end, sampleTime + .055) - Math.max(start, sampleTime - .055);
    const [height, spread] = shapes[shape] || shapes.N;
    opening += height * overlap;
    width += spread * overlap;
    weight += overlap;
    if (shape === "M" && Math.abs(sampleTime - (start + end) / 2) < .021) return rest;
  }
  if (weight > 0) {
    opening /= weight;
    width /= weight;
  } else {
    opening = acoustic.mouth;
    width = acoustic.wide - acoustic.round;
  }
  const strength = Math.min(1, acoustic.mouth * 1.45 + level * .3);
  const height = Math.min(1, opening * (.42 + .58 * strength) + .13 * acoustic.mouth);
  if (level === 0 && acoustic.mouth < .06) return rest;
  return {
    opening: Math.round(height * 15),
    width: Math.round(2 + 2 * Math.max(-1, Math.min(1, width))),
  };
}
