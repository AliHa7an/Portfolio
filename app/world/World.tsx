"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type * as THREE_NS from "three";
import { SKILL_GROUPS, whatsappLink } from "../story/content";
import { speak, unlockAudio } from "../story/speech";

/**
 * A walk through Ali's world. One continuous 3D scene sits behind the page;
 * scrolling moves a camera from stop to stop, and the things at each stop
 * react to the pointer. The words are ordinary HTML laid over the scene.
 *
 * The exhibits at the "what I build" stops are demonstrations drawn in code,
 * not screenshots of client work, and are labelled as demos.
 */

type V3 = [number, number, number];
/** Camera stops: where along the scroll (0..1), where the camera is, what it looks at. */
const STOPS: { id: string; p: number; pos: V3; look: V3 }[] = [
  { id: "arrival", p: 0.0, pos: [-0.75, 1.3, 3.9], look: [-0.25, 1.02, 0] },
  { id: "skills", p: 0.22, pos: [-9.6, 1.9, -2.6], look: [-9.6, 1.6, -10] },
  { id: "agents", p: 0.42, pos: [2.4, 1.9, -15.2], look: [2.4, 1.55, -22] },
  { id: "workflows", p: 0.58, pos: [9.6, 1.8, -22.6], look: [9.6, 1.35, -29] },
  { id: "web3d", p: 0.74, pos: [1.9, 1.9, -30.2], look: [1.9, 1.55, -36] },
  { id: "contact", p: 1.0, pos: [-0.75, 1.3, -42.1], look: [-0.25, 1.02, -46] },
];

const INK = 0x070a18;
const GLOW = 0xa9b8ff;

const smooth = (t: number) => t * t * (3 - 2 * t);

