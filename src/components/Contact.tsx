"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import character from "../../public/images/window-character.png";

type Msg = { text: string; err: boolean };
type Controls = { launch: () => void; again: () => void; copy: () => void };
type Draft = { name: string; email: string; subject: string; message: string };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const easeSine = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;
const easeOutBack = (x: number) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
/** Shutter swing: eased 0..1, plus a little overshoot when the spring overshoots. */
const swing = (x: number, p: number) => easeSine(clamp(x, 0, 1)) + Math.max(0, p - 1) * 1.6;

const SHUTTER = (
  <svg viewBox="0 0 125 470" preserveAspectRatio="none" aria-hidden="true">
    <rect x="2" y="2" width="121" height="466" fill="url(#shp)" stroke="#0a0a0a" strokeWidth="4" />
    <rect x="22" y="24" width="82" height="190" fill="url(#lv)" stroke="#0a0a0a" strokeWidth="3" />
    <rect x="22" y="256" width="82" height="190" fill="url(#lv)" stroke="#0a0a0a" strokeWidth="3" />
  </svg>
);

export default function Contact() {
  const winRef = useRef<HTMLDivElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const shlRef = useRef<HTMLDivElement>(null);
  const shrRef = useRef<HTMLDivElement>(null);
  const chRef = useRef<HTMLImageElement>(null);
  const chmRef = useRef<HTMLDivElement>(null);
  const chcRef = useRef<HTMLDivElement>(null);
  const dkRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<SVGSVGElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const trapRef = useRef<HTMLInputElement>(null);

  const [msg, setMsg] = useState<Msg>({ text: "", err: false });
  const [after, setAfter] = useState(false);
  const [locked, setLocked] = useState(false);
  const [hint, setHint] = useState<"show" | "hide" | "none">("show");
  const api = useRef<Controls>({ launch: () => {}, again: () => {}, copy: () => {} });

  useEffect(() => {
    const win = winRef.current!;
    const zone = zoneRef.current!;
    const shl = shlRef.current!;
    const shr = shrRef.current!;
    const ch = chRef.current!;
    const chm = chmRef.current!;
    const chc = chcRef.current!;
    const dk = dkRef.current!;
    const stamp = stampRef.current!;
    const plane = planeRef.current!;
    const slot = slotRef.current!;
    const form = formRef.current!;

    const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scrollP = 0;
    let disp = 0;
    let vel = 0;
    let lt = 0;
    let raf = 0;
    let forceP: number | null = null;
    let closed = false;
    let busy = false;
    let last: Draft | null = null;
    let drag: { x: number; y: number; tx: number; ty: number } | null = null;
    const timers: number[] = [];

    const say = (text: string, err = false) => setMsg({ text, err });

    /* ---------- scroll-linked spring that drives shutters, character and light ---------- */
    const calc = () => {
      const r = win.getBoundingClientRect();
      scrollP = clamp((innerHeight - r.top) / (innerHeight * 0.78), 0, 1);
    };
    const target = () => (closed ? 0 : forceP !== null ? forceP : scrollP);

    const render = (p: number) => {
      const al = 180 * (1 - swing(p / 0.8, p));
      const ar = 180 * (1 - swing((p - 0.05) / 0.8, p));
      win.style.setProperty("--a", al.toFixed(2));
      shl.style.transform = `rotateY(${al.toFixed(2)}deg)`;
      shr.style.transform = `rotateY(${(-ar).toFixed(2)}deg)`;
      shl.style.filter = `brightness(${(1 - 0.38 * Math.sin((Math.max(0, al) * Math.PI) / 180)).toFixed(3)})`;
      shr.style.filter = `brightness(${(1 - 0.38 * Math.sin((Math.max(0, ar) * Math.PI) / 180)).toFixed(3)})`;
      const q = clamp((p - 0.4) / 0.6, 0, 1);
      const e = easeOutBack(q);
      chm.style.opacity = clamp(q / 0.22, 0, 1).toFixed(3);
      chm.style.transform = `translate(${((1 - e) * 8).toFixed(2)}%,${((1 - e) * 40).toFixed(2)}%) scale(${(0.8 + 0.2 * e).toFixed(4)}) rotate(${((1 - e) * -5).toFixed(2)}deg)`;
      chc.style.clipPath = `inset(0 0 ${(11.5 * (1 - clamp(e, 0, 1))).toFixed(2)}% 0)`;
      dk.style.opacity = ((1 - clamp(p / 0.8, 0, 1)) * 0.85).toFixed(3);
      ch.classList.toggle("idle", p > 0.97 && !closed);
      stamp.classList.toggle("on", closed && p < 0.06);
    };

    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - (lt || ts)) / 1000 || 0.016);
      lt = ts;
      const t = target();
      if (RM) {
        disp = t;
        vel = 0;
      } else {
        const k = closed ? 30 : 8.5;
        const z = closed ? 1 : 0.92;
        const c = 2 * z * Math.sqrt(k);
        vel += (k * (t - disp) - c * vel) * dt;
        disp += vel * dt;
        if (disp < 0) {
          disp = 0;
          vel = Math.max(0, vel);
        }
      }
      if (Math.abs(t - disp) < 0.0007 && Math.abs(vel) < 0.002) {
        disp = t;
        vel = 0;
      }
      render(disp);
      if (disp !== t || vel !== 0) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        lt = 0;
      }
    };
    const kick = () => {
      if (!raf) {
        lt = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const onScroll = () => {
      calc();
      kick();
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    calc();
    disp = RM ? 1 : 0;
    render(disp);
    kick();

    /* ---------- form ---------- */
    const validate = () => {
      const fields: [HTMLInputElement | HTMLTextAreaElement, boolean][] = [
        [nameRef.current!, nameRef.current!.value.trim().length > 1],
        [emailRef.current!, /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(emailRef.current!.value.trim())],
        [messageRef.current!, messageRef.current!.value.trim().length > 4],
      ];
      let ok = true;
      for (const [el, good] of fields) {
        const label = el.parentElement!;
        label.classList.remove("bad");
        if (!good) {
          ok = false;
          void label.offsetWidth; // restart the shake animation
          label.classList.add("bad");
        }
      }
      if (!ok) say("ADD YOUR NAME, A VALID EMAIL AND A MESSAGE BEFORE LAUNCHING.", true);
      else say("");
      return ok;
    };

    /* ---------- paper plane ---------- */
    const home = () => slot.getBoundingClientRect();
    const reset = () => {
      plane.classList.remove("drag", "fly");
      plane.removeAttribute("style");
      plane.style.visibility = "visible";
    };
    const back = () => {
      const cur = plane.style.transform || "none";
      forceP = null;
      kick();
      zone.classList.remove("drop");
      const an = plane.animate(
        [{ transform: cur }, { transform: "translate(0px,0px) rotate(0deg)" }],
        { duration: RM ? 1 : 420, easing: "cubic-bezier(.3,1.4,.5,1)" },
      );
      an.onfinish = () => {
        reset();
        busy = false;
      };
    };
    const fixAt = (r: DOMRect) => {
      plane.classList.add("drag");
      plane.style.position = "fixed";
      plane.style.left = `${r.left}px`;
      plane.style.top = `${r.top}px`;
      plane.style.width = `${r.width}px`;
      plane.style.height = `${r.height}px`;
      plane.style.zIndex = "90";
    };
    const zrect = () => {
      const r = zone.getBoundingClientRect();
      const px = r.width * 0.12;
      const py = r.height * 0.12;
      return { l: r.left - px, r: r.right + px, t: r.top - py, b: r.bottom + py, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    };
    const inZone = () => {
      const c = plane.getBoundingClientRect();
      const z = zrect();
      const x = c.left + c.width / 2;
      const y = c.top + c.height / 2;
      return x > z.l && x < z.r && y > z.t && y < z.b;
    };

    /* ---------- delivering the message ---------- */
    const done = (text: string) => {
      closed = true;
      forceP = null;
      kick();
      say(text);
      setAfter(true);
      setHint("none");
    };
    const deliver = async () => {
      const name = nameRef.current!.value.trim();
      const email = emailRef.current!.value.trim();
      const subject = subjectRef.current!.value.trim() || `Portfolio message from ${name}`;
      const message = messageRef.current!.value.trim();
      const body = `${message}\n\n— ${name} (${email})`;
      last = { name, email, subject, message: body };
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, subject, message, website: trapRef.current!.value }),
        });
        if (res.ok) {
          done("MESSAGE DELIVERED. THE WINDOW IS CLOSED. I WILL WRITE BACK SOON.");
          return;
        }
        if (res.status === 429) {
          busy = false;
          setLocked(false);
          reset();
          say("TOO MANY MESSAGES SENT RECENTLY. PLEASE WAIT A MINUTE AND TRY AGAIN.", true);
          return;
        }
        if (res.status === 422) {
          busy = false;
          setLocked(false);
          reset();
          say("PLEASE CHECK YOUR NAME, EMAIL, AND MESSAGE AND TRY AGAIN.", true);
          return;
        }
      } catch {
        /* fall through to the mailto fallback */
      }
      const a = document.createElement("a");
      a.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      a.target = "_top";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      done(
        `PLANE DELIVERED. YOUR EMAIL APP SHOULD OPEN WITH THE MESSAGE READY, JUST PRESS SEND. NOTHING OPENED? EMAIL ME AT ${site.email.toUpperCase()}.`,
      );
    };

    const flyIn = (from?: { x: number; y: number }) => {
      const c = plane.getBoundingClientRect();
      const z = zrect();
      const dx = z.cx - (c.left + c.width / 2);
      const dy = z.cy - (c.top + c.height / 2);
      const base = from ?? { x: 0, y: 0 };
      plane.classList.add("fly");
      forceP = 1;
      kick();
      const an = plane.animate(
        [
          { transform: `translate(${base.x}px,${base.y}px) rotate(0deg)` },
          { transform: `translate(${base.x + dx * 0.55}px,${base.y + dy * 0.55 - 40}px) rotate(-14deg) scale(.8)`, offset: 0.55 },
          { transform: `translate(${base.x + dx}px,${base.y + dy}px) rotate(-6deg) scale(.18)`, opacity: 0.15 },
        ],
        { duration: RM ? 1 : 900, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" },
      );
      an.onfinish = () => {
        plane.style.visibility = "hidden";
        void deliver();
      };
    };

    const launch = () => {
      if (busy || closed) return;
      if (!validate()) return;
      busy = true;
      setLocked(true);
      say("");
      const go = () => {
        fixAt(home());
        flyIn();
      };
      const r = win.getBoundingClientRect();
      if (r.top < 60 || r.bottom > innerHeight - 20) {
        forceP = 1;
        kick();
        win.scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" });
        timers.push(window.setTimeout(go, RM ? 0 : 650));
      } else go();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        launch();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (busy || closed) return;
      e.preventDefault();
      busy = true;
      fixAt(home());
      plane.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, tx: 0, ty: 0 };
      forceP = 1;
      kick();
      say("");
      setHint("hide");
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      drag.tx = e.clientX - drag.x;
      drag.ty = e.clientY - drag.y;
      const rot = clamp(drag.tx / 40, -18, 18);
      plane.style.transform = `translate(${drag.tx}px,${drag.ty}px) rotate(${rot}deg)`;
      zone.classList.toggle("drop", inZone());
    };
    const onUp = () => {
      if (!drag) return;
      const d = drag;
      drag = null;
      setHint("show");
      const hit = inZone();
      zone.classList.remove("drop");
      if (hit) {
        if (!validate()) {
          say("ADD YOUR NAME, A VALID EMAIL AND A MESSAGE FIRST, THEN DROP THE PLANE IN THE WINDOW.", true);
          back();
          return;
        }
        setLocked(true);
        flyIn({ x: d.tx, y: d.ty });
      } else {
        forceP = null;
        kick();
        say("MISSED. AIM FOR THE WINDOW.", true);
        back();
      }
    };
    plane.addEventListener("keydown", onKey);
    plane.addEventListener("pointerdown", onDown);
    plane.addEventListener("pointermove", onMove);
    plane.addEventListener("pointerup", onUp);
    plane.addEventListener("pointercancel", onUp);

    api.current = {
      launch,
      again: () => {
        closed = false;
        busy = false;
        reset();
        form.reset();
        setLocked(false);
        setAfter(false);
        setHint("show");
        say("");
        forceP = null;
        calc();
        kick();
      },
      copy: () => {
        const text = last?.message ?? "";
        navigator.clipboard?.writeText(text).then(() => say("MESSAGE COPIED."), () => {});
      },
    };

    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      plane.removeEventListener("keydown", onKey);
      plane.removeEventListener("pointerdown", onDown);
      plane.removeEventListener("pointermove", onMove);
      plane.removeEventListener("pointerup", onUp);
      plane.removeEventListener("pointercancel", onUp);
      cancelAnimationFrame(raf);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    api.current.launch();
  };

  return (
    <section id="contact" className="cs">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <pattern id="shp" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="#fff" />
            <circle cx="2.5" cy="2.5" r="0.9" fill="#0a0a0a" />
          </pattern>
          <pattern id="lv" width="10" height="13" patternUnits="userSpaceOnUse">
            <rect width="10" height="13" fill="#0a0a0a" />
            <rect width="10" height="7" fill="#f1f1f1" />
          </pattern>
        </defs>
      </svg>
      <div className="ctw">
        <div className="ct-head">
          <h2 className="ct-h">[CONTACT]</h2>
          <p className="ct-t">
            HIRING FOR AN AI ENGINEER ROLE,
            <br />
            OR WANT TO SAY HELLO?
            <br />
            LET’S TALK.
          </p>
        </div>

        <form className="ct-form" ref={formRef} onSubmit={onSubmit} noValidate>
          <div className="f-row">
            <label className="fd">
              <span>NAME</span>
              <input ref={nameRef} name="name" autoComplete="name" />
            </label>
            <label className="fd">
              <span>EMAIL ID</span>
              <input ref={emailRef} name="email" type="email" autoComplete="email" />
            </label>
          </div>
          <label className="fd">
            <span>SUBJECT</span>
            <input ref={subjectRef} name="subject" />
          </label>
          <label className="fd">
            <span>MESSAGE</span>
            <textarea ref={messageRef} name="message" rows={3} />
          </label>
          {/* Honeypot: people never see or fill this, bots usually do. */}
          <input ref={trapRef} className="hpf" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <div className="lrow">
            <button className="launch" type="submit" disabled={locked}>
              LAUNCH MESSAGE <i>▶</i>
            </button>
            <span className="pslot" ref={slotRef}>
              <svg
                ref={planeRef}
                className="plane"
                viewBox="0 0 130 84"
                role="button"
                tabIndex={0}
                aria-label="Paper plane. Drag it into the window to send your message, or press Enter to launch it."
              >
                <path d="M4 38 L124 6 L48 56 Z" fill="#fff" stroke="#0a0a0a" strokeWidth="3.5" strokeLinejoin="round" />
                <path d="M48 56 L124 6 L58 78 Z" fill="#d4d4d4" stroke="#0a0a0a" strokeWidth="3.5" strokeLinejoin="round" />
                <path d="M48 56 L50 40 M60 70 L53 60" stroke="#0a0a0a" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M4 38 L48 56" stroke="#0a0a0a" strokeWidth="3.5" />
              </svg>
            </span>
          </div>
          <p className="hint" style={{ visibility: hint === "hide" ? "hidden" : "visible", display: hint === "none" ? "none" : undefined }}>
            DRAG THE PAPER PLANE INTO THE WINDOW, OR PRESS LAUNCH.
          </p>
          <p className={`stat${msg.err ? " err" : ""}`} role="status" aria-live="polite">
            {msg.text}
          </p>
          <div className="after" hidden={!after}>
            <button type="button" className="mini" onClick={() => api.current.again()}>
              SEND ANOTHER
            </button>
            <button type="button" className="mini" onClick={() => api.current.copy()}>
              COPY MESSAGE
            </button>
          </div>
          <nav className="ct-links" aria-label="Direct links">
            <a href={`mailto:${site.email}`}>Email</a>
            <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={site.links.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href={site.links.leetcode} target="_blank" rel="noopener noreferrer">
              LeetCode
            </a>
            <a href={site.links.codeforces} target="_blank" rel="noopener noreferrer">
              Codeforces
            </a>
            <a href={site.resumeUrl} download="Ajith_Kumar_Resume.pdf">
              Resume (PDF)
            </a>
          </nav>
        </form>

        <div className="ct-win">
          <div className="win" ref={winRef}>
            <div className="w-fr" />
            <div className="w-lint" />
            <div className="w-in" ref={zoneRef}>
              <div className="door" />
              <div className="w-dk" ref={dkRef} />
            </div>
            <div className="w-sill" />
            <div className="sh l" ref={shlRef}>
              {SHUTTER}
            </div>
            <div className="sh r" ref={shrRef}>
              {SHUTTER}
            </div>
            <div className="w-chc" ref={chcRef}>
              <div className="w-chm" ref={chmRef}>
                {/* Lossless PNG with a soft alpha edge; positioned in % of the window so it scales with it. */}
                <Image
                  ref={chRef}
                  className="w-ch"
                  src={character}
                  alt="Inked illustration of Ajith Kumar leaning out of a shuttered window to catch your paper plane"
                  unoptimized
                  sizes="(max-width: 820px) 80vw, 460px"
                  style={{ left: "0.00%", top: "23.27%", width: "75.88%" }}
                />
              </div>
            </div>
            <div className="stamp" ref={stampRef}>
              SENT ✓
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
