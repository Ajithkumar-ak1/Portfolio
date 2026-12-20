// Project links — fill in your URLs below.
// Leave a URL as "" to hide its button automatically.
export const POLICYDESK_DEMO_URL = ""; // TODO: Add PolicyDesk live demo URL
export const POLICYDESK_GITHUB_URL = ""; // TODO: Add PolicyDesk GitHub repo URL

export const MEDIGRAPH_DEMO_URL = ""; // TODO: Add MediGraph live demo URL
export const MEDIGRAPH_GITHUB_URL = ""; // TODO: Add MediGraph GitHub repo URL

export const MEETAI_DEMO_URL = ""; // TODO: Add MeetAI live demo URL
export const MEETAI_GITHUB_URL = ""; // TODO: Add MeetAI GitHub repo URL

export type Project = {
  label: string;
  title: string;
  problem: string;
  built: string;
  tags: string[];
  demoUrl?: string;
  githubUrl?: string;
};

export const projects: Project[] = [
  {
    label: "PROJECT 01",
    title: "POLICYDESK",
    problem: "Employees lose time searching dense company PDFs for policy answers.",
    built: "Policy Q&A app that answers employee questions from PDFs with page-level citations, using hybrid-search RAG.",
    tags: ["Python", "FastAPI", "Qdrant", "MongoDB", "React"],
    demoUrl: POLICYDESK_DEMO_URL,
    githubUrl: POLICYDESK_GITHUB_URL,
  },
  {
    label: "PROJECT 02",
    title: "MEDIGRAPH",
    // TODO: Refine MediGraph problem statement and description.
    problem: "TODO: Add one-line problem statement for MediGraph.",
    built: "Healthcare application combining a knowledge graph with LLMs.",
    tags: ["Python", "Knowledge Graph", "LLMs"],
    demoUrl: MEDIGRAPH_DEMO_URL,
    githubUrl: MEDIGRAPH_GITHUB_URL,
  },
  {
    label: "PROJECT 03",
    title: "MEETAI",
    problem: "Long meetings leave teams without clear summaries or follow-up action items.",
    built: "AI-powered meeting assistant for summaries and action items.",
    tags: ["Python", "Gen AI"],
    demoUrl: MEETAI_DEMO_URL,
    githubUrl: MEETAI_GITHUB_URL,
  },
];
