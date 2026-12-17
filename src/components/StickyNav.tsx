"use client";

import { useEffect, useState } from "react";
import { navLinks } from "@/lib/site";

/** Slim menu bar that slides in once the hero has scrolled out of view. */
export default function StickyNav() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("home");
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setOn(!entry.isIntersecting), { threshold: 0.04 });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <div className="snw">
      <nav className={`snav${on ? " on" : ""}`} id="snav" aria-label="Site">
        <a className="logo" href="#home">
          AJITH KUMAR
        </a>
        <div className="sl">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
