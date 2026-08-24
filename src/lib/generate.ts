import { parsePrompt } from "./parse";
import type { ParsedIntent, Version, VersionMeta } from "./types";

// The generation engine. Pure function: intent → full HTML document.
// Output is self-contained (inline styles, inline SVG) so exported files open
// anywhere with zero dependencies.
//
// Design follows the Scandinavian system: white canvas, black ink at varied
// alpha for hierarchy, Inter typography, generous spacing, restrained radii.
// No gradients, no saturated accents, no emoji. Body copy is lorem ipsum so a
// generated page reads as real editorial texture without inventing claims.

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function pad(): string {
  return "padding: clamp(4.5rem, 9vw, 8rem) clamp(1.25rem, 5vw, 4rem);";
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Short lorem fragments, varied by seed so repeated generations differ slightly.
const LOREM = {
  lead: [
    "A small studio working at the intersection of design and engineering. We build quietly, ship carefully, and measure the work by the problems it removes.",
    "An independent practice focused on clarity. Every project starts with the question of what can be taken away, and ends only when the answer is honest.",
    "We are a team of four. We make tools and sites for people who care about the details they cannot quite name but always notice when they are missing.",
  ],
  body: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation.",
    "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proxim sunt in culpa.",
    "Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.",
    "Integer in sapien massa. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Sed aliquam, nisi quis porttitor congue, elit erat euismod orci.",
    "Praesent egestae quam ac lectus commodo viverra. Maecenas faucibus mollis interdum. Donec sed odio dui. Cras justo odio, dapibus ac facilisis in, egestas eget quam.",
    "Vestibulum id ligula porta felis euismod semper. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec ullamcorper nulla non metus.",
  ],
  quote: [
    "They removed everything that was not the work, and what remained was the best version of what we were trying to say.",
    "A rare group that listens before it sketches. The result felt like it had always existed, and was simply waiting to be found.",
    "Quiet in process, precise in output. We have worked with many studios; few leave the work this clean.",
  ],
};

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function buildNav(intent: ParsedIntent, seed: number): string {
  const sections = ["work", "process", "contact"];
  const links = sections
    .map(
      (s) =>
        `<a href="#${s}" style="color:inherit;text-decoration:none;font-size:0.9rem;font-weight:500;letter-spacing:0.01em;">${s}</a>`,
    )
    .join("");
  return `
  <div style="${pad()}display:flex;align-items:center;justify-content:space-between;padding-top:1.5rem;padding-bottom:1.5rem;border-bottom:1px solid rgb(0 0 0 / 8%);">
    <a href="#top" style="font-weight:600;color:#000;text-decoration:none;font-size:1rem;letter-spacing:-0.01em;">${escapeHtml(intent.productName)}</a>
    <nav style="display:flex;gap:2rem;align-items:center;">${links}</nav>
  </div>`;
}

function buildHero(intent: ParsedIntent, seed: number): string {
  const lead = pick(LOREM.lead, seed);
  return `
  <section id="top" style="${pad()}display:flex;flex-direction:column;justify-content:center;min-height:70vh;gap:2rem;">
    <p style="margin:0;font-size:0.8rem;font-weight:500;letter-spacing:0.04em;color:rgb(0 0 0 / 44%);">${intent.siteType.toUpperCase() === "SAAS" ? "Product" : "Studio"} · Established 2024</p>
    <h1 style="margin:0;font-size:clamp(2.75rem, 6vw, 5rem);line-height:1.02;font-weight:600;letter-spacing:-0.03em;color:#000;max-width:18ch;">
      ${escapeHtml(intent.tagline)}
    </h1>
    <p style="margin:0;font-size:clamp(1.05rem, 2vw, 1.25rem);line-height:1.6;color:rgb(0 0 0 / 64%);max-width:52ch;">
      ${lead}
    </p>
    <div style="display:flex;gap:1rem;flex-wrap:wrap;margin-top:0.5rem;">
      <a href="#contact" style="padding:0.9rem 1.8rem;border-radius:8px;background:#000;color:#fff;font-weight:500;text-decoration:none;font-size:0.95rem;">${intent.cta}</a>
      <a href="#work" style="padding:0.9rem 1.8rem;border-radius:8px;background:transparent;color:#000;font-weight:500;text-decoration:none;font-size:0.95rem;border:1px solid rgb(0 0 0 / 14%);">See the work</a>
    </div>
  </section>`;
}

