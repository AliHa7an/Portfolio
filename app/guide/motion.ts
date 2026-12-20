import tracks from "../story/articulation.json";
const curves:Record<string,string[]>=tracks;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>clamp(x)**2*(3-2*clamp(x));
// Additional closure cues for /p/, /b/ and /m/ on the bundled recordings.
// Replacement clips instead follow their supplied character timestamps.
const closures:Record<string,number[]>={
 ee3ad1f816:[.72,1.92,2.15,2.93,7.63],
 bfa91309b8:[.68,1.87,2.58,4.01],
 '98ad42d427':[1.65,3.68,4.16],
 a44b7f6ebf:[.88,4.04,4.28,4.68,5.4],
 '927263a7c2':[.19,1.58,2.17,2.25,5.68,7.35,7.56,8.7],
 b5bcbcf8d1:[.16,.37,1.48,1.84,2.69,3.69],
 '8cfa319d16':[3.14,3.46,4.31,5.42],
 '1f8676eb5e':[.28,1.73,2.28,3.17,3.57,4.01,4.88]
};
export function articulate(src:string,seconds:number,letter:string,level:number){
 const track=curves[src];
 if(!track){
  const closed=/[bmp]/i.test(letter),round=/[owuq]/i.test(letter);
  return {mouth:closed?0:level*.82,round:round?level*.84:0,wide:/[ie]/i.test(letter)?level*.7:0};
 }
 if(seconds<0)return {mouth:0,round:0,wide:0};
 const phase=(seconds+.044)*50,i=Math.floor(phase),f=phase-i;
 const read=(s:string)=>((Number(s[i]||0)*(1-f)+Number(s[i+1]||0)*f)/9);
 const mouth=read(track[0]),round=read(track[1]),wide=read(track[2]);
 const id=src.slice(7,-4);
 let release=1;
 for(const cue of closures[id]||[])release=Math.min(release,ease((Math.abs(cue-seconds-.02)-.023)/.061));
 const openness=Math.max(0,mouth-.055)*1.11*release;
 return {mouth:openness,round:release*round*(1-wide*.75)*ease((.77-mouth)/.43),wide:wide*release};
}
// A planted presenter follows the approaching object with his gaze, then
// returns to camera. The room moves behind him, with no treadmill cycle.
export function present(index:number,elapsed:number,voiceTime=0){
 const glance=index>0?ease(elapsed/.66)*ease((2.25-elapsed)/1.14):0;
 const recall=index>0?ease((voiceTime-3.1)/.61)*ease((4.76-voiceTime)/.79):0;
 const body=index? .205: .075;
 return {turn:body+.27*glance+.075*recall,aim:-body*.89+.74*glance+.32*recall};
}
export function blinkAt(t:number){
 const phase=t%16.7;
 return Math.max(...[2.58,6.49,10.1,10.41,14.92].map(b=>ease(1-Math.abs(phase-b)/(phase<b?.078:.118))));
}
