import { projects as base } from "@/content/site";

/**
 * The showcase order, card treatment and editorial record for each project.
 *
 * Names, focus lines and filters come from site.ts so there is one source of
 * truth. Everything an editorial case study needs is declared here and left
 * empty until Macleans supplies it: no screenshot, quote or metric is ever
 * invented, and the case study renders an honest slot for each gap.
 */
export type ProjectStatus = "live" | "in development" | "concept" | "to confirm";

export type Orientation = "landscape" | "portrait" | "full";

export type ProjectMedia = {
  src: string;
  alt: string;
  /** landscape sits in a column, portrait pairs with text, full breaks the grid */
  orientation: Orientation;
  caption?: string;
};

export type ProjectResult = { label: string; value: string };

export type ShowcaseProject = {
  slug: string;
  name: string;
  /** short label for the card and the cover eyebrow */
  category: string;
  focus: string;
  filters: string[];
  status: ProjectStatus;
  monogram: string;
  accent: string;
  year: string | null;
  role: string | null;
  cover: ProjectMedia | null;
  gallery: ProjectMedia[];
  overview: string | null;
  challenge: string | null;
  solution: string | null;
  contribution: string | null;
  technologies: string[];
  results: ProjectResult[];
  url: string | null;
};

type Treatment = {
  match: string;
  slug: string;
  monogram: string;
  accent: string;
};

const treatments: Treatment[] = [
  { match: "Edulink360", slug: "edulink360", monogram: "E", accent: "var(--color-violet)" },
  { match: "Mackeldi", slug: "mackeldi", monogram: "MC", accent: "var(--color-cyan)" },
  { match: "SeredeIT", slug: "seredeit", monogram: "S", accent: "var(--color-violet)" },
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

export const showcase: ShowcaseProject[] = treatments.map((treatment) => {
  const found = base.find((project) => project.name.includes(treatment.match));

  if (!found) {
    throw new Error(
      `No project named "${treatment.match}" in src/content/site.ts. Keep the two lists in step.`,
    );
  }

  return {
    slug: treatment.slug,
    name: found.name,
    category: found.filters[0] ?? "Project",
    focus: found.focus,
    filters: found.filters,
    status: found.status,
    monogram: treatment.monogram,
    accent: treatment.accent,
    // Supplied by Macleans. Empty means "not yet", never "invented".
    year: null,
    role: null,
    cover: null,
    gallery: [],
    overview: null,
    challenge: null,
    solution: null,
    contribution: null,
    technologies: [],
    results: [],
    url: null,
  };
});

export function bySlug(slug: string): ShowcaseProject | undefined {
  return showcase.find((project) => project.slug === slug);
}

export function nextProject(slug: string): ShowcaseProject {
  const index = showcase.findIndex((project) => project.slug === slug);
  return showcase[(index + 1) % showcase.length];
}

/** Editorial sections in the order the case study lays them out. */
export const editorialSections = [
  { key: "overview", label: "Overview" },
  { key: "challenge", label: "The challenge" },
  { key: "solution", label: "The approach" },
  { key: "contribution", label: "My contribution" },
] as const;

/** What is still missing for one project, in plain words, for the page footer. */
export function pendingFor(project: ShowcaseProject): string[] {
  const gaps: string[] = [];
  if (!project.cover) gaps.push("cover image");
  if (!project.overview) gaps.push("overview");
  if (!project.challenge) gaps.push("challenge");
  if (!project.solution) gaps.push("approach");
  if (!project.contribution) gaps.push("contribution");
  if (!project.technologies.length) gaps.push("technology stack");
  if (!project.results.length) gaps.push("results");
  if (!project.gallery.length) gaps.push("gallery images");
  if (!project.url) gaps.push("live URL");
  if (!project.year) gaps.push("year");
  return gaps;
}