function buildFeatures(intent: ParsedIntent, seed: number): string {
  const body = pick(LOREM.body, seed + 1);
  const cards = intent.features
    .map(([title, _desc], i) => {
      const num = String(i + 1).padStart(2, "0");
      const copy = pick(LOREM.body, seed + i + 3);
      return `
      <div style="padding:1.75rem 0;display:flex;flex-direction:column;gap:0.75rem;border-bottom:1px solid rgb(0 0 0 / 8%);">
        <span style="font-family:ui-monospace,monospace;font-size:0.75rem;font-weight:500;color:rgb(0 0 0 / 44%);">${num}</span>
        <h3 style="margin:0;font-size:1.15rem;font-weight:600;color:#000;">${escapeHtml(title)}</h3>
        <p style="margin:0;font-size:0.95rem;line-height:1.65;color:rgb(0 0 0 / 64%);">${escapeHtml(copy)}</p>
      </div>`;
    })
    .join("\n");

  return `
  <section id="work" style="${pad()}display:flex;flex-direction:column;gap:3rem;">
    <div style="display:flex;flex-direction:column;gap:1rem;max-width:52ch;">
      <p style="margin:0;font-size:0.8rem;font-weight:500;letter-spacing:0.04em;color:rgb(0 0 0 / 44%);">What we do</p>
      <h2 style="margin:0;font-size:clamp(1.75rem, 3.5vw, 2.5rem);font-weight:600;letter-spacing:-0.02em;color:#000;line-height:1.1;">${escapeHtml(intent.productName)} is built around a small set of commitments.</h2>
      <p style="margin:0;font-size:1.05rem;line-height:1.65;color:rgb(0 0 0 / 64%);">${escapeHtml(body)}</p>
    </div>
    <div style="display:flex;flex-direction:column;">
      ${cards}
    </div>
  </section>`;
}

function buildShowcase(intent: ParsedIntent, seed: number): string {
  const body = pick(LOREM.body, seed + 2);
  return `
  <section style="${pad()}background:rgb(0 0 0 / 3%);">
    <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:1.5rem;align-items:start;">
      <div style="grid-column:span 7;display:flex;flex-direction:column;gap:1.25rem;">
        <p style="margin:0;font-size:0.8rem;font-weight:500;letter-spacing:0.04em;color:rgb(0 0 0 / 44%);">In practice</p>
        <h2 style="margin:0;font-size:clamp(1.5rem, 3vw, 2.25rem);font-weight:600;letter-spacing:-0.02em;color:#000;line-height:1.1;">A single page, considered down to the last detail.</h2>
        <p style="margin:0;font-size:1rem;line-height:1.65;color:rgb(0 0 0 / 64%);">${escapeHtml(body)}</p>
      </div>
      <div style="grid-column:span 5;border:1px solid rgb(0 0 0 / 10%);border-radius:10px;padding:2.5rem;display:flex;flex-direction:column;gap:1.5rem;background:#fff;">
        <p style="margin:0;font-size:0.75rem;font-weight:500;letter-spacing:0.04em;color:rgb(0 0 0 / 44%);">Engagement</p>
        <div style="display:flex;flex-direction:column;gap:0.35rem;">
          <span style="font-size:1rem;font-weight:600;color:#000;">One page, end to end</span>
          <span style="font-size:0.9rem;color:rgb(0 0 0 / 56%);">Strategy, design and delivery scoped to a single self-contained page.</span>
        </div>
        <div style="height:1px;background:rgb(0 0 0 / 8%);"></div>
        <div style="display:flex;flex-direction:column;gap:0.35rem;">
          <span style="font-size:1rem;font-weight:600;color:#000;">Two to four weeks</span>
          <span style="font-size:0.9rem;color:rgb(0 0 0 / 56%);">A clear timeline, one revision loop, and a file you ship the same day.</span>
        </div>
        <div style="height:1px;background:rgb(0 0 0 / 8%);"></div>
        <div style="display:flex;flex-direction:column;gap:0.35rem;">
          <span style="font-size:1rem;font-weight:600;color:#000;">Yours to keep</span>
          <span style="font-size:0.9rem;color:rgb(0 0 0 / 56%);">No build step, no lock-in. One file that opens anywhere, forever.</span>
        </div>
      </div>
    </div>
  </section>`;
}

