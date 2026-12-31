import { projects as base } from "@/content/site";

/**
 * The showcase: one record per project, carrying everything a card and a case
 * study need.
 *
 * Names, focus lines and filters come from site.ts so there is one source of
 * truth. Every field describing the work itself starts empty and stays empty
 * until Macleans supplies it. Nothing here may be invented: a card with no
 * screenshot shows a branded tile that says so, and a case study section with
 * no copy shows the label rather than a paragraph nobody wrote.
 */

export type ProjectStatus = "live" | "in development" | "concept" | "to confirm";

export type ProjectImage = {
  /** Path under /public, e.g. "/work/edulink360/01-dashboard.jpg". */
  src: string;
  alt: string;
  caption?: string;
};

export type CaseStudySection = {
  heading: string;
  body: string;
};

export type ShowcaseProject = {
  slug: string;
  name: string;
  /** Short label for the card, taken from the project's first filter. */
  category: string;
  focus: string;
  filters: string[];
  status: ProjectStatus;
  monogram: string;
  accent: string;

  /** The main screenshot. Null means none supplied yet. */
  screenshot: ProjectImage | null;
  /** Further screens, in the order they should appear. */
  gallery: ProjectImage[];
  /** Long description of what the product is. */
  description: string | null;
  /** What Macleans personally did on it. */
  contribution: string | null;
  technologies: string[];
  /** The live project, when there is one to link to. */
  url: string | null;
  /** The written case study, in sections. */
  caseStudy: CaseStudySection[];
};

type Treatment = {
  match: string;
  slug: string;
  monogram: string;
  accent: string;
  screenshot?: ProjectImage;
  gallery?: ProjectImage[];
  description?: string;
  contribution?: string;
  technologies?: string[];
  url?: string;
  caseStudy?: CaseStudySection[];
};

/**
 * Order, slug and card treatment. Add screenshots and copy here as they arrive;
 * nothing else in the codebase needs to change when they do.
 */
const treatments: Treatment[] = [
  {
    match: "Edulink360",
    slug: "edulink360",
    monogram: "E",
    accent: "var(--color-violet)",
  },
  {
    match: "Mackeldi",
    slug: "mackeldi",
    monogram: "MC",
    accent: "var(--color-cyan)",
  },
  {
    match: "SeredeIT",
    slug: "seredeit",
    monogram: "S",
    accent: "var(--color-violet)",
  },
  {
    match: "Serenity Beacon Trust",
    slug: "serenity-beacon-trust",
    monogram: "SB",
    accent: "var(--color-cyan)",
  },
  {
    match: "Tana River Excellence Awards",
    slug: "tana-river-excellence-awards",
    monogram: "TR",
    accent: "var(--color-violet)",
  },
];

export const showcase: ShowcaseProject[] = treatments.map((t) => {
  const found = base.find((p) => p.name.includes(t.match));

  if (!found) {
    throw new Error(`No project named ${t.match} in src/content/site.ts`);
  }

  return {
    slug: t.slug,
    name: found.name,
    category: found.filters[0] ?? "Project",
    focus: found.focus,
    filters: found.filters,
    status: found.status,
    monogram: t.monogram,
    accent: t.accent,
    screenshot: t.screenshot ?? null,
    gallery: t.gallery ?? [],
    description: t.description ?? null,
    contribution: t.contribution ?? null,
    technologies: t.technologies ?? [],
    url: t.url ?? null,
    caseStudy: t.caseStudy ?? [],
  };
});

export const bySlug = (slug: string) => showcase.find((p) => p.slug === slug);

/** The case study sections every project is expected to tell, in order. */
export const caseStudyOutline = [
  "The challenge",
  "What it is",
  "My contribution",
  "The build",
  "The outcome",
] as const;

/**
 * What each project is still missing, so the gap is visible in code rather than
 * discovered in a meeting.
 */
export const outstandingFor = (project: ShowcaseProject) => {
  const missing: string[] = [];
  if (!project.screenshot) missing.push("main screenshot");
  if (project.gallery.length === 0) missing.push("gallery images");
  if (!project.description) missing.push("description");
  if (!project.contribution) missing.push("your contribution");
  if (project.technologies.length === 0) missing.push("technologies");
  if (!project.url) missing.push("live URL");
  if (project.caseStudy.length === 0) missing.push("case study");
  return missing;
};

export const totalOutstanding = showcase.reduce(
  (sum, project) => sum + outstandingFor(project).length,
  0,
);
