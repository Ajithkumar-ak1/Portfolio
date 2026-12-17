export const site = {
  name: "Ajith Kumar",
  title: "AI Engineer & Product Builder",
  description:
    "Portfolio of Ajith Kumar, an AI engineer and product builder who ships smart AI systems and full-stack web applications as an independent freelancer.",
  /** Shown in the contact form's fallback message and used for the mailto: link. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "you@example.com",
};

export const navLinks = [
  { href: "#home", label: "HOME" },
  { href: "#about", label: "ABOUT" },
  { href: "#skills", label: "SKILLS" },
  { href: "#projects", label: "PROJECTS" },
  { href: "#contact", label: "CONTACT" },
] as const;

export type Project = {
  label: string;
  title: string;
  description: string;
  tags: string[];
  /** Optional link. When set, the whole card becomes a link. */
  href?: string;
};

export const projects: Project[] = [
  {
    label: "PROJECT 01",
    title: "MEETAI",
    description: "AI-powered meeting assistant for smart summaries and action items.",
    tags: ["PYTHON", "GEN AI"],
  },
  {
    label: "PROJECT 02",
    title: "E-COMMERCE PLATFORM",
    description: "Full-stack online store built for speed, scale, and seamless UX.",
    tags: ["NEXT.JS", "JS", "DB"],
  },
  {
    label: "PROJECT 03",
    title: "THIS PORTFOLIO",
    description: "The comic-style story site you are looking at.",
    tags: ["NEXT.JS", "CSS", "JS"],
  },
];
