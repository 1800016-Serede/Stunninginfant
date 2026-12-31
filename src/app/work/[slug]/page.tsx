import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bySlug, showcase } from "@/content/projects";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return showcase.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = bySlug(slug);

  if (!project) return { title: "Case study" };

  return {
    title: project.name,
    description: project.focus,
  };
}

/**
 * The case study the carousel opens. Only facts already recorded in site.ts are
 * shown; the long-form story is a labelled placeholder until Macleans supplies
 * it, in keeping with the rest of the site.
 */
export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const project = bySlug(slug);

  if (!project) notFound();

  return (
    <main className="relative z-10 min-h-[100svh] pb-24 pt-28">
      <div className="shell">
        <Link
          href="/#work"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-ink-dim transition-colors hover:text-ink"
        >
          <span aria-hidden>←</span> All work
        </Link>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-hairline" />
              {project.filters[0]}
            </p>

            <h1 className="mt-6 text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.98]">
              {project.name}
            </h1>

            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink-dim">
              {project.focus}
            </p>

            <ul className="mt-8 flex flex-wrap gap-2">
              {project.filters.map((filter) => (
                <li
                  key={filter}
                  className="rounded-full border border-hairline px-3 py-1.5 text-[10.5px] uppercase tracking-[0.18em] text-ink-dim"
                >
                  {filter}
                </li>
              ))}
            </ul>

            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-hairline pt-8 text-[13px]">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-ink-dim">Status</dt>
                <dd className="mt-2 text-ink">
                  {project.status === "to confirm" ? "Details to confirm" : project.status}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-ink-dim">Studio</dt>
                <dd className="mt-2 text-ink">Stunning Infant</dd>
              </div>
            </dl>
          </div>

          <div className="scrim p-8">
            <div
              className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-hairline"
              style={{ ["--accent" as string]: project.accent }}
            >
              <span
                aria-hidden
                className="carousel-grid absolute inset-0"
                style={{ maskImage: "none" }}
              />
              <span className="carousel-mark relative">{project.monogram}</span>
            </div>

            <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-ink-dim/80">
              Placeholder · case study in preparation
            </p>
            <p className="mt-3 text-[13.5px] leading-relaxed text-ink-dim">
              The brief, the build and the outcome will live here once the project
              details are confirmed. Nothing is written up before it is checked.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
