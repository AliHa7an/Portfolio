"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import WorldFallback from "./WorldFallback";
import { SERVICES } from "../story/services";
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

const GOLD = 0x79eed7;
const IVORY = 0xeaf3ff;
const SERIF = '"Instrument Sans Variable", system-ui, sans-serif';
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

/** Six curated exhibits. The complete catalogue and estimate builder are on the semantic home page. */
const OFFERS = [
  { id: "website", title: "Web & software", note: "website project", body: "Business websites, SaaS and full-stack development." },
  { id: "mobile", title: "Mobile apps", note: "starting project estimate", body: "iOS and Android apps, from idea to release." },
  { id: "ai", title: "AI & automation", note: "tailored to the use case", body: "Agents, chatbots, voice and automated workflows." },
  { id: "etsy-listing", title: "E-commerce", note: "per Etsy or Daraz listing", body: "Shopify stores, Etsy listing and Daraz seller support." },
  { id: "play", title: "App publishing", note: "Google Play submission task", body: "Google Play and Apple App Store submission and review help." },
  { id: "consultation", title: "Consultation", note: "per 10 minutes", body: "Talk through a project, architecture or a problem." },
].map((offer) => {
  const service = SERVICES.find((s) => s.id === offer.id)!;
  return { ...offer, price: service.rate === null ? "Quote" : `${service.fixed ? "" : "From "}$${service.rate}`, msg: `Hi Ali, I'm interested in ${offer.title}. Can we discuss the scope, price and next steps?` };
});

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
/** The hall's air and the glow behind the far skyline, stop by stop: obsidian, umber and ember, all torch-warm. */
const AIR = [
  0x0a101c, 0x101c32, 0x1d1436, 0x0f2434, 0x151b36, 0x112a32, 0x19213b,
  0x1b1835, 0x0a1828,
];
const GLOW = [
  0x79eed7, 0x8aa7ff, 0xb3a0ff, 0x72d7ef, 0x9a83f7, 0x79eed7, 0x7799e8,
  0xb3a0ff, 0x79eed7,
];
/** Length of the recorded hero loop: one full rise and rest of his wave. */
const FILM_LOOP = (Math.PI * 2) / 0.8;
/** How the hall is lit and coloured: torch-lit night, or golden-hour daylight in one of the palettes. */
type Look = {
  day: boolean;
  air: number[];
  glow: number[];
  accent: number[];
  fog: number;
  exposure: number;
  floor: number;
  veinBase: string;
  veinWarm: string;
  veinCool: string;
  sand: number;
  bronze: number;
  stone: number;
  sun: number;
  sunPower: number;
  sky: number;
  ground: number;
  skyPower: number;
  env: number;
};
const NIGHT: Look = {
  day: false,
  air: AIR,
  glow: GLOW,
  accent: AIR.map(() => GOLD),
  fog: 0.05,
  exposure: 1.05,
  floor: 0x142137,
  veinBase: "#33435e",
  veinWarm: "121,238,215",
  veinCool: "255,255,255",
  sand: 0x253651,
  bronze: 0x5a8c99,
  stone: 0x111d32,
  sun: 0xd2e1ff,
  sunPower: 1.5,
  sky: 0xd2e1ff,
  ground: 0x8c9cca,
  skyPower: 0.62,
  env: 0.55,
};
/** Golden hour in the hall: low warm sun, pale stone, a different accent at every stop. */
const day = (o: Partial<Look>): Look => ({
  ...NIGHT,
  day: true,
  fog: 0.013,
  exposure: 0.9,
  veinBase: "#e9e6e1",
  veinWarm: "176,128,64",
  veinCool: "120,110,100",
  sun: 0xffcf96,
  sunPower: 2.4,
  skyPower: 0.8,
  env: 0.75,
  ...o,
});
const LOOKS: Record<string, Look> = {
  night: NIGHT,
  // Pergamon: ivory marble, emerald leading, terracotta and bronze in support
  day: day({
    air: [
      0xdde9f5, 0xe0e9f6, 0xe2dcf3, 0xd7eef0, 0xe3e1f4, 0xd9eae9, 0xe1e8f7,
      0xe7e3f6, 0xdde9f5,
    ],
    glow: [
      0xf2c58c, 0xe9c98f, 0xf0b98a, 0xe8cc96, 0xf4c88a, 0xeeb58c, 0xe6ca94,
      0xf0bf8e, 0xf2c58c,
    ],
    accent: [
      0x8e6630, 0x0e5e4b, 0xb4532f, 0x2e7d64, 0x9a6a2c, 0xa2452b, 0x14644f,
      0xb4532f, 0x8e6630,
    ],
    floor: 0xb8c8dd,
    sand: 0xb0c2d9,
    bronze: 0x4b8f92,
    stone: 0x25425e,
    sky: 0xe5f4ff,
    ground: 0x6987a9,
  }),
};
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
/** What the engraved tablets along the walk record. Every one is a fact about his work. */
const RECORD: [string, string][] = [
  ["7 years", "building software for clients, since 2018"],
  ["11 products", "shipped and used by real people"],
  ["6 companies", "engineering teams I have worked in"],
  ["4 continents", "where my clients are"],
  ["5+ years", "of React Native apps on iOS and Android"],
  ["Voice AI", "OpenAI and Vapi assistants in production"],
  ["5+ years", "of test-driven development"],
  ["AWS, Azure", "the clouds I deploy and run on"],
  ["GraphQL", "three to four years of APIs in production"],
  ["Discovery", "I lead the technical call with the client"],
  ["Agentic coding", "Claude Code, Cursor and Codex, every day"],
  ["BS Computer Science", "Quaid-i-Azam University, Islamabad"],
  ["Supabase", "auth, data and realtime, hands on"],
  ["12 PM to 12 AM", "Pakistan time, the hours I am reachable"],
];

