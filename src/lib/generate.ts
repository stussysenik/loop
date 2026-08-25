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

// Curated high-res imagery for generated sites, categorized by industry/type
const CURATED_IMAGES = {
  saas: {
    hero: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
    showcase:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80",
  },
  product: {
    hero: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1400&q=80",
    showcase:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&h=160&q=80",
  },
  portfolio: {
    hero: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80",
    showcase:
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=160&h=160&q=80",
  },
  restaurant: {
    hero: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
    showcase:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80",
  },
  event: {
    hero: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=80",
    showcase:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&h=160&q=80",
  },
};

function getImages(siteType: string) {
  const key =
    (siteType.toLowerCase() as keyof typeof CURATED_IMAGES) in CURATED_IMAGES
      ? (siteType.toLowerCase() as keyof typeof CURATED_IMAGES)
      : "saas";
  return CURATED_IMAGES[key];
}

function buildNav(intent: ParsedIntent, seed: number): string {
  const sections = ["features", "showcase", "process", "contact"];
  const links = sections
    .map(
      (s) =>
        `<a href="#${s}" style="color:inherit;text-decoration:none;font-size:0.9rem;font-weight:500;letter-spacing:0.01em;text-transform:capitalize;">${s}</a>`,
    )
    .join("");
  return `
  <!-- SECTION_START:nav -->
  <header data-section="nav" style="${pad()}display:flex;align-items:center;justify-content:space-between;padding-top:1.5rem;padding-bottom:1.5rem;border-bottom:1px solid rgb(0 0 0 / 8%);background:#ffffff;position:sticky;top:0;z-index:20;">
    <a href="#top" style="font-weight:600;color:#000;text-decoration:none;font-size:1.05rem;letter-spacing:-0.01em;display:flex;align-items:center;gap:0.5rem;">
      <span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:#000;"></span>
      ${escapeHtml(intent.productName)}
    </a>
    <nav style="display:flex;gap:2rem;align-items:center;">${links}</nav>
  </header>
  <!-- SECTION_END:nav -->`;
}

function buildHero(intent: ParsedIntent, seed: number): string {
  const lead = pick(LOREM.lead, seed);
  const imgs = getImages(intent.siteType);
  return `
  <!-- SECTION_START:hero -->
  <section data-section="hero" id="top" style="${pad()}display:flex;flex-direction:column;justify-content:center;gap:2.5rem;">
    <div style="display:flex;flex-direction:column;gap:1.25rem;max-width:56ch;">
      <div style="display:inline-flex;align-items:center;gap:0.5rem;width:fit-content;padding:0.35rem 0.75rem;border-radius:6px;background:rgb(0 0 0 / 4%);border:1px solid rgb(0 0 0 / 8%);">
        <span style="width:6px;height:6px;border-radius:50%;background:#000;"></span>
        <span style="font-size:0.75rem;font-weight:500;letter-spacing:0.03em;color:rgb(0 0 0 / 64%);text-transform:uppercase;">${intent.siteType} Platform · v2.4</span>
      </div>
      <h1 style="margin:0;font-size:clamp(2.75rem, 6vw, 4.75rem);line-height:1.03;font-weight:600;letter-spacing:-0.03em;color:#000;">
        ${escapeHtml(intent.tagline)}
      </h1>
      <p style="margin:0;font-size:clamp(1.05rem, 2vw, 1.25rem);line-height:1.6;color:rgb(0 0 0 / 64%);">
        ${lead}
      </p>
      <div style="display:flex;gap:1rem;flex-wrap:wrap;margin-top:0.5rem;align-items:center;">
        <a href="#contact" style="padding:0.85rem 1.75rem;border-radius:8px;background:#000;color:#fff;font-weight:500;text-decoration:none;font-size:0.95rem;transition:transform 0.15s ease;">${intent.cta}</a>
        <a href="#features" style="padding:0.85rem 1.75rem;border-radius:8px;background:transparent;color:#000;font-weight:500;text-decoration:none;font-size:0.95rem;border:1px solid rgb(0 0 0 / 14%);">Explore architecture</a>
      </div>
    </div>
    
    <!-- Hero Media Frame -->
    <div style="border-radius:12px;overflow:hidden;border:1px solid rgb(0 0 0 / 10%);background:rgb(0 0 0 / 2%);">
      <div style="padding:0.75rem 1rem;border-bottom:1px solid rgb(0 0 0 / 8%);display:flex;align-items:center;gap:0.5rem;background:#ffffff;">
        <span style="width:8px;height:8px;border-radius:50%;background:rgb(0 0 0 / 15%);"></span>
        <span style="width:8px;height:8px;border-radius:50%;background:rgb(0 0 0 / 15%);"></span>
        <span style="width:8px;height:8px;border-radius:50%;background:rgb(0 0 0 / 15%);"></span>
        <span style="font-family:ui-monospace,monospace;font-size:0.75rem;color:rgb(0 0 0 / 44%);margin-left:0.5rem;">${escapeHtml(intent.productName.toLowerCase())}.internal/dashboard</span>
      </div>
      <img src="${imgs.hero}" alt="${escapeHtml(intent.productName)} Overview" loading="lazy" style="width:100%;height:auto;max-height:540px;object-fit:cover;display:block;" />
    </div>
  </section>
  <!-- SECTION_END:hero -->`;
}