function buildTestimonial(intent: ParsedIntent, seed: number): string {
  const quote = pick(LOREM.quote, seed);
  return `
  <section style="${pad()}display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.5rem;">
    <figure style="margin:0;max-width:60ch;display:flex;flex-direction:column;gap:1.5rem;">
      <blockquote style="margin:0;font-size:clamp(1.25rem, 2.5vw, 1.75rem);line-height:1.45;font-weight:500;color:#000;letter-spacing:-0.01em;">
        “${escapeHtml(quote)}”
      </blockquote>
      <figcaption style="display:flex;align-items:center;justify-content:center;gap:0.75rem;font-size:0.9rem;">
        <span style="width:36px;height:36px;border-radius:50%;background:rgb(0 0 0 / 6%);"></span>
        <span style="color:rgb(0 0 0 / 64%);">A collaborator, on working with ${escapeHtml(intent.productName)}</span>
      </figcaption>
    </figure>
  </section>`;
}

function buildProcess(intent: ParsedIntent, seed: number): string {
  const steps = [
    [
      "Listen",
      "One conversation. We learn what you are making, who it is for, and what success looks like before anything is designed.",
    ],
    [
      "Sketch",
      "A small set of directions, shown as they are made. Nothing is hidden; nothing is precious. The work improves in the open.",
    ],
    [
      "Refine",
      "The chosen direction is carried through every detail — type, space, motion, and the quiet things that hold a page together.",
    ],
    [
      "Ship",
      "A self-contained file you can open anywhere. No build step, no dependencies, no lock-in. The work is yours.",
    ],
  ];
  const items = steps
    .map(([t, d], i) => {
      const num = String(i + 1).padStart(2, "0");
      return `
      <div style="display:flex;gap:1.5rem;padding:1.5rem 0;border-top:1px solid rgb(0 0 0 / 8%);">
        <span style="font-family:ui-monospace,monospace;font-size:0.8rem;font-weight:500;color:rgb(0 0 0 / 44%);padding-top:0.2rem;">${num}</span>
        <div style="display:flex;flex-direction:column;gap:0.4rem;">
          <h3 style="margin:0;font-size:1.05rem;font-weight:600;color:#000;">${escapeHtml(t)}</h3>
          <p style="margin:0;font-size:0.95rem;line-height:1.6;color:rgb(0 0 0 / 62%);">${escapeHtml(d)}</p>
        </div>
      </div>`;
    })
    .join("\n");
  return `
  <section id="process" style="${pad()}">
    <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:2rem;">
      <div style="grid-column:span 5;display:flex;flex-direction:column;gap:1rem;">
        <p style="margin:0;font-size:0.8rem;font-weight:500;letter-spacing:0.04em;color:rgb(0 0 0 / 44%);">How it works</p>
        <h2 style="margin:0;font-size:clamp(1.5rem, 3vw, 2rem);font-weight:600;letter-spacing:-0.02em;color:#000;line-height:1.1;">Four steps, no ceremony.</h2>
      </div>
      <div style="grid-column:span 7;display:flex;flex-direction:column;gap:0;">
        ${items}
      </div>
    </div>
  </section>`;
}

