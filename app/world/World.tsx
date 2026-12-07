"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type * as THREE_NS from "three";
import { jobs } from "../components/Experience";
import { projects } from "../components/Projects";
import { SoundToggle, useSound } from "../components/SoundProvider";
import { GUIDE_LINES, SKILL_GROUPS, whatsappLink } from "../story/content";
import { speech } from "../story/speech";
import headsJson from "./heads.json";
import talkJson from "./talk.json";

/**
 * The home page: a walk through Ali's work. One continuous 3D scene sits
 * behind the page; scrolling moves a camera from stop to stop along a curved
 * path, and the things at each stop react to the pointer. The words are
 * ordinary HTML laid over the scene.
 *
 * The look is a private gallery at night: onyx floor, smoked glass, ivory
 * type and champagne metal. The three "what I build" exhibits are drawn in
 * code and labelled as demos; the experience and work stops carry his real
 * companies and products.
 */

type V3 = [number, number, number];
type Stop = {
  id: string;
  label: string;
  p: number;
  pos: V3;
  look: V3;
  person?: boolean;
};

/** Camera stops: where along the scroll (0..1), where the camera is, what it looks at. */
const STOPS: Stop[] = [
  {
    id: "arrival",
    label: "Welcome",
    p: 0.0,
    pos: [-0.75, 1.3, 3.9],
    look: [-0.25, 1.02, 0],
    person: true,
  },
  {
    id: "skills",
    label: "Skills",
    p: 0.12,
    pos: [-9.6, 1.9, -2.6],
    look: [-9.6, 1.6, -10],
  },
  {
    id: "agents",
    label: "AI agents",
    p: 0.24,
    pos: [2.4, 1.9, -15.2],
    look: [2.4, 1.55, -22],
  },
  {
    id: "workflows",
    label: "AI workflows",
    p: 0.36,
    pos: [9.6, 1.8, -22.6],
    look: [9.6, 1.35, -29],
  },
  {
    id: "web3d",
    label: "3D web",
    p: 0.48,
    pos: [1.9, 1.9, -30.2],
    look: [1.9, 1.55, -36],
  },
  {
    id: "services",
    label: "Services",
    p: 0.6,
    pos: [-7.3, 1.75, -39.6],
    look: [-7.3, 1.5, -46],
  },
  {
    id: "experience",
    label: "Experience",
    p: 0.73,
    pos: [2.2, 1.9, -50.6],
    look: [6.6, 1.5, -58.4],
  },
  {
    id: "work",
    label: "Work",
    p: 0.87,
    pos: [-4.9, 1.95, -61.4],
    look: [-4.9, 1.65, -70],
  },
  {
    id: "contact",
    label: "Contact",
    p: 1.0,
    pos: [-0.75, 1.3, -78.1],
    look: [-0.25, 1.02, -82],
    person: true,
  },
];
const NAV = ["skills", "services", "experience", "work", "contact"];

const INK = 0x0b0a09;
const GOLD = 0xc9a86a;
const IVORY = 0xf3ede2;
const SERIF = '"Cormorant Garamond", Georgia, serif';
const TEXT = '"Instrument Sans Variable", system-ui, sans-serif';

/** Where each pose's head sits in its picture (0..1), and the lip-matched clips for spoken lines. */
const HEADS = headsJson as Record<
  string,
  { x: number; y: number; w: number; h: number }
>;
const TALK = talkJson as Record<
  string,
  { who: string; pose: string; src: string }
>;
/** Lines he says by himself on reaching a stop, when voice is on. */
const NARRATE: Record<string, string> = {
  skills: GUIDE_LINES.skills,
  contact: GUIDE_LINES.contact,
};

/** The three ways to hire him, shown as plaques in the scene and as cards on a phone. */
const OFFERS = [
  {
    title: "Websites and online stores",
    price: "$120",
    note: "fixed price, unlimited revisions",
    body: "Portfolio and business sites, Shopify and WooCommerce stores. I keep revising until you are happy.",
    msg: "Hi Ali, I'd like a website or store for $120. Here is what I need:",
  },
  {
    title: "AI agents and bots",
    price: "Quoted",
    note: "per project, before any work starts",
    body: "Chatbots, WhatsApp bots, voice bots and agentic workflows built around your business.",
    msg: "Hi Ali, I'd like an AI agent or bot. Here is what it should do:",
  },
  {
    title: "Consultation call",
    price: "$5",
    note: "per 10 minutes",
    body: "Talk through architecture, design or a problem you are stuck on, one to one.",
    msg: "Hi Ali, I'd like to book a consultation call ($5 per 10 minutes). The topic is:",
  },
];

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** Arm joints per pose, in pixels of the 720x1200 cut-out: the forearm turns about `pivot`. */
const RIG: Record<
  string,
  { pivot: [number, number]; tip: [number, number]; r: number; amp: number }[]
> = {
  wave: [{ pivot: [175, 335], tip: [235, 110], r: 62, amp: 0.13 }],
  show: [
    { pivot: [290, 420], tip: [140, 380], r: 58, amp: 0.085 },
    { pivot: [500, 440], tip: [300, 395], r: 52, amp: 0.022 },
  ],
  chest: [],
};
/** The room's air and horizon glow, stop by stop: onyx, emerald, aubergine, cognac, oxblood. */
const AIR = [
  0x0b0a09, 0x0a1411, 0x140d17, 0x180f0a, 0x0d0c0b, 0x180a0d, 0x0a1310,
  0x130d16, 0x0b0a09,
];
const GLOW = [
  0xc9a86a, 0x9dbb9a, 0xc79ad0, 0xe0a060, 0xd8cdb8, 0xd98a8a, 0x9dbb9a,
  0xc7a0d6, 0xc9a86a,
];

