"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";
import { speech } from "../story/speech";
import talk from "../story/talk.json";

/**
 * Ali himself, in depth. His real portrait (a resting loop, and clips whose
 * lips match the recorded lines) is wrapped over a 3D relief of his head and
 * shoulders, so he turns toward the visitor's pointer like a sculpture would,
 * while every pixel stays a photograph of him.
 *
 * If WebGL is unavailable the same videos simply play flat.
 */

const CLIPS = talk as Record<string, string>;
const BASE = "/avatar/photo";
/** Video frame, in pixels. Depth and outline images match it. */
const VW = 516;
const VH = 800;

const VERT = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uAmp;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vec3 p = position + vec3(0.0, 0.0, (d - 0.5) * uAmp);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uMask;
  varying vec2 vUv;
  void main() {
    float a = texture2D(uMask, vUv).r;
    if (a < 0.02) discard;
    gl_FragColor = vec4(texture2D(uMap, vUv).rgb * a, a);
  }
`;

export default function AvatarPhoto({
  speaking,
  framing = "bust",
  aim,
  className = "",
}: {
  speaking: boolean;
  /** "face" zooms in on his head for small tiles. */
  framing?: "bust" | "face";
  /** Fix where he looks (-1..1 each way) instead of following the pointer. */
  aim?: { x: number; y: number };
  /** Must position the box (relative or absolute) and give it a size. */
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const idleRef = useRef<HTMLVideoElement>(null);
  const talkRef = useRef<HTMLVideoElement>(null);
  const speakingRef = useRef(speaking);
  const talkingRef = useRef(false);
  const [talking, setTalking] = useState(false);
  const [deep, setDeep] = useState(false);
  const fixedX = aim?.x;
  const fixedY = aim?.y;

  useEffect(() => {
    speakingRef.current = speaking;
  }, [speaking]);

  // Which clip is playing, kept in step with the audio.
  useEffect(() => {
    const v = talkRef.current;
    if (!v) return;
    let current: string | undefined;
    let hide = 0;
    const tick = () => {
      const s = speech.get();
      const want =
        speakingRef.current && s.active && s.text ? CLIPS[s.text] : undefined;
      if (want !== current) {
        current = want;
        window.clearTimeout(hide);
        if (want) {
          v.src = `${BASE}/${want}`;
          v.currentTime = Math.max(0, s.t ?? 0);
          v.play().catch(() => {});
          talkingRef.current = true;
          setTalking(true);
        } else {
          talkingRef.current = false;
          setTalking(false);
          hide = window.setTimeout(() => v.pause(), 220);
        }
      } else if (
        want &&
        s.t !== undefined &&
        v.readyState >= 2 &&
        Math.abs(v.currentTime - s.t) > 0.14
      ) {
        v.currentTime = s.t; // keep his lips on the words
      }
    };
    const id = window.setInterval(tick, 80);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(hide);
    };
  }, []);

  // The relief: his portrait as a surface with real depth.
  useEffect(() => {
    const box = boxRef.current;
    const cv = canvasRef.current;
    const idle = idleRef.current;
    const talkV = talkRef.current;
    if (!box || !cv || !idle || !talkV) return;
    let disposed = false;
    let cleanup = () => {};
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      const THREE: typeof THREE_NS = await import("three");
      if (disposed) return;
      let renderer: THREE_NS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: cv,
          alpha: true,
          antialias: true,
          premultipliedAlpha: true,
        });
      } catch {
        return;
      }
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // pass the photograph's colours straight through

      const loader = new THREE.TextureLoader();
      const [depth, mask, still] = await Promise.all(
        ["depth.png", "mask.png", "rest.webp"].map((f) =>
          loader.loadAsync(`${BASE}/${f}`),
        ),
      );
      if (disposed) return renderer.dispose();
      const idleTex = new THREE.VideoTexture(idle);
      const talkTex = new THREE.VideoTexture(talkV);
      for (const t of [depth, mask, still, idleTex, talkTex]) {
        t.colorSpace = THREE.NoColorSpace;
        t.minFilter = THREE.LinearFilter;
        t.generateMipmaps = false;
      }

      const aspect = VW / VH;
      const geo = new THREE.PlaneGeometry(aspect, 1, 150, 232);
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        premultipliedAlpha: true,
        uniforms: {
          uDepth: { value: depth },
          uMask: { value: mask },
          uMap: { value: still },
          uAmp: { value: 0.74 },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      // Turn about his neck, not the middle of the picture.
      const pivot = new THREE.Group();
      mesh.position.set(0, -0.06, -0.02);
      pivot.position.set(0, 0.06, 0.02);
      pivot.add(mesh);
      const scene = new THREE.Scene();
      scene.add(pivot);

      const FOV = 18;
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
      const fit = () => {
        const w = box.clientWidth;
        const h = box.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Cover the box with the portrait, then come in a little so turning never shows an edge.
        const zoom = framing === "face" ? 1.38 : 1.12;
        const tall = 1 / zoom;
        const wide = aspect / zoom / camera.aspect;
        const view = Math.min(tall, wide); // world height the camera must see
        const dist = view / 2 / Math.tan((FOV * Math.PI) / 360);
        const top = 0.5 - (framing === "face" ? 0.03 : 0.015); // keep his head toward the top
        camera.position.set(0, top - view / 2, dist + 0.2);
        camera.lookAt(0, top - view / 2, 0);
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(fit);
      ro.observe(box);
      fit();

      const target = { x: fixedX ?? 0, y: fixedY ?? 0 };
      const onMove = (e: PointerEvent) => {
        const r = box.getBoundingClientRect();
        target.x = Math.max(
          -1,
          Math.min(
            1,
            (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2),
          ),
        );
        target.y = Math.max(
          -1,
          Math.min(
            1,
            (e.clientY - (r.top + r.height * 0.35)) / (window.innerHeight / 2),
          ),
        );
      };
      const follow = fixedX === undefined && !calm;
      if (follow)
        window.addEventListener("pointermove", onMove, { passive: true });

      const look = { x: target.x, y: target.y };
      let raf = 0;
      let visible = false;
      let last = 0;
      let t = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = last
          ? Math.max(0, Math.min(0.05, (now - last) / 1000))
          : 0.016;
        last = now;
        t += dt;
        const k = 1 - Math.exp(-dt * 5);
        look.x += (target.x - look.x) * k;
        look.y += (target.y - look.y) * k;
        const sway = calm || fixedX !== undefined ? 0 : 1;
        pivot.rotation.y = look.x * 0.25 + Math.sin(t * 0.5) * 0.035 * sway;
        pivot.rotation.x = look.y * 0.13 + Math.sin(t * 0.37) * 0.012 * sway;
        pivot.position.z = 0.02 + Math.sin(t * 1.1) * 0.004 * sway; // breathing

        // Only use a video once it is really showing frames; until then, the still.
        const live = (v: HTMLVideoElement) =>
          v.readyState >= 3 && !v.paused && v.currentTime > 0.05;
        const src =
          talkingRef.current && live(talkV)
            ? talkTex
            : live(idle)
              ? idleTex
              : still;
        if (mat.uniforms.uMap.value !== src) mat.uniforms.uMap.value = src;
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
      io.observe(box);
      document.addEventListener("visibilitychange", run);
      renderer.render(scene, camera);
      setDeep(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", run);
        window.removeEventListener("pointermove", onMove);
        for (const tx of [depth, mask, still, idleTex, talkTex]) tx.dispose();
        geo.dispose();
        mat.dispose();
        renderer.dispose();
      };
      if (disposed) cleanup();
    };

    const gate = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        gate.disconnect();
        start().catch(() => {});
      },
      { rootMargin: "300px" },
    );
    gate.observe(box);
    return () => {
      disposed = true;
      gate.disconnect();
      cleanup();
    };
  }, [framing, fixedX, fixedY]);

  const zoom =
    framing === "face"
      ? { transform: "scale(1.3)", transformOrigin: "50% 18%" }
      : undefined;
  const layer = "absolute inset-0 h-full w-full object-cover object-top";

  return (
    <div ref={boxRef} className={`overflow-hidden ${className}`}>
      {/* The flat videos: the source for the relief, and what shows without WebGL. */}
      <div
        className="absolute inset-0"
        style={{ ...zoom, visibility: deep ? "hidden" : "visible" }}
      >
        <video
          ref={idleRef}
          src={`${BASE}/idle.mp4`}
          poster={`${BASE}/rest.webp`}
          muted
          loop
          autoPlay
          playsInline
          preload="auto"
          aria-label="Ali Hassan"
          className={layer}
        />
        <video
          ref={talkRef}
          muted
          playsInline
          preload="none"
          aria-hidden
          className={layer}
          style={{ opacity: talking ? 1 : 0 }}
        />
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 h-full w-full"
        style={{ visibility: deep ? "visible" : "hidden" }}
      />
    </div>
  );
}
