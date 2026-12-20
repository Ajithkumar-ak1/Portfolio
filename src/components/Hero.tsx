import type { CSSProperties } from "react";
import Image from "next/image";
import { navLinks } from "@/lib/site";
import portrait from "../../public/images/hero-portrait.png";
import HeroMotion from "./HeroMotion";

/** Seeded from League Gothic SVG character metrics; HeroMotion refines them on font load. */
const HERO_LETTERS = [
  { wordId: "hero-ajith", x: 10.0, w: 36.0 },
  { wordId: "hero-ajith", x: 46.0, w: 20.06 },
  { wordId: "hero-ajith", x: 66.05, w: 17.89 },
  { wordId: "hero-ajith", x: 83.94, w: 30.87 },
  { wordId: "hero-ajith", x: 114.8, w: 35.2 },
  { wordId: "hero-kumar", x: 200.0, w: 28.91 },
  { wordId: "hero-kumar", x: 228.91, w: 28.38 },
  { wordId: "hero-kumar", x: 257.29, w: 37.2 },
  { wordId: "hero-kumar", x: 294.48, w: 29.98 },
  { wordId: "hero-kumar", x: 324.46, w: 27.54 },
] as const;

export default function Hero() {
  return (
    <header id="home" className="hw">
      <HeroMotion>
        <div className="h-t1">
          <span className="h-t1-in">
            AI ENGINEER
            <br />
            OPEN TO ROLES
          </span>
        </div>
        <nav className="h-nav" aria-label="Primary">
          {navLinks.map((l, i) => (
            <a key={l.href} href={l.href} style={{ "--ni": i } as CSSProperties}>
              {l.label}
            </a>
          ))}
        </nav>
        <h1 className="h-name" aria-label="Ajith Kumar">
          <div className="h-name-px">
            <div className="h-name-idle">
              <svg viewBox="0 0 362 71.5" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  {HERO_LETTERS.map((l, i) => (
                    <clipPath key={i} id={`h-clip-${i}`}>
                      <rect x={l.x - 0.04} y={-20} width={l.w + 0.08} height={92} />
                    </clipPath>
                  ))}
                </defs>
                {/* Live hidden source texts so getStartPositionOfChar/getExtentOfChar always resolve metrics */}
                <g style={{ opacity: 0, pointerEvents: "none" }} aria-hidden="true">
                  <text
                    id="hero-ajith"
                    x="10"
                    y="70.5"
                    textLength="140"
                    lengthAdjust="spacingAndGlyphs"
                    fontFamily="League Gothic,Anton,Impact,sans-serif"
                    fontSize="95"
                    letterSpacing="1"
                    fill="#a8101f"
                  >
                    AJITH
                  </text>
                  <text
                    id="hero-kumar"
                    x="200"
                    y="70.5"
                    textLength="152"
                    lengthAdjust="spacingAndGlyphs"
                    fontFamily="League Gothic,Anton,Impact,sans-serif"
                    fontSize="95"
                    letterSpacing="0.5"
                    fill="#a8101f"
                  >
                    KUMAR
                  </text>
                </g>
                {HERO_LETTERS.map((l, i) => (
                  <g key={i} clipPath={`url(#h-clip-${i})`} className="h-char-wrap">
                    <rect
                      className="h-char-hit"
                      data-idx={i}
                      x={l.x}
                      y={0}
                      width={l.w}
                      height={71.5}
                      fill="transparent"
                    />
                    <g className="h-char-in" style={{ "--ci": i } as CSSProperties}>
                      <g className="h-char-lift">
                        <use href={`#${l.wordId}`} />
                      </g>
                    </g>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </h1>
        {/* Lossless PNG: the line art and halftone shading would suffer from lossy re-encoding. */}
        <div className="hp">
          <div className="hp-in">
            <div className="hp-px">
              <div className="hp-idle">
                <Image
                  className="hp-img"
                  src={portrait}
                  alt="Inked illustration of Ajith Kumar in a black suit, adjusting his tie"
                  priority
                  unoptimized
                  sizes="48vw"
                />
              </div>
            </div>
          </div>
          <div className="hp-shield" aria-hidden="true" />
        </div>
        <div className="h-role">
          <div className="h-role-px">
            <span className="h-rl">
              <span className="h-rl-in h-rl-1">AI ENGINEER</span>
            </span>
            <span className="h-rl">
              <span className="h-rl-in h-rl-2">PRODUCT BUILDER</span>
            </span>
            <i />
          </div>
        </div>
        <div className="h-btnw h-talkw">
          <a className="h-btn h-talk" href="#contact">
            <span className="h-talk-sheen" aria-hidden="true" />
            LET’S TALK <span>▶</span>
          </a>
        </div>
        <div className="h-btnw h-expw">
          <a className="h-btn h-exp" href="#projects">
            EXPLORE PROJECTS <span>▶</span>
          </a>
        </div>
        {/* TODO: Replace public/resume.pdf with your actual resume PDF. */}
        <div className="h-btnw h-resw">
          <a className="h-btn h-res" href="/resume.pdf" download="Ajith_Kumar_Resume.pdf">
            DOWNLOAD RESUME <span>▶</span>
          </a>
        </div>
      </HeroMotion>
    </header>
  );
}
