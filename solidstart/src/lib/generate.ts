import type { ParsedIntent, Version, VersionMeta } from "./types";
import { PALETTES } from "./palettes";
import { parsePrompt } from "./parse";

// The generation engine. Pure function: intent → full HTML document.
// Output is self-contained (inline styles, inline SVG) so exported files
// open anywhere with zero dependencies. Every site shares one design
// language but each palette + content combo reads as distinct.

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function sectionPad(css: string): string {
  return `padding: clamp(4rem, 8vw, 7rem) clamp(1.25rem, 5vw, 4rem); ${css}`;
}

function buildHero(intent: ParsedIntent, c: (typeof PALETTES)[keyof typeof PALETTES]): string {
  return `
  <section style="${sectionPad("display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.5rem;")} position:relative;overflow:hidden;">
    <div aria-hidden="true" style="position:absolute;inset:0;opacity:0.08;background:${c.gradient};"></div>
    <span style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.4rem 0.9rem;border-radius:999px;background:${c.surface};color:${c.accent};font-size:0.8rem;font-weight:600;letter-spacing:0.02em;border:1px solid ${c.muted};">
      <span style="width:6px;height:6px;border-radius:50%;background:${c.accent};"></span>
      Now in public beta
    </span>
    <h1 style="margin:0;font-size:clamp(2.5rem, 6vw, 4.5rem);line-height:1.05;font-weight:700;letter-spacing:-0.03em;color:${c.heading};max-width:16ch;font-family:inherit;">
      ${escape(intent.tagline)}
    </h1>
    <p style="margin:0;font-size:clamp(1.05rem, 2vw, 1.3rem);line-height:1.6;color:${c.text};max-width:44ch;">
      ${intent.productName} is the modern way to ${intent.siteType === "saas" ? "ship your best work" : intent.siteType === "restaurant" ? "experience food worth remembering" : intent.siteType === "event" ? "connect with builders who matter" : intent.siteType === "portfolio" ? "bring ambitious ideas to life" : "own something beautifully made"}.
    </p>
    <div style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center;margin-top:0.5rem;">
      <a href="#start" style="padding:0.85rem 1.8rem;border-radius:12px;background:${c.accent};color:${c.accentInk};font-weight:600;text-decoration:none;font-size:1rem;box-shadow:0 8px 24px -8px ${c.accent};transition:transform 0.15s ease;">
        ${intent.cta}
      </a>
      <a href="#work" style="padding:0.85rem 1.8rem;border-radius:12px;background:transparent;color:${c.heading};font-weight:600;text-decoration:none;font-size:1rem;border:1px solid ${c.muted};">
        See how it works
      </a>
    </div>
  </section>`;
}

function buildFeatures(intent: ParsedIntent, c: (typeof PALETTES)[keyof typeof PALETTES]): string {
  const cards = intent.features
    .map(([title, body], i) => {
      const num = String(i + 1).padStart(2, "0");
      return `
      <div style="padding:1.75rem;border-radius:16px;background:${c.surface};border:1px solid ${c.muted};display:flex;flex-direction:column;gap:0.75rem;transition:transform 0.2s ease, box-shadow 0.2s ease;">
        <span style="font-family:ui-monospace,monospace;font-size:0.75rem;font-weight:600;color:${c.accent};letter-spacing:0.08em;">${num}</span>
        <h3 style="margin:0;font-size:1.15rem;font-weight:600;color:${c.heading};">${escape(title)}</h3>
        <p style="margin:0;font-size:0.95rem;line-height:1.6;color:${c.text};">${escape(body)}</p>
      </div>`;
    })
    .join("\n");

  return `
  <section id="work" style="${sectionPad("display:flex;flex-direction:column;align-items:center;gap:2.5rem;")}background:${c.bg};">
    <div style="text-align:center;max-width:40ch;">
      <p style="margin:0 0 0.5rem;font-size:0.8rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${c.accent};">Why ${intent.productName}</p>
      <h2 style="margin:0;font-size:clamp(1.8rem, 4vw, 2.6rem);font-weight:700;letter-spacing:-0.02em;color:${c.heading};">Everything you need, nothing you don't.</h2>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem;width:100%;max-width:1080px;">
      ${cards}
    </div>
  </section>`;
}

function buildShowcase(intent: ParsedIntent, c: (typeof PALETTES)[keyof typeof PALETTES]): string {
  return `
  <section style="${sectionPad("display:flex;flex-direction:column;align-items:center;gap:2rem;")}background:${c.surface};">
    <div style="border-radius:20px;overflow:hidden;width:100%;max-width:960px;border:1px solid ${c.muted};box-shadow:0 20px 60px -30px rgba(0,0,0,0.4);background:${c.gradient};aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;position:relative;">
      <div style="position:absolute;inset:0;opacity:0.18;background-image:radial-gradient(circle at 20% 30%, rgba(255,255,255,0.4) 0, transparent 40%),radial-gradient(circle at 80% 70%, rgba(255,255,255,0.3) 0, transparent 40%);"></div>
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:0.5rem;color:#fff;text-align:center;padding:2rem;">
        <div style="width:56px;height:56px;border-radius:14px;background:rgba(255,255,255,0.2);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;font-size:1.6rem;">◆</div>
        <span style="font-size:1.4rem;font-weight:700;letter-spacing:-0.02em;">${escape(intent.productName)}</span>
        <span style="font-size:0.9rem;opacity:0.85;">Your product, beautifully framed.</span>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2rem;width:100%;max-width:960px;text-align:center;">
      <div><div style="font-size:2rem;font-weight:700;color:${c.heading};">12k+</div><div style="font-size:0.85rem;color:${c.text};">Active users</div></div>
      <div><div style="font-size:2rem;font-weight:700;color:${c.heading};">99.9%</div><div style="font-size:0.85rem;color:${c.text};">Uptime SLA</div></div>
      <div><div style="font-size:2rem;font-weight:700;color:${c.heading};">4.9★</div><div style="font-size:0.85rem;color:${c.text};">Average rating</div></div>
    </div>
  </section>`;
}

