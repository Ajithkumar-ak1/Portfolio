"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { projects } from "@/data/projects";

export default function Projects() {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const move = (dir: number) => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>(".mc");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: "smooth" });
  };

  return (
    <section id="projects" className="sec">
      <span className="lbl">PROJECTS</span>
      <div className="car">
        <button className="ar" type="button" aria-label="Previous project" disabled={atStart} onClick={() => move(-1)}>
          &lt;
        </button>
        <div className="track" ref={track} onScroll={update}>
          {projects.map((p, i) => {
            const demoUrl = p.demoUrl?.trim();
            const githubUrl = p.githubUrl?.trim();
            const cls = `mc ${i % 2 ? "w" : "b"}`;
            return (
              <article key={p.title} className={cls}>
                <div className="mi">
                  <div className="mn">{p.label}</div>
                  <h3 className="mt">{p.title}</h3>
                  <p className="md">
                    <span className="mk">PROBLEM:</span> {p.problem}
                  </p>
                  <p className="md">
                    <span className="mk">BUILT:</span> {p.built}
                  </p>
                  <div className="tg">
                    {p.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  {(demoUrl || githubUrl) && (
                    <div className="p-acts">
                      {demoUrl && (
                        <a className="p-btn p-demo" href={demoUrl} target="_blank" rel="noopener noreferrer">
                          LIVE DEMO ▶
                        </a>
                      )}
                      {githubUrl && (
                        <a className="p-btn p-gh" href={githubUrl} target="_blank" rel="noopener noreferrer">
                          GITHUB ▶
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <button className="ar" type="button" aria-label="Next project" disabled={atEnd} onClick={() => move(1)}>
          &gt;
        </button>
      </div>
    </section>
  );
}
