import Link from "next/link";
import { hero, nav, site } from "@/content/site";

function SiteNav() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="shell flex h-24 items-center justify-between gap-8">
        <Link href="/" className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full border border-hairline font-display text-[13px] text-ink"
          >
            SI
          </span>
          <span className="font-display text-[15px] tracking-tight text-ink">
            {site.name}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {nav.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="text-[13px] text-ink-dim transition-colors duration-300 hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/#contact" className="btn btn-ghost hidden h-11 px-5 text-[13px] sm:inline-flex">
            Start a project
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-hairline text-ink lg:hidden"
            aria-label="Open menu (Phase 2)"
          >
            <span aria-hidden className="flex flex-col gap-1.5">
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-4 bg-current" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

function HeroSculpture() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px]">
      <div
        aria-hidden
        className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_46%,rgba(124,92,255,0.30),transparent_64%)] blur-2xl"
      />
      <div aria-hidden className="sculpture">
        <span
          className="sculpture-layer"
          style={{
            inset: "24%",
            transform: "translateZ(-70px) rotate(-9deg) scale(0.86)",
            opacity: 0.3,
          }}
        />
        <span
          className="sculpture-layer"
          style={{
            inset: "16%",
            transform: "translateZ(0px) rotate(7deg) scale(0.94)",
            opacity: 0.42,
          }}
        />
        <span
          className="sculpture-layer"
          style={{
            inset: "9%",
            transform: "translateZ(70px) rotate(-4deg)",
            opacity: 0.55,
          }}
        />
        <span className="sculpture-core" />
      </div>
      <p className="absolute -bottom-1 left-0 text-[10px] uppercase tracking-[0.26em] text-ink-dim">
        Concept still · 3D in Phase 3
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="ambient relative min-h-[100svh] overflow-hidden">
          <div className="shell grid min-h-[100svh] items-center gap-14 pt-32 pb-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:pt-24 lg:pb-16">
            <div>
              <p className="eyebrow flex items-center gap-3">
                <span aria-hidden className="h-px w-8 bg-hairline" />
                {site.role} · {site.location}
              </p>

              <h1 className="mt-7 text-[clamp(2.9rem,7.4vw,5.6rem)] leading-[0.94]">
                {hero.heading[0]}
                <br />
                {hero.heading[1]}
                <br />
                <span className="text-violet">{hero.heading[2]}</span>
              </h1>

              <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-ink-dim md:text-lg">
                {hero.support}
              </p>

              <div className="mt-10 flex flex-wrap gap-3">
                <Link href={hero.primary.href} className="btn btn-primary">
                  {hero.primary.label}
                  <span aria-hidden>↗</span>
                </Link>
                <Link href={hero.secondary.href} className="btn btn-ghost">
                  {hero.secondary.label}
                </Link>
              </div>

              <p className="mt-12 max-w-sm text-[12px] leading-relaxed text-ink-dim">
                {site.positioning}
              </p>
            </div>

            <HeroSculpture />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-8 hidden justify-center lg:flex">
            <span className="flex flex-col items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-ink-dim">
              Scroll
              <span aria-hidden className="block h-10 w-px bg-gradient-to-b from-hairline to-transparent" />
            </span>
          </div>
        </section>

        <section id="next" className="shell border-t border-hairline py-20">
          <p className="eyebrow">Phase 1 of 5 · Direction</p>
          <h2 className="mt-4 max-w-2xl text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight">
            The rest of the home page is laid out on the direction board.
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-dim">
            Transformation, About, Services, Selected Work, Experience, the
            Innovation Lab, Credibility and Contact are all specified there, with
            the palette, type scale and component states to approve before Phase 2.
          </p>
          <Link href="/direction" className="btn btn-ghost mt-8">
            Open the direction board
            <span aria-hidden>↗</span>
          </Link>
        </section>
      </main>
    </>
  );
}