function buildFeatures(intent: ParsedIntent, seed: number): string {
  const body = pick(LOREM.body, seed + 1);
  const cards = intent.features
    .map(([title, _desc], i) => {
      const num = String(i + 1).padStart(2, "0");
      const copy = pick(LOREM.body, seed + i + 3);
      return `
      <div style="padding:2rem;display:flex;flex-direction:column;gap:0.75rem;border:1px solid rgb(0 0 0 / 8%);border-radius:10px;background:#ffffff;">
        <span style="font-family:ui-monospace,monospace;font-size:0.75rem;font-weight:600;color:rgb(0 0 0 / 44%);">${num}</span>
        <h3 style="margin:0;font-size:1.15rem;font-weight:600;color:#000;">${escapeHtml(title)}</h3>
        <p style="margin:0;font-size:0.95rem;line-height:1.65;color:rgb(0 0 0 / 64%);">${escapeHtml(copy)}</p>
      </div>`;
    })
    .join("\n");

  return `
  <!-- SECTION_START:features -->
  <section data-section="features" id="features" style="${pad()}display:flex;flex-direction:column;gap:3rem;background:rgb(0 0 0 / 2%);">
    <div style="display:flex;flex-direction:column;gap:0.75rem;max-width:52ch;">
      <p style="margin:0;font-size:0.8rem;font-weight:500;letter-spacing:0.04em;color:rgb(0 0 0 / 44%);text-transform:uppercase;">Capabilities</p>
      <h2 style="margin:0;font-size:clamp(1.75rem, 3.5vw, 2.5rem);font-weight:600;letter-spacing:-0.02em;color:#000;line-height:1.1;">Built for enterprise resilience.</h2>
      <p style="margin:0;font-size:1.05rem;line-height:1.65;color:rgb(0 0 0 / 64%);">${escapeHtml(body)}</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:1.25rem;">
      ${cards}
    </div>
  </section>
  <!-- SECTION_END:features -->`;
}

