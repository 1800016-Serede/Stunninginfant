export type NavItem = { label: string; href: string };

export type ServiceGroup = {
  title: string;
  blurb: string;
  items: string[];
};

export type Project = {
  name: string;
  focus: string;
  filters: string[];
  status: "live" | "in development" | "concept" | "to confirm";
  href?: string;
};

export const site = {
  name: "Stunning Infant",
  owner: "Macleans Serede",
  role: "Digital innovation studio",
  tagline: "Building Digital Experiences. Empowering Businesses. Creating Impact.",
  positioning: "Technology meets business. Ideas become experiences. Innovation creates impact.",
  location: "Nairobi, Kenya",
} as const;

export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Portfolio", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
];

export const hero = {
  heading: ["Ideas.", "Technology.", "Impact."],
  support:
    "I build digital solutions, develop business opportunities and transform ambitious ideas into practical, scalable experiences.",
  primary: { label: "Explore my work", href: "/#work" },
  secondary: { label: "Let's collaborate", href: "/#contact" },
} as const;

export const services: ServiceGroup[] = [
  {
    title: "Technology and digital",
    blurb:
      "The build side: sites, products and systems that hold up in daily use.",
    items: [
      "Website design and development, including e-commerce",
      "Custom software, dashboards and portals",
      "Digital transformation and system integration",
      "AI and business automation, including CRM and ERP",
      "IT infrastructure, support and security",
    ],
  },
  {
    title: "Business and strategy",
    blurb:
      "The usefulness side: making what we build pay for itself.",
    items: [
      "Business development and consultancy",
      "Digital marketing and brand strategy",
      "Business process optimisation",
      "Project and programme management",
      "Entrepreneurship and innovation consultancy",
      "Digital skills training",
      "Partnerships and growth planning",
    ],
  },
];

export const projects: Project[] = [
  {
    name: "SeredeIT",
    focus: "Digital solutions, software development and business systems",
    filters: ["Software and Web", "Digital Transformation"],
    status: "to confirm",
  },
  {
    name: "Edulink360",
    focus: "School management SaaS with administration, billing and payments",
    filters: ["Software and Web", "Digital Transformation"],
    status: "to confirm",
  },
  {
    name: "Mackeldi Corporation",
    focus: "Digital innovation, business development and entrepreneurial solutions",
    filters: ["Business and Entrepreneurship", "Marketing and Branding"],
    status: "to confirm",
  },
  {
    name: "Serenity Beacon Trust",
    focus: "Community development, social impact and digital presence",
    filters: ["Social Impact", "Marketing and Branding"],
    status: "to confirm",
  },
  {
    name: "Tana River Excellence Awards",
    focus: "Event branding, digital voting, ticketing and event technology",
    filters: ["Software and Web", "Marketing and Branding", "Social Impact"],
    status: "to confirm",
  },
];

export const workFilters = [
  "All",
  "Software and Web",
  "Business and Entrepreneurship",
  "Digital Transformation",
  "Marketing and Branding",
  "Social Impact",
];

export const sectionOrder = [
  "Hero",
  "Transformation",
  "About",
  "Services",
  "Selected Work",
  "Experience",
  "Innovation Lab",
  "Credibility",
  "Contact",
];