/** Start fetching the 3D engine the moment this page's code runs, not after it mounts. */
const ENGINE =
  typeof window === "undefined"
    ? null
    : Promise.all([
        import("three") as Promise<typeof THREE_NS>,
        import("three/examples/jsm/environments/RoomEnvironment.js"),
      ]);

export default function World() {
  const [fallback, setFallback] = useState<"motion" | "unavailable" | "manual" | null>(null);
  const onFallback = useCallback((reason: "motion" | "unavailable" | "manual") => setFallback(reason), []);
  if (fallback) return <WorldFallback reason={fallback} onRetry={() => { window.scrollTo(0, 0); setFallback(null); }} />;
  return <WorldScene onFallback={onFallback} />;
}

function WorldScene({ onFallback }: { onFallback: (reason: "motion" | "unavailable" | "manual") => void }) {
  const [activeStop, setActiveStop] = useState(0);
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
    const timeout = window.setTimeout(() => {
      if (!disposed) onFallback("unavailable");
    }, 14000);

    const start = async () => {
      const [THREE, { RoomEnvironment }] = await (ENGINE ??
        Promise.all([
          import("three") as Promise<typeof THREE_NS>,
          import("three/examples/jsm/environments/RoomEnvironment.js"),
        ]));
      performance.mark("w:three");
      await Promise.all([
        document.fonts.load(`600 40px ${SERIF}`),
        document.fonts.load(`500 28px ${TEXT}`),
        document.fonts.ready,
      ]).catch(() => {});
      if (disposed) return;
      performance.mark("w:fonts");

      const small = window.matchMedia("(max-width: 760px)").matches;
      const calm = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      // No-WebGL and reduced-motion users should never be left on an empty canvas.
      if (calm && !new URLSearchParams(location.search).has("film")) {
        onFallback("motion");
        return;
      }
      let renderer: THREE_NS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: cv,
          antialias: !small,
          powerPreference: "high-performance",
        });
      } catch {
        if (!disposed) onFallback("unavailable");
        return;
      }
      // full sharpness costs too much on large retina screens; start at 1.5 and step down if frames run long
      let ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(ratio);
      const params = new URLSearchParams(window.location.search);
      let tone =
        LOOKS[params.get("palette") ?? ""] ??
        (document.documentElement.classList.contains("dark")
          ? LOOKS.night
          : LOOKS.day);
      if (tone.day) {
        const w = new THREE.Color(0xffffff);
        tone = {
          ...tone,
          glow: tone.glow.map((g) => new THREE.Color(g).lerp(w, 0.55).getHex()),
        };
      }
      renderer.setClearColor(tone.air[0]);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = new URLSearchParams(
        window.location.search,
      ).has("film")
        ? tone.exposure * 0.9
        : tone.exposure;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(tone.air[0], tone.fog);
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
      scene.environmentIntensity = tone.env;
      scene.add(
        tone.day
          ? new THREE.HemisphereLight(tone.sky, tone.ground, tone.skyPower)
          : new THREE.AmbientLight(tone.sky, tone.skyPower),
      );
      const key = new THREE.DirectionalLight(tone.sun, tone.sunPower);
      // by day the sun is low and raking, so stone shows its relief
      if (tone.day) key.position.set(-9, 6, 8);
      else key.position.set(5, 9, 6);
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
          color: tone.stone,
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
        g.addColorStop(0, "rgba(23,42,65,0.97)");
        g.addColorStop(1, "rgba(9,18,32,0.97)");
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(3, 3, w - 6, h - 6, r);
        c.fill();
        c.strokeStyle = "rgba(121,238,215,0.75)";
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
      /** The first avatar must be there when the hall opens, so he never pops in. */
      const faces: Promise<void>[] = [];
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
        let done = () => {};
        if (id === "arrival") faces.push(new Promise<void>((r) => (done = r)));
        const tex = keep(
          loader.load(
            // the home page's film is recorded from a 2x upscaled picture, so he stays sharp full screen
            params.has("film") && pose === "wave"
              ? "/world/hassan-wave-hd.webp"
              : `/world/hassan-${pose}-v4.webp`,
            () => done(),
            undefined,
            () => done(),
          ),
        );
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
            c.fillStyle = "#eaf3ff";
            c.font = `600 54px ${SERIF}`;
            c.fillText(g.label, 38, 84);
            c.fillStyle = "#79eed7";
            c.fillRect(38, 104, 56, 2);
            c.fillStyle = "#b8cbe5";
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
            c.fillStyle = "#eaf3ff";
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
      const webLight = new THREE.PointLight(0xb3a0ff, 18, 9);
      webLight.position.set(3.6, 3.6, -33.6);
      scene.add(webLight);

      // ---- stop 6: six curated service exhibits in a two-tier installation
      platform(-5, -46, 2.9);
      const offers = OFFERS;
      offers.forEach((o, i) => {
        const tex = paint(
          (c, w, h) => {
            glass(c, w, h, 24);
            c.fillStyle = "#eaf3ff";
            c.font = `600 43px ${SERIF}`;
            const y = wrap(c, o.title, 40, 78, w - 80, 49, 2);
            c.fillStyle = "#79eed7";
            c.font = `600 76px ${SERIF}`;
            c.fillText(o.price, 38, y + 80, w - 76);
            c.font = `500 25px ${TEXT}`;
            wrap(c, o.note, 42, y + 128, w - 84, 30, 2);
            c.fillStyle = "rgba(121,238,215,0.5)";
            c.fillRect(40, y + 176, w - 80, 1);
            c.fillStyle = "#b8cbe5";
            c.font = `500 25px ${TEXT}`;
            wrap(c, o.body, 40, y + 226, w - 80, 37, 5);
            c.fillStyle = "#eaf3ff";
            c.font = `600 25px ${TEXT}`;
            c.fillText("Message me on WhatsApp", 40, h - 44);
          },
          520,
          700,
        );
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = -7.5 + col * 1.65;
        const y = row === 0 ? 2.65 : 0.95;
        const mesh = plaque(tex, 1.46, 1.58);
        mesh.position.set(x, y, -46 - Math.abs(col - 1) * 0.18);
        mesh.lookAt(-7.3, 1.75, -39.6);
        scene.add(mesh);
        const stand = new THREE.Mesh(
          keep(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 12)),
          gold,
        );
        stand.position.set(x, y - 0.85, mesh.position.z);
        if (row === 1) scene.add(stand);
        hot(mesh, new THREE.Vector3(-7.3, y, -39.6), 0.3, () =>
          window.open(whatsappLink(o.msg), "_blank", "noopener"),
        );
      });

      // ---- stop 7: experience, a colonnade of engraved monoliths, newest first
      platform(6.6, -58.4, 4.1);
      jobs.forEach((j, i) => {
        const tex = paint(
          (c, w, h) => {
            c.fillStyle = "#79eed7";
            c.font = `500 30px ${TEXT}`;
            c.fillText(j.period.replace("—", "to"), 40, 76);
            c.fillRect(40, 100, 48, 2);
            c.fillStyle = "#eaf3ff";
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
            c.fillStyle = "#b8cbe5";
            c.font = `500 28px ${TEXT}`;
            wrap(c, j.role.replace(" · ", ", "), 40, y + 6, w - 80, 38, 2);
            c.fillStyle = "rgba(184,203,229,0.8)";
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
            c.fillStyle = "#79eed7";
            c.font = `500 25px ${TEXT}`;
            c.fillText(pr.category.replace(" · ", ", "), 36, 62);
            c.fillStyle = "#eaf3ff";
            c.font = `600 62px ${SERIF}`;
            c.fillText(
              pr.title.length > 19 ? `${pr.title.slice(0, 18)}…` : pr.title,
              36,
              138,
            );
            c.fillStyle = "#b8cbe5";
            c.font = `500 23px ${TEXT}`;
            wrap(c, pr.blurb, 36, 190, w - 72, 33, 3);
            c.fillStyle = "rgba(184,203,229,0.75)";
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

      // ---- the hall itself: veined floor, colonnade, inscribed gates, braziers, tablets of record, a far skyline
      const veins = paint(
        (c, w, h) => {
          c.fillStyle = tone.veinBase;
          c.fillRect(0, 0, w, h);
          for (let n = 0; n < 26; n++) {
            let x = Math.random() * w;
            let y = Math.random() * h;
            let a = Math.random() * Math.PI * 2;
            const warm = Math.random() < 0.45;
            c.lineWidth = 0.6 + Math.random() * 1.6;
            c.strokeStyle = warm
              ? `rgba(${tone.veinWarm},${0.25 + Math.random() * 0.4})`
              : `rgba(${tone.veinCool},${0.12 + Math.random() * 0.25})`;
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
      floorMat.color.set(tone.floor);
      if (tone.day) {
        // polished marble by day: still reflective, far less mirror than onyx
        floorMat.metalness = 0.18;
        floorMat.roughness = 0.28;
      }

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

      // a colonnade of fluted sandstone columns on square bases
      const sand = keep(
        new THREE.MeshStandardMaterial({
          color: tone.sand,
          metalness: 0.05,
          roughness: 0.78,
          flatShading: true,
        }),
      );
      const bronze = keep(
        new THREE.MeshStandardMaterial({
          color: tone.bronze,
          metalness: 1,
          roughness: 0.38,
        }),
      );
      const colAt: [number, number][] = [];
      for (let n = 0; n <= 44; n++) {
        const q = walk.getPoint(n / 44);
        const tan = walk.getTangent(n / 44);
        for (const side of [-1, 1]) {
          const x = q.x + tan.z * side * 8.2;
          const z = q.z - tan.x * side * 8.2;
          if (
            clear(x, z, 4.6, 6.5) &&
            colAt.every((c) => Math.hypot(c[0] - x, c[1] - z) > 5.5)
          )
            colAt.push([x, z]);
        }
      }
      const colH = 15;
      const shafts = new THREE.InstancedMesh(
        keep(new THREE.CylinderGeometry(0.4, 0.47, colH, 18, 1)),
        sand,
        colAt.length,
      );
      const bases = new THREE.InstancedMesh(
        keep(new THREE.BoxGeometry(1.2, 0.36, 1.2)),
        sand,
        colAt.length,
      );
      const collars = new THREE.InstancedMesh(
        keep(new THREE.CylinderGeometry(0.52, 0.52, 0.09, 32)),
        bronze,
        colAt.length,
      );
      const mx = new THREE.Matrix4();
      colAt.forEach(([x, z], n) => {
        shafts.setMatrixAt(n, mx.makeTranslation(x, colH / 2, z));
        bases.setMatrixAt(n, mx.makeTranslation(x, 0.18, z));
        collars.setMatrixAt(n, mx.makeTranslation(x, 0.5, z));
      });
      scene.add(shafts, bases, collars);

      // stone gates between stops, each inscribed with the chapter it opens
      const pillarGeo = keep(new THREE.BoxGeometry(0.8, 5.6, 0.8));
      const lintelGeo = keep(new THREE.BoxGeometry(10.4, 0.9, 0.9));
      const inlayGeo = keep(new THREE.BoxGeometry(10.4, 0.03, 0.92));
      for (let n = 0; n < STOPS.length - 1; n++) {
        // stand it where neither pillar blocks a view of an exhibit
        let q = camRoute.getPoint(0);
        let tan = camRoute.getTangent(0);
        let half = 0;
        search: for (const f of [0.5, 0.42, 0.58, 0.34, 0.66]) {
          const at = (n + f) / (STOPS.length - 1);
          q = camRoute.getPoint(at);
          tan = camRoute.getTangent(at);
          for (const hw of [4.8, 6, 7.2]) {
            if (
              [-1, 1].every((sd) =>
                clear(q.x + tan.z * sd * hw, q.z - tan.x * sd * hw, 3.5, 4.5),
              )
            ) {
              half = hw;
              break search;
            }
          }
        }
        if (!half) continue;
        const gate = new THREE.Group();
        gate.position.set(q.x, 0, q.z);
        gate.rotation.y = Math.atan2(tan.x, tan.z);
        for (const side of [-1, 1]) {
          const pillar = new THREE.Mesh(pillarGeo, sand);
          pillar.position.set(side * half, 2.8, 0);
          gate.add(pillar);
        }
        const lintel = new THREE.Mesh(lintelGeo, sand);
        lintel.position.y = 6.05;
        lintel.scale.x = (half * 2 + 1.2) / 10.4;
        const inlay = new THREE.Mesh(inlayGeo, gold);
        inlay.position.y = 5.58;
        inlay.scale.x = lintel.scale.x;
        const name = plaque(
          paint(
            (c, w, h) => {
              c.textBaseline = "middle";
              c.textAlign = "center";
              c.fillStyle = "#79eed7";
              c.font = `500 64px ${SERIF}`;
              const label = STOPS[n + 1].label;
              const numeral = ROMAN[n + 1];
              const gap = 46;
              c.font = `600 86px ${SERIF}`;
              const lw = c.measureText(label).width;
              c.font = `500 64px ${SERIF}`;
              const nw = c.measureText(numeral).width;
              const x0 = (w - (nw + gap * 2 + lw)) / 2;
              c.fillText(numeral, x0 + nw / 2, h / 2 + 4);
              c.fillRect(x0 + nw + gap - 1, h * 0.24, 2, h * 0.52);
              c.fillStyle = "#eaf3ff";
              c.font = `600 86px ${SERIF}`;
              c.fillText(label, x0 + nw + gap * 2 + lw / 2, h / 2 + 2);
            },
            1024,
            128,
          ),
          5.6,
          0.7,
        );
        name.position.set(0, 6.05, -0.46);
        name.rotation.y = Math.PI;
        gate.add(lintel, inlay, name);
        scene.add(gate);
      }

      // a Greek-key band inlaid in the floor round each stop
      const keyTex = paint(
        (c, w) => {
          c.strokeStyle = "rgba(255,255,255,0.95)";
          c.lineWidth = 2.2;
          c.lineJoin = "miter";
          const units = 84;
          const r0 = w * 0.445;
          const r1 = w * 0.492;
          const at = (u: number, v: number, k: number) => {
            const a = ((k + u) / units) * Math.PI * 2;
            const r = r1 - (r1 - r0) * v;
            return [w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r] as const;
          };
          for (const r of [r0 - 5, r1 + 5]) {
            c.beginPath();
            c.arc(w / 2, w / 2, r, 0, Math.PI * 2);
            c.stroke();
          }
          const path: [number, number][] = [
            [0, 0],
            [0, 1],
            [0.8, 1],
            [0.8, 0.3],
            [0.4, 0.3],
            [0.4, 0.66],
          ];
          for (let k = 0; k < units; k++) {
            c.beginPath();
            path.forEach(([u, v], n) => {
              const [x, y] = at(u, v, k);
              if (n) c.lineTo(x, y);
              else c.moveTo(x, y);
            });
            c.stroke();
          }
        },
        1024,
        1024,
      );
      const keyGeo = keep(new THREE.PlaneGeometry(7.6, 7.6));
      const keyMat = keep(
        new THREE.MeshBasicMaterial({
          map: keyTex,
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
        }),
      );

      // braziers: bronze bowls of fire that light each stop
      const flameTex = paint(
        (c, w, h) => {
          const g = c.createRadialGradient(
            w / 2,
            h * 0.7,
            2,
            w / 2,
            h * 0.62,
            w * 0.5,
          );
          g.addColorStop(0, "rgba(255,244,214,1)");
          g.addColorStop(0.3, "rgba(255,176,74,0.85)");
          g.addColorStop(0.7, "rgba(214,84,26,0.3)");
          g.addColorStop(1, "rgba(160,40,10,0)");
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(w / 2, 0);
          c.bezierCurveTo(w * 1.05, h * 0.5, w * 0.95, h, w / 2, h);
          c.bezierCurveTo(w * 0.05, h, -w * 0.05, h * 0.5, w / 2, 0);
          c.fill();
        },
        64,
        128,
      );
      const flameMat = keep(
        new THREE.MeshBasicMaterial({
          map: flameTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
          toneMapped: false,
        }),
      );
      const flameGeo = keep(new THREE.PlaneGeometry(0.34, 0.62));
      const bowlGeo = keep(
        new THREE.SphereGeometry(
          0.27,
          28,
          14,
          0,
          Math.PI * 2,
          Math.PI / 2,
          Math.PI / 2,
        ),
      );
      const standGeo = keep(new THREE.CylinderGeometry(0.035, 0.11, 1.05, 12));
      const footGeo = keep(new THREE.CylinderGeometry(0.2, 0.24, 0.06, 24));
      const flames: {
        o: THREE_NS.Object3D;
        at: THREE_NS.Vector3;
        s: number;
      }[] = [];
      centres.forEach((c, n) => {
        if (!small) {
          // each area's band is inlaid in its own colour
          const mat = keep(keyMat.clone());
          mat.color.set(tone.accent[n % tone.accent.length]);
          if (tone.day) mat.opacity = 0.85;
          const band = new THREE.Mesh(keyGeo, mat);
          band.rotation.x = -Math.PI / 2;
          band.position.set(c[0], 0.009, c[2]);
          scene.add(band);
        }
        let lit = 0;
        const eye = STOPS[n].pos;
        const view = Math.atan2(c[2] - eye[2], c[0] - eye[0]);
        for (const turn of [1.75, -1.75, 2.1, -2.1, 1.4, -1.4]) {
          if (lit >= 2) break;
          const x = c[0] + Math.cos(view + turn) * 4.5;
          const z = c[2] + Math.sin(view + turn) * 4.5;
          if (!clear(x, z, 2.0, 0)) continue;
          const fire = new THREE.Group();
          fire.position.set(x, 0, z);
          const foot = new THREE.Mesh(footGeo, bronze);
          foot.position.y = 0.03;
          const stand = new THREE.Mesh(standGeo, bronze);
          stand.position.y = 0.56;
          const bowl = new THREE.Mesh(bowlGeo, bronze);
          bowl.position.y = 1.34;
          const flame = new THREE.Group();
          flame.position.y = 1.56;
          for (const turn of [0, Math.PI / 2]) {
            const f = new THREE.Mesh(flameGeo, flameMat);
            f.rotation.y = turn;
            flame.add(f);
          }
          fire.add(foot, stand, bowl, flame);
          scene.add(fire);
          flames.push({
            o: flame,
            at: new THREE.Vector3(x, 2.1, z),
            s: n * 3.1 + lit * 1.7,
          });
          lit++;
        }
      });

      // one warm light follows the walk from fire to fire: far cheaper than a light in every brazier
      const torch = new THREE.PointLight(0xff9d4d, 20, 14, 2);
      scene.add(torch);
      let nearFire = flames[0];
      if (nearFire) torch.position.copy(nearFire.at);

      // tablets of record: each stone states one fact about his work
      const slabGeo = keep(new THREE.BoxGeometry(0.98, 1.36, 0.12));
      const footing = keep(new THREE.BoxGeometry(1.16, 0.2, 0.34));
      let made = 0;
      let lastAt = -9;
      const limit = Math.min(RECORD.length, small ? 8 : RECORD.length);
      for (let n = 0; n < 96 && made < limit; n++) {
        const at = (n + 0.5) / 96;
        const q = walk.getPoint(at);
        const tan = walk.getTangent(at);
        const side = n % 2 ? 1 : -1;
        const off = 3.6 + (n % 3) * 1.0;
        const x = q.x + tan.z * side * off;
        const z = q.z - tan.x * side * off;
        if (!clear(x, z, 2.5, 3.9)) continue;
        if (n - lastAt < 4) continue; // spread them along the whole walk
        lastAt = n;
        const [figure, line] = RECORD[made++];
        let near = routePts[0];
        for (const r of routePts)
          if (Math.hypot(r.x - x, r.z - z) < Math.hypot(near.x - x, near.z - z))
            near = r;
        const stele = new THREE.Group();
        stele.position.set(x, 0, z);
        stele.rotation.y = Math.atan2(near.x - x, near.z - z);
        stele.scale.setScalar(1.25);
        const foot = new THREE.Mesh(footing, sand);
        foot.position.y = 0.1;
        const slab = new THREE.Mesh(slabGeo, stone);
        slab.position.y = 0.88;
        const face = plaque(
          paint(
            (c, w, h) => {
              const g = c.createLinearGradient(0, 0, 0, h);
              g.addColorStop(0, "#1c1712");
              g.addColorStop(1, "#110e0b");
              c.fillStyle = g;
              c.fillRect(0, 0, w, h);
              c.strokeStyle = "rgba(121,238,215,0.8)";
              c.lineWidth = 2;
              c.strokeRect(16, 16, w - 32, h - 32);
              // corner traces: a circuit drawn like a carved key
              c.lineWidth = 1.5;
              for (const [sx, sy] of [
                [1, 1],
                [-1, 1],
                [1, -1],
                [-1, -1],
              ]) {
                const ox = sx > 0 ? 30 : w - 30;
                const oy = sy > 0 ? 30 : h - 30;
                c.beginPath();
                c.moveTo(ox, oy + sy * 44);
                c.lineTo(ox, oy);
                c.lineTo(ox + sx * 44, oy);
                c.moveTo(ox + sx * 14, oy + sy * 30);
                c.lineTo(ox + sx * 14, oy + sy * 14);
                c.lineTo(ox + sx * 30, oy + sy * 14);
                c.stroke();
                c.beginPath();
                c.arc(ox + sx * 30, oy + sy * 14, 3, 0, Math.PI * 2);
                c.fillStyle = "rgba(121,238,215,0.9)";
                c.fill();
              }
              c.textAlign = "center";
              c.fillStyle = "#e3c58a";
              let size = 92;
              do {
                c.font = `600 ${size}px ${SERIF}`;
                size -= 4;
              } while (c.measureText(figure).width > w - 90 && size > 40);
              c.fillText(figure, w / 2, h * 0.43);
              c.fillRect(w / 2 - 40, h * 0.5, 80, 2);
              c.fillStyle = "#e9e1d2";
              c.font = `500 31px ${TEXT}`;
              wrap(c, line, w / 2, h * 0.62, w - 110, 42, 4);
            },
            512,
            704,
          ),
          0.9,
          1.24,
        );
        face.position.set(0, 0.88, 0.064);
        // the same words on the back, so it reads from either side of the walk
        const rear = new THREE.Mesh(face.geometry, face.material);
        rear.position.set(0, 0.88, -0.064);
        rear.rotation.y = Math.PI;
        stele.add(foot, slab, face, rear);
        scene.add(stele);
      }

      // the far skyline: pyramids, ziggurats, temples and aqueducts against a low glow, under old stars
      const horizon = new THREE.Mesh(
        keep(new THREE.SphereGeometry(118, 48, 24)),
        keep(
          new THREE.MeshBasicMaterial({
            map: paint(
              (c, w, h) => {
                // drawn at half size and scaled: the sky is far away and soft, and the smaller texture loads faster
                c.scale(w / 4096, h / 1024);
                w = 4096;
                h = 1024;
                const g = c.createLinearGradient(0, 0, 0, h);
                if (tone.day) {
                  // golden hour: a deeper warm sky overhead, brightest at the horizon
                  g.addColorStop(0, "rgb(214,206,198)");
                  g.addColorStop(0.3, "rgb(232,224,214)");
                  g.addColorStop(0.47, "rgb(250,242,230)");
                  g.addColorStop(0.5, "rgb(255,250,240)");
                  g.addColorStop(0.512, "rgba(255,255,255,0)");
                  c.fillStyle = g;
                  c.fillRect(0, 0, w, h);
                }
                if (!tone.day) {
                  g.addColorStop(0, "rgba(255,255,255,0)");
                  g.addColorStop(0.36, "rgba(255,255,255,0.01)");
                  g.addColorStop(0.455, "rgba(255,255,255,0.1)");
                  g.addColorStop(0.5, "rgba(255,255,255,0.42)");
                  g.addColorStop(0.512, "rgba(255,255,255,0)");
                  c.fillStyle = g;
                  c.fillRect(0, 0, w, h);
                  for (let k = 0; k < 520; k++) {
                    c.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.6})`;
                    const r = Math.random() < 0.08 ? 1.6 : 0.8;
                    c.fillRect(
                      Math.random() * w,
                      Math.random() ** 1.6 * h * 0.45,
                      r,
                      r,
                    );
                  }
                }
                // cut the monuments out of the glow
                // by night they are cut out of the glow; by day they stand in the haze, a shade darker than the sky
                c.globalCompositeOperation = tone.day
                  ? "source-over"
                  : "destination-out";
                c.fillStyle = tone.day ? "rgba(150,128,112,0.42)" : "#000";
                const y0 = h * 0.5 + 2;
                let x = 0;
                let kind = 0;
                while (x < w) {
                  const s = 0.7 + Math.random() * 0.8;
                  const bw = (40 + Math.random() * 50) * s;
                  const bh = (16 + Math.random() * 22) * s;
                  c.beginPath();
                  if (kind % 4 === 0) {
                    c.moveTo(x, y0);
                    c.lineTo(x + bw / 2, y0 - bh * 1.25);
                    c.lineTo(x + bw, y0);
                  } else if (kind % 4 === 1) {
                    for (let t = 0; t < 4; t++)
                      c.rect(
                        x + (bw * t) / 9,
                        y0 - (bh * (t + 1)) / 4,
                        bw - (bw * t * 2) / 9,
                        bh / 4 + 1,
                      );
                  } else if (kind % 4 === 2) {
                    c.rect(x, y0 - bh * 0.16, bw, bh * 0.16);
                    c.rect(x, y0 - bh * 0.9, bw, bh * 0.14);
                    for (let t = 0; t <= 6; t++)
                      c.rect(
                        x + (bw - 4) * (t / 6),
                        y0 - bh * 0.8,
                        4,
                        bh * 0.7,
                      );
                    c.moveTo(x - 3, y0 - bh * 0.9);
                    c.lineTo(x + bw / 2, y0 - bh * 1.25);
                    c.lineTo(x + bw + 3, y0 - bh * 0.9);
                  } else {
                    c.rect(x, y0 - bh * 0.62, bw * 1.6, bh * 0.14);
                    for (let t = 0; t <= 5; t++)
                      c.rect(
                        x + bw * 1.6 * (t / 5) - 2,
                        y0 - bh * 0.5,
                        5,
                        bh * 0.5,
                      );
                  }
                  c.fill();
                  x +=
                    bw * (kind % 4 === 3 ? 1.6 : 1) + 30 + Math.random() * 150;
                  kind += 1 + Math.floor(Math.random() * 3);
                }
                c.globalCompositeOperation = "source-over";
              },
              2048,
              512,
            ),
            color: tone.glow[0],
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
      const air = new THREE.Color(tone.air[0]);
      const airTo = new THREE.Color();
      const glowTo = new THREE.Color();

      // ---- interaction
      const pointer = new THREE.Vector2(0, 0);
      const film = new URLSearchParams(window.location.search).has("film");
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

      const onContextLost = (event: Event) => {
        event.preventDefault();
        if (!disposed) onFallback("unavailable");
      };
      cv.addEventListener("webglcontextlost", onContextLost);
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
      let vel = 0;
      let slow = 0;
      let frames = 0;
      let t = 0;
      let shown = false;
      let currentStop = -1;
      const told = new Set<string>();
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

      performance.mark("w:built");
      const frame = (now: number) => {
        if (!film) raf = requestAnimationFrame(frame);
        const dt = prev
          ? Math.max(0, Math.min(0.05, (now - prev) / 1000))
          : 0.016;
        prev = now;
        t = film ? now / 1000 : t + dt;
        if (film) {
          // filming the home page's hero plate: a slow, looping drift instead of the pointer
          const a = (Math.PI * 2 * t) / FILM_LOOP;
          pointer.set(Math.sin(a) * 0.75, Math.sin(a * 2) * 0.3);
        }

        // camera: ease along the path as the page scrolls, lingering at each stop
        if (calm) p = progress();
        else {
          // a critically damped spring: it eases in and out instead of lurching after each scroll tick
          const w = 4.2;
          vel += ((progress() - p) * w * w - 2 * w * vel) * dt;
          p += vel * dt;
        }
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
        if (film) {
          // the hero plate: closer, lower, him on the right third, the hall falling away behind
          camera.position.set(
            -0.55 + drift.x * 0.35,
            1.22 - drift.y * 0.12,
            2.75 + Math.sin((Math.PI * 2 * t) / FILM_LOOP) * 0.12,
          );
          camera.lookAt(-0.05 + drift.x * 0.12, 1.12, 0);
        }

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
        // the torch light glides to the fire nearest what the camera is looking at
        for (const f of flames)
          if (
            f.at.distanceToSquared(look) < nearFire.at.distanceToSquared(look)
          )
            nearFire = f;
        if (nearFire) torch.position.lerp(nearFire.at, 1 - Math.exp(-dt * 2.5));
        // the hall: fires flicker, and the air takes each stop's colour
        if (!calm)
          for (const f of flames) {
            const k =
              Math.sin(t * 11 + f.s) * 0.5 + Math.sin(t * 17.3 + f.s * 2) * 0.5;
            f.o.scale.set(1 + k * 0.08, 1 + k * 0.16, 1 + k * 0.08);
            f.o.rotation.y = t * 0.8 + f.s;
            if (f === nearFire)
              torch.intensity = (20 + k * 4) * (tone.day ? 0.3 : 1);
          }
        air.copy(airTo.set(tone.air[i])).lerp(airTo.set(tone.air[i + 1]), u);
        (scene.fog as THREE_NS.FogExp2).color.copy(air);
        renderer.setClearColor(air);
        horizon.position.copy(camera.position).setY(0);
        (horizon.material as THREE_NS.MeshBasicMaterial).color
          .set(tone.glow[i])
          .lerp(glowTo.set(tone.glow[i + 1]), u);

        const nearest = u < 0.5 ? i : i + 1;
        if (nearest !== currentStop && !disposed) {
          currentStop = nearest;
          setActiveStop(nearest);
        }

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
            el.inert = o <= 0.6;
          }
          dots.get(s.id)?.setAttribute("data-on", d < 0.06 ? "1" : "0");
        }
        if (bar) bar.style.transform = `scaleX(${p})`;

        renderer.render(scene, camera);
        // if frames keep running long, draw fewer pixels
        if (shown && dt > 0.026) slow++;
        if (++frames % 90 === 0) {
          if (slow > 30 && ratio > 1) {
            ratio = Math.max(1, ratio - 0.25);
            renderer.setPixelRatio(ratio);
            fit();
          }
          slow = 0;
        }
        if (!shown) {
          shown = true;
          window.clearTimeout(timeout);
          lift();
          performance.mark("w:shown");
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
      cleanup = () => {
        cancelAnimationFrame(raf);
        document.removeEventListener("visibilitychange", run);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("click", onClick);
        window.removeEventListener("resize", fit);
        root.removeEventListener("click", onJump);
        cv.removeEventListener("webglcontextlost", onContextLost);
        for (const who of people) {
          who.video?.pause();
          who.video?.removeAttribute("src");
        }
        for (const d of disposables) d.dispose();
        renderer.dispose();
      };

      // compile every shader off the main thread where the browser allows it, and wait for his picture
      await Promise.race([
        Promise.all([
          renderer.compileAsync(scene, camera).catch(() => {}),
          ...faces,
        ]),
        new Promise((r) => setTimeout(r, 2500)),
      ]);
      if (disposed) return;
      if (film) {
        // a frame on demand at an exact time, for recording the hero plate
        (window as unknown as { __film?: (s: number) => void }).__film = (
          sec: number,
        ) => {
          prev = (sec - 1 / 24) * 1000;
          frame(sec * 1000);
        };
        window.clearTimeout(timeout);
        lift();
      } else run();


    };

    start().catch(() => { if (!disposed) onFallback("unavailable"); });
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      cleanup();
    };
  }, [onFallback]);

  const panel =
    "world-panel pointer-events-none fixed inset-x-0 bottom-32 z-10 px-5 opacity-0 [text-shadow:0_1px_18px_rgba(var(--hero-veil),0.95),0_0_2px_rgba(var(--hero-veil),0.8)] sm:inset-x-auto sm:bottom-28 sm:left-[6vw] sm:max-w-xl sm:px-0";
  const lede = "mt-5 text-lg leading-relaxed text-fg-soft";
  const kicker = "mb-3 text-base text-accent";
  const h2 = "lux-serif text-[2.6rem] sm:text-7xl";
  const rail =
    "-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [text-shadow:none] sm:hidden";
  const card =
    "w-[74vw] shrink-0 snap-center rounded-md border border-line-strong bg-surface/90 p-4 text-left backdrop-blur-sm";

  return (
    <div ref={rootRef} className="relative bg-bg text-fg">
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
            "radial-gradient(120% 90% at 50% 45%, transparent 55%, var(--walk-vignette) 100%)",
        }}
        aria-hidden
      />
      <div
        ref={barRef}
        className="fixed inset-x-0 top-0 z-30 h-[2px] origin-left bg-accent"
        style={{ transform: "scaleX(0)" }}
      />

      <header className="world-nav fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-5 py-3 sm:px-[6vw]">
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
          <Link
            href="/"
            className="btn btn-quiet hidden !py-2.5 sm:inline-flex"
          >
            Full site
          </Link>
          <SoundToggle />
          <button type="button" onClick={() => onFallback("manual")} className="btn btn-quiet !px-3 !py-2 text-sm">2D view</button>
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
        className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 xl:flex"
        aria-label="Progress"
      >
        {STOPS.map((s) => (
          <li key={s.id}>
            <a
              href="#"
              data-go={s.id}
              data-dot={s.id}
              data-on={activeStop === STOPS.indexOf(s) ? "1" : "0"}
              aria-current={activeStop === STOPS.indexOf(s) ? "step" : undefined}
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

      <div className="world-controls" aria-label="Walkthrough controls">
        <a className="btn btn-quiet" href="#" data-go={STOPS[Math.max(0, activeStop - 1)].id} aria-disabled={activeStop === 0} onClick={activeStop === 0 ? (e) => e.preventDefault() : undefined}>Previous</a>
        <div className="world-progress">
          <label htmlFor="world-select">Scene {activeStop + 1} of {STOPS.length}</label>
          <select id="world-select" value={STOPS[activeStop].id} onChange={(e) => rootRef.current?.querySelector<HTMLElement>(`[data-dot="${e.target.value}"]`)?.click()}>
            {STOPS.map((stop) => <option key={stop.id} value={stop.id}>{stop.label}</option>)}
          </select>
        </div>
        <a className="btn btn-primary" href="#" data-go={STOPS[Math.min(STOPS.length - 1, activeStop + 1)].id} aria-disabled={activeStop === STOPS.length - 1} onClick={activeStop === STOPS.length - 1 ? (e) => e.preventDefault() : undefined}>Next</a>
      </div>

      <section data-stop="arrival" className={panel} style={{ opacity: 1 }}>
        <p className="mb-4 text-lg text-fg-soft">
          Ali Hassan, senior full stack and AI engineer
        </p>
        <h1 className="lux-serif text-5xl sm:text-[5.2rem]">
          Software. AI. Mobile. Digital commerce.
        </h1>
        <p className={lede}>Scroll or use the scene controls to explore my studio.</p>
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
          Explore six service exhibits. Select one to start a conversation, or browse specific packages, pricing and milestones.
        </p>
        <Link className="btn btn-primary mt-4" href="/#services">Full service catalogue & pricing</Link>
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
        <Link className="btn btn-quiet mt-6" href="/#experience">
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
        <Link className="btn btn-quiet mt-6" href="/#projects">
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
          <Link className="btn btn-quiet" href="/#estimate">
            Book a $5 consultation
          </Link>
          <Link className="btn btn-quiet" href="/#contact">
            Project inquiry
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
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden bg-bg transition-opacity duration-[1100ms] ease-out"
        aria-hidden
      >
        {/* the hall, out of focus, while the real one is built: it sharpens into the scene */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/hall-day-still-800.webp"
          alt=""
          className="absolute inset-0 h-full w-full scale-110 object-cover object-[70%_center] opacity-70 blur-2xl dark:hidden"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/hall-night-still-800.webp"
          alt=""
          className="absolute inset-0 hidden h-full w-full scale-110 object-cover object-[70%_center] opacity-60 blur-2xl dark:block"
        />
        <p className="lux-serif absolute inset-x-0 bottom-[16vh] text-center text-xl text-accent">
          Opening the studio
        </p>
      </div>

      {/* The scroll track: its height is the length of the walk. */}
      <div ref={trackRef} style={{ height: "980vh" }} aria-hidden />
    </div>
  );
}
