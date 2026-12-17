"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Tunables for JS-driven hero motion. CSS timing/stagger tunables live on `.hero` in globals.css. */
const HERO_MOTION = {
  /** Smoothing factor (0..1) per 60fps frame for pointer parallax. */
  parallaxLerp: 0.1,
  /** Smoothing factor (0..1) per 60fps frame for magnetic button pull. */
  magneticLerp: 0.18,
  /** Maximum magnetic pull distance in px. */
  magneticMaxPx: 8,
  /** Convergence threshold to stop the rAF loop when settled. */
  settleEps: 0.0005,
} as const;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

type MagState = {
  el: HTMLElement;
  slot: HTMLElement;
  tx: number;
  ty: number;
  cx: number;
  cy: number;
};

export default function HeroMotion({ children }: { children: ReactNode }) {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const hw = hero.parentElement ?? hero;

    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    let disposed = false;
    let isVisible = true;
    let rafId = 0;
    let scrollRafId = 0;
    let lastTime = 0;

    let targetMx = 0;
    let targetMy = 0;
    let currentMx = 0;
    let currentMy = 0;

    const mags: MagState[] = [];
    const btnSlots = Array.from(hero.querySelectorAll<HTMLElement>(".h-btnw"));
    for (const slot of btnSlots) {
      const btn = slot.querySelector<HTMLElement>(".h-btn");
      if (btn) mags.push({ el: btn, slot, tx: 0, ty: 0, cx: 0, cy: 0 });
    }

    const resetVars = () => {
      targetMx = 0;
      targetMy = 0;
      currentMx = 0;
      currentMy = 0;
      hero.style.setProperty("--mx", "0");
      hero.style.setProperty("--my", "0");
      for (const m of mags) {
        m.tx = 0;
        m.ty = 0;
        m.cx = 0;
        m.cy = 0;
        m.el.style.setProperty("--mag-x", "0px");
        m.el.style.setProperty("--mag-y", "0px");
      }
    };

    /** Sync SVG per-letter clipPath & hit rects from real font metrics once loaded. */
    const syncLetterMetrics = async () => {
      try {
        if (document.fonts?.ready) await document.fonts.ready;
      } catch {
        // Ignore font readiness rejections and keep SSR fallback metrics.
      }
      if (disposed) return;

      const ajith = hero.querySelector<SVGTextElement>("#hero-ajith");
      const kumar = hero.querySelector<SVGTextElement>("#hero-kumar");
      const sources = [ajith, kumar];
      let charIdx = 0;

      for (const textEl of sources) {
        if (!textEl || typeof textEl.getNumberOfChars !== "function") continue;
        const count = textEl.getNumberOfChars();
        for (let i = 0; i < count; i++) {
          const idx = charIdx++;
          try {
            const st = textEl.getStartPositionOfChar(i);
            const en = textEl.getEndPositionOfChar(i);
            const ext = textEl.getExtentOfChar(i);
            const x = Math.min(st.x, ext.x);
            const endX = Math.max(en.x, ext.x + ext.width);
            const w = endX - x;
            if (!(w > 0)) continue;

            const clipRect = hero.querySelector<SVGRectElement>(`#h-clip-${idx} rect`);
            if (clipRect) {
              clipRect.setAttribute("x", (x - 0.04).toFixed(3));
              clipRect.setAttribute("width", (w + 0.08).toFixed(3));
            }
            const hitRect = hero.querySelector<SVGRectElement>(`.h-char-hit[data-idx="${idx}"]`);
            if (hitRect) {
              hitRect.setAttribute("x", x.toFixed(3));
              hitRect.setAttribute("width", w.toFixed(3));
            }
          } catch {
            // Keep SSR fallback coordinates if browser refuses SVG char measurement.
          }
        }
      }
    };

    void syncLetterMetrics();

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || !isVisible || rmQuery.matches || !fineQuery.matches) return;

      const dt = lastTime ? clamp((now - lastTime) / 16.6667, 0.25, 3) : 1;
      lastTime = now;

      const pAlpha = 1 - Math.pow(1 - HERO_MOTION.parallaxLerp, dt);
      const mAlpha = 1 - Math.pow(1 - HERO_MOTION.magneticLerp, dt);

      currentMx += (targetMx - currentMx) * pAlpha;
      currentMy += (targetMy - currentMy) * pAlpha;

      let moving =
        Math.abs(targetMx - currentMx) > HERO_MOTION.settleEps ||
        Math.abs(targetMy - currentMy) > HERO_MOTION.settleEps;

      if (!moving) {
        currentMx = targetMx;
        currentMy = targetMy;
      }

      hero.style.setProperty("--mx", currentMx.toFixed(4));
      hero.style.setProperty("--my", currentMy.toFixed(4));

      for (const m of mags) {
        m.cx += (m.tx - m.cx) * mAlpha;
        m.cy += (m.ty - m.cy) * mAlpha;
        const mMoving = Math.abs(m.tx - m.cx) > 0.03 || Math.abs(m.ty - m.cy) > 0.03;
        if (mMoving) {
          moving = true;
        } else {
          m.cx = m.tx;
          m.cy = m.ty;
        }
        m.el.style.setProperty("--mag-x", `${m.cx.toFixed(2)}px`);
        m.el.style.setProperty("--mag-y", `${m.cy.toFixed(2)}px`);
      }

      if (moving) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId && isVisible && !rmQuery.matches && fineQuery.matches) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onHeroPointerMove = (e: PointerEvent) => {
      if (rmQuery.matches || !fineQuery.matches || e.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      targetMy = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      ensureLoop();
    };

    const onHeroPointerLeave = () => {
      targetMx = 0;
      targetMy = 0;
      for (const m of mags) {
        m.tx = 0;
        m.ty = 0;
      }
      ensureLoop();
    };

    const magListeners: Array<() => void> = [];
    for (const m of mags) {
      const onMove = (e: PointerEvent) => {
        if (rmQuery.matches || !fineQuery.matches || e.pointerType === "touch") return;
        const r = m.slot.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        const nx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        const ny = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
        let dx = nx * HERO_MOTION.magneticMaxPx;
        let dy = ny * HERO_MOTION.magneticMaxPx;
        const dist = Math.hypot(dx, dy);
        if (dist > HERO_MOTION.magneticMaxPx) {
          const s = HERO_MOTION.magneticMaxPx / dist;
          dx *= s;
          dy *= s;
        }
        m.tx = dx;
        m.ty = dy;
        ensureLoop();
      };
      const onLeave = () => {
        m.tx = 0;
        m.ty = 0;
        ensureLoop();
      };
      m.slot.addEventListener("pointermove", onMove);
      m.slot.addEventListener("pointerleave", onLeave);
      magListeners.push(() => {
        m.slot.removeEventListener("pointermove", onMove);
        m.slot.removeEventListener("pointerleave", onLeave);
      });
    }

    hero.addEventListener("pointermove", onHeroPointerMove);
    hero.addEventListener("pointerleave", onHeroPointerLeave);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          lastTime = 0;
        } else if (isVisible) {
          ensureLoop();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(hw);

    // Scroll-out depth fallback when CSS scroll-driven animation-timeline: view() is unsupported
    const supportsViewTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline", "view()") &&
      CSS.supports("animation-range", "exit 0% exit 100%");

    let removeScrollFallback: (() => void) | undefined;
    if (!supportsViewTimeline) {
      const updateScroll = () => {
        scrollRafId = 0;
        if (disposed || rmQuery.matches) {
          hero.style.setProperty("--sp", "0");
          return;
        }
        const rect = hw.getBoundingClientRect();
        const sp = rect.height > 0 ? clamp(-rect.top / rect.height, 0, 1) : 0;
        hero.style.setProperty("--sp", sp.toFixed(4));
      };
      const onScroll = () => {
        if (!scrollRafId) scrollRafId = requestAnimationFrame(updateScroll);
      };
      updateScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      removeScrollFallback = () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        if (scrollRafId) cancelAnimationFrame(scrollRafId);
      };
    }

    const onMotionPrefChange = () => {
      if (rmQuery.matches || !fineQuery.matches) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        resetVars();
      }
      if (rmQuery.matches) {
        hero.style.setProperty("--sp", "0");
      }
    };
    rmQuery.addEventListener("change", onMotionPrefChange);
    fineQuery.addEventListener("change", onMotionPrefChange);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      hero.removeEventListener("pointermove", onHeroPointerMove);
      hero.removeEventListener("pointerleave", onHeroPointerLeave);
      for (const unbind of magListeners) unbind();
      removeScrollFallback?.();
      rmQuery.removeEventListener("change", onMotionPrefChange);
      fineQuery.removeEventListener("change", onMotionPrefChange);
    };
  }, []);

  return (
    <div ref={heroRef} className="hero">
      {children}
    </div>
  );
}
