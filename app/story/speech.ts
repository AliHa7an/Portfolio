import skills from "./skillVoice.json";
import localVoice from "./kokoro.json";
import manifest from "./voice.json";

import planned from "./narration.json";
import generated from "./eleven.json";

type Clip = {src:string; d:number; env:string; starts?:number[]};
const clips = {...manifest,...skills} as Record<string,Clip>;
const custom = {...localVoice,...generated} as Record<string,Clip & {text:string}>;
export const guideLines = Object.keys(planned).map(id=>{
 const line=custom[id];
 if(line && line.text===planned[id as keyof typeof planned]){
  clips[line.text]=line;
  return line.text;
 }
 return Object.keys(manifest).find(text=>clips[text].src.endsWith(id+".mp3"))!;
});
export const duration=(line:string)=>clips[line]?.d || 0;

export type SpeechState = {
  /** The line being spoken, or null. */
  text: string | null;
  active: boolean;
  /** Character he has reached in `text`. */
  pos: number;
  /** Loudness right now, 0 to 1. */
  level: number;
  /** Seconds into the recording, when the line is a recorded clip. */
  t?: number;
  src?: string;
};

const idle: SpeechState = { text: null, active: false, pos: 0, level: 0 };
let state = idle;
const listeners = new Set<() => void>();

export const speech = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  get: () => state,
  server: () => idle,
};

function set(next: SpeechState) {
  state = next;
  listeners.forEach((l) => l());
}

let audio: HTMLAudioElement | null = null;
let raf = 0;

let token = 0;

function el() {
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
  }
  return audio;
}

/** Call inside the visitor's first click or tap so later clips are allowed to play. */
export function unlockAudio() {
  const a = el();
  if (!a.src) {
    // A few milliseconds of silence is enough to mark the element as user-started.
    a.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
    a.play().catch(() => {});
  }
}

export function stopSpeech() {
  token += 1;
  cancelAnimationFrame(raf);

  audio?.pause();

  if (state.active || state.text) set(idle);
}

/** Speak a line. Returns false if nothing can speak in this browser. */
export function speak(text: string): boolean {
  stopSpeech();
  const id = (token += 1);
  const clip = clips[text];
  if (!clip) return false;
  // Share of the voiced time elapsed at each 50ms step: captions and lips
  // advance only while he is actually making sound.
  const env = Array.from(clip.env, Number);
  const voiced = env.map((v) => (v >= 2 ? 1 : 0));
  const total = Math.max(1, voiced.reduce<number>((a, b) => a + b, 0));
  const cum: number[] = [];
  voiced.reduce<number>((acc, v, i) => (cum[i] = acc + v), 0);

  const a = el();
  a.src = clip.src;
  a.currentTime = 0;
  set({ text, active: true, pos: 0, level: 0 });

  const frame = () => {
    if (id !== token) return;
    const i = Math.min(env.length - 1, Math.floor(a.currentTime / 0.05));
    const next = clip.starts?.findIndex(t=>t>a.currentTime);
    const pos=next===undefined?(text.length * cum[i]) / total:next<0?text.length-1:Math.max(0,next-1);
    set({text,active:true,pos,level:env[i]/9,t:a.currentTime,src:clip.src});
    raf = requestAnimationFrame(frame);
  };
  a.onended = () => {
    if (id !== token) return;
    cancelAnimationFrame(raf);
    set(idle);
  };
  a.onerror = () => {
    if (id !== token) return;
    cancelAnimationFrame(raf);
    set(idle);
  };
  a.play()
    .then(() => {
      if (id === token) raf = requestAnimationFrame(frame);
    })
    .catch(() => {
      if (id === token) set(idle);
    });
  return true;
}