function buildTestimonial(intent: ParsedIntent, c: (typeof PALETTES)[keyof typeof PALETTES]): string {
  return `
  <section style="${sectionPad("display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.5rem;")}">
    <figure style="margin:0;max-width:56ch;">
      <blockquote style="margin:0;font-size:clamp(1.2rem, 2.5vw, 1.6rem);line-height:1.5;font-weight:500;color:${c.heading};letter-spacing:-0.01em;">
        “${intent.productName} changed how our team works. We shipped in a week what used to take a quarter.”
      </blockquote>
      <figcaption style="margin-top:1.25rem;display:flex;align-items:center;justify-content:center;gap:0.75rem;">
        <div style="width:40px;height:40px;border-radius:50%;background:${c.gradient};"></div>
        <div style="text-align:left;">
          <div style="font-size:0.9rem;font-weight:600;color:${c.heading};">Alex Rivera</div>
          <div style="font-size:0.8rem;color:${c.text};">Head of Product, Northwind</div>
        </div>
      </figcaption>
    </figure>
  </section>`;
}

function buildCta(intent: ParsedIntent, c: (typeof PALETTES)[keyof typeof PALETTES]): string {
  return `
  <section id="start" style="${sectionPad("display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.5rem;")}">
    <div style="padding:clamp(3rem, 6vw, 5rem);border-radius:24px;background:${c.gradient};width:100%;max-width:880px;color:#fff;">
      <h2 style="margin:0 0 0.75rem;font-size:clamp(1.8rem, 4vw, 2.6rem);font-weight:700;letter-spacing:-0.02em;">Ready to get started?</h2>
      <p style="margin:0 auto 1.75rem;max-width:36ch;font-size:1.05rem;opacity:0.9;line-height:1.6;">Join thousands of teams already building with ${intent.productName}. No credit card required.</p>
      <a href="#" style="display:inline-block;padding:0.9rem 2rem;border-radius:12px;background:#fff;color:${c.accent};font-weight:600;text-decoration:none;font-size:1rem;">${intent.cta} →</a>
    </div>
  </section>`;
}

function buildFooter(intent: ParsedIntent, c: (typeof PALETTES)[keyof typeof PALETTES]): string {
  return `
  <footer style="${sectionPad("display:flex;flex-wrap:wrap;justify-content:space-between;gap:2rem;font-size:0.85rem;color:${c.text};border-top:1px solid ${c.muted};")}padding-top:2.5rem;padding-bottom:2.5rem;">
    <div style="display:flex;align-items:center;gap:0.5rem;font-weight:600;color:${c.heading};">
      <span style="width:22px;height:22px;border-radius:6px;background:${c.gradient};display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:0.7rem;">◆</span>
      ${escape(intent.productName)}
    </div>
    <div style="display:flex;gap:1.5rem;flex-wrap:wrap;">
      <a href="#" style="color:inherit;text-decoration:none;">Product</a>
      <a href="#" style="color:inherit;text-decoration:none;">Pricing</a>
      <a href="#" style="color:inherit;text-decoration:none;">Changelog</a>
      <a href="#" style="color:inherit;text-decoration:none;">Contact</a>
    </div>
    <div>© ${new Date().getFullYear()} ${escape(intent.productName)}. All rights reserved.</div>
  </footer>`;
}

function escape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHtml(intent: ParsedIntent): string {
  const c = PALETTES[intent.palette];
  const body = [
    buildHero(intent, c),
    buildFeatures(intent, c),
    buildShowcase(intent, c),
    buildTestimonial(intent, c),
    buildCta(intent, c),
    buildFooter(intent, c),
  ].join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(intent.productName)} — ${escape(intent.tagline)}</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Helvetica,Arial,sans-serif;background:${c.bg};color:${c.text};-webkit-font-smoothing:antialiased;line-height:1.5}
  img{max-width:100%;display:block}
  a{transition:opacity 0.15s ease}
  a:hover{opacity:0.8}
  h1,h2,h3{line-height:1.1}
  @media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important}}
</style>
</head>
<body>
${body}
</body>
</html>`;
}

export function generateVersion(prompt: string, id: string = uid()): Version {
  const intent = parsePrompt(prompt);
  const html = buildHtml(intent);
  const meta: VersionMeta = {
    title: intent.productName,
    palette: intent.palette,
    siteType: intent.siteType,
    sections: ["hero", "features", "showcase", "testimonial", "cta", "footer"],
  };
  return {
    id,
    html,
    prompt,
    createdAt: Date.now(),
    meta,
  };
}

export { uid };
