import Image from "next/image";
import { site } from "@/lib/site";
import Reveal from "./Reveal";
import figure from "../../public/images/about-figure.png";

export default function About() {
  return (
    <section id="about" className="sec">
      <span className="lbl">ABOUT</span>
      <Reveal className="abw">
        <div className="abt">
          <div className="abl">
            <Image
              className="fig"
              src={figure}
              alt="Inked full-body illustration of Ajith Kumar standing in a black suit with one hand in his pocket"
              unoptimized
              sizes="(max-width: 820px) 60vw, 360px"
            />
          </div>
          <div className="abr">
            <h2 className="ab-h">
              AI ENGINEER
              <br />
              &amp; PRODUCT
              <br />
              BUILDER
            </h2>
            <p className="ab-f">
              <i />
              FOCUS: LLM APPS &amp; RAG
            </p>
            <p className="ab-p">
              I build AI products that answer from real data: RAG systems with page-level citations, LLM apps and agent
              workflows, with FastAPI, vector search and React. B.E. in Computer Science (AI &amp; ML), 8.2 CGPA.
            </p>
            <div className="ab-act">
              <span className="av">
                <i />
                AI ENGINEER · OPEN TO FULL-TIME ROLES
              </span>
              <a className="btn" href="#projects">
                SEE MY PROJECTS ▶
              </a>
            </div>
          </div>
        </div>
        <p className="vt">AI ENGINEER · OPEN TO FULL-TIME ROLES • LLM APPS &amp; RAG</p>
      </Reveal>

      <Reveal className="proof-wrap">
        <div className="proof-head">
          <span className="proof-tag">PROOF</span>
        </div>
        <div className="proof-grid">
          <div className="proof-item">
            <span className="proof-ico" aria-hidden="true">
              🎓
            </span>
            <div>
              <strong>B.E. CSE (AI &amp; ML), 8.2 CGPA</strong>
              <span>Sri Eshwar College of Engineering · Graduated Apr 2026</span>
            </div>
          </div>
          <div className="proof-item">
            <span className="proof-ico" aria-hidden="true">
              🏆
            </span>
            <div>
              <strong>5th Place, Nexus24 Hackathon</strong>
              <span>Coimbatore Institute of Technology</span>
            </div>
          </div>
          <a
            className="proof-item proof-link"
            href={site.links.leetcode}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="proof-ico" aria-hidden="true">
              ⚡
            </span>
            <div>
              <strong>LeetCode 500+ Solved</strong>
              <span>1800+ Rating ↗</span>
            </div>
          </a>
          <a
            className="proof-item proof-link"
            href={site.links.codeforces}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="proof-ico" aria-hidden="true">
              💻
            </span>
            <div>
              <strong>Codeforces 900+ Rating</strong>
              <span>Competitive Programming ↗</span>
            </div>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
