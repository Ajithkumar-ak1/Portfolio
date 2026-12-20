export const site = {
  name: "Ajith Kumar",
  title: "AI Engineer & Product Builder",
  positioning: "AI Engineer · Open to full-time roles",
  description:
    "Portfolio of Ajith Kumar — AI Engineer open to full-time roles. Building RAG systems with page-level citations, LLM apps, and agent workflows with Python, FastAPI, Qdrant, and React.",
  url: "https://1ajithkumar.vercel.app",
  /** Shown in the contact form's fallback message and used for the mailto: link. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "ajithkumar.proff@gmail.com",
  // TODO: Replace public/resume.pdf with your actual resume PDF.
  resumeUrl: "/resume.pdf",
  links: {
    linkedin: "https://www.linkedin.com/in/ajithkumar-mm/",
    github: "https://github.com/Ajithkumar-ak1",
    leetcode: "https://leetcode.com/u/1ajithkumar/",
    codeforces: "https://codeforces.com/profile/ajithkumar_official",
  },
};

export const navLinks = [
  { href: "#home", label: "HOME" },
  { href: "#about", label: "ABOUT" },
  { href: "#skills", label: "SKILLS" },
  { href: "#projects", label: "PROJECTS" },
  { href: "#contact", label: "CONTACT" },
] as const;
