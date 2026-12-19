"use client";

import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { SoundProvider } from "./components/SoundProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  // The 3D walk glides its own camera, so it keeps native scrolling.
  const walk = path === "/world";
  // Eased wheel scrolling on desktop only. Phones keep native scrolling, which
  // is already smooth, and anyone who asks for reduced motion gets none of it.
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!fine || reduce || walk) return;
    let lenis: { destroy: () => void } | undefined;
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.95,
        smoothWheel: true,
        autoRaf: true,
        anchors: true,
      });
    });
    return () => {
      cancelled = true;
      lenis?.destroy();
    };
  }, [walk]);

  // ?palette=a|b|c previews one of the three palettes on any page
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("palette");
    if (p) document.documentElement.dataset.palette = p;
  }, [path]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      storageKey="alihexan-theme"
      enableSystem={false}
    >
      <SoundProvider>{children}</SoundProvider>
    </ThemeProvider>
  );
}
