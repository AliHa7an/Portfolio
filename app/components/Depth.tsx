"use client";

import { useEffect } from "react";

const CARDS =
  ".service-card, .blog-card, .details-page .raised, #projects li > a, #projects li > div";

/**
 * Cards on the home page lean toward the pointer, with a torchlight that follows it across their face.
 * One listener for the whole page; pointer devices only, and nothing for reduced motion.
 */
export default function Depth() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let card: HTMLElement | null = null;
    let raf = 0;
    let ev: PointerEvent | null = null;

    const settle = (el: HTMLElement) => {
      el.style.transform = "";
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
      el.removeAttribute("data-lit");
    };
    const paint = () => {
      raf = 0;
      if (!ev) return;
      const el =
        (ev.target as Element | null)?.closest<HTMLElement>(CARDS) ?? null;
      if (card && card !== el) settle(card);
      card = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width;
      const y = (ev.clientY - r.top) / r.height;
      // big panels lean less than small cards
      const k = Math.min(1, 520 / Math.max(r.width, 1));
      el.setAttribute("data-lit", "1");
      el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      el.style.transform = `perspective(1100px) rotateX(${((0.5 - y) * 7 * k).toFixed(2)}deg) rotateY(${((x - 0.5) * 9 * k).toFixed(2)}deg) translateZ(0)`;
    };
    const onMove = (e: PointerEvent) => {
      ev = e;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      if (card) settle(card);
      card = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (card) settle(card);
    };
  }, []);
  return null;
}
