import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  bySlug,
  caseStudyOutline,
  outstandingFor,
  showcase,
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
    description: project.description ?? project.focus,
  };
}

/** A labelled gap, in the same voice as the rest of the site. */
function Pending({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 rounded-lg border border-dashed border-hairline px-4 py-3 text-[12px] leading-relaxed text-ink-dim">
      {children}
    </p>
  );
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const project = bySlug(slug);

  if (!project) notFound();

  const position = showcase.findIndex((item) => item.slug === project.slug);
  const next = showcase[(position + 1) % showcase.length];
  const missing = outstandingFor(project);

  return (
    <main className="relative z-10 min-h-[100svh] pb-28 pt-28">
      <div className="shell">
        <Link
          href="/#work"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-ink-dim transition-colors hover:text-ink"
        >
          <span aria-hidden>&larr;</span> All work
        </Link>

        <header className="mt-10 grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-hairline" />
              {project.category}
            </p>
            <h1 className="mt-6 text-[clamp(2.1rem,4.6vw,3.4rem)] leading-[0.98]">
              {project.name}
            </h1>
            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink-dim">
              {project.description ?? project.focus}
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

            <dl className="mt-10 grid gap-6 border-t border-hairline pt-8 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-ink-dim">
                  Status
                </dt>
                <dd className="mt-2 text-ink">
                  {project.status === "to confirm" ? "To confirm" : project.status}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-ink-dim">
                  Studio
                </dt>
                <dd className="mt-2 text-ink">Stunning Infant</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-ink-dim">
                  Live site
                </dt>
                <dd className="mt-2">
                  {project.url ? (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
                    >
                      {project.url.replace(/^https?:\/\//, "")}
                    </a>
                  ) : (
                    <span className="text-ink-dim">To be supplied</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-ink-dim">
                  Technologies
                </dt>
                <dd className="mt-2 text-ink">
                  {project.technologies.length > 0 ? (
                    <span className="text-ink-dim">
                      {project.technologies.join(", ")}
                    </span>
                  ) : (
                    <span className="text-ink-dim">To be supplied</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="scrim p-8">
            <div
              className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-hairline"
              style={{ ["--accent" as string]: project.accent }}
            >
              {project.screenshot ? (
                <Image
                  src={project.screenshot.src}
                  alt={project.screenshot.alt}
                  fill
                  sizes="(max-width: 1024px) 92vw, 560px"
                  className="object-cover"
                  priority
                />
              ) : (
                <>
                  <span aria-hidden className="carousel-grid absolute inset-0" />
                  <span className="carousel-mark relative">{project.monogram}</span>
                </>
              )}
            </div>
            {project.screenshot?.caption ? (
              <p className="mt-4 text-[11px] leading-relaxed text-ink-dim">
                {project.screenshot.caption}
              </p>
            ) : (
              <p className="mt-4 text-[10.5px] uppercase tracking-[0.18em] text-ink-dim/80">
                Screenshot pending
              </p>
            )}
          </div>
        </header>

        <section className="mt-20 border-t border-hairline pt-14">
          <h2 className="text-[clamp(1.4rem,2.4vw,1.9rem)]">What it is</h2>
          {project.description ? (
            <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-ink-dim">
              {project.description}
            </p>
          ) : (
            <Pending>
              The description is not written yet. Until it is, the card carries
              only the one line already recorded for this project.
            </Pending>
          )}
        </section>

        <section className="mt-14">
          <h2 className="text-[clamp(1.4rem,2.4vw,1.9rem)]">My contribution</h2>
          {project.contribution ? (
            <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-ink-dim">
              {project.contribution}
            </p>
          ) : (
            <Pending>
              Your role on this project has not been recorded. This is the one
              section that cannot be written for you.
            </Pending>
          )}
        </section>

        <section className="mt-14">
          <h2 className="text-[clamp(1.4rem,2.4vw,1.9rem)]">The case study</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {caseStudyOutline.map((heading) => {
              const written = project.caseStudy.find(
                (part) => part.heading.toLowerCase() === heading.toLowerCase(),
              );

              return (
                <article
                  key={heading}
                  className="rounded-xl border border-hairline bg-surface/40 p-6"
                >
                  <h3 className="font-display text-[15px] text-ink">{heading}</h3>
                  {written ? (
                    <p className="mt-3 text-[13.5px] leading-relaxed text-ink-dim">
                      {written.body}
                    </p>
                  ) : (
                    <p className="mt-3 text-[12px] leading-relaxed text-ink-dim/70">
                      Pending.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-[clamp(1.4rem,2.4vw,1.9rem)]">Gallery</h2>
          {project.gallery.length > 0 ? (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {project.gallery.map((image) => (
                <li
                  key={image.src}
                  className="relative aspect-[16/10] overflow-hidden rounded-xl border border-hairline"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, 560px"
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <Pending>
              No further screens have been supplied. Drop them in{" "}
              <code className="text-ink">public/work/{project.slug}/</code> and
              list them under <code className="text-ink">gallery</code> in{" "}
              <code className="text-ink">src/content/projects.ts</code>.
            </Pending>
          )}
        </section>

        {missing.length > 0 && (
          <p className="mt-16 text-[11px] uppercase tracking-[0.2em] text-ink-dim/70">
            In preparation: {missing.join(" · ")}
          </p>
        )}

        <nav className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-hairline pt-10">
          <Link
            href="/#work"
            className="btn btn-ghost"
            aria-label="Back to selected work"
          >
            Back to work
          </Link>
          <Link
            href={`/work/${next.slug}`}
            className="group inline-flex items-center gap-3 text-[13px] text-ink-dim transition-colors hover:text-ink"
          >
            <span className="text-[10px] uppercase tracking-[0.2em]">Next</span>
            <span className="text-ink">{next.name}</span>
            <span
              aria-hidden
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
        </nav>
      </div>
    </main>
  );
}
