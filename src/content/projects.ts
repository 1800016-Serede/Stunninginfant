import { projects as base } from "@/content/site";

/**
 * The showcase order and card treatment for the work carousel.
 *
 * Names, focus lines and filters come from site.ts so there is one source of
 * truth. `image` is deliberately absent until real screenshots exist: the card
 * falls back to a branded tile rather than inventing a picture of the work.
 */
export type ShowcaseProject = {
  slug: string;
  name: string;
  focus: string;
  filters: string[];
  status: "live" | "in development" | "concept" | "to confirm";
  monogram: string;
  accent: string;
  image?: string;
  href?: string;
};

type Treatment = {
  match: string;
  slug: string;
  monogram: string;
  accent: string;
  image?: string;
  href?: string;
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

export const showcase: ShowcaseProject[] = treatments.map((t) => {
  const found = base.find((p) => p.name.includes(t.match));
  if (!found) {
    throw new Error(`No project named ${t.match} in src/content/site.ts`);
  }

  return {
    slug: t.slug,
    name: found.name,
    focus: found.focus,
    filters: found.filters,
    status: found.status,
    monogram: t.monogram,
    accent: t.accent,
    image: t.image,
    href: t.href,
  };
});

export const bySlug = (slug: string) => showcase.find((p) => p.slug === slug);
