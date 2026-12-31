/**
 * The five featured projects, in carousel order.
 *
 * Written copy only. Fields that are not yet established (year, role,
 * contribution, stack beyond what is stated, results, imagery) stay null and
 * are simply not rendered, so the public site never shows "to be supplied".
 * Fill them here and the case study grows without any component change.
 */

export type ProjectMedia = {
  src: string;
  alt: string;
  orientation: "landscape" | "portrait" | "full";
  /** Intrinsic pixel size, so the image keeps its own ratio wherever it lands. */
  width?: number;
  height?: number;
  caption?: string;
};

export type ProjectResult = { label: string; value: string };

export type ShowcaseProject = {
  slug: string;
  name: string;
  category: string;
  focus: string;
  filters: string[];
  status: "live" | "in development" | "concept" | "to confirm";
  monogram: string;
  accent: string;
  year: string | null;
  role: string | null;
  cover: ProjectMedia | null;
  gallery: ProjectMedia[];
  overview: string | null;
  challenge: string | null;
  strategy: string | null;
  solution: string | null;
  contribution: string | null;
  technologies: string[];
  results: ProjectResult[];
  url: string | null;
  urlLabel: string | null;
};

export const showcase: ShowcaseProject[] = [
  {
    slug: "edulink360",
    name: "Edulink360",
    category: "Software & Web Development",
    focus:
      "A school management platform that turns term billing, fee tracking and receipts into one clear system.",
    filters: ["Software and Web", "Digital Transformation"],
    status: "live",
    monogram: "E",
    accent: "var(--color-violet)",
    year: null,
    role: null,
    cover: {
      src: "/work/Edulink360.png",
      alt: "Screenshot of the Edulink360 school management platform",
      orientation: "landscape",
      width: 1896,
      height: 876,
    },
    gallery: [],
    overview:
      "Edulink360 is a school management SaaS platform built to digitise school administration. It brings term billing, fee management, payment tracking and receipting into a single place, so a school can see what has been invoiced, what has been paid and what is outstanding without reconciling paper records.",
    challenge: null,
    strategy: null,
    solution: null,
    contribution: null,
    technologies: ["Laravel"],
    results: [],
    url: null,
    urlLabel: null,
  },
  {
    slug: "mackeldi",
    name: "Mackeldi Corporation",
    category: "Business & Entrepreneurship",
    focus:
      "A digital innovation venture building technology-enabled opportunity for smallholder agricultural communities.",
    filters: ["Business and Entrepreneurship", "Marketing and Branding"],
    status: "live",
    monogram: "MC",
    accent: "var(--color-cyan)",
    year: null,
    role: null,
    cover: {
      src: "/work/Mackeldi.png",
      alt: "Screenshot of the Mackeldi Corporation website",
      orientation: "landscape",
      width: 1890,
      height: 874,
    },
    gallery: [],
    overview:
      "Mackeldi Corporation is a digital innovation and business venture focused on developing technology-enabled solutions, entrepreneurship and opportunities for smallholder agricultural communities.",
    challenge: null,
    strategy: null,
    solution: null,
    contribution: null,
    technologies: [],
    results: [],
    url: null,
    urlLabel: null,
  },
  {
    slug: "hospitality-loop",
    name: "Hospitality Loop",
    category: "Website Design & Development",
    focus:
      "A hospitality-focused website design and development project, built to show a business at its best online.",
    filters: ["Software and Web", "Marketing and Branding"],
    status: "live",
    monogram: "HL",
    accent: "var(--color-violet)",
    year: null,
    role: null,
    cover: {
      src: "/work/hospitality-loop.png",
      alt: "Screenshot of the Hospitality Loop website",
      orientation: "landscape",
      width: 1918,
      height: 831,
    },
    gallery: [],
    overview:
      "Hospitality Loop is a website design and development project delivered end to end, demonstrating professional digital experiences for hospitality-focused businesses: considered layout, clear structure and a presentation that carries the character of the venue.",
    challenge: null,
    strategy: null,
    solution: null,
    contribution: null,
    technologies: [],
    results: [],
    url: null,
    urlLabel: null,
  },
  {
    slug: "serenity-beacon-trust",
    name: "Serenity Beacon Trust",
    category: "Social Impact",
    focus:
      "A community organisation's digital home, carrying work in prevention, education, climate and health.",
    filters: ["Social Impact", "Marketing and Branding"],
    status: "live",
    monogram: "SB",
    accent: "var(--color-cyan)",
    year: null,
    role: null,
    cover: {
      src: "/work/serenity-beacon-trust.png",
      alt: "Screenshot of the Serenity Beacon Trust website",
      orientation: "landscape",
      width: 1899,
      height: 873,
    },
    gallery: [],
    overview:
      "Serenity Beacon Trust is a community-based organisation working in gender-based violence prevention, child education and mentorship, climate action, community health and the empowerment of vulnerable groups. The digital presence gives that work a clear, credible home online.",
    challenge: null,
    strategy: null,
    solution: null,
    contribution: null,
    technologies: [],
    results: [],
    url: "https://serenitybeacontrust.org",
    urlLabel: "serenitybeacontrust.org",
  },
  {
    slug: "tana-river-excellence-awards",
    name: "Tana River Excellence Awards",
    category: "Digital Platforms & Events",
    focus:
      "An awards programme run on its own digital infrastructure: voting, nominees, ticketing and event identity.",
    filters: ["Software and Web", "Social Impact"],
    status: "live",
    monogram: "TR",
    accent: "var(--color-violet)",
    year: null,
    role: null,
    cover: {
      src: "/work/tana-river-awards.png",
      alt: "Screenshot of the Tana River Excellence Awards website",
      orientation: "landscape",
      width: 1897,
      height: 873,
    },
    gallery: [],
    overview:
      "The Tana River Excellence Awards is an event and recognition initiative supported by digital infrastructure for online voting, nominee presentation, ticketing, event branding and audience engagement, so the programme runs on its own platform rather than on scattered tools.",
    challenge: null,
    strategy: null,
    solution: null,
    contribution: null,
    technologies: [],
    results: [],
    url: "https://coastawards.mackeldi.com",
    urlLabel: "coastawards.mackeldi.com",
  },
];

export const bySlug = (slug: string) => showcase.find((project) => project.slug === slug);

export const nextProject = (slug: string) => {
  const index = showcase.findIndex((project) => project.slug === slug);
  return index === -1 ? showcase[0] : showcase[(index + 1) % showcase.length];
};
