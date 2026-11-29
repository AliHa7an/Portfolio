"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";
import { speech } from "../story/speech";

/**
 * Ali in 3D. A rigged model of him that breathes, blinks, follows the
 * visitor's pointer with his head and eyes, and moves his mouth to the line
 * being spoken (shapes picked from the letters he has reached, opened by the
 * loudness of the recording).
 *
 * three.js and the model load only when this is near the viewport; until
 * then, and if WebGL is unavailable, a still of the same model is shown.
 */

type Framing = "bust" | "face";

/** Where the camera looks (metres, y up) and from how far, per framing. */
const SHOTS: Record<Framing, { y: number; dist: number }> = {
  bust: { y: 1.47, dist: 1.72 },
  face: { y: 1.625, dist: 0.86 },
};

type Shape = Record<string, number>;
const REST: Shape = {};
/** Mouth shapes, as mixes of the model's face controls. */
const SHAPES: Record<string, Shape> = {
  aa: { jawOpen: 0.4, mouthUpperUpLeft: 0.14, mouthUpperUpRight: 0.14, mouthStretchLeft: 0.12, mouthStretchRight: 0.12 },
  eh: { jawOpen: 0.3, mouthStretchLeft: 0.35, mouthStretchRight: 0.35, mouthUpperUpLeft: 0.2, mouthUpperUpRight: 0.2 },
  ee: { jawOpen: 0.18, mouthSmileLeft: 0.45, mouthSmileRight: 0.45, mouthStretchLeft: 0.3, mouthStretchRight: 0.3 },
  oh: { jawOpen: 0.32, mouthFunnel: 0.6 },
  oo: { jawOpen: 0.22, mouthPucker: 0.8, mouthFunnel: 0.45 },
  mbp: { mouthPressLeft: 0.6, mouthPressRight: 0.6, mouthRollLower: 0.25, mouthRollUpper: 0.25 },
  fv: { jawOpen: 0.1, mouthRollLower: 0.55, mouthUpperUpLeft: 0.25, mouthUpperUpRight: 0.25 },
  th: { jawOpen: 0.2, mouthUpperUpLeft: 0.1, mouthUpperUpRight: 0.1 },
  sz: { jawOpen: 0.1, mouthStretchLeft: 0.4, mouthStretchRight: 0.4, mouthSmileLeft: 0.15, mouthSmileRight: 0.15 },
  sh: { jawOpen: 0.16, mouthFunnel: 0.5, mouthPucker: 0.3 },
  ln: { jawOpen: 0.26, mouthUpperUpLeft: 0.15, mouthUpperUpRight: 0.15 },
  kg: { jawOpen: 0.24 },
  r: { jawOpen: 0.2, mouthPucker: 0.4 },
  w: { jawOpen: 0.14, mouthPucker: 0.85 },
};
const MOUTH_KEYS = Array.from(new Set(Object.values(SHAPES).flatMap((s) => Object.keys(s))));

/** Rough letter-to-mouth-shape reading of English spelling. */
function shapeAt(text: string, pos: number): Shape {
  const i = Math.max(0, Math.min(text.length - 1, Math.floor(pos)));
  const c = text[i]?.toLowerCase() ?? " ";
  const n = text[i + 1]?.toLowerCase() ?? " ";
  if (!/[a-z]/.test(c)) return REST;
  if (c === "t" && n === "h") return SHAPES.th;
  if ((c === "s" || c === "c") && n === "h") return SHAPES.sh;
  if (c === "o" && (n === "o" || n === "u")) return SHAPES.oo;
  if (c === "e" && n === "e") return SHAPES.ee;
  switch (c) {
    case "a": return SHAPES.aa;
    case "e": return SHAPES.eh;
    case "i": case "y": return SHAPES.ee;
    case "o": return SHAPES.oh;
    case "u": return SHAPES.oo;
    case "m": case "b": case "p": return SHAPES.mbp;
    case "f": case "v": return SHAPES.fv;
    case "s": case "z": case "x": case "c": return SHAPES.sz;
    case "j": return SHAPES.sh;
    case "l": case "n": case "t": case "d": return SHAPES.ln;
    case "k": case "g": case "q": case "h": return SHAPES.kg;
    case "r": return SHAPES.r;
    case "w": return SHAPES.w;
    default: return SHAPES.kg;
  }
}

type Three = typeof THREE_NS;
type Loaded = { THREE: Three; scene: THREE_NS.Object3D; clone: (o: THREE_NS.Object3D) => THREE_NS.Object3D };
let loading: Promise<Loaded> | null = null;

