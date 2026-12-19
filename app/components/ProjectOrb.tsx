"use client";

import { useEffect, useRef } from "react";
import { projectId, projects } from "./Projects";

/**
 * A slowly turning ring of tablets, one per shipped product. Drag to spin it; a tablet scrolls to
 * its project below. Plain CSS 3D, so it costs no 3D engine and nothing on load.
 */
export default function ProjectOrb() {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!stage || !world) return;
    const cards = [...world.querySelectorAll<HTMLElement>("[data-card]")];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = cards.length;
    const step = 360 / n;
    const place = () => {
      // a ring wide enough that neighbouring tablets just clear each other
      const cw = cards[0]?.offsetWidth ?? 200;
      const R = (cw * 1.12 * n) / (2 * Math.PI);
      cards.forEach((c, i) => {
        c.style.transform = `translate(-50%, -50%) rotateY(${(i * step).toFixed(2)}deg) translateZ(${R.toFixed(1)}px)`;
      });
      world.style.setProperty("--ring", `${R.toFixed(0)}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(stage);

    let spin = 0;
    let tilt = -14;
    let vx = 0;
    let vy = 0;
    let drag: { x: number; y: number; moved: number } | null = null;
    let seen = false;
    let raf = 0;
    let last = 0;
    const d2r = Math.PI / 180;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      if (!seen) return;
      if (!drag) {
        spin += vx;
        tilt = Math.max(-22, Math.min(6, tilt + vy));
        vx *= 0.94;
        vy *= 0.94;
        if (!calm) spin += dt * 7; // a slow turn while nobody is holding it
      }
      world.style.transform = `translateZ(calc(var(--ring) * -0.55)) rotateX(${tilt.toFixed(2)}deg) rotateY(${spin.toFixed(2)}deg)`;
      // nearer tablets are brighter and in front; the far side fades into the stone
      cards.forEach((c, i) => {
        const k = (Math.cos((i * step + spin) * d2r) + 1) / 2;
        c.style.opacity = (0.1 + 0.9 * k * k * k).toFixed(3);
        c.style.zIndex = String(Math.round(k * 100));
        c.style.pointerEvents = k > 0.55 ? "auto" : "none";
      });
    };
    raf = requestAnimationFrame(frame);
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    io.observe(stage);

    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      vx = vy = 0;
      if (e.pointerType !== "touch") stage.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      vx = dx * 0.25;
      vy = e.pointerType === "touch" ? 0 : -dy * 0.15;
      spin += vx;
      tilt = Math.max(-22, Math.min(6, tilt + vy));
    };
    const up = () => {
      // a real drag keeps its momentum and does not count as a click
      if (drag && drag.moved > 8) stage.dataset.dragged = "1";
      drag = null;
      setTimeout(() => delete stage.dataset.dragged, 0);
    };
    const click = (e: MouseEvent) => {
      if (stage.dataset.dragged) {
        e.preventDefault();
        return;
      }
      const card = (e.target as Element).closest<HTMLElement>("[data-card]");
      if (!card) return;
      e.preventDefault();
      document
        .getElementById(card.dataset.card!)
        ?.scrollIntoView({
          behavior: calm ? "auto" : "smooth",
          block: "center",
        });
    };
    stage.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    stage.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      stage.removeEventListener("click", click);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="orb-stage relative mb-14 h-[340px] select-none md:h-[440px]"
      aria-label="A turning gallery of the products below. Drag to spin it; choose one to jump to it."
      role="group"
    >
      <div
        className="orb-glow pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div ref={worldRef} className="orb-world absolute left-1/2 top-1/2">
        {projects.map((p) => (
          <a
            key={p.title}
            href={`#${projectId(p.title)}`}
            data-card={projectId(p.title)}
            className="orb-card"
          >
            <span className="display block text-[1.35rem] leading-tight md:text-[1.6rem]">
              {p.title}
            </span>
            <span className="mt-1 block text-[0.8rem] text-muted">
              {p.category.replace(/ · /g, ", ")}
            </span>
          </a>
        ))}
      </div>
      <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-sm text-muted">
        Drag to turn the gallery. Choose a tablet to read about it.
      </p>
    </div>
  );
}
