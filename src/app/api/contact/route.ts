import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Payload = { name?: unknown; email?: unknown; subject?: unknown; message?: unknown; website?: unknown };

/* Tiny in-memory rate limit: 5 messages per minute per IP (per server instance). */
const WINDOW_MS = 60_000;
const MAX_HITS = 5;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_HITS;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let data: Payload;
  try {
    data = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  // Honeypot: pretend success so bots learn nothing.
  if (str(data.website, 200)) return NextResponse.json({ ok: true });

  const name = str(data.name, 120);
  const email = str(data.email, 200);
  const subject = str(data.subject, 200).replace(/[\r\n]+/g, " ") || `Portfolio message from ${name}`;
  const message = str(data.message, 5000);

  if (name.length < 2 || message.length < 5 || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 422 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || "ajithkumar.proff@gmail.com";
  if (!apiKey) {
    // Not configured: the client falls back to opening the visitor's email app.
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject,
      text: `${message}\n\n— ${name} <${email}>`,
    }),
  });

  if (!res.ok) return NextResponse.json({ error: "send_failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
