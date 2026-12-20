import Reveal from "./Reveal";

const skillGroups = [
  {
    category: "Languages",
    items: ["Python", "C++"],
  },
  {
    category: "LLM & RAG",
    items: ["Transformers", "LLMs", "RAG", "Hybrid Search", "Knowledge Graphs", "LangChain", "Vector Databases (Qdrant)"],
  },
  {
    category: "Agentic AI",
    items: ["LangGraph", "CrewAI", "AutoGen", "OpenAI SDK", "Google ADK"],
  },
  {
    category: "Production AI",
    items: ["Guardrails", "LLM Evaluation", "Monitoring"],
  },
  {
    category: "Backend & Data",
    items: ["FastAPI", "MongoDB"],
  },
  {
    category: "Frontend",
    items: ["React", "Tailwind CSS"],
  },
  {
    category: "Tools",
    items: ["Git", "GitHub", "Docker", "Postman"],
  },
] as const;

export default function Skills() {
  return (
    <section id="skills" className="sec">
      <span className="lbl">SKILLS</span>
      <div className="sk">
        <Reveal className="pn tone">
          <p className="lead">
            I work across <em>AI ENGINEERING</em>, <em>LLM SYSTEMS</em> and <em>FULL-STACK APPS</em>, from the first
            sketch to the day it ships.
          </p>
        </Reveal>
        <Reveal className="pn tone">
          <div className="fl">
            <svg
              className="flow"
              viewBox="0 0 600 80"
              role="img"
              aria-label="A line that starts as a dashed sketch, becomes a solid build, and ends in an arrow labelled ship"
            >
              <path className="s" d="M12,38 C40,6 70,70 98,38 S150,8 182,38 S226,64 252,36" pathLength={1} />
              <path className="d" d="M252,36 L572,36" pathLength={1} />
              <path className="d" d="M558,22 L574,36 L558,50" pathLength={1} />
              <circle cx="12" cy="38" r="6" />
              <circle cx="252" cy="36" r="6" />
              <circle className="f" cx="574" cy="36" r="8" />
              <text x="12" y="72">
                SKETCH
              </text>
              <text x="252" y="72" textAnchor="middle">
                BUILD
              </text>
              <text x="574" y="72" textAnchor="end">
                SHIP
              </text>
            </svg>
          </div>
        </Reveal>
        <Reveal className="pn tone full">
          <div className="sk-groups">
            {skillGroups.map((group) => (
              <div key={group.category} className="sk-group">
                <h3 className="sk-cat">{group.category}</h3>
                <div className="sk-stickers">
                  {group.items.map((item) => (
                    <span key={item} className="sk-tag">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal className="pn tone full">
          <div className="cap sub">
            I care about how things look, how they work under the hood, and whether the final product actually solves
            the problem.
          </div>
        </Reveal>
      </div>
    </section>
  );
}
