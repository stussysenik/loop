import type { PaletteName, ParsedIntent, SiteType } from "./types";

// Deterministic prompt → intent. No model needed: we extract the shape of
// what the user wants, then the template engine renders it beautifully.
// Same prompt always yields same intent — versioning stays meaningful.

const TYPE_HINTS: Record<SiteType, string[]> = {
  saas: [
    "saas",
    "app",
    "software",
    "platform",
    "tool",
    "dashboard",
    "analytics",
    "project management",
    "crm",
    "ai",
    "developer",
    "devtool",
    "api",
  ],
  portfolio: [
    "portfolio",
    "studio",
    "agency",
    "designer",
    "developer",
    "creative",
    "photographer",
    "freelancer",
    "personal",
    "resume",
  ],
  restaurant: [
    "restaurant",
    "cafe",
    "coffee",
    "bakery",
    "bistro",
    "food",
    "menu",
    "pizza",
    "sushi",
    "burger",
    "kitchen",
    "dining",
  ],
  event: [
    "event",
    "conference",
    "summit",
    "meetup",
    "festival",
    "workshop",
    "hackathon",
    "concert",
    "launch",
    "ticket",
  ],
  product: [
    "product",
    "gadget",
    "watch",
    "headphone",
    "speaker",
    "camera",
    "shoe",
    "bottle",
    "wearable",
    "hardware",
    "drone",
  ],
};

const PALETTE_HINTS: Record<PaletteName, string[]> = {
  indigo: ["indigo", "violet", "purple", "modern", "tech", "ai", "sleek"],
  emerald: ["green", "eco", "nature", "organic", "health", "wellness", "plant"],
  rose: ["rose", "pink", "bold", "beauty", "fashion", "love", "luxury"],
  amber: ["amber", "gold", "warm", "sunset", "friendly", "fun", "retro"],
  slate: ["slate", "minimal", "dark", "mono", "corporate", "serious", "clean"],
  sky: ["sky", "blue", "calm", "water", "travel", "fresh", "air"],
};

const FEATURE_BANK: Record<SiteType, Array<[string, string]>> = {
  saas: [
    [
      "Predictable performance",
      "P99 latency under 200ms at scale, backed by a public status page and an SLA that means something.",
    ],
    [
      "SOC 2 compliant",
      "Enterprise-grade security from day one, audited annually, with a completed SIG Lite questionnaire ready to share.",
    ],
    [
      "API-first",
      "Every feature exposed via a clean REST and GraphQL API, with idiomatic SDKs for the languages your team already ships.",
    ],
    [
      "SSO & SAML",
      "One-click login with the identity provider your team already uses — SCIM provisioning included.",
    ],
    [
      "Audit-ready logging",
      "Every action traced and exportable, so security reviews close in days, not quarters.",
    ],
    [
      "Contract-friendly",
      "MSA, DPA and SOW paperwork pre-done. Procurement to production in under a week.",
    ],
  ],
  portfolio: [
    ["Selected work", "A curated set of projects shipped for ambitious clients."],
    ["End-to-end", "From research and strategy through to pixel-perfect delivery."],
    ["Motion & interaction", "Interfaces that feel alive, not static."],
    ["Brand systems", "Identity work built to scale across every touchpoint."],
  ],
  restaurant: [
    ["Seasonal menu", "Rotating dishes built around what's fresh each week."],
    ["Locally sourced", "Partnerships with farms and producers within 30 miles."],
    ["Natural wine", "A carefully chosen list of low-intervention bottles."],
    ["Private dining", "A separate room for gatherings of up to 24 guests."],
  ],
  event: [
    ["World-class speakers", "Operators and founders sharing what actually worked."],
    ["Hands-on workshops", "Small-group sessions, not passive slide decks."],
    ["Curated networking", "Meet the right people — introductions made for you."],
    ["All-inclusive", "Talks, meals, and the after-party, one ticket."],
  ],
  product: [
    ["All-day battery", "A full 48 hours of use on a single charge."],
    ["Premium materials", "Aerospace-grade aluminum and scratch-resistant glass."],
    ["Intelligent sensing", "Sensors that adapt to you, not the other way around."],
    ["Sustainably built", "Recycled materials and a carbon-neutral supply chain."],
  ],
};

const CTA_BY_TYPE: Record<SiteType, string> = {
  saas: "Book a demo",
  portfolio: "View case studies",
  restaurant: "Reserve a table",
  event: "Get your ticket",
  product: "Pre-order now",
};

const TAGLINE_TEMPLATES: Record<SiteType, (name: string) => string> = {
  saas: (n) => `${n} — ship faster, stay in flow`,
  portfolio: (n) => `Design & engineering by ${n}`,
  restaurant: (n) => `A table worth waiting for`,
  event: (n) => `One day. The people who matter.`,
  product: (n) => `Designed down to the last detail`,
};

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

// Tiny string hash so a prompt deterministically seeds its variation.
function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function detectSiteType(p: string): SiteType {
  const lower = p.toLowerCase();
  let best: SiteType = "saas";
  let bestScore = -1;
  for (const [type, hints] of Object.entries(TYPE_HINTS)) {
    const score = hints.reduce((s, h) => s + (lower.includes(h) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = type as SiteType;
    }
  }
  return best;
}

function detectPalette(p: string, seed: number): PaletteName {
  const lower = p.toLowerCase();
  let best: PaletteName = "indigo";
  let bestScore = -1;
  for (const [name, hints] of Object.entries(PALETTE_HINTS)) {
    const score = hints.reduce((s, h) => s + (lower.includes(h) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = name as PaletteName;
    }
  }
  if (bestScore === 0) return pick(Object.keys(PALETTE_HINTS) as PaletteName[], seed);
  return best;
}

export function extractName(prompt: string): string {
  // Try to grab a quoted name or a capitalized phrase.
  const quoted = prompt.match(/["“']([^"”']+)["”']/);
  if (quoted) return quoted[1].trim();
  const forMatch = prompt.match(
    /(?:for|called|named|brand)\s+([A-Z][\w&-]{1,20}(?:\s[A-Z][\w&-]{1,20})?)/,
  );
  if (forMatch) return forMatch[1].trim();
  // Fall back to a clean title-case of the first few words.
  const words = prompt
    .replace(/[.,!?]/g, "")
    .split(/\s+/)
    .slice(0, 3);
  return words.length ? words.join(" ") : "Acme";
}

export function parsePrompt(raw: string): ParsedIntent {
  const prompt = raw.trim() || "a modern SaaS landing page";
  const seed = hash(prompt);
  const siteType = detectSiteType(prompt);
  const productName = extractName(prompt);
  const palette = detectPalette(prompt, seed);
  const features = FEATURE_BANK[siteType];

  return {
    productName,
    tagline: TAGLINE_TEMPLATES[siteType](productName),
    siteType,
    palette,
    mood: seed % 2 === 0 ? "confident" : "warm",
    features,
    cta: CTA_BY_TYPE[siteType],
  };
}
