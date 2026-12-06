"use client";

import { useEffect, useRef, useState } from "react";
import { speech } from "../story/speech";
import talk from "../story/talk.json";

/**
 * Ali himself: his portrait, brought to life. At rest a short loop of him
 * breathing and blinking plays. When a line is spoken that has a matching
 * clip, that clip plays in step with the audio, so his lips say the words.
 * Lines without a clip yet are spoken over the resting loop.
 */

const CLIPS = talk as Record<string, string>;
const BASE = "/avatar/photo";

export default function AvatarPhoto({
  speaking,
  framing = "bust",
  className = "",
}: {
  speaking: boolean;
  /** "face" zooms in on his head for small tiles. */
  framing?: "bust" | "face";
  /** Must position the box (relative or absolute) and give it a size. */
  className?: string;
}) {
  const talkRef = useRef<HTMLVideoElement>(null);
  const speakingRef = useRef(speaking);
  const [talking, setTalking] = useState(false);

  useEffect(() => {
    speakingRef.current = speaking;
  }, [speaking]);

  useEffect(() => {
    const v = talkRef.current;
    if (!v) return;
    let current: string | undefined;
    let hide = 0;

    const tick = () => {
      const s = speech.get();
      const want = speakingRef.current && s.active && s.text ? CLIPS[s.text] : undefined;
      if (want !== current) {
        current = want;
        window.clearTimeout(hide);
        if (want) {
          v.src = `${BASE}/${want}`;
          v.currentTime = Math.max(0, s.t ?? 0);
          v.play().catch(() => {});
          setTalking(true);
        } else {
          setTalking(false);
          hide = window.setTimeout(() => v.pause(), 220);
        }
      } else if (want && s.t !== undefined && v.readyState >= 2 && Math.abs(v.currentTime - s.t) > 0.14) {
        v.currentTime = s.t; // keep his lips on the words
      }
    };
    const id = window.setInterval(tick, 80);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(hide);
    };
  }, []);

  const zoom = framing === "face" ? { transform: "scale(1.75)", transformOrigin: "50% 26%" } : undefined;
  const layer = "absolute inset-0 h-full w-full object-cover object-top";

  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="absolute inset-0" style={zoom}>
        <video
          src={`${BASE}/idle.mp4`}
          poster={`${BASE}/rest.webp`}
          muted
          loop
          autoPlay
          playsInline
          preload="metadata"
          aria-label="Ali Hassan"
          className={layer}
        />
        <video
          ref={talkRef}
          muted
          playsInline
          preload="none"
          aria-hidden
          className={`${layer} transition-opacity duration-150 ease-out`}
          style={{ opacity: talking ? 1 : 0 }}
        />
      </div>
    </div>
  );
}
