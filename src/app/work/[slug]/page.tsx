import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  bySlug,
  editorialSections,
  nextProject,
  pendingFor,
  showcase,
  type ProjectMedia,
  type ShowcaseProject,
} from "@/content/projects";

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
    description: project.overview ?? project.focus,
  };
}

/** An honest editorial slot: styled like the page, never dressed up as content. */
function Pending({ note = "To be supplied" }: { note?: string }) {
  return (
    <span className="mt-4 flex items-center gap-3 text-[10.5px] uppercase tracking-[0.26em] text-ink-dim/70">
      <span aria-hidden className="h-px w-10 bg-hairline" />
      {note}
    </span>
  );
}

function Media({
  media,
  className = "",
  sizes,
  priority = false,
}: {
  media: ProjectMedia | null;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  if (media) {
    return (
      <Image
        src={media.src}
        alt={media.alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
      />
    );
  }
  return null;
}

function Cover({ project }: { project: ShowcaseProject }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-hairline">
      <div className="absolute inset-0 -z-10 bg-void">
        {project.cover ? (
          <Media media={project.cover} sizes="100vw" priority />
        ) : (
          <>
            <span
              aria-hidden
              className="absolute inset-0 opacity-[0.55]"
              style={{
                background: `radial-gradient(120% 100% at 12% 0%, color-mix(in srgb, ${project.accent} 42%, transparent), transparent 58%), radial-gradient(90% 90% at 90% 90%, color-mix(in srgb, ${project.accent} 22%, transparent), transparent 62%)`,
              }}
            />
            <span aria-hidden className="case-grid absolute inset-0" />
            <span
              aria-hidden
              className="case-mark absolute right-[6%] top-[12%] font-display leading-none"
              style={{ color: `color-mix(in srgb, ${project.accent} 55%, white)` }}
            >
              {project.monogram}
            </span>
          </>
        )}
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-void via-void/55 to-void/10"
        />
      </div>

      <div className="shell flex min-h-[68svh] flex-col justify-end pb-16 pt-32">
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden className="h-px w-8 bg-hairline" />
          {project.category}
        </p>
        <h1 className="mt-6 max-w-4xl text-[clamp(2.3rem,6vw,4.6rem)] leading-[0.98] tracking-[-0.035em]">
          {project.name}
        </h1>
        <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-ink-dim">
          {project.focus}
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-hairline pt-8 text-[12px] sm:grid-cols-4">
          <div>
            <dt className="text-[9.5px] uppercase tracking-[0.24em] text-ink-dim/70">Year</dt>
            <dd className="mt-1.5 text-ink">{project.year ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-[9.5px] uppercase tracking-[0.24em] text-ink-dim/70">Role</dt>
            <dd className="mt-1.5 text-ink">{project.role ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-[9.5px] uppercase tracking-[0.24em] text-ink-dim/70">Status</dt>
            <dd className="mt-1.5 capitalize text-ink">{project.status}</dd>
          </div>
          <div>
            <dt className="text-[9.5px] uppercase tracking-[0.24em] text-ink-dim/70">Discipline</dt>
            <dd className="mt-1.5 text-ink">{project.filters[0] ?? "—"}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function Body({ project }: { project: ShowcaseProject }) {
  const copy: Record<string, string | null> = {
    overview: project.overview,
    challenge: project.challenge,
    solution: project.solution,
    contribution: project.contribution,
  };

  return (
    <section className="section-shell !border-t-0">
      <div className="shell grid gap-14 lg:grid-cols-[260px_1fr] lg:gap-20">
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <p className="text-[9.5px] uppercase tracking-[0.24em] text-ink-dim/70">Stack</p>
          {project.technologies.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-hairline px-3 py-1 text-[11px] text-ink-dim"
                >
                  {tech}
                </li>
              ))}
            </ul>
          ) : (
            <Pending />
          )}

          <p className="mt-10 text-[9.5px] uppercase tracking-[0.24em] text-ink-dim/70">
            Filters
          </p>
          <ul className="mt-4 space-y-1.5 text-[12px] text-ink-dim">
            {project.filters.map((filter) => (
              <li key={filter}>{filter}</li>
            ))}
          </ul>
        </aside>

        <div className="max-w-3xl">
          {editorialSections.map((section, index) => (
            <article
              key={section.key}
              className={index === 0 ? "" : "mt-14 border-t border-hairline pt-14"}
            >
              <p className="flex items-center gap-3 text-[9.5px] uppercase tracking-[0.26em] text-ink-dim/70">
                <span className="font-display text-ink-dim">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {section.label}
              </p>
              <h2 className="mt-4 text-[clamp(1.35rem,2.4vw,1.9rem)] leading-[1.12]">
                {section.label}
              </h2>
              {copy[section.key] ? (
                <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.75] text-ink-dim">
                  {copy[section.key]}
                </p>
              ) : (
                <Pending note="Copy to be supplied" />
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Results({ project }: { project: ShowcaseProject }) {
  return (
    <section className="border-t border-hairline">
      <div className="shell py-16 lg:py-20">
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden className="h-px w-8 bg-hairline" />
          Results
        </p>
        {project.results.length ? (
          <dl className="mt-10 grid gap-8 sm:grid-cols-3">
            {project.results.map((result) => (
              <div key={result.label} className="border-t border-hairline pt-5">
                <dt className="text-[9.5px] uppercase tracking-[0.24em] text-ink-dim/70">
                  {result.label}
                </dt>
                <dd className="mt-2 font-display text-[clamp(1.6rem,3vw,2.4rem)] leading-none">
                  {result.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="mt-8 grid gap-8 sm:grid-cols-3">
            {["Metric", "Metric", "Metric"].map((label, index) => (
              <div key={index} className="border-t border-hairline pt-5">
                <p className="text-[9.5px] uppercase tracking-[0.24em] text-ink-dim/70">{label}</p>
                <Pending />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Gallery({ project }: { project: ShowcaseProject }) {
  return (
    <section className="border-t border-hairline">
      <div className="shell py-16 lg:py-20">
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden className="h-px w-8 bg-hairline" />
          Project imagery
        </p>

        {project.gallery.length ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {project.gallery.map((media, index) => (
              <figure
                key={media.src}
                className={
                  media.orientation === "full"
                    ? "md:col-span-2 relative aspect-[21/9] overflow-hidden rounded-2xl border border-hairline"
                    : media.orientation === "portrait"
                      ? "relative aspect-[4/5] overflow-hidden rounded-2xl border border-hairline"
                      : "relative aspect-[16/10] overflow-hidden rounded-2xl border border-hairline"
                }
              >
                <Media
                  media={media}
                  sizes={media.orientation === "full" ? "100vw" : "(max-width: 768px) 100vw, 50vw"}
                />
                {media.caption ? (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-void/85 to-transparent p-4 text-[11px] text-ink-dim">
                    {media.caption}
                  </figcaption>
                ) : null}
                <span className="sr-only">{`Gallery image ${index + 1}`}</span>
              </figure>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              "aspect-[16/10]",
              "aspect-[16/10]",
              "aspect-[4/5]",
              "aspect-[4/5]",
              "md:col-span-2 aspect-[21/9]",
            ].map((shape, index) => (
              <div
                key={index}
                className={`relative grid place-items-center overflow-hidden rounded-2xl border border-hairline bg-surface ${shape}`}
              >
                <span className="text-[10px] uppercase tracking-[0.26em] text-ink-dim/60">
                  Image pending
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Closing({ project }: { project: ShowcaseProject }) {
  const next = nextProject(project.slug);
  const gaps = pendingFor(project);

  return (
    <section className="border-t border-hairline">
      <div className="shell py-16 lg:py-20">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Live project</p>
            {project.url ? (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-primary mt-5"
              >
                Visit {project.name}
                <span aria-hidden>↗</span>
              </a>
            ) : (
              <p className="mt-4 text-[13px] text-ink-dim">
                A live link has not been supplied for this project yet.
              </p>
            )}
          </div>

          <Link
            href={`/work/${next.slug}`}
            className="group inline-flex items-center gap-3 text-[12px] uppercase tracking-[0.24em] text-ink-dim transition-colors hover:text-ink"
          >
            Next project
            <span className="text-ink">{next.name}</span>
            <span aria-hidden className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        {gaps.length ? (
          <p className="mt-14 border-t border-hairline pt-6 text-[11px] leading-relaxed text-ink-dim/70">
            In preparation for this case study: {gaps.join(", ")}.
          </p>
        ) : null}

        <div className="mt-10">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-ink-dim transition-colors hover:text-ink"
          >
            <span aria-hidden>←</span> All work
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const project = bySlug(slug);
  if (!project) notFound();

  return (
    <main className="relative z-10 min-h-[100svh]">
      <Cover project={project} />
      <Body project={project} />
      <Results project={project} />
      <Gallery project={project} />
      <Closing project={project} />
    </main>
  );
}
