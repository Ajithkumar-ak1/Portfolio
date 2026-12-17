"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { projects } from "@/lib/site";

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
            const inner = (
              <div className="mi">
                <div className="mn">{p.label}</div>
                <div className="mt">{p.title}</div>
                <p className="md">{p.description}</p>
                <div className="tg">
                  {p.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            );
            const cls = `mc ${i % 2 ? "w" : "b"}`;
            return p.href ? (
              <a key={p.title} className={cls} href={p.href}>
                {inner}
              </a>
            ) : (
              <div key={p.title} className={cls}>
                {inner}
              </div>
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