/** Load three.js and the model once, shared by every avatar on the page. */
function load(): Promise<Loaded> {
  loading ??= (async () => {
    const [THREE, { GLTFLoader }, SkeletonUtils] = await Promise.all([
      import("three"),
      import("three/examples/jsm/loaders/GLTFLoader.js"),
      import("three/examples/jsm/utils/SkeletonUtils.js"),
    ]);
    const gltf = await new GLTFLoader().loadAsync("/avatar/3d/ali.glb");
    gltf.scene.traverse((o) => {
      const mesh = o as THREE_NS.Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      const m = mesh.material as THREE_NS.MeshStandardMaterial;
      m.metalness = 0;
      m.transparent = false;
      m.depthWrite = true;
      const name = m.name;
      m.roughness = name.includes("Eyeball") ? 0.12 : name.includes("Teeth") ? 0.35 : name === "outfit" ? 0.92 : 0.62;
    });
    return { THREE, scene: gltf.scene, clone: SkeletonUtils.clone };
  })();
  loading.catch(() => {
    loading = null;
  });
  return loading;
}

export default function Avatar3D({
  speaking,
  framing = "bust",
  follow = true,
  className = "",
}: {
  speaking: boolean;
  framing?: Framing;
  /** Turn his head and eyes toward the visitor's pointer. */
  follow?: boolean;
  /** Must position the box (relative or absolute) and give it a size. */
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const speakingRef = useRef(speaking);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    speakingRef.current = speaking;
  }, [speaking]);

  useEffect(() => {
    const host = box.current;
    const cv = canvas.current;
    if (!host || !cv) return;

    let disposed = false;
    let visible = false;
    let raf = 0;
    let cleanup = () => {};
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      let lib: Loaded;
      try {
        lib = await load();
      } catch {
        return; // keep the still
      }
      if (disposed) return;
      const { THREE } = lib;

      let renderer: THREE_NS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "low-power" });
      } catch {
        return;
      }
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;

      const scene = new THREE.Scene();
      const model = lib.clone(lib.scene);
      scene.add(model);

      scene.add(new THREE.HemisphereLight(0xdfe7ff, 0x1a1f33, 1.25));
      const key = new THREE.DirectionalLight(0xfff1e0, 2.6);
      key.position.set(1.2, 2.6, 2.4);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xbfd0ff, 0.9);
      fill.position.set(-2, 1.6, 1.4);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0x8fa8ff, 2.2);
      rim.position.set(-0.8, 2.2, -2.4);
      scene.add(rim);

      const shot = SHOTS[framing];
      const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
      camera.position.set(0, shot.y + 0.02, shot.dist);
      camera.lookAt(0, shot.y, 0);

      // Bones and the meshes that carry face controls.
      const bones: Record<string, THREE_NS.Bone> = {};
      const faces: THREE_NS.Mesh[] = [];
      model.traverse((o) => {
        if ((o as THREE_NS.Bone).isBone) bones[o.name] = o as THREE_NS.Bone;
        const mesh = o as THREE_NS.Mesh;
        if (mesh.isMesh && mesh.morphTargetDictionary) faces.push(mesh);
      });
      const setMorph = (name: string, v: number) => {
        for (const f of faces) {
          const i = f.morphTargetDictionary![name];
          if (i !== undefined) f.morphTargetInfluences![i] = v;
        }
      };

      // The model arrives with arms straight out; bring them down to his sides.
      model.updateMatrixWorld(true);
      const lower = (arm: string, fore: string, side: number) => {
        const a = bones[arm];
        const f = bones[fore];
        if (!a || !f) return;
        const pa = a.getWorldPosition(new THREE.Vector3());
        const pf = f.getWorldPosition(new THREE.Vector3());
        const from = pf.sub(pa).normalize();
        const to = new THREE.Vector3(side * 0.2, -1, 0.06).normalize();
        const turn = new THREE.Quaternion().setFromUnitVectors(from, to);
        const world = a.getWorldQuaternion(new THREE.Quaternion());
        const parent = a.parent!.getWorldQuaternion(new THREE.Quaternion());
        a.quaternion.copy(parent.invert().multiply(turn).multiply(world));
        a.updateMatrixWorld(true);
      };
      lower("LeftArm", "LeftForeArm", 1);
      lower("RightArm", "RightForeArm", -1);

      const head = bones.Head;
      const neck = bones.Neck;
      const chest = bones.Spine2;
      const eyes = [bones.LeftEye, bones.RightEye].filter(Boolean);
      const base = new Map<THREE_NS.Bone, THREE_NS.Quaternion>();
      for (const b of [head, neck, chest, ...eyes]) if (b) base.set(b, b.quaternion.clone());

      const resize = () => {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      resize();

      // Pointer, as -1..1 from the middle of this avatar.
      const aim = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        aim.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
        aim.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.3)) / (window.innerHeight / 2)));
      };
      if (follow && !calm) window.addEventListener("pointermove", onMove, { passive: true });

      const look = { x: 0, y: 0 };
      const mouth: Record<string, number> = Object.fromEntries(MOUTH_KEYS.map((k) => [k, 0]));
      let open = 0;
      let blinkAt = 1.5;
      let blink = 0;
      let last = 0;
      let t = 0;
      const e = new THREE.Euler();
      const q = new THREE.Quaternion();
      const turnBone = (b: THREE_NS.Bone | undefined, x: number, y: number, z = 0) => {
        if (!b) return;
        e.set(x, y, z);
        b.quaternion.copy(base.get(b)!).multiply(q.setFromEuler(e));
      };

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = last ? Math.max(0, Math.min(0.05, (now - last) / 1000)) : 0.016;
        last = now;
        t += dt;
        const k = 1 - Math.exp(-dt * 6);

        // Head and eyes ease toward the pointer, over a slow idle sway.
        look.x += (aim.x - look.x) * k;
        look.y += (aim.y - look.y) * k;
        const sway = calm ? 0 : 1;
        const talkNod = speakingRef.current && !calm ? Math.sin(t * 5.1) * 0.012 * (0.4 + open) : 0;
        turnBone(chest, Math.sin(t * 1.4) * 0.008 * sway, look.x * 0.06, 0);
        turnBone(neck, look.y * 0.07, look.x * 0.14, 0);
        turnBone(head, look.y * 0.12 + Math.sin(t * 0.7) * 0.012 * sway + talkNod, look.x * 0.2 + Math.sin(t * 0.43) * 0.02 * sway, Math.sin(t * 0.31) * 0.012 * sway);
        for (const eye of eyes) turnBone(eye, look.y * 0.16, look.x * 0.22, 0);

        // Blink.
        if (t > blinkAt) {
          blink = 1;
          blinkAt = t + 2.4 + Math.random() * 3;
        }
        blink = Math.max(0, blink - dt * 7);
        const lid = blink > 0.5 ? (1 - blink) * 2 : blink * 2;
        setMorph("eyeBlinkLeft", lid);
        setMorph("eyeBlinkRight", lid);

        // Mouth.
        const s = speech.get();
        const talking = speakingRef.current && s.active && !!s.text;
        const target = talking ? shapeAt(s.text!, s.pos + 0.6) : REST;
        const loud = talking ? Math.min(1, 0.25 + s.level * 1.15) : 0;
        open += (loud - open) * (1 - Math.exp(-dt * 18));
        const km = 1 - Math.exp(-dt * 22);
        for (const name of MOUTH_KEYS) {
          const want = (target[name] ?? 0) * open;
          mouth[name] += (want - mouth[name]) * km;
          setMorph(name, mouth[name]);
        }
        // A trace of a smile at rest, a little brow life while talking.
        setMorph("browInnerUp", talking ? 0.12 + open * 0.14 : 0.04);

        renderer.render(scene, camera);
      };

      const run = () => {
        cancelAnimationFrame(raf);
        if (visible && !document.hidden) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      };
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        run();
      });
      io.observe(host);
      document.addEventListener("visibilitychange", run);

      renderer.render(scene, camera);
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", run);
        window.removeEventListener("pointermove", onMove);
        renderer.dispose();
      };
      if (disposed) cleanup();
    };

    // Start loading only when he is about to be seen.
    const gate = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        gate.disconnect();
        start();
      },
      { rootMargin: "300px" },
    );
    gate.observe(host);

    return () => {
      disposed = true;
      gate.disconnect();
      cleanup();
    };
  }, [framing, follow]);

  return (
    <div ref={box} className={`overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={framing === "face" ? "/avatar/3d/face.webp" : "/avatar/3d/bust.webp"}
        alt="3D avatar of Ali Hassan"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ease-out"
        style={{ opacity: ready ? 0 : 1 }}
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 h-full w-full transition-opacity duration-500 ease-out"
        style={{ opacity: ready ? 1 : 0 }}
      />
    </div>
  );
}