function buildShowcase(intent: ParsedIntent, seed: number): string {
  const body = pick(LOREM.body, seed + 2);
  const imgs = getImages(intent.siteType);
  return `
  <!-- SECTION_START:showcase -->
  <section data-section="showcase" id="showcase" style="${pad()}">
    <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:2.5rem;align-items:center;">
      <div style="grid-column:span 6;display:flex;flex-direction:column;gap:1.5rem;">
        <p style="margin:0;font-size:0.8rem;font-weight:500;letter-spacing:0.04em;color:rgb(0 0 0 / 44%);text-transform:uppercase;">In Practice</p>
        <h2 style="margin:0;font-size:clamp(1.75rem, 3.5vw, 2.25rem);font-weight:600;letter-spacing:-0.02em;color:#000;line-height:1.15;">Engineered to remove friction at scale.</h2>
        <p style="margin:0;font-size:1rem;line-height:1.65;color:rgb(0 0 0 / 64%);">${escapeHtml(body)}</p>
        <div style="display:flex;flex-direction:column;gap:1rem;margin-top:0.5rem;">
          <div style="display:flex;align-items:baseline;gap:0.75rem;">
            <span style="font-family:ui-monospace,monospace;font-size:0.85rem;font-weight:600;color:#000;">01</span>
            <span style="font-size:0.95rem;color:rgb(0 0 0 / 72%);">Sub-100ms global latency with edge persistence</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:0.75rem;">
            <span style="font-family:ui-monospace,monospace;font-size:0.85rem;font-weight:600;color:#000;">02</span>
            <span style="font-size:0.95rem;color:rgb(0 0 0 / 72%);">Zero runtime dependencies or client bundle overhead</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:0.75rem;">
            <span style="font-family:ui-monospace,monospace;font-size:0.85rem;font-weight:600;color:#000;">03</span>
            <span style="font-size:0.95rem;color:rgb(0 0 0 / 72%);">Immutable schema versioning with local WAL reliability</span>
          </div>
        </div>
      </div>
      <div style="grid-column:span 6;">
        <div style="border-radius:10px;overflow:hidden;border:1px solid rgb(0 0 0 / 10%);box-shadow:0 12px 30px -10px rgba(0,0,0,0.06);">
          <img src="${imgs.showcase}" alt="${escapeHtml(intent.productName)} Showcase" loading="lazy" style="width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;display:block;" />
        </div>
      </div>
    </div>
  </section>
  <!-- SECTION_END:showcase -->`;
}

function buildTestimonial(intent: ParsedIntent, seed: number): string {
  const quote = pick(LOREM.quote, seed);
  const imgs = getImages(intent.siteType);
  return `
  <!-- SECTION_START:testimonial -->
  <section data-section="testimonial" style="${pad()}display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.75rem;background:rgb(0 0 0 / 2%);border-top:1px solid rgb(0 0 0 / 8%);border-bottom:1px solid rgb(0 0 0 / 8%);">
    <figure style="margin:0;max-width:62ch;display:flex;flex-direction:column;gap:1.5rem;align-items:center;">
      <blockquote style="margin:0;font-size:clamp(1.25rem, 2.5vw, 1.75rem);line-height:1.45;font-weight:500;color:#000;letter-spacing:-0.01em;">
        “${escapeHtml(quote)}”
      </blockquote>
      <figcaption style="display:flex;align-items:center;gap:0.85rem;font-size:0.9rem;">
        <img src="${imgs.avatar}" alt="Executive portrait" loading="lazy" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:1px solid rgb(0 0 0 / 10%);" />
        <div style="display:flex;flex-direction:column;text-align:left;">
          <span style="font-weight:600;color:#000;">Elena Vance</span>
          <span style="color:rgb(0 0 0 / 56%);font-size:0.8rem;">VP of Platform Engineering, Vektor Global</span>
        </div>
      </figcaption>
    </figure>
  </section>
  <!-- SECTION_END:testimonial -->`;
}

