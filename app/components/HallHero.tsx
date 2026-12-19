"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { WHATSAPP_NUMBER } from "../story/content";

const RECORD = [
  ["7 years", "building software for clients"],
  ["11 products", "shipped and in use"],
  ["6 companies", "engineering teams worked in"],
  ["4 continents", "where my clients are"],
];

const WHATSAPP = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Ali, I saw your site and would like to talk about a project.",
)}`;

/**
 * The home page's first screen: a film of the torch-lit hall from the 3D walk, him waving,
 * with the headline over its dark side. The still shows at once; the loop fades in once it can play.
 */
export default function HallHero() {
  const rootRef = useRef<HTMLElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // the loop: chosen by screen size, skipped on data saver, and fetched only after the page has loaded
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // golden-hour film in the light theme, the torch-lit one at night
    let started = false;
    const load = () => {
      started = true;
      const night = document.documentElement.classList.contains("dark");
      const size = window.innerWidth < 900 ? "854" : "1280";
      const src = `/home/hall-${night ? "night" : "day"}-${size}.mp4`;
      if (v.getAttribute("src") === src) return;
      v.removeAttribute("data-on");
      v.src = src;
      v.play().catch(() => {});
    };
    const onPlay = () => v.setAttribute("data-on", "1");
    v.addEventListener("playing", onPlay);
    const theme = new MutationObserver(() => started && load());
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    if (document.readyState === "complete") setTimeout(load, 200);
    else
      window.addEventListener("load", () => setTimeout(load, 200), {
        once: true,
      });
    return () => {
      v.removeEventListener("playing", onPlay);
      theme.disconnect();
    };
  }, []);

  // depth: the hall moves against the pointer and falls back as you scroll away; the words move less
  useEffect(() => {
    const root = rootRef.current;
    const plate = plateRef.current;
    const text = textRef.current;
    if (!root || !plate || !text) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const aim = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let raf = 0;
    let seen = true;
    const onMove = (e: PointerEvent) => {
      aim.x = e.clientX / window.innerWidth - 0.5;
      aim.y = e.clientY / window.innerHeight - 0.5;
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!seen) return;
      at.x += (aim.x - at.x) * 0.06;
      at.y += (aim.y - at.y) * 0.06;
      const h = root.offsetHeight || 1;
      const s = Math.min(1, Math.max(0, window.scrollY / h));
      plate.style.transform = `translate3d(${(-at.x * 22).toFixed(2)}px, ${(-at.y * 14 + s * h * 0.28).toFixed(2)}px, 0) scale(${(1.04 + s * 0.08).toFixed(4)})`;
      text.style.transform = `translate3d(${(at.x * 6).toFixed(2)}px, ${(at.y * 4 - s * 60).toFixed(2)}px, 0)`;
      text.style.opacity = String(1 - s * 1.3);
    };
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    io.observe(root);
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section
      id="top"
      ref={rootRef}
      className="hall-hero relative isolate flex min-h-[640px] h-[100svh] flex-col overflow-hidden bg-bg text-[var(--hero-ink)]"
    >
      <div
        ref={plateRef}
        className="hall-plate absolute inset-0 -z-10 will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/hall-day-poster.webp"
          srcSet="/home/hall-day-poster-800.webp 800w, /home/hall-day-poster.webp 1600w"
          sizes="100vw"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[70%_center] dark:hidden"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/hall-night-poster.webp"
          srcSet="/home/hall-night-poster-800.webp 800w, /home/hall-night-poster.webp 1600w"
          sizes="100vw"
          alt=""
          loading="lazy"
          className="absolute inset-0 hidden h-full w-full object-cover object-[70%_center] dark:block"
        />
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          className="hall-video absolute inset-0 h-full w-full object-cover object-[70%_center]"
        />
      </div>
      <div
        className="hall-fade pointer-events-none absolute inset-0 -z-10"
        aria-hidden
      />

      <div
        ref={textRef}
        className="container-x relative flex w-full flex-1 flex-col justify-end px-5 pb-10 pt-28 md:justify-center md:px-8 md:pb-0"
      >
        <div className="max-w-[40rem]">
          <p
            className="hall-in text-[0.95rem] text-[var(--hero-kicker)] font-medium"
            style={{ animationDelay: "0.1s" }}
          >
            Ali Hassan, senior full stack and AI engineer
          </p>
          <h1
            className="hall-in display mt-4 text-[2.45rem] leading-[1] sm:text-6xl lg:text-[5.4rem]"
            style={{ animationDelay: "0.18s" }}
          >
            I build the product, the backend it runs on, and the AI inside it.
          </h1>
          <p
            className="hall-in mt-6 max-w-[34rem] text-[1.06rem] leading-relaxed text-[var(--hero-soft)]"
            style={{ animationDelay: "0.3s" }}
          >
            Seven years taking web, mobile and AI products from the first
            diagram to the cloud they run on, for teams on four continents.
          </p>
          <div
            className="hall-in mt-8 flex flex-wrap gap-3"
            style={{ animationDelay: "0.42s" }}
          >
            <Link href="/world" className="btn btn-primary">
              Walk through my work in 3D
            </Link>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="btn hall-ghost"
            >
              Message me on WhatsApp
            </a>
          </div>
        </div>
      </div>

      <dl
        className="hall-in container-x relative hidden w-full grid-cols-4 px-8 pb-9 md:grid"
        style={{ animationDelay: "0.6s" }}
      >
        {RECORD.map(([figure, line]) => (
          <div key={figure} className="border-l border-[var(--hero-line)] pl-5">
            <dt className="display text-[1.7rem] text-[var(--hero-figure)]">
              {figure}
            </dt>
            <dd className="mt-1 text-sm text-[var(--hero-soft)]">{line}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
