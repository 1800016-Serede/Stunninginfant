"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import SculptureStill from "./SculptureStill";

// The scene is loaded on the client only, after the browser has told us it
// can carry it. The heading and buttons never wait on this file.
const GyroscopeScene = dynamic(() => import("./GyroscopeScene"), {
  ssr: false,
  loading: () => <SculptureStill />,
});

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

export default function HeroSculpture() {
  const wrap = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"still" | "scene">("still");
  const [visible, setVisible] = useState(true);

  // Reduced motion, a failed WebGL context or a locked-down browser all keep
  // the still. It is the same composition, so nothing jumps.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && supportsWebGL()) setMode("scene");
  }, []);

  // Stop rendering the moment the hero leaves the viewport.
  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "140px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      className="relative mx-auto aspect-square w-full max-w-[560px]"
    >
      <div
        aria-hidden
        className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_46%,rgba(124,92,255,0.30),transparent_64%)] blur-2xl"
      />
      {mode === "scene" ? (
        <GyroscopeScene active={visible} />
      ) : (
        <SculptureStill />
      )}
      {mode === "still" ? (
        <p className="absolute -bottom-1 left-0 text-[10px] uppercase tracking-[0.26em] text-ink-dim">
          Still image · motion reduced
        </p>
      ) : null}
    </div>
  );
}