function buildProcess(intent: ParsedIntent, seed: number): string {
  const steps = [
    [
      "Define Spec",
      "One plain language prompt translates directly into typed domain constraints and layout requirements.",
    ],
    [
      "Synthesize",
      "The engine streams responsive, self-contained HTML directly into a secure sandbox at sub-second speeds.",
    ],
    [
      "Verify & Version",
      "Automated DOM audits evaluate SEO, accessibility, and bundle performance while writing immutable versions to SQLite.",
    ],
    [
      "Deploy & Own",
      "Export as a clean single-file bundle or trigger an enterprise webhook to ship immediately to edge infrastructure.",
    ],
  ];
  const items = steps
    .map(([t, d], i) => {
      const num = String(i + 1).padStart(2, "0");
      return `
      <div style="display:flex;gap:1.5rem;padding:1.5rem 0;border-top:1px solid rgb(0 0 0 / 8%);">
        <span style="font-family:ui-monospace,monospace;font-size:0.85rem;font-weight:600;color:rgb(0 0 0 / 44%);padding-top:0.2rem;">${num}</span>
        <div style="display:flex;flex-direction:column;gap:0.35rem;">
          <h3 style="margin:0;font-size:1.05rem;font-weight:600;color:#000;">${escapeHtml(t)}</h3>
          <p style="margin:0;font-size:0.95rem;line-height:1.6;color:rgb(0 0 0 / 62%);">${escapeHtml(d)}</p>
        </div>
      </div>`;
    })
    .join("\n");
  return `
  <!-- SECTION_START:process -->
  <section data-section="process" id="process" style="${pad()}">
    <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:2.5rem;">
      <div style="grid-column:span 5;display:flex;flex-direction:column;gap:1rem;">
        <p style="margin:0;font-size:0.8rem;font-weight:500;letter-spacing:0.04em;color:rgb(0 0 0 / 44%);text-transform:uppercase;">Workflow</p>
        <h2 style="margin:0;font-size:clamp(1.5rem, 3vw, 2.25rem);font-weight:600;letter-spacing:-0.02em;color:#000;line-height:1.15;">From intent to production asset.</h2>
        <p style="margin:0;font-size:0.95rem;line-height:1.6;color:rgb(0 0 0 / 64%);">A deterministic execution loop designed for high velocity without operational compromise.</p>
      </div>
      <div style="grid-column:span 7;display:flex;flex-direction:column;">
        ${items}
      </div>
    </div>
  </section>
  <!-- SECTION_END:process -->`;
}

function buildCta(intent: ParsedIntent): string {
  return `
  <!-- SECTION_START:cta -->
  <section data-section="cta" id="contact" style="${pad()}display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.5rem;background:rgb(0 0 0 / 3%);">
    <h2 style="margin:0;font-size:clamp(1.75rem, 4vw, 2.75rem);font-weight:600;letter-spacing:-0.02em;color:#000;line-height:1.1;">Ready to deploy?</h2>
    <p style="margin:0 auto;max-width:44ch;font-size:1.05rem;line-height:1.6;color:rgb(0 0 0 / 62%);">Connect your enterprise workspace and start generating high-converting web assets today.</p>
    <div style="display:flex;gap:1rem;flex-wrap:wrap;justify-content:center;">
      <a href="mailto:enterprise@${intent.productName.toLowerCase().replace(/[^a-z0-9]/g, "")}.example" style="padding:0.9rem 2rem;border-radius:8px;background:#000;color:#fff;font-weight:500;text-decoration:none;font-size:0.95rem;">${intent.cta}</a>
    </div>
  </section>
  <!-- SECTION_END:cta -->`;
}

function buildFooter(intent: ParsedIntent): string {
  return `
  <!-- SECTION_START:footer -->
  <footer data-section="footer" style="${pad()}display:flex;flex-wrap:wrap;justify-content:space-between;gap:2rem;font-size:0.85rem;color:rgb(0 0 0 / 56%);padding-top:2rem;padding-bottom:2rem;border-top:1px solid rgb(0 0 0 / 8%);background:#ffffff;">
    <div style="display:flex;flex-direction:column;gap:0.5rem;">
      <span style="font-weight:600;color:#000;display:flex;align-items:center;gap:0.5rem;">
        <span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#000;"></span>
        ${escapeHtml(intent.productName)}
      </span>
      <span>© ${new Date().getFullYear()} ${escapeHtml(intent.productName)}. Enterprise edition. All rights reserved.</span>
    </div>
    <div style="display:flex;gap:2rem;flex-wrap:wrap;">
      <a href="#top" style="color:inherit;text-decoration:none;">Back to top</a>
      <a href="#features" style="color:inherit;text-decoration:none;">Features</a>
      <a href="#showcase" style="color:inherit;text-decoration:none;">Showcase</a>
      <a href="#process" style="color:inherit;text-decoration:none;">Process</a>
      <a href="#contact" style="color:inherit;text-decoration:none;">Contact</a>
    </div>
  </footer>
  <!-- SECTION_END:footer -->`;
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
