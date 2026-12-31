import Link from "next/link";
import { hero, sections, site } from "@/content/site";
import HeroSculpture from "@/components/hero/HeroSculpture";
import SiteNav from "@/components/nav/SiteNav";

function ScrollCue() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="text-[10px] uppercase tracking-[0.3em] text-ink-dim">
          Scroll
        </span>
        <span aria-hidden className="h-10 w-px bg-gradient-to-b from-ink/40 to-transparent" />
      </div>
    </div>
  );
}

function Section({
  id,
  index,
  title,
  lede,
  pending,
  offset,
}: {
  id: string;
  index: string;
  title: string;
  lede: string;
  pending: string;
  offset?: boolean;
}) {
  return (
    <section id={id} className="section-shell">
      <div className="shell grid gap-6 md:grid-cols-[minmax(0,6rem)_minmax(0,1fr)] md:gap-12">
        <p className="eyebrow pt-2">{index}</p>
        <div className={offset ? "md:ml-[12%] md:max-w-3xl" : "md:max-w-3xl"}>
          <h2 className="text-[clamp(1.85rem,4vw,3rem)] leading-[1.04] tracking-[-0.02em]">
            {title}
          </h2>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-ink-dim">
            {lede}
          </p>
          <p className="mt-7 text-[11px] uppercase tracking-[0.2em] text-ink-dim">
            Placeholder · {pending}
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="ambient relative min-h-[100svh] overflow-hidden">
          <div className="shell grid min-h-[100svh] items-center gap-10 pt-28 pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pt-24 lg:pb-16">
            <div className="relative z-10">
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

              <p className="mt-12 hidden max-w-sm text-[12px] leading-relaxed text-ink-dim md:block">
                {site.positioning}
              </p>
            </div>

            <div className="relative lg:-ml-10">
              <HeroSculpture />
            </div>
          </div>

          <ScrollCue />
        </section>

        {sections.map((section, index) => (
          <Section
            key={section.id}
            id={section.id}
            index={`${String(index + 1).padStart(2, "0")} — ${section.label}`}
            title={section.title}
            lede={section.lede}
            pending={section.pending}
            offset={index % 2 === 1}
          />
        ))}
      </main>

      <footer className="border-t border-hairline">
        <div className="shell flex flex-col gap-4 py-10 text-[12px] text-ink-dim sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.owner} · {site.name}
          </p>
          <p className="uppercase tracking-[0.2em]">{site.tagline}</p>
        </div>
      </footer>
    </>
  );
}