function buildCta(intent: ParsedIntent): string {
  return `
  <section id="contact" style="${pad()}display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.5rem;background:rgb(0 0 0 / 3%);">
    <h2 style="margin:0;font-size:clamp(1.75rem, 4vw, 2.75rem);font-weight:600;letter-spacing:-0.02em;color:#000;line-height:1.1;">Ready to begin?</h2>
    <p style="margin:0 auto;max-width:40ch;font-size:1.05rem;line-height:1.6;color:rgb(0 0 0 / 62%);">Tell us what you are making. We respond within two working days.</p>
    <a href="mailto:hello@${intent.productName.toLowerCase().replace(/[^a-z0-9]/g, "")}.example" style="padding:0.9rem 2rem;border-radius:8px;background:#000;color:#fff;font-weight:500;text-decoration:none;font-size:0.95rem;">${intent.cta}</a>
  </section>`;
}

function buildFooter(intent: ParsedIntent): string {
  return `
  <footer style="${pad()}display:flex;flex-wrap:wrap;justify-content:space-between;gap:2rem;font-size:0.85rem;color:rgb(0 0 0 / 56%);padding-top:2rem;padding-bottom:2rem;border-top:1px solid rgb(0 0 0 / 8%);">
    <div style="display:flex;flex-direction:column;gap:0.5rem;">
      <span style="font-weight:600;color:#000;">${escapeHtml(intent.productName)}</span>
      <span>© ${new Date().getFullYear()}. All rights reserved.</span>
    </div>
    <div style="display:flex;gap:2rem;flex-wrap:wrap;">
      <a href="#top" style="color:inherit;text-decoration:none;">Back to top</a>
      <a href="#work" style="color:inherit;text-decoration:none;">Work</a>
      <a href="#process" style="color:inherit;text-decoration:none;">Process</a>
      <a href="#contact" style="color:inherit;text-decoration:none;">Contact</a>
    </div>
  </footer>`;
}

function buildHtml(intent: ParsedIntent, seed: number): string {
  const body = [
    buildNav(intent, seed),
    buildHero(intent, seed),
    buildFeatures(intent, seed),
    buildShowcase(intent, seed),
    buildTestimonial(intent, seed),
    buildProcess(intent, seed),
    buildCta(intent),
    buildFooter(intent),
  ].join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(intent.productName)} — ${escapeHtml(intent.tagline)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23000'/%3E%3Ctext x='16' y='22' font-family='-apple-system,BlinkMacSystemFont,sans-serif' font-size='20' font-weight='600' text-anchor='middle' fill='%23fff'%3E${escapeHtml(intent.productName).charAt(0).toUpperCase()}%3C/text%3E%3C/svg%3E">
<style>
  *,*::before,*::after{box-sizing:border-box}
  html{scroll-behavior:smooth}
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Helvetica,Arial,sans-serif;background:#fff;color:rgb(0 0 0 / 68%);-webkit-font-smoothing:antialiased;line-height:1.6}
  img{max-width:100%;display:block}
  a{transition:opacity 0.15s ease}
  a:hover{opacity:0.7}
  h1,h2,h3{line-height:1.1;color:#000}
  ::selection{background:rgb(0 0 0 / 8%)}
  @media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
  @media (max-width: 640px){
    nav a:nth-child(n+3){display:none}
  }
</style>
</head>
<body>
${body}
</body>
</html>`;
}

export function generateVersion(prompt: string, id: string = uid()): Version {
  const intent = parsePrompt(prompt);
  const html = buildHtml(intent, hash(prompt));
  const meta: VersionMeta = {
    title: intent.productName,
    palette: intent.palette,
    siteType: intent.siteType,
    sections: ["hero", "features", "showcase", "testimonial", "process", "cta", "footer"],
  };
  return { id, html, prompt, createdAt: Date.now(), meta };
}

export { uid };