export default function World() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);

  const { say } = useSound();
  const sayRef = useRef(say);
  useEffect(() => {
    sayRef.current = say;
  }, [say]);

  useEffect(() => {
    const cv = canvasRef.current;
    const track = trackRef.current;
    const root = rootRef.current;
    const veil = veilRef.current;
    const bar = barRef.current;
    if (!cv || !track || !root) return;
    const words = new Map<string, HTMLElement>();
    root
      .querySelectorAll<HTMLElement>("[data-stop]")
      .forEach((el) => words.set(el.dataset.stop!, el));
    const dots = new Map<string, HTMLElement>();
    root
      .querySelectorAll<HTMLElement>("[data-dot]")
      .forEach((el) => dots.set(el.dataset.dot!, el));
    const lift = () => {
      if (veil) veil.style.opacity = "0";
    };
    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const [THREE, { RoomEnvironment }] = await Promise.all([
        import("three") as Promise<typeof THREE_NS>,
        import("three/examples/jsm/environments/RoomEnvironment.js"),
      ]);
      await Promise.all([
        document.fonts.load(`600 40px ${SERIF}`),
        document.fonts.load(`500 28px ${TEXT}`),
        document.fonts.ready,
      ]).catch(() => {});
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
        lift();
        return;
      }
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2),
      );
      renderer.setClearColor(INK);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(INK, 0.05);
      const camera = new THREE.PerspectiveCamera(small ? 76 : 44, 1, 0.1, 140);

      const disposables: { dispose: () => void }[] = [];
      const keep = <T extends { dispose: () => void }>(x: T) => {
        disposables.push(x);
        return x;
      };

      // Soft studio reflections, so metal reads as metal.
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = keep(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
      pmrem.dispose();
      scene.environment = env;
      scene.environmentIntensity = 0.55;
      scene.add(new THREE.AmbientLight(0xfff1dc, 0.35));
      const key = new THREE.DirectionalLight(0xffe7c4, 1.5);
      key.position.set(5, 9, 6);
      scene.add(key);

      // ---- materials
      const gold = keep(
        new THREE.MeshStandardMaterial({
          color: GOLD,
          metalness: 1,
          roughness: 0.22,
        }),
      );
      const goldLine = keep(
        new THREE.LineBasicMaterial({
          color: GOLD,
          transparent: true,
          opacity: 0.55,
        }),
      );
      const goldFlat = keep(
        new THREE.MeshBasicMaterial({ color: GOLD, side: THREE.DoubleSide }),
      );
      const stone = keep(
        new THREE.MeshStandardMaterial({
          color: 0x15120f,
          metalness: 0.7,
          roughness: 0.3,
        }),
      );
      const ivory = keep(
        new THREE.MeshStandardMaterial({
          color: IVORY,
          roughness: 0.35,
          metalness: 0.1,
        }),
      );
      const light = keep(new THREE.MeshBasicMaterial({ color: 0xfff6e2 }));

      // ---- the floor: polished onyx that catches the room
      const floor = new THREE.Mesh(
        keep(new THREE.PlaneGeometry(400, 400)),
        keep(
          new THREE.MeshStandardMaterial({
            color: 0x0c0b0a,
            metalness: 0.9,
            roughness: 0.34,
          }),
        ),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, 0, -40);
      scene.add(floor);

      // ---- a thin inlaid line that runs from stop to stop
      const centres: V3[] = [
        [0.9, 0, 0],
        [-9, 0, -10],
        [4.2, 0, -22],
        [11.2, 0, -29],
        [3.6, 0, -36],
        [-5, 0, -46],
        [6.6, 0, -58.4],
        [-4, 0, -70],
        [0.9, 0, -82],
      ];
      const walk = new THREE.CatmullRomCurve3(
        centres.map((c) => new THREE.Vector3(c[0], 0.006, c[2])),
        false,
        "centripetal",
      );
      scene.add(
        new THREE.Line(
          keep(new THREE.BufferGeometry().setFromPoints(walk.getPoints(400))),
          goldLine,
        ),
      );

      // ---- motes in the air, so depth is felt while the camera moves
      const dustN = small ? 380 : 1100;
      const dustPos = new Float32Array(dustN * 3);
      for (let i = 0; i < dustN; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 60;
        dustPos[i * 3 + 1] = Math.random() * 8 + 0.3;
        dustPos[i * 3 + 2] = 8 - Math.random() * 98;
      }
      const dustGeo = keep(new THREE.BufferGeometry());
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      const dust = new THREE.Points(
        dustGeo,
        keep(
          new THREE.PointsMaterial({
            color: 0xe6cf9a,
            size: 0.035,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
          }),
        ),
      );
      scene.add(dust);

      // ---- helpers
      const paint = (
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
        t.anisotropy = 8;
        return t;
      };
      /** Smoked glass with a hairline champagne edge. */
      const glass = (
        c: CanvasRenderingContext2D,
        w: number,
        h: number,
        r = 22,
      ) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "rgba(34,29,23,0.96)");
        g.addColorStop(1, "rgba(17,14,11,0.96)");
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(3, 3, w - 6, h - 6, r);
        c.fill();
        c.strokeStyle = "rgba(201,168,106,0.75)";
        c.lineWidth = 2;
        c.stroke();
      };
      const wrap = (
        c: CanvasRenderingContext2D,
        text: string,
        x: number,
        y: number,
        max: number,
        lh: number,
        lines = 9,
      ) => {
        let line = "";
        let n = 0;
        for (const word of text.split(" ")) {
          const next = line ? `${line} ${word}` : word;
          if (c.measureText(next).width > max && line) {
            c.fillText(line, x, y);
            y += lh;
            line = word;
            if (++n >= lines - 1) break;
          } else line = next;
        }
        c.fillText(line, x, y);
        return y + lh;
      };
      const plaque = (tex: THREE_NS.Texture, w: number, h: number) =>
        new THREE.Mesh(
          keep(new THREE.PlaneGeometry(w, h)),
          keep(
            new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              toneMapped: false,
            }),
          ),
        );

      /** A low onyx plinth with a champagne rim that marks a stop. */
      const platform = (x: number, z: number, r: number) => {
        const disc = new THREE.Mesh(
          keep(new THREE.CylinderGeometry(r, r, 0.05, 96)),
          stone,
        );
        disc.position.set(x, 0.025, z);
        const rim = new THREE.Mesh(
          keep(new THREE.RingGeometry(r * 0.985, r, 128)),
          goldFlat,
        );
        rim.rotation.x = -Math.PI / 2;
        rim.position.set(x, 0.052, z);
        const inner = new THREE.Mesh(
          keep(new THREE.RingGeometry(r * 0.78, r * 0.785, 128)),
          goldFlat,
        );
        inner.rotation.x = -Math.PI / 2;
        inner.position.set(x, 0.052, z);
        scene.add(disc, rim, inner);
      };

      // ---- Ali: a standing cut-out that faces the camera, with a faint reflection in the floor
      const loader = new THREE.TextureLoader();
      type Person = {
        id: string;
        m: THREE_NS.Mesh;
        r: THREE_NS.Mesh;
        head: THREE_NS.Mesh | null;
        video: HTMLVideoElement | null;
        src: string;
        geo: THREE_NS.PlaneGeometry;
        px: Float32Array;
        py: Float32Array;
        w: Float32Array[];
        rig: (typeof RIG)[string];
        headX: number;
        width: number;
        height: number;
        talk: number;
      };
      const people: Person[] = [];
      const ali = (
        id: string,
        pose: string,
        x: number,
        z: number,
        height = 1.86,
      ) => {
        const tex = keep(loader.load(`/world/ali-${pose}.webp`));
        tex.colorSpace = THREE.SRGBColorSpace;
        const width = height * 0.6;
        const geo = keep(new THREE.PlaneGeometry(width, height, 36, 60));
        // every point of the cut-out, in picture pixels, and how much each arm joint moves it
        const P = geo.attributes.position;
        const px = new Float32Array(P.count);
        const py = new Float32Array(P.count);
        for (let i = 0; i < P.count; i++) {
          px[i] = (P.getX(i) / width + 0.5) * 720;
          py[i] = (0.5 - P.getY(i) / height) * 1200;
        }
        const rig = RIG[pose] ?? [];
        const ramp = (a: number, b: number, v: number) => {
          const k = clamp01((v - a) / (b - a));
          return k * k * (3 - 2 * k);
        };
        const w = rig.map((j) => {
          const out = new Float32Array(P.count);
          const dx = j.tip[0] - j.pivot[0];
          const dy = j.tip[1] - j.pivot[1];
          const L = dx * dx + dy * dy;
          for (let i = 0; i < P.count; i++) {
            const k = Math.max(
              0,
              Math.min(
                1.1,
                ((px[i] - j.pivot[0]) * dx + (py[i] - j.pivot[1]) * dy) / L,
              ),
            );
            const d = Math.hypot(
              px[i] - (j.pivot[0] + dx * k),
              py[i] - (j.pivot[1] + dy * k),
            );
            let v = (1 - ramp(j.r, j.r * 1.6, d)) * ramp(0.08, 0.5, k);
            // keep the head and chest still
            if (pose === "wave") v *= 1 - ramp(285, 318, px[i]);
            out[i] = v;
          }
          return out;
        });
        const m = new THREE.Mesh(
          geo,
          keep(
            new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              alphaTest: 0.04,
              fog: false,
              toneMapped: false,
            }),
          ),
        );
        const y = height / 2 - height * 0.016 + 0.05;
        m.position.set(x, y, z);
        const r = new THREE.Mesh(
          geo,
          keep(
            new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: 0.16,
              depthWrite: false,
              toneMapped: false,
            }),
          ),
        );
        r.scale.y = -1;
        r.position.set(x, -y + 0.1, z);
        scene.add(m, r);

        // His head, as a small video laid exactly over the still, shown only while he speaks.
        let head: THREE_NS.Mesh | null = null;
        let video: HTMLVideoElement | null = null;
        const rect = HEADS[pose];
        if (rect) {
          video = document.createElement("video");
          video.muted = true;
          video.loop = Boolean(
            new URLSearchParams(location.search).get("talk"),
          );
          video.playsInline = true;
          video.preload = "auto";
          const vt = keep(new THREE.VideoTexture(video));
          vt.colorSpace = THREE.SRGBColorSpace;
          const mask = keep(loader.load(`/world/lips/mask-${pose}.png`));
          head = new THREE.Mesh(
            keep(new THREE.PlaneGeometry(width * rect.w, height * rect.h)),
            keep(
              new THREE.MeshBasicMaterial({
                map: vt,
                alphaMap: mask,
                transparent: true,
                depthWrite: false,
                fog: false,
                toneMapped: false,
              }),
            ),
          );
          head.position.set(
            (rect.x + rect.w / 2 - 0.5) * width,
            (0.5 - rect.y - rect.h / 2) * height,
            0.004,
          );
          head.visible = false;
          head.renderOrder = 3;
          m.add(head);
        }
        people.push({
          id,
          m,
          r,
          head,
          video,
          src: "",
          geo,
          px,
          py,
          w,
          rig,
          headX: head ? head.position.x : 0,
          width,
          height,
          talk: 0,
        });
      };

      // ---- things that come forward under the pointer and do something when clicked
      type Hot = {
        mesh: THREE_NS.Mesh;
        home: THREE_NS.Vector3;
        out: THREE_NS.Vector3;
        k: number;
        act: () => void;
      };
      const hots: Hot[] = [];
      const hot = (
        mesh: THREE_NS.Mesh,
        toward: THREE_NS.Vector3,
        reach: number,
        act: () => void,
      ) => {
        const home = mesh.position.clone();
        const out = home
          .clone()
          .add(
            toward.clone().sub(home).setY(0).normalize().multiplyScalar(reach),
          );
        hots.push({ mesh, home, out, k: 0, act });
      };

      // ---- stop 1: arrival
      platform(0.9, 0, 1.25);
      ali("arrival", "wave", 0.9, 0);

      // ---- stop 2: skills, a curved wall of smoked-glass panels he presents
      platform(-9, -10, 2.4);
      ali("skills", "show", -7.4, -6.9);
      SKILL_GROUPS.forEach((g, i) => {
        const tex = paint(
          (c, w, h) => {
            glass(c, w, h, 26);
            c.fillStyle = "#f3ede2";
            c.font = `600 54px ${SERIF}`;
            c.fillText(g.label, 38, 84);
            c.fillStyle = "#c9a86a";
            c.fillRect(38, 104, 56, 2);
            c.fillStyle = "#c2b8a6";
            c.font = `500 26px ${TEXT}`;
            wrap(c, g.items.join("  ·  "), 38, 154, w - 76, 39, 5);
          },
          640,
          360,
        );
        const cols = 5;
        const row = i < cols ? 0 : 1;
        const col = row === 0 ? i : i - cols;
        const count = row === 0 ? cols : SKILL_GROUPS.length - cols;
        const a = (col - (count - 1) / 2) * 0.4;
        const R = 6.2;
        const mesh = plaque(tex, 2.3, 1.29);
        mesh.position.set(
          -9 + Math.sin(a) * R,
          row === 0 ? 2.55 : 1.2,
          -10 + 3.2 - Math.cos(a) * R,
        );
        const face = new THREE.Vector3(-9, mesh.position.y, -4.5);
        mesh.lookAt(face);
        scene.add(mesh);
        hot(mesh, face, 0.7, () => {
          sayRef.current(g.say, { force: true });
        });
      });

      // ---- small floating captions for exhibit parts
      const caption = (text: string, size = 0.4) => {
        const tex = paint(
          (c, w, h) => {
            c.font = `600 50px ${SERIF}`;
            c.fillStyle = "#f3ede2";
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
              toneMapped: false,
            }),
          ),
        );
        s.scale.set(size * 4, size, 1);
        return s;
      };
      const ball = (r: number, mat: THREE_NS.Material) =>
        new THREE.Mesh(keep(new THREE.SphereGeometry(r, 48, 32)), mat);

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
        answer: new THREE.Vector3(-1.2, 0.7, 0.9),
      };
      const names: Record<string, string> = {
        user: "Request",
        agent: "Agent",
        search: "Search",
        data: "Database",
        api: "APIs",
        answer: "Answer",
      };
      const core = ball(0.42, gold);
      for (const [k, p] of Object.entries(A)) {
        const n =
          k === "agent"
            ? core
            : ball(0.17, k === "user" || k === "answer" ? ivory : gold);
        n.position.copy(p);
        agent.add(n);
        const l = caption(names[k]);
        l.position
          .copy(p)
          .add(new THREE.Vector3(0, k === "agent" ? 0.74 : 0.42, 0));
        agent.add(l);
      }
      const halo = new THREE.Mesh(
        keep(new THREE.TorusGeometry(0.68, 0.006, 8, 120)),
        goldFlat,
      );
      halo.position.copy(A.agent);
      agent.add(halo);
      const route: [string, string][] = [
        ["user", "agent"],
        ["agent", "search"],
        ["search", "agent"],
        ["agent", "data"],
        ["data", "agent"],
        ["agent", "api"],
        ["api", "agent"],
        ["agent", "answer"],
      ];
      for (const b of ["user", "search", "data", "api", "answer"]) {
        agent.add(
          new THREE.Line(
            keep(new THREE.BufferGeometry().setFromPoints([A.agent, A[b]])),
            goldLine,
          ),
        );
      }
      const agentPulse = new THREE.Mesh(
        keep(new THREE.SphereGeometry(0.06, 16, 12)),
        light,
      );
      agent.add(agentPulse);

      // ---- stop 4: an automated workflow, a spark passing through steps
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
          keep(new THREE.BoxGeometry(0.86, 0.5, 0.3)),
          keep(
            new THREE.MeshStandardMaterial({
              color: 0x1b1713,
              metalness: 0.8,
              roughness: 0.28,
              emissive: GOLD,
              emissiveIntensity: 0.02,
            }),
          ),
        );
        box.position.set(x, y, 0);
        box.add(
          new THREE.LineSegments(
            keep(new THREE.EdgesGeometry(box.geometry)),
            goldLine,
          ),
        );
        flow.add(box);
        boxes.push(box);
        const l = caption(s, 0.34);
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
          goldLine,
        ),
      );
      const spark = new THREE.Mesh(
        keep(new THREE.SphereGeometry(0.09, 16, 12)),
        light,
      );
      flow.add(spark);

      // ---- stop 5: 3D for the web, a polished form that turns to follow the pointer
      platform(3.6, -36, 2.1);
      const knot = new THREE.Mesh(
        keep(new THREE.TorusKnotGeometry(0.72, 0.2, 220, 32)),
        gold,
      );
      const cage = new THREE.LineSegments(
        keep(
          new THREE.EdgesGeometry(keep(new THREE.IcosahedronGeometry(1.5, 1))),
        ),
        keep(
          new THREE.LineBasicMaterial({
            color: GOLD,
            transparent: true,
            opacity: 0.3,
          }),
        ),
      );
      const web = new THREE.Group();
      web.add(knot, cage);
      web.position.set(3.6, 1.8, -36);
      scene.add(web);
      const webLight = new THREE.PointLight(0xffe2b0, 18, 9);
      webLight.position.set(3.6, 3.6, -33.6);
      scene.add(webLight);

      // ---- stop 6: services, three plaques on slender stands
      platform(-5, -46, 2.9);
      const offers = OFFERS;
      offers.forEach((o, i) => {
        const tex = paint(
          (c, w, h) => {
            glass(c, w, h, 24);
            c.fillStyle = "#f3ede2";
            c.font = `600 46px ${SERIF}`;
            const y = wrap(c, o.title, 40, 84, w - 80, 50, 2);
            c.fillStyle = "#c9a86a";
            c.font = `600 124px ${SERIF}`;
            c.fillText(o.price, 38, y + 96);
            c.font = `500 25px ${TEXT}`;
            c.fillText(o.note, 42, y + 142);
            c.fillStyle = "rgba(201,168,106,0.5)";
            c.fillRect(40, y + 176, w - 80, 1);
            c.fillStyle = "#c2b8a6";
            c.font = `500 25px ${TEXT}`;
            wrap(c, o.body, 40, y + 226, w - 80, 37, 5);
            c.fillStyle = "#f3ede2";
            c.font = `600 25px ${TEXT}`;
            c.fillText("Message me on WhatsApp", 40, h - 44);
          },
          520,
          700,
        );
        const x = -6.9 + i * 1.9;
        const mesh = plaque(tex, 1.56, 2.1);
        mesh.position.set(x, 1.68, -46 - Math.abs(i - 1) * 0.35);
        mesh.lookAt(-6.2 + (i - 1) * 0.5, 1.68, -39.4);
        scene.add(mesh);
        const stand = new THREE.Mesh(
          keep(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 12)),
          gold,
        );
        stand.position.set(x, 0.33, mesh.position.z);
        scene.add(stand);
        hot(mesh, new THREE.Vector3(-6.2, 1.68, -39.4), 0.5, () =>
          window.open(whatsappLink(o.msg), "_blank", "noopener"),
        );
      });

      // ---- stop 7: experience, a colonnade of engraved monoliths, newest first
      platform(6.6, -58.4, 4.1);
      jobs.forEach((j, i) => {
        const tex = paint(
          (c, w, h) => {
            c.fillStyle = "#c9a86a";
            c.font = `500 30px ${TEXT}`;
            c.fillText(j.period.replace("—", "to"), 40, 76);
            c.fillRect(40, 100, 48, 2);
            c.fillStyle = "#f3ede2";
            c.font = `600 60px ${SERIF}`;
            const y = wrap(
              c,
              j.company.replace(" (formerly EdgeLabs)", ""),
              40,
              178,
              w - 80,
              62,
              3,
            );
            c.fillStyle = "#c2b8a6";
            c.font = `500 28px ${TEXT}`;
            wrap(c, j.role.replace(" · ", ", "), 40, y + 6, w - 80, 38, 2);
            c.fillStyle = "rgba(194,184,166,0.8)";
            c.font = `500 24px ${TEXT}`;
            wrap(
              c,
              j.stack.slice(0, 6).join("  ·  "),
              40,
              h - 150,
              w - 80,
              34,
              4,
            );
          },
          420,
          1000,
        );
        const slab = new THREE.Mesh(
          keep(new THREE.BoxGeometry(1.1, 2.7, 0.14)),
          stone,
        );
        slab.position.set(
          3.2 + i * 1.34,
          1.42,
          -57.4 - Math.abs(i - 2.5) * 0.42,
        );
        slab.rotation.y = (2.5 - i) * 0.1;
        slab.add(
          new THREE.LineSegments(
            keep(new THREE.EdgesGeometry(slab.geometry)),
            goldLine,
          ),
        );
        const front = plaque(tex, 1.06, 2.52);
        front.position.z = 0.075;
        slab.add(front);
        scene.add(slab);
      });

      // ---- stop 8: work, a wall of plaques for real products
      platform(-4, -70, 2.4);
      projects.forEach((pr, i) => {
        const open = Boolean(pr.url) && !pr.hideLink;
        const tex = paint(
          (c, w, h) => {
            glass(c, w, h, 22);
            c.fillStyle = "#c9a86a";
            c.font = `500 25px ${TEXT}`;
            c.fillText(pr.category.replace(" · ", ", "), 36, 62);
            c.fillStyle = "#f3ede2";
            c.font = `600 62px ${SERIF}`;
            c.fillText(
              pr.title.length > 19 ? `${pr.title.slice(0, 18)}…` : pr.title,
              36,
              138,
            );
            c.fillStyle = "#c2b8a6";
            c.font = `500 23px ${TEXT}`;
            wrap(c, pr.blurb, 36, 190, w - 72, 33, 3);
            c.fillStyle = "rgba(194,184,166,0.75)";
            c.fillText(
              open ? `Open ${pr.domain}` : "Private product",
              36,
              h - 34,
            );
          },
          640,
          360,
        );
        const cols = 6;
        const row = i < cols ? 0 : 1;
        const col = row === 0 ? i : i - cols;
        const count = row === 0 ? cols : projects.length - cols;
        const a = (col - (count - 1) / 2) * 0.36;
        const R = 7.2;
        const mesh = plaque(tex, 2.3, 1.29);
        mesh.position.set(
          -4 + Math.sin(a) * R,
          row === 0 ? 2.6 : 1.22,
          -70 + 3.6 - Math.cos(a) * R,
        );
        const face = new THREE.Vector3(-4, mesh.position.y, -63.5);
        mesh.lookAt(face);
        scene.add(mesh);
        hot(mesh, face, 0.7, () => {
          if (open) window.open(pr.url, "_blank", "noopener");
        });
      });

      // ---- stop 9: contact
      platform(0.9, -82, 1.25);
      ali("contact", "chest", 0.9, -82);

      // ---- the hall itself: veined floor, colonnade, gateways, chandeliers, sculpture, horizon
      const veins = paint(
        (c, w, h) => {
          c.fillStyle = "#4c4c4c";
          c.fillRect(0, 0, w, h);
          for (let n = 0; n < 26; n++) {
            let x = Math.random() * w;
            let y = Math.random() * h;
            let a = Math.random() * Math.PI * 2;
            const warm = Math.random() < 0.45;
            c.lineWidth = 0.6 + Math.random() * 1.6;
            c.strokeStyle = warm
              ? `rgba(255,214,140,${0.25 + Math.random() * 0.4})`
              : `rgba(255,255,255,${0.12 + Math.random() * 0.25})`;
            for (const ox of [-w, 0, w])
              for (const oy of [-h, 0, h]) {
                let xx = x;
                let yy = y;
                let aa = a;
                c.beginPath();
                c.moveTo(xx + ox, yy + oy);
                for (let k = 0; k < 60; k++) {
                  aa += Math.sin(k * 0.7 + n) * 0.22;
                  xx += Math.cos(aa) * 14;
                  yy += Math.sin(aa) * 14;
                  c.lineTo(xx + ox, yy + oy);
                }
                c.stroke();
              }
            x += 1;
            y += 1;
            a += 1;
          }
        },
        1024,
        1024,
      );
      veins.wrapS = veins.wrapT = THREE.RepeatWrapping;
      veins.repeat.set(30, 30);
      const floorMat = floor.material as THREE_NS.MeshStandardMaterial;
      floorMat.map = veins;
      floorMat.color.set(0x2a2622);

      const camRoute = new THREE.CatmullRomCurve3(
        STOPS.map((s) => new THREE.Vector3(...s.pos)),
        false,
        "centripetal",
      );
      const routePts = camRoute.getPoints(160);
      /** True when a spot is clear of the camera's path, its sightlines and the exhibits. */
      const clear = (x: number, z: number, r: number, fromShow = r) => {
        for (const s of STOPS) {
          const dx = s.look[0] - s.pos[0];
          const dz = s.look[2] - s.pos[2];
          const k = Math.max(
            -0.4,
            Math.min(
              1.3,
              ((x - s.pos[0]) * dx + (z - s.pos[2]) * dz) / (dx * dx + dz * dz),
            ),
          );
          if (Math.hypot(x - s.pos[0] - dx * k, z - s.pos[2] - dz * k) < r)
            return false;
        }
        for (const q of routePts)
          if (Math.hypot(x - q.x, z - q.z) < r * 0.8) return false;
        for (const c of centres)
          if (Math.hypot(x - c[0], z - c[2]) < fromShow) return false;
        return true;
      };

      // a colonnade of fluted onyx columns with champagne collars
      const colAt: [number, number][] = [];
      for (let n = 0; n <= 44; n++) {
        const q = walk.getPoint(n / 44);
        const tan = walk.getTangent(n / 44);
        for (const side of [-1, 1]) {
          const x = q.x + tan.z * side * 8.2;
          const z = q.z - tan.x * side * 8.2;
          if (
            clear(x, z, 3.4, 5.2) &&
            colAt.every((c) => Math.hypot(c[0] - x, c[1] - z) > 5.5)
          )
            colAt.push([x, z]);
        }
      }
      const colH = 15;
      const shafts = new THREE.InstancedMesh(
        keep(new THREE.CylinderGeometry(0.4, 0.46, colH, 18, 1)),
        keep(
          new THREE.MeshStandardMaterial({
            color: 0x1d1915,
            metalness: 0.55,
            roughness: 0.36,
            flatShading: true,
          }),
        ),
        colAt.length,
      );
      const collars = new THREE.InstancedMesh(
        keep(new THREE.CylinderGeometry(0.56, 0.56, 0.1, 32)),
        gold,
        colAt.length * 3,
      );
      const mx = new THREE.Matrix4();
      colAt.forEach(([x, z], n) => {
        shafts.setMatrixAt(n, mx.makeTranslation(x, colH / 2, z));
        collars.setMatrixAt(n * 3, mx.makeTranslation(x, 0.05, z));
        collars.setMatrixAt(n * 3 + 1, mx.makeTranslation(x, 0.42, z));
        collars.setMatrixAt(n * 3 + 2, mx.makeTranslation(x, colH - 0.6, z));
      });
      scene.add(shafts, collars);

      // slender champagne gateways the camera passes under between stops
      const arcGeo = keep(
        new THREE.TorusGeometry(6.4, 0.018, 10, 140, Math.PI),
      );
      const arcGeo2 = keep(
        new THREE.TorusGeometry(6.9, 0.009, 8, 140, Math.PI),
      );
      for (let n = 1; n < STOPS.length - 1; n++) {
        const at = (n + 0.5) / (STOPS.length - 1);
        const q = camRoute.getPoint(at);
        const tan = camRoute.getTangent(at);
        for (const g of [arcGeo, arcGeo2]) {
          const arc = new THREE.Mesh(g, gold);
          arc.position.set(q.x, 0, q.z);
          arc.rotation.y = Math.atan2(tan.x, tan.z);
          scene.add(arc);
        }
      }

      // over each stop: a slow ring chandelier, a pool of warm light and a faint shaft
      const shaftTex = paint(
        (c, w, h) => {
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, "rgba(255,255,255,0.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
        },
        8,
        128,
      );
      const shaftMat = keep(
        new THREE.MeshBasicMaterial({
          map: shaftTex,
          color: 0xffdca8,
          transparent: true,
          opacity: 0.07,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      const shaftGeo = keep(
        new THREE.CylinderGeometry(0.5, 2.3, 6.2, 40, 1, true),
      );
      const ringGeos = [1.55, 1.1, 0.66].map((r) =>
        keep(new THREE.TorusGeometry(r, 0.02, 10, 120)),
      );
      const beadGeo = keep(new THREE.SphereGeometry(0.035, 10, 10));
      const spinners: {
        o: THREE_NS.Object3D;
        ax: "x" | "y" | "z";
        v: number;
      }[] = [];
      centres.forEach((c, n) => {
        const lamp = new THREE.Group();
        lamp.position.set(c[0], 5.7, c[2]);
        ringGeos.forEach((g, k) => {
          const ring = new THREE.Mesh(g, gold);
          ring.rotation.x = Math.PI / 2 + (k - 1) * 0.5;
          ring.rotation.y = n + k;
          lamp.add(ring);
          spinners.push({ o: ring, ax: "z", v: 0.12 + k * 0.07 });
          spinners.push({ o: ring, ax: "y", v: (k % 2 ? -1 : 1) * 0.09 });
        });
        for (let k = 0; k < 16; k++) {
          const bead = new THREE.Mesh(beadGeo, light);
          const a = (k / 16) * Math.PI * 2;
          bead.position.set(Math.cos(a) * 1.55, -0.12, Math.sin(a) * 1.55);
          lamp.add(bead);
        }
        scene.add(lamp);
        const shaft = new THREE.Mesh(shaftGeo, shaftMat);
        shaft.position.set(c[0], 3.1, c[2]);
        scene.add(shaft);
        if (!small) {
          const glow = new THREE.PointLight(0xffd9a0, 22, 15, 2);
          glow.position.set(c[0], 4.6, c[2]);
          scene.add(glow);
        }
        // a wide inlaid ring with tick marks around the plinth
        const halo = new THREE.Mesh(
          keep(new THREE.RingGeometry(3.6, 3.62, 160)),
          goldFlat,
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.set(c[0], 0.008, c[2]);
        if (!small) scene.add(halo);
      });

      // sculpture on small plinths along the way
      const gem = keep(
        new THREE.MeshStandardMaterial({
          color: 0xf7efe0,
          metalness: 0.35,
          roughness: 0.06,
          flatShading: true,
        }),
      );
      const floaters: { o: THREE_NS.Object3D; y: number; s: number }[] = [];
      let made = 0;
      for (let n = 0; n < 72 && made < (small ? 9 : 16); n++) {
        const at = (n + 0.5) / 72;
        const q = walk.getPoint(at);
        const tan = walk.getTangent(at);
        const side = n % 2 ? 1 : -1;
        const off = 3.4 + (n % 3) * 1.1;
        const x = q.x + tan.z * side * off;
        const z = q.z - tan.x * side * off;
        if (!clear(x, z, 2.7, 3.6)) continue;
        const kind = made++ % 5;
        const ph = 0.8 + (kind % 2) * 0.25;
        const base = new THREE.Mesh(
          keep(new THREE.BoxGeometry(0.46, ph, 0.46)),
          stone,
        );
        base.position.set(x, ph / 2, z);
        const cap = new THREE.Mesh(
          keep(new THREE.BoxGeometry(0.52, 0.025, 0.52)),
          gold,
        );
        cap.position.set(x, ph + 0.012, z);
        scene.add(base, cap);
        const art = new THREE.Group();
        art.position.set(x, ph + 0.5, z);
        if (kind === 0) {
          // an armillary of three rings round an ivory core
          for (let k = 0; k < 3; k++) {
            const ring = new THREE.Mesh(
              keep(new THREE.TorusGeometry(0.3 - k * 0.055, 0.012, 8, 72)),
              gold,
            );
            ring.rotation.set(k * 1.1, k * 0.7, 0);
            art.add(ring);
            spinners.push({
              o: ring,
              ax: k % 2 ? "x" : "y",
              v: 0.5 + k * 0.25,
            });
          }
          art.add(
            new THREE.Mesh(keep(new THREE.SphereGeometry(0.09, 24, 24)), ivory),
          );
        } else if (kind === 1) {
          // a cut crystal that turns in the light
          const crystal = new THREE.Mesh(
            keep(new THREE.OctahedronGeometry(0.24, 0)),
            gem,
          );
          crystal.scale.y = 1.7;
          art.add(crystal);
          spinners.push({ o: crystal, ax: "y", v: 0.45 });
          floaters.push({ o: art, y: art.position.y, s: n });
        } else if (kind === 2) {
          // an ivory vase with a champagne band
          const prof = [
            [0.07, 0],
            [0.17, 0.05],
            [0.21, 0.22],
            [0.15, 0.42],
            [0.07, 0.56],
            [0.1, 0.66],
          ].map(([r, y]) => new THREE.Vector2(r, y));
          const vase = new THREE.Mesh(
            keep(new THREE.LatheGeometry(prof, 48)),
            ivory,
          );
          vase.position.y = -0.48;
          const band = new THREE.Mesh(
            keep(new THREE.TorusGeometry(0.2, 0.012, 8, 64)),
            gold,
          );
          band.rotation.x = Math.PI / 2;
          band.position.y = -0.27;
          art.add(vase, band);
        } else if (kind === 3) {
          // a gold sphere held in a ring
          const orb = new THREE.Mesh(
            keep(new THREE.SphereGeometry(0.17, 40, 40)),
            gold,
          );
          const hoop = new THREE.Mesh(
            keep(new THREE.TorusGeometry(0.3, 0.01, 8, 80)),
            ivory,
          );
          art.add(orb, hoop);
          spinners.push({ o: hoop, ax: "y", v: 0.6 });
          floaters.push({ o: orb, y: 0, s: n });
        } else {
          // an onyx obelisk with a gilded tip
          const body = new THREE.Mesh(
            keep(new THREE.CylinderGeometry(0.05, 0.13, 0.9, 4)),
            stone,
          );
          body.position.y = -0.05;
          const tip = new THREE.Mesh(
            keep(new THREE.ConeGeometry(0.07, 0.16, 4)),
            gold,
          );
          tip.position.y = 0.48;
          art.add(body, tip);
        }
        scene.add(art);
      }

      // the horizon: a low band of light all round, tinted stop by stop, with far points of light
      const horizon = new THREE.Mesh(
        keep(new THREE.SphereGeometry(118, 48, 24)),
        keep(
          new THREE.MeshBasicMaterial({
            map: paint(
              (c, w, h) => {
                const g = c.createLinearGradient(0, 0, 0, h);
                g.addColorStop(0, "rgba(255,255,255,0)");
                g.addColorStop(0.36, "rgba(255,255,255,0.012)");
                g.addColorStop(0.465, "rgba(255,255,255,0.07)");
                g.addColorStop(0.5, "rgba(255,255,255,0.3)");
                g.addColorStop(0.53, "rgba(255,255,255,0)");
                c.fillStyle = g;
                c.fillRect(0, 0, w, h);
                for (let k = 0; k < 420; k++) {
                  c.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.6})`;
                  const r = Math.random() < 0.08 ? 1.6 : 0.8;
                  c.fillRect(
                    Math.random() * w,
                    Math.random() ** 1.6 * h * 0.47,
                    r,
                    r,
                  );
                }
              },
              2048,
              1024,
            ),
            color: GLOW[0],
            side: THREE.BackSide,
            transparent: true,
            depthWrite: false,
            fog: false,
            toneMapped: false,
          }),
        ),
      );
      horizon.renderOrder = -1;
      scene.add(horizon);
      const air = new THREE.Color(AIR[0]);
      const airTo = new THREE.Color();
      const glowTo = new THREE.Color();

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
      const hotMeshes = hots.map((h) => h.mesh);
      const ray = new THREE.Raycaster();
      ray.far = 14;
      let hovered: Hot | null = null;
      const onClick = (e: MouseEvent) => {
        if (e.target !== cv) return;
        ndc.set(
          (e.clientX / window.innerWidth) * 2 - 1,
          -((e.clientY / window.innerHeight) * 2 - 1),
        );
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(hotMeshes, false)[0];
        hots.find((q) => q.mesh === hit?.object)?.act();
      };
      window.addEventListener("click", onClick);

      const fit = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // On a phone, draw the lower part of a taller frame: everything moves up, clear of the text.
        if (small) camera.setViewOffset(w, h * 1.32, 0, h * 0.32, w, h);
        camera.updateProjectionMatrix();
      };
      window.addEventListener("resize", fit);
      fit();

      // ?p=0.42 opens the walk at that point (used to check each stop).
      const pinned = Number(
        new URLSearchParams(location.search).get("p") ?? NaN,
      );
      const span = () =>
        track.getBoundingClientRect().height - window.innerHeight;
      const progress = () => {
        if (!Number.isNaN(pinned)) return clamp01(pinned);
        const s = span();
        return s > 0 ? clamp01(-track.getBoundingClientRect().top / s) : 0;
      };
      const onJump = (e: Event) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>("[data-go]");
        if (!el) return;
        e.preventDefault();
        const stop = STOPS.find((s) => s.id === el.dataset.go);
        if (!stop) return;
        const top =
          window.scrollY + track.getBoundingClientRect().top + stop.p * span();
        window.scrollTo({ top, behavior: calm ? "auto" : "smooth" });
      };
      root.addEventListener("click", onJump);

      // On a phone the frame is tall and narrow: stand further back and centre him.
      const stops = small
        ? STOPS.map((s) => {
            const back = s.person ? 1.9 : 2.3;
            const dir = new THREE.Vector3(
              s.pos[0] - s.look[0],
              0,
              s.pos[2] - s.look[2],
            ).normalize();
            return {
              ...s,
              pos: [
                s.person ? 0.9 : s.pos[0] + dir.x * back,
                s.pos[1] + 0.25,
                s.pos[2] + dir.z * back,
              ] as V3,
              look: [
                s.person ? 0.9 : s.look[0],
                s.person ? 0.72 : s.look[1] - 0.55,
                s.look[2],
              ] as V3,
            };
          })
        : STOPS;
      // The camera glides along curves through the stops, not straight lines between them.
      const posCurve = new THREE.CatmullRomCurve3(
        stops.map((s) => new THREE.Vector3(...s.pos)),
        false,
        "centripetal",
      );
      const lookCurve = new THREE.CatmullRomCurve3(
        stops.map((s) => new THREE.Vector3(...s.look)),
        false,
        "centripetal",
      );
      const end = stops.length - 1;

      const pos = new THREE.Vector3();
      const look = new THREE.Vector3();
      const drift = new THREE.Vector2();
      let p = progress();
      let raf = 0;
      let prev = 0;
      let t = 0;
      let shown = false;
      const told = new Set<string>();
      (window as unknown as { __world?: unknown }).__world = {
        people,
        camera,
        scene,
      };
      // a read-only peek at the talking heads, for checking them from the console
      (window as unknown as { __worldTalk?: () => unknown }).__worldTalk = () =>
        people.map((w) => ({
          id: w.id,
          src: w.src,
          ready: w.video?.readyState,
          at: w.video?.currentTime,
          paused: w.video?.paused,
          error: w.video?.error?.message,
          shown: w.head?.visible,
        }));
      // ?talk=arrival plays that avatar's first clip on a loop (used to check the head lines up).
      const forcedWho = new URLSearchParams(location.search).get("talk");
      const forced = forcedWho
        ? Object.values(TALK).find((c) => c.who === forcedWho)
        : undefined;

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = prev
          ? Math.max(0, Math.min(0.05, (now - prev) / 1000))
          : 0.016;
        prev = now;
        t += dt;

        // camera: ease along the path as the page scrolls, lingering at each stop
        p += (progress() - p) * (1 - Math.exp(-dt * (calm ? 30 : 3.4)));
        let i = 0;
        while (i < end - 1 && p > stops[i + 1].p) i++;
        const u = smooth(
          clamp01((p - stops[i].p) / (stops[i + 1].p - stops[i].p)),
        );
        const at = (i + u) / end;
        posCurve.getPoint(at, pos);
        lookCurve.getPoint(at, look);
        pos.y += Math.sin(u * Math.PI) * 0.9; // rise a little between stops
        if (!calm) drift.lerp(pointer, 1 - Math.exp(-dt * 2.6));
        camera.position.set(
          pos.x + drift.x * 0.32,
          pos.y - drift.y * 0.18,
          pos.z,
        );
        camera.lookAt(look.x + drift.x * 0.14, look.y, look.z);

        // Ali faces the camera and breathes
        const sp = speech.get();
        const clip =
          forced ?? (sp.active && sp.text ? TALK[sp.text] : undefined);
        for (const who of people) {
          const { m, r, head, video } = who;
          const yaw = Math.atan2(
            camera.position.x - m.position.x,
            camera.position.z - m.position.z,
          );
          m.rotation.y = r.rotation.y = yaw;
          m.scale.y = 1 + Math.sin(t * 1.4) * 0.004;
          // his body: a slow lean, and forearms that turn at the elbow, livelier while he talks
          const talking = clip && clip.who === who.id ? 1 : 0;
          who.talk += (talking - who.talk) * (1 - Math.exp(-dt * 5));
          if (!calm && m.position.distanceToSquared(camera.position) < 400) {
            const seed = m.position.z;
            const lean =
              Math.sin(t * 0.6 + seed) * 4 +
              who.talk * Math.sin(t * 2.3 + seed) * 2.5;
            const ang = who.rig.map((j, n) =>
              who.id === "arrival"
                ? j.amp *
                  Math.sin(t * 6.2) *
                  (0.25 + 0.75 * Math.max(0, Math.sin(t * 0.8)) ** 2)
                : j.amp *
                  (Math.sin(t * 1.3 + n * 2.1) * 0.55 +
                    who.talk *
                      Math.sin(t * 4.3 + n * 1.7) *
                      (0.45 + 0.5 * sp.level)),
            );
            const P = who.geo.attributes.position;
            for (let k = 0; k < P.count; k++) {
              const x0 = who.px[k];
              const y0 = who.py[k];
              const up = y0 < 560 ? (560 - y0) / 560 : 0;
              let x = x0 + lean * up * up;
              let y = y0;
              for (let n = 0; n < who.rig.length; n++) {
                const wt = who.w[n][k];
                if (wt === 0) continue;
                const j = who.rig[n];
                const a = ang[n] * wt;
                const c = Math.cos(a);
                const sn = Math.sin(a);
                const dx = x0 - j.pivot[0];
                const dy = y0 - j.pivot[1];
                x += dx * c - dy * sn - dx;
                y += dx * sn + dy * c - dy;
              }
              P.setXY(
                k,
                (x / 720 - 0.5) * who.width,
                (0.5 - y / 1200) * who.height,
              );
            }
            P.needsUpdate = true;
            if (head) {
              const hy = (0.5 - head.position.y / who.height) * 1200;
              const up = (560 - hy) / 560;
              head.position.x =
                who.headX + ((lean * up * up) / 720) * who.width;
            }
          }
          if (!head || !video) continue;
          // while he says a line that has a clip, his head plays it in step with the audio
          const mine = clip && clip.who === who.id ? clip.src : "";
          if (mine !== who.src) {
            who.src = mine;
            if (mine) {
              video.src = mine;
              video.currentTime = Math.max(0, sp.t ?? 0);
              video.play().catch(() => {});
            } else video.pause();
          } else if (
            mine &&
            sp.t !== undefined &&
            video.readyState >= 2 &&
            Math.abs(video.currentTime - sp.t) > 0.16
          ) {
            video.currentTime = sp.t;
          }
          head.visible =
            Boolean(mine) && video.readyState >= 3 && video.currentTime > 0.04;
        }

        // he introduces a stop himself, once, when voice is on
        for (const s of STOPS) {
          const line = NARRATE[s.id];
          if (
            line &&
            !told.has(s.id) &&
            Math.abs(p - s.p) < 0.012 &&
            !sp.active
          ) {
            if (sayRef.current(line)) told.add(s.id);
          }
        }

        // panels and plaques come forward under the pointer
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(hotMeshes, false)[0];
        hovered = hit
          ? (hots.find((q) => q.mesh === hit.object) ?? null)
          : null;
        cv.style.cursor = hovered ? "pointer" : "";
        for (const q of hots) {
          q.k += ((q === hovered ? 1 : 0) - q.k) * (1 - Math.exp(-dt * 8));
          q.mesh.position.lerpVectors(q.home, q.out, q.k);
          q.mesh.position.y += Math.sin(t * 0.7 + q.home.x * 1.7) * 0.03;
          q.mesh.scale.setScalar(1 + q.k * 0.12);
        }

        // the agent: a pulse runs request, agent, tools, answer
        const leg = (t * 0.9) % route.length;
        const [from, to] = route[Math.floor(leg)];
        agentPulse.position.lerpVectors(A[from], A[to], smooth(leg % 1));
        core.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
        halo.rotation.x = t * 0.6;
        halo.rotation.y = t * 0.4;
        agent.rotation.y = Math.sin(t * 0.3) * 0.16;

        // the workflow: a spark lights each step as it passes
        const along = (t * 0.7) % (boxes.length + 0.6);
        const bi = Math.min(boxes.length - 1, Math.floor(along));
        const bn = Math.min(boxes.length - 1, bi + 1);
        spark.position.lerpVectors(
          boxes[bi].position,
          boxes[bn].position,
          smooth(Math.min(1, along % 1)),
        );
        spark.position.z = 0.28;
        boxes.forEach((b, k) => {
          const near = Math.max(0, 1 - Math.abs(along - k));
          (b.material as THREE_NS.MeshStandardMaterial).emissiveIntensity =
            0.02 + near * 0.55;
          b.scale.setScalar(1 + near * 0.1);
        });

        // the polished form turns toward the pointer
        knot.rotation.x += dt * 0.3;
        knot.rotation.y += dt * 0.42;
        cage.rotation.y -= dt * 0.1;
        web.rotation.y +=
          (drift.x * 0.9 - web.rotation.y) * (1 - Math.exp(-dt * 4));
        web.rotation.x +=
          (drift.y * 0.5 - web.rotation.x) * (1 - Math.exp(-dt * 4));

        dust.position.y = Math.sin(t * 0.2) * 0.25;
        // the hall: rings turn, crystals hover, and the air takes each stop's colour
        if (!calm) {
          for (const sp2 of spinners) sp2.o.rotation[sp2.ax] += sp2.v * dt;
          for (const f of floaters)
            f.o.position.y = f.y + Math.sin(t * 0.9 + f.s) * 0.05;
        }
        air.copy(airTo.set(AIR[i])).lerp(airTo.set(AIR[i + 1]), u);
        (scene.fog as THREE_NS.FogExp2).color.copy(air);
        renderer.setClearColor(air);
        horizon.position.copy(camera.position).setY(0);
        (horizon.material as THREE_NS.MeshBasicMaterial).color
          .set(GLOW[i])
          .lerp(glowTo.set(GLOW[i + 1]), u);

        // words: each stop's text shows while the camera is near it
        for (const s of STOPS) {
          const d = Math.abs(p - s.p);
          const o = clamp01(1 - (d - 0.022) / 0.03);
          const el = words.get(s.id);
          if (el) {
            el.style.opacity = String(o);
            el.style.transform = `translateY(${(1 - o) * 22}px)`;
            el.style.filter =
              o < 1 ? `blur(${((1 - o) * 6).toFixed(1)}px)` : "";
            el.style.pointerEvents = o > 0.6 ? "auto" : "none";
          }
          dots.get(s.id)?.setAttribute("data-on", d < 0.06 ? "1" : "0");
        }
        if (bar) bar.style.transform = `scaleX(${p})`;

        renderer.render(scene, camera);
        if (!shown) {
          shown = true;
          lift();
        }
      };
      const run = () => {
        cancelAnimationFrame(raf);
        if (!document.hidden) {
          prev = 0;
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
        root.removeEventListener("click", onJump);
        for (const who of people) {
          who.video?.pause();
          who.video?.removeAttribute("src");
        }
        for (const d of disposables) d.dispose();
        renderer.dispose();
      };
      if (disposed) cleanup();
    };

    start().catch(lift);
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  const panel =
    "pointer-events-none fixed inset-x-0 bottom-24 z-10 px-5 opacity-0 [text-shadow:0_2px_22px_rgba(11,10,9,0.95)] sm:inset-x-auto sm:bottom-16 sm:left-[6vw] sm:max-w-xl sm:px-0";
  const lede = "mt-5 text-lg leading-relaxed text-fg-soft";
  const kicker = "mb-3 text-base text-accent";
  const h2 = "lux-serif text-[2.6rem] sm:text-7xl";
  const rail =
    "-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [text-shadow:none] sm:hidden";
  const card =
    "w-[74vw] shrink-0 snap-center rounded-md border border-line-strong bg-[#15120f]/90 p-4 text-left backdrop-blur-sm";

  return (
    <div ref={rootRef} className="dark relative bg-bg text-fg">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 h-full w-full"
        aria-hidden
      />
      {/* a soft vignette, like a lens */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(5,4,3,0.72) 100%)",
        }}
        aria-hidden
      />
      <div
        ref={barRef}
        className="fixed inset-x-0 top-0 z-30 h-[2px] origin-left bg-accent"
        style={{ transform: "scaleX(0)" }}
      />

      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-5 py-4 sm:px-[6vw]">
        <a href="#" data-go="arrival" className="lux-serif text-2xl text-fg">
          Ali Hassan
        </a>
        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Sections"
        >
          {STOPS.filter((s) => NAV.includes(s.id)).map((s) => (
            <a
              key={s.id}
              href="#"
              data-go={s.id}
              className="text-[0.95rem] text-fg-soft transition-colors hover:text-fg"
            >
              {s.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <SoundToggle />
          <a
            href="/Ali_Hassan_Resume.pdf"
            download
            className="btn btn-primary hidden !py-2.5 md:inline-flex"
          >
            Download résumé
          </a>
        </div>
      </header>

      {/* where you are in the walk */}
      <ol
        className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 sm:flex"
        aria-label="Progress"
      >
        {STOPS.map((s) => (
          <li key={s.id}>
            <a
              href="#"
              data-go={s.id}
              data-dot={s.id}
              data-on="0"
              className="world-dot group flex items-center justify-end gap-3"
              aria-label={s.label}
            >
              <span className="text-sm text-fg-soft opacity-0 transition-opacity group-hover:opacity-100">
                {s.label}
              </span>
              <span className="world-dot-mark" />
            </a>
          </li>
        ))}
      </ol>

      <section data-stop="arrival" className={panel} style={{ opacity: 1 }}>
        <p className="mb-4 text-lg text-fg-soft">
          Ali Hassan, senior full stack and AI engineer
        </p>
        <h1 className="lux-serif text-5xl sm:text-[5.2rem]">
          I build the product, the backend it runs on, and the AI inside it.
        </h1>
        <p className={lede}>Scroll to walk through my work.</p>
      </section>

      <section data-stop="skills" className={panel}>
        <h2 className={h2}>What I work with</h2>
        <p className={`${lede} hidden sm:block`}>
          Point at a panel to bring it forward. Click one and I&apos;ll tell you
          about it.
        </p>
        <div className={rail}>
          {SKILL_GROUPS.map((g) => (
            <button
              key={g.label}
              type="button"
              className={card}
              onClick={() => say(g.say, { force: true })}
            >
              <span className="lux-serif block text-2xl">{g.label}</span>
              <span className="mt-2 block text-sm leading-snug text-fg-soft">
                {g.items.join(" · ")}
              </span>
              <span className="mt-3 block text-sm text-accent">
                Tap to hear about it
              </span>
            </button>
          ))}
        </div>
      </section>

      <section data-stop="agents" className={panel}>
        <p className={kicker}>Demo</p>
        <h2 className={h2}>AI agents</h2>
        <p className={lede}>
          One request comes in. The agent decides which tools to use, searches,
          reads data, calls APIs, and returns one answer. I build these for
          sales, support and operations, including chatbots, WhatsApp bots and
          voice bots.
        </p>
      </section>

      <section data-stop="workflows" className={panel}>
        <p className={kicker}>Demo</p>
        <h2 className={h2}>AI workflows</h2>
        <p className={lede}>
          Work that runs itself: something triggers it, the AI reads and
          decides, the system acts and reports back. No manual steps in between.
        </p>
      </section>

      <section data-stop="web3d" className={panel}>
        <p className={kicker}>Demo</p>
        <h2 className={h2}>3D and interactive web</h2>
        <p className={lede}>
          Move your pointer: the form follows you. This whole page is the
          sample, one scene drawn live in your browser.
        </p>
      </section>

      <section data-stop="services" className={panel}>
        <h2 className={h2}>Hire me directly</h2>
        <p className={`${lede} hidden sm:block`}>
          Three ways to work with me. Click a plaque to message me about it on
          WhatsApp.
        </p>
        <div className={rail}>
          {OFFERS.map((o) => (
            <a
              key={o.title}
              className={card}
              href={whatsappLink(o.msg)}
              target="_blank"
              rel="noreferrer"
            >
              <span className="lux-serif block text-2xl">{o.title}</span>
              <span className="lux-serif mt-2 block text-5xl text-accent">
                {o.price}
              </span>
              <span className="block text-sm text-accent">{o.note}</span>
              <span className="mt-3 block text-sm leading-snug text-fg-soft">
                {o.body}
              </span>
              <span className="mt-3 block text-sm font-medium">
                Message me on WhatsApp
              </span>
            </a>
          ))}
        </div>
      </section>

      <section data-stop="experience" className={panel}>
        <h2 className={h2}>Where I&apos;ve worked</h2>
        <p className={lede}>Six companies since 2018, most recent first.</p>
        <div className={rail}>
          {jobs.map((j) => (
            <div key={j.company} className={card}>
              <span className="block text-sm text-accent">
                {j.period.replace("—", "to")}
              </span>
              <span className="lux-serif mt-1 block text-2xl">
                {j.company.replace(" (formerly EdgeLabs)", "")}
              </span>
              <span className="mt-1 block text-sm text-fg-soft">
                {j.role.replace(" · ", ", ")}
              </span>
            </div>
          ))}
        </div>
        <Link className="btn btn-quiet mt-6" href="/details#experience">
          Read what I did at each
        </Link>
      </section>

      <section data-stop="work" className={panel}>
        <h2 className={h2}>Selected work</h2>
        <p className={`${lede} hidden sm:block`}>
          Products with real users: AI assistants, marketplaces, healthcare
          platforms and creator tools. Click a plaque to open the live product.
        </p>
        <div className={rail}>
          {projects.map((pr) => {
            const inner = (
              <>
                <span className="block text-sm text-accent">
                  {pr.category.replace(" · ", ", ")}
                </span>
                <span className="lux-serif mt-1 block text-2xl">
                  {pr.title}
                </span>
                <span className="mt-2 block text-sm leading-snug text-fg-soft">
                  {pr.blurb}
                </span>
                <span className="mt-3 block text-sm font-medium">
                  {pr.url && !pr.hideLink
                    ? `Open ${pr.domain}`
                    : "Private product"}
                </span>
              </>
            );
            return pr.url && !pr.hideLink ? (
              <a
                key={pr.title}
                className={card}
                href={pr.url}
                target="_blank"
                rel="noreferrer"
              >
                {inner}
              </a>
            ) : (
              <div key={pr.title} className={card}>
                {inner}
              </div>
            );
          })}
        </div>
        <Link className="btn btn-quiet mt-6" href="/details#projects">
          See all projects
        </Link>
      </section>

      <section data-stop="contact" className={panel}>
        <h2 className={h2}>Have a role or a product in mind?</h2>
        <p className={lede}>Write to me. Email gets the fastest reply.</p>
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
          <Link className="btn btn-quiet" href="/details">
            Full details
          </Link>
          <a
            className="btn btn-quiet md:hidden"
            href="/Ali_Hassan_Resume.pdf"
            download
          >
            Download résumé
          </a>
        </div>
      </section>

      {/* opens from black once the scene is drawn */}
      <div
        ref={veilRef}
        className="pointer-events-none fixed inset-0 z-40 bg-[#0b0a09] transition-opacity duration-[1400ms] ease-out"
        aria-hidden
      />

      {/* The scroll track: its height is the length of the walk. */}
      <div ref={trackRef} style={{ height: "980vh" }} aria-hidden />
    </div>
  );
}
