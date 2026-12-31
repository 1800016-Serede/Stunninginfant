"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import SculptureStill from "@/components/hero/SculptureStill";

const ParticleJourney = dynamic(() => import("./ParticleJourney"), {
  ssr: false,
  loading: () => null,
});

/**
 * The journey is decoration with a job, so it never blocks the page: it mounts
 * after first paint, keeps out of the way when the visitor asks for reduced
 * motion, and gets a smaller field and a shorter route on phones.
 */
export default function JourneyLayer() {
  const [mode, setMode] = useState<"still" | "full" | "mobile">("still");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let webgl = false;
    try {
      const canvas = document.createElement("canvas");
      webgl = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      webgl = false;
    }
    if (!webgl) return;


    // Deferred by a frame: the capability probe is synchronous, but the
    // resulting state change is not, so React never sees a setState inside
    // the effect body itself.
    const frame = requestAnimationFrame(() =>
      setMode(window.innerWidth < 768 ? "mobile" : "full"),
    );

    return () => cancelAnimationFrame(frame);
  }, []);

  if (mode === "full" || mode === "mobile") {
    return <ParticleJourney mobile={mode === "mobile"} />;
  }

  // Reduced motion, or no WebGL: one quiet still instead of the journey.
  return (
    <div className="still-backdrop" aria-hidden>
      <div className="relative aspect-square w-[min(80vw,540px)]">
        <SculptureStill />
      </div>
    </div>
  );
}