export default function World() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const track = trackRef.current;
    const root = rootRef.current;
    if (!cv || !track || !root) return;
    const words = new Map<string, HTMLElement>();
    root
      .querySelectorAll<HTMLElement>("[data-stop]")
      .forEach((el) => words.set(el.dataset.stop!, el));
    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const THREE: typeof THREE_NS = await import("three");
      await document.fonts.ready;
      if (disposed) return;

      const small = window.matchMedia("(max-width: 760px)").matches;
      const calm = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      let renderer: THREE_NS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: cv,
          antialias: !small,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2),
      );
      renderer.setClearColor(INK);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(INK, 0.045);
      const camera = new THREE.PerspectiveCamera(small ? 62 : 46, 1, 0.1, 120);

      scene.add(new THREE.AmbientLight(0x8fa0ff, 0.9));
      const sun = new THREE.DirectionalLight(0xffffff, 1.6);
      sun.position.set(4, 9, 6);
      scene.add(sun);

      const disposables: { dispose: () => void }[] = [];
      const keep = <T extends { dispose: () => void }>(x: T) => {
        disposables.push(x);
        return x;
      };

      // ---- ground: a dark floor with a faint grid running to the horizon
      const grid = new THREE.GridHelper(240, 160, 0x2b3a8f, 0x151c44);
      grid.position.set(0, 0, -22);
      (grid.material as THREE_NS.Material).transparent = true;
      (grid.material as THREE_NS.Material).opacity = 0.55;
      scene.add(grid);

      // ---- drifting dust, so depth is felt while the camera moves
      const dustN = small ? 500 : 1400;
      const dustPos = new Float32Array(dustN * 3);
      for (let i = 0; i < dustN; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 60;
        dustPos[i * 3 + 1] = Math.random() * 9 + 0.2;
        dustPos[i * 3 + 2] = 8 - Math.random() * 62;
      }
      const dustGeo = keep(new THREE.BufferGeometry());
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      const dustMat = keep(
        new THREE.PointsMaterial({
          color: GLOW,
          size: 0.045,
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
        }),
      );
      const dust = new THREE.Points(dustGeo, dustMat);
      scene.add(dust);

      // ---- helpers
      const textTexture = (
        draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
        w: number,
        h: number,
      ) => {
        const el = document.createElement("canvas");
        el.width = w;
        el.height = h;
        draw(el.getContext("2d")!, w, h);
        const t = keep(new THREE.CanvasTexture(el));
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      };
      const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif';
      const TEXT = '"Instrument Sans Variable", system-ui, sans-serif';

      /** A lit ring on the floor that marks a stop. */
      const platform = (x: number, z: number, r: number) => {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(
          keep(new THREE.RingGeometry(r * 0.94, r, 96)),
          keep(
            new THREE.MeshBasicMaterial({
              color: GLOW,
              transparent: true,
              opacity: 0.9,
              side: THREE.DoubleSide,
            }),
          ),
        );
        const disc = new THREE.Mesh(
          keep(new THREE.CircleGeometry(r * 0.94, 96)),
          keep(
            new THREE.MeshBasicMaterial({
              color: 0x1b2456,
              transparent: true,
              opacity: 0.75,
            }),
          ),
        );
        ring.rotation.x = disc.rotation.x = -Math.PI / 2;
        ring.position.y = 0.012;
        disc.position.y = 0.008;
        g.add(disc, ring);
        g.position.set(x, 0, z);
        scene.add(g);
        return ring;
      };

      // ---- Ali: a standing cut-out that always faces the camera
      const loader = new THREE.TextureLoader();
      const people: THREE_NS.Mesh[] = [];
      const ali = (pose: string, x: number, z: number, height = 1.86) => {
        const tex = keep(loader.load(`/world/ali-${pose}.webp`));
        tex.colorSpace = THREE.SRGBColorSpace;
        const w = height * 0.6;
        const m = new THREE.Mesh(
          keep(new THREE.PlaneGeometry(w, height)),
          keep(
            new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              alphaTest: 0.04,
              fog: false,
            }),
          ),
        );
        m.position.set(x, height / 2 - height * 0.026, z);
        scene.add(m);
        people.push(m);
        return m;
      };

      // ---- stop 1: arrival
      platform(0.9, 0, 1.25);
      ali("wave", 0.9, 0);

      // ---- stop 2: skills, a curved wall of glass panels he presents
      platform(-9, -10, 2.4);
      ali("present", -6.75, -7.1);
      const panels: {
        mesh: THREE_NS.Mesh;
        home: THREE_NS.Vector3;
        out: THREE_NS.Vector3;
        say: string;
        k: number;
      }[] = [];
      SKILL_GROUPS.forEach((g, i) => {
        const tex = textTexture(
          (c, w, h) => {
            c.fillStyle = "rgba(18,24,60,0.92)";
            c.beginPath();
            c.roundRect(4, 4, w - 8, h - 8, 28);
            c.fill();
            c.strokeStyle = "rgba(169,184,255,0.55)";
            c.lineWidth = 3;
            c.stroke();
            c.fillStyle = "#f4f5f8";
            c.font = `700 46px ${DISPLAY}`;
            c.fillText(g.label, 36, 78);
            c.fillStyle = "#a9b8ff";
            c.fillRect(36, 98, 64, 5);
            c.fillStyle = "#c9cfe6";
            c.font = `500 27px ${TEXT}`;
            let y = 150;
            let line = "";
            for (const item of g.items) {
              const next = line ? `${line}  ·  ${item}` : item;
              if (c.measureText(next).width > w - 72 && line) {
                c.fillText(line, 36, y);
                y += 40;
                line = item;
              } else line = next;
              if (y > h - 30) break;
            }
            if (line && y <= h - 30) c.fillText(line, 36, y);
          },
          640,
          360,
        );
        const cols = 5;
        const row = i < cols ? 0 : 1;
        const col = row === 0 ? i : i - cols;
        const count = row === 0 ? cols : SKILL_GROUPS.length - cols;
        const a = ((col - (count - 1) / 2) *
          0.42 *
          (row === 0 ? 1 : 1.05)) as number;
        const R = 6.2;
        const home = new THREE.Vector3(
          -9 + Math.sin(a) * R,
          row === 0 ? 2.55 : 1.2,
          -10 + 3.2 - Math.cos(a) * R,
        );
        const mesh = new THREE.Mesh(
          keep(new THREE.PlaneGeometry(2.3, 1.29)),
          keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true })),
        );
        mesh.position.copy(home);
        mesh.lookAt(-9, home.y, -10 + 5.5);
        const out = home
          .clone()
          .add(
            new THREE.Vector3(-9 - home.x, 0, -10 + 5.5 - home.z)
              .normalize()
              .multiplyScalar(0.7),
          );
        scene.add(mesh);
        panels.push({ mesh, home, out, say: g.say, k: 0 });
      });

      // ---- labels that float beside exhibit parts
      const label = (text: string, size = 0.42) => {
        const tex = textTexture(
          (c, w, h) => {
            c.font = `600 44px ${TEXT}`;
            c.fillStyle = "#f4f5f8";
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.fillText(text, w / 2, h / 2);
          },
          384,
          96,
        );
        const s = new THREE.Sprite(
          keep(
            new THREE.SpriteMaterial({
              map: tex,
              transparent: true,
              depthWrite: false,
            }),
          ),
        );
        s.scale.set(size * 4, size, 1);
        return s;
      };
      const node = (color: number, r: number) =>
        new THREE.Mesh(
          keep(new THREE.SphereGeometry(r, 32, 20)),
          keep(
            new THREE.MeshStandardMaterial({
              color,
              emissive: color,
              emissiveIntensity: 0.55,
              roughness: 0.35,
            }),
          ),
        );
      const lineMat = keep(
        new THREE.LineBasicMaterial({
          color: 0x5f73d9,
          transparent: true,
          opacity: 0.8,
        }),
      );
      const pulseGeo = keep(new THREE.SphereGeometry(0.07, 12, 8));
      const pulseMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));

      // ---- stop 3: an AI agent, as a living diagram
      platform(4.2, -22, 2.1);
      const agent = new THREE.Group();
      agent.position.set(4.2, 0, -22);
      scene.add(agent);
      const A: Record<string, THREE_NS.Vector3> = {
        user: new THREE.Vector3(-2.5, 1.6, 0.4),
        agent: new THREE.Vector3(0, 1.75, 0),
        search: new THREE.Vector3(1.9, 2.9, -0.5),
        data: new THREE.Vector3(2.5, 1.9, -0.2),
        api: new THREE.Vector3(2.3, 0.95, 0.1),
        answer: new THREE.Vector3(-1.2, 0.65, 0.9),
      };
      const names: Record<string, string> = {
        user: "Request",
        agent: "Agent",
        search: "Search",
        data: "Database",
        api: "APIs",
        answer: "Answer",
      };
      const core = node(GLOW, 0.42);
      for (const [key, p] of Object.entries(A)) {
        const n =
          key === "agent"
            ? core
            : node(
                key === "user" || key === "answer" ? 0xf4f5f8 : 0x6f86ff,
                0.2,
              );
        n.position.copy(p);
        agent.add(n);
        const l = label(names[key]);
        l.position
          .copy(p)
          .add(new THREE.Vector3(0, key === "agent" ? 0.72 : 0.42, 0));
        agent.add(l);
      }
      const edges: [string, string][] = [
        ["user", "agent"],
        ["agent", "search"],
        ["search", "agent"],
        ["agent", "data"],
        ["data", "agent"],
        ["agent", "api"],
        ["api", "agent"],
        ["agent", "answer"],
      ];
      for (const [a, b] of [
        ["user", "agent"],
        ["agent", "search"],
        ["agent", "data"],
        ["agent", "api"],
        ["agent", "answer"],
      ]) {
        agent.add(
          new THREE.Line(
            keep(new THREE.BufferGeometry().setFromPoints([A[a], A[b]])),
            lineMat,
          ),
        );
      }
      const agentPulse = new THREE.Mesh(pulseGeo, pulseMat);
      agent.add(agentPulse);

      // ---- stop 4: an automated workflow, a token passing through steps
      platform(11.2, -29, 2.1);
      const flow = new THREE.Group();
      flow.position.set(11.2, 0, -29);
      scene.add(flow);
      const steps = ["Trigger", "Read", "Decide", "Act", "Report"];
      const boxes: THREE_NS.Mesh[] = [];
      steps.forEach((s, i) => {
        const x = (i - (steps.length - 1) / 2) * 1.25;
        const y = 1.55 + Math.sin(i * 1.3) * 0.28;
        const box = new THREE.Mesh(
          keep(new THREE.BoxGeometry(0.86, 0.5, 0.34)),
          keep(
            new THREE.MeshStandardMaterial({
              color: 0x1d2869,
              emissive: GLOW,
              emissiveIntensity: 0.05,
              roughness: 0.4,
            }),
          ),
        );
        box.position.set(x, y, 0);
        flow.add(box);
        boxes.push(box);
        const l = label(s, 0.36);
        l.position.set(x, y + 0.52, 0);
        flow.add(l);
      });
      flow.add(
        new THREE.Line(
          keep(
            new THREE.BufferGeometry().setFromPoints(
              boxes.map((b) => b.position),
            ),
          ),
          lineMat,
        ),
      );
      const token = new THREE.Mesh(
        keep(new THREE.SphereGeometry(0.11, 16, 12)),
        pulseMat,
      );
      flow.add(token);

      // ---- stop 5: 3D for the web, a shape that turns to follow the pointer
      platform(3.6, -36, 2.1);
      const knot = new THREE.Mesh(
        keep(new THREE.TorusKnotGeometry(0.72, 0.21, 180, 24)),
        keep(
          new THREE.MeshStandardMaterial({
            color: 0x6f86ff,
            emissive: 0x1d2869,
            roughness: 0.22,
            metalness: 0.55,
          }),
        ),
      );
      const cage = new THREE.Mesh(
        keep(new THREE.IcosahedronGeometry(1.5, 1)),
        keep(
          new THREE.MeshBasicMaterial({
            color: GLOW,
            wireframe: true,
            transparent: true,
            opacity: 0.35,
          }),
        ),
      );
      const web = new THREE.Group();
      web.add(knot, cage);
      web.position.set(3.6, 1.75, -36);
      scene.add(web);
      const webLight = new THREE.PointLight(0xffffff, 14, 9);
      webLight.position.set(3.6, 3.4, -33.6);
      scene.add(webLight);

      // ---- stop 6: contact
      platform(0.9, -46, 1.25);
      ali("chest", 0.9, -46);

      // ---- interaction
      const pointer = new THREE.Vector2(0, 0);
      const ndc = new THREE.Vector2(9, 9);
      const onMove = (e: PointerEvent) => {
        pointer.set(
          (e.clientX / window.innerWidth) * 2 - 1,
          (e.clientY / window.innerHeight) * 2 - 1,
        );
        ndc.set(pointer.x, -pointer.y);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      const ray = new THREE.Raycaster();
      let hovered: (typeof panels)[number] | null = null;
      const onClick = () => {
        if (!hovered) return;
        unlockAudio();
        speak(hovered.say);
      };
      window.addEventListener("click", onClick);

      const fit = () => {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      };
      window.addEventListener("resize", fit);
      fit();

      // ?p=0.42 opens the walk at that point (used to check each stop).
      const pinned = Number(
        new URLSearchParams(location.search).get("p") ?? NaN,
      );
      const progress = () => {
        if (!Number.isNaN(pinned)) return Math.max(0, Math.min(1, pinned));
        const r = track.getBoundingClientRect();
        const span = r.height - window.innerHeight;
        return span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0;
      };

      // On a phone the frame is tall and narrow: stand further back and centre him.
      const stops = small
        ? STOPS.map((s) => {
            const person = s.id === "arrival" || s.id === "contact";
            const back = person ? 1.9 : 3.4;
            return {
              ...s,
              pos: [
                person ? 0.9 : s.pos[0],
                s.pos[1] + 0.25,
                s.pos[2] + back,
              ] as V3,
              look: [
                person ? 0.9 : s.look[0],
                person ? 0.72 : s.look[1] - 0.55,
                s.look[2],
              ] as V3,
            };
          })
        : STOPS;

      const pos = new THREE.Vector3();
      const look = new THREE.Vector3();
      const a3 = new THREE.Vector3();
      const b3 = new THREE.Vector3();
      const drift = new THREE.Vector2();
      let p = progress();
      let raf = 0;
      let last = 0;
      let t = 0;

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = last
          ? Math.max(0, Math.min(0.05, (now - last) / 1000))
          : 0.016;
        last = now;
        t += dt;

        // camera: ease along the stops as the page scrolls, with a little pointer drift
        p += (progress() - p) * (1 - Math.exp(-dt * (calm ? 30 : 5)));
        let i = 0;
        while (i < stops.length - 2 && p > stops[i + 1].p) i++;
        const s0 = stops[i];
        const s1 = stops[i + 1];
        const u = smooth(Math.max(0, Math.min(1, (p - s0.p) / (s1.p - s0.p))));
        pos.lerpVectors(a3.fromArray(s0.pos), b3.fromArray(s1.pos), u);
        look.lerpVectors(a3.fromArray(s0.look), b3.fromArray(s1.look), u);
        pos.y += Math.sin(u * Math.PI) * 1.1; // rise a little between stops
        if (!calm) drift.lerp(pointer, 1 - Math.exp(-dt * 3));
        camera.position.set(
          pos.x + drift.x * 0.35,
          pos.y - drift.y * 0.2,
          pos.z,
        );
        camera.lookAt(look.x + drift.x * 0.15, look.y, look.z);

        // Ali faces the camera and breathes
        for (const m of people) {
          m.rotation.y = Math.atan2(
            camera.position.x - m.position.x,
            camera.position.z - m.position.z,
          );
          m.scale.y = 1 + Math.sin(t * 1.4) * 0.004;
        }

        // skill panels come forward under the pointer
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(
          panels.map((q) => q.mesh),
          false,
        )[0];
        hovered = hit
          ? (panels.find((q) => q.mesh === hit.object) ?? null)
          : null;
        cv.style.cursor = hovered ? "pointer" : "";
        for (const q of panels) {
          q.k += ((q === hovered ? 1 : 0) - q.k) * (1 - Math.exp(-dt * 9));
          q.mesh.position.lerpVectors(q.home, q.out, q.k);
          q.mesh.position.y += Math.sin(t * 0.8 + q.home.x) * 0.035;
          q.mesh.scale.setScalar(1 + q.k * 0.14);
        }

        // the agent: a pulse runs request -> agent -> tools -> answer
        const leg = (t * 0.9) % edges.length;
        const [from, to] = edges[Math.floor(leg)];
        agentPulse.position.lerpVectors(A[from], A[to], smooth(leg % 1));
        core.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
        agent.rotation.y = Math.sin(t * 0.3) * 0.18;

        // the workflow: a token lights each step as it passes
        const along = (t * 0.7) % (boxes.length + 0.6);
        const bi = Math.min(boxes.length - 1, Math.floor(along));
        const bn = Math.min(boxes.length - 1, bi + 1);
        token.position.lerpVectors(
          boxes[bi].position,
          boxes[bn].position,
          smooth(Math.min(1, along % 1)),
        );
        token.position.z = 0.3;
        boxes.forEach((b, k) => {
          const near = Math.max(0, 1 - Math.abs(along - k));
          (b.material as THREE_NS.MeshStandardMaterial).emissiveIntensity =
            0.05 + near * 0.85;
          b.scale.setScalar(1 + near * 0.12);
        });

        // the 3D shape turns toward the pointer
        knot.rotation.x += dt * 0.35;
        knot.rotation.y += dt * 0.5;
        cage.rotation.y -= dt * 0.12;
        web.rotation.y +=
          (drift.x * 0.9 - web.rotation.y) * (1 - Math.exp(-dt * 4));
        web.rotation.x +=
          (drift.y * 0.5 - web.rotation.x) * (1 - Math.exp(-dt * 4));

        dust.position.y = Math.sin(t * 0.2) * 0.25;

        // words: each stop's text shows while the camera is near it
        for (const s of STOPS) {
          const el = words.get(s.id);
          if (!el) continue;
          const d = Math.abs(p - s.p);
          const o = Math.max(0, Math.min(1, 1 - (d - 0.035) / 0.05));
          el.style.opacity = String(o);
          el.style.transform = `translateY(${(1 - o) * 18}px)`;
          el.style.pointerEvents = o > 0.6 ? "auto" : "none";
        }
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;

        renderer.render(scene, camera);
      };
      const run = () => {
        cancelAnimationFrame(raf);
        if (!document.hidden) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      };
      document.addEventListener("visibilitychange", run);
      run();

      cleanup = () => {
        cancelAnimationFrame(raf);
        document.removeEventListener("visibilitychange", run);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("click", onClick);
        window.removeEventListener("resize", fit);
        for (const d of disposables) d.dispose();
        grid.geometry.dispose();
        (grid.material as THREE_NS.Material).dispose();
        renderer.dispose();
      };
      if (disposed) cleanup();
    };

    start().catch(() => {});
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  const panel =
    "pointer-events-none fixed inset-x-5 bottom-8 z-10 max-w-xl opacity-0 transition-none [text-shadow:0_2px_18px_rgba(7,10,24,0.9)] sm:bottom-16 sm:left-[6vw] sm:right-auto";

  return (
    <div ref={rootRef} className="dark relative bg-[#070a18] text-[#f4f5f8]">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 h-full w-full"
        aria-hidden
      />
      <div
        className="fixed inset-x-0 top-0 z-20 h-[3px] origin-left bg-[#a9b8ff]"
        ref={barRef}
        style={{ transform: "scaleX(0)" }}
      />

      <section data-stop="arrival" className={panel} style={{ opacity: 1 }}>
        <p className="mb-4 text-lg text-[#c9cfe6]">
          Ali Hassan, senior full stack and AI engineer
        </p>
        <h1 className="display text-4xl leading-[0.95] sm:text-7xl">
          I build the product, the backend it runs on, and the AI inside it.
        </h1>
        <p className="mt-6 text-lg text-[#c9cfe6]">
          Scroll to walk through my work.
        </p>
      </section>

      <section data-stop="skills" className={panel}>
        <h2 className="display text-4xl sm:text-6xl">What I work with</h2>
        <p className="mt-4 text-lg text-[#c9cfe6]">
          Point at a panel to bring it forward. Click one and I&apos;ll tell you
          about it.
        </p>
      </section>

      <section data-stop="agents" className={panel}>
        <p className="mb-3 text-base text-[#a9b8ff]">Demo</p>
        <h2 className="display text-4xl sm:text-6xl">AI agents</h2>
        <p className="mt-4 text-lg text-[#c9cfe6]">
          One request comes in. The agent decides which tools to use, searches,
          reads data, calls APIs, and returns one answer. I build these for
          sales, support and operations, including chatbots, WhatsApp bots and
          voice bots.
        </p>
      </section>

      <section data-stop="workflows" className={panel}>
        <p className="mb-3 text-base text-[#a9b8ff]">Demo</p>
        <h2 className="display text-4xl sm:text-6xl">AI workflows</h2>
        <p className="mt-4 text-lg text-[#c9cfe6]">
          Work that runs itself: something triggers it, the AI reads and
          decides, the system acts and reports back. No manual steps in between.
        </p>
      </section>

      <section data-stop="web3d" className={panel}>
        <p className="mb-3 text-base text-[#a9b8ff]">Demo</p>
        <h2 className="display text-4xl sm:text-6xl">3D and interactive web</h2>
        <p className="mt-4 text-lg text-[#c9cfe6]">
          Move your pointer: the shape follows you. This whole page is the
          sample, one scene drawn live in your browser.
        </p>
      </section>

      <section data-stop="contact" className={panel}>
        <h2 className="display text-4xl sm:text-6xl">
          Have a role or a product in mind?
        </h2>
        <p className="mt-4 text-lg text-[#c9cfe6]">
          Write to me. Email gets the fastest reply.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-primary" href="mailto:alihexan@gmail.com">
            alihexan@gmail.com
          </a>
          <a
            className="btn btn-quiet"
            href={whatsappLink(
              "Hi Ali, I saw your portfolio and would like to talk.",
            )}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
          <Link className="btn btn-quiet" href="/">
            See the full site
          </Link>
        </div>
      </section>

      {/* The scroll track: its height is the length of the walk. */}
      <div ref={trackRef} style={{ height: "640vh" }} aria-hidden />
    </div>
  );
}
