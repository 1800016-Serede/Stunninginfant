"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { showcase } from "@/content/projects";

const COUNT = showcase.length;
const STEP = 360 / COUNT;
const AUTOPLAY_MS = 5200;
const IDLE_RESUME_MS = 7000;
const DRAG_DEG_PER_PX = 0.22;

/** Fold any angle into -180..180 so distance from the front is always shortest. */
const wrap180 = (deg: number) => (((deg + 180) % 360) + 360) % 360 - 180;

/**
 * A real 3D carousel: the cards sit on a cylinder and the cylinder turns.
 * Nothing here is a flat row with a decorative tilt — the ring is rotated on
 * the Y axis inside a perspective stage, so a side card is genuinely turned
 * away from the camera and the front card is genuinely square to it.
 *
 * One number drives everything: `angle` is the ring's rotation in degrees.
 * GSAP tweens that number, and every frame re-derives each card's scale,
 * opacity and brightness from how far it is from the front.
 */
export default function ProjectCarousel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLUListElement>(null);

  const angle = useRef(0);
  const active = useRef(0);
  const tween = useRef<ReturnType<typeof gsap.to> | null>(null);
  const reduced = useRef(false);
  const dragged = useRef(0);
  const dragEndedAt = useRef(0);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [ready, setReady] = useState(false);

  /** Paint the ring and every card from the current angle. */
  const paint = useCallback(() => {
    const ring = ringRef.current;
    if (!ring) return;

    ring.style.transform = `rotateY(${angle.current}deg)`;

    ring.querySelectorAll<HTMLElement>("[data-face]").forEach((face, i) => {
      const offset = wrap180(i * STEP + angle.current);
      const distance = Math.min(1, Math.abs(offset) / 180);

      // Cards sit radially on the cylinder, but a card 72 degrees round would
      // be almost edge-on. Counter-rotating each face by part of its offset
      // keeps it a readable, angled card instead of a sliver, without
      // flattening the ring.
      const turn = offset * (1 - 0.55);

      face.style.opacity = String(1 - distance * 0.55);
      face.style.transform = `rotateY(${-turn}deg) scale(${1.02 - distance * 0.16})`;
      face.style.filter = `brightness(${1 - distance * 0.34}) saturate(${1 - distance * 0.22})`;
    });
  }, []);

  /** Tween the ring to an absolute angle, keeping the front card's accent lit. */
  const tweenTo = useCallback(
    (target: number, duration = 0.85) => {
      tween.current?.kill();

      // The ring is turned by -index*STEP, so the card at the front is the
      // one whose slot cancels the current angle.
      const nearest = (((-Math.round(target / STEP) % COUNT) + COUNT) % COUNT);
      if (nearest !== active.current) {
        active.current = nearest;
        setIndex(nearest);
        stageRef.current?.style.setProperty("--accent", showcase[nearest].accent);
      }

      if (reduced.current) {
        angle.current = target;
        paint();
        return;
      }

      tween.current = gsap.to(angle, {
        current: target,
        duration,
        ease: "power3.out",
        onUpdate: paint,
        onComplete: () => {
          angle.current = target;
          paint();
        },
      });
    },
    [paint],
  );

  /** Step one card forward or back along the ring. */
  const step = useCallback(
    // Turning the ring by -STEP is what brings the next card round: the front
    // card is the one whose slot angle cancels the ring's rotation.
    (direction: 1 | -1) => tweenTo(angle.current - direction * STEP),
    [tweenTo],
  );

  /** Bring a specific card to the front, by the shortest way round. */
  const jump = useCallback(
    (i: number) => {
      const wanted = -i * STEP;
      tweenTo(angle.current + wrap180(wanted - angle.current));
    },
    [tweenTo],
  );

  const nudgeIdle = useCallback(() => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setHolding(false), IDLE_RESUME_MS);
  }, []);

  // Size the ring: the radius follows the card width so cards never overlap,
  // and it shrinks on narrow screens where a big cylinder would clip.
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      const stage = stageRef.current;
      if (!stage) return;

      const width = Math.min(380, Math.max(236, window.innerWidth * 0.62));
      const radius = Math.round(((width / 2) / Math.tan(Math.PI / COUNT)) * 1.32);

      stage.style.setProperty("--card-w", `${width}px`);
      stage.style.setProperty("--carousel-radius", `${radius}px`);
      stage.style.setProperty("--accent", showcase[active.current].accent);
      paint();
      setReady(true);
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [paint]);

  // Horizontal wheel turns the ring; vertical wheel is left to the page, so
  // the carousel never traps someone trying to scroll past it.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let carried = 0;

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      carried += event.deltaX;

      if (Math.abs(carried) > 60) {
        step(carried > 0 ? 1 : -1);
        carried = 0;
        setHolding(true);
        nudgeIdle();
      }
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [step, nudgeIdle]);

  // Autoplay: off for reduced motion, off while held, paused or mid-drag.
  useEffect(() => {
    if (paused || holding || reduced.current) return;

    const id = setInterval(() => step(1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, holding, step]);

  // ── drag ────────────────────────────────────────────────────────────────
  const drag = useRef({ down: false, startX: 0, startAngle: 0, lastX: 0, lastT: 0, velocity: 0 });

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    tween.current?.kill();
    drag.current = {
      down: true,
      startX: event.clientX,
      startAngle: angle.current,
      lastX: event.clientX,
      lastT: performance.now(),
      velocity: 0,
    };
    dragged.current = 0;
    setHolding(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.down) return;

    const now = performance.now();
    const elapsed = Math.max(1, now - d.lastT);
    const next = d.startAngle + (event.clientX - d.startX) * DRAG_DEG_PER_PX;

    d.velocity = (next - angle.current) / elapsed; // degrees per millisecond
    d.lastX = event.clientX;
    d.lastT = now;

    dragged.current = Math.max(dragged.current, Math.abs(event.clientX - d.startX));
    angle.current = next;
    paint();
  };

  const onPointerUp = () => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;

    // Let the throw carry, then settle on the nearest card so the ring never
    // comes to rest between two of them. The throw is capped at a card and a
    // half: a hard flick should feel weighty, not spin the ring twice round.
    const momentum = Math.max(-STEP * 1.5, Math.min(STEP * 1.5, d.velocity * 120));
    const projected = angle.current + momentum;
    dragEndedAt.current = performance.now();
    const slot = Math.round(-projected / STEP);
    const target = -slot * STEP + 360 * Math.round((projected - -slot * STEP) / 360);

    tweenTo(target, 0.9);
    setHolding(false);
    nudgeIdle();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
      setHolding(true);
      nudgeIdle();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
      setHolding(true);
      nudgeIdle();
    } else if (event.key === "Home") {
      event.preventDefault();
      jump(0);
    } else if (event.key === "End") {
      event.preventDefault();
      jump(COUNT - 1);
    }
  };

  return (
    <div className="relative">
      <div className="carousel-clip">
        <div
          ref={stageRef}
          className="carousel-stage"
        data-ready={ready ? "true" : "false"}
        role="group"
        aria-roledescription="carousel"
        aria-label="Selected work"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={() => setHolding(true)}
        onPointerLeave={() => setHolding(false)}
        onFocus={() => setHolding(true)}
        onBlur={() => setHolding(false)}
      >
        <div aria-hidden className="carousel-floor" />

        <ul ref={ringRef} className="carousel-ring">
          {showcase.map((project, i) => {
            const isActive = i === index;

            return (
              <li
                key={project.slug}
                className="carousel-slot"
                style={{ "--slot-angle": `${i * STEP}deg` } as React.CSSProperties}
              >
                <div
                  className="carousel-face"
                  data-face
                  style={{ "--accent": project.accent } as React.CSSProperties}
                >
                  <Link
                    href={`/work/${project.slug}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={(event) => {
                      // A drag ends with a click; ignore that one, and turn an
                      // inactive card to the front instead of navigating away.
                      // Only the click that a drag itself produces is swallowed.
                      // A keyboard activation has no recent pointer-up, so it
                      // always navigates.
                      if (dragged.current > 8 && performance.now() - dragEndedAt.current < 350) {
                        event.preventDefault();
                        return;
                      }
                      if (!isActive) {
                        event.preventDefault();
                        jump(i);
                      }
                    }}
                    onFocus={() => {
                      if (!isActive) jump(i);
                    }}
                    draggable={false}
                    onDragStart={(event) => event.preventDefault()}
                    className="carousel-card"
                  >
                    <span className="carousel-art">
                      {project.image ? (
                        <Image
                          src={project.image}
                          alt={`${project.name} preview`}
                          fill
                          sizes="(max-width: 768px) 62vw, 380px"
                          className="object-cover"
                        />
                      ) : (
                        <>
                          <span aria-hidden className="carousel-grid" />
                          <span aria-hidden className="carousel-mark">
                            {project.monogram}
                          </span>
                          <span className="carousel-pending">Screenshot pending</span>
                        </>
                      )}
                      <span className="carousel-sheen" aria-hidden />
                    </span>

                    <span className="carousel-copy">
                      <span className="carousel-category">{project.filters[0]}</span>
                      <span className="carousel-title">{project.name}</span>
                      <span className="carousel-focus">{project.focus}</span>
                      <span className="carousel-foot">
                        <span className="carousel-status">
                          {project.status === "to confirm" ? "Details to confirm" : project.status}
                        </span>
                        <span aria-hidden className="carousel-go">
                          Case study ↗
                        </span>
                      </span>
                    </span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>

          <p className="sr-only" aria-live="polite">
            {showcase[index].name}
          </p>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="carousel-control"
            onClick={() => step(-1)}
            aria-label="Previous project"
          >
            ←
          </button>
          <button
            type="button"
            className="carousel-control"
            onClick={() => step(1)}
            aria-label="Next project"
          >
            →
          </button>
          <button
            type="button"
            className="carousel-control w-auto px-4 text-[11px] uppercase tracking-[0.18em]"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
          >
            {paused ? "Play" : "Pause"}
          </button>
        </div>

        <ol className="flex items-center gap-2">
          {showcase.map((project, i) => (
            <li key={project.slug}>
              <button
                type="button"
                onClick={() => jump(i)}
                aria-label={`Show ${project.name}`}
                aria-current={i === index ? "true" : undefined}
                className="carousel-dot"
              />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
