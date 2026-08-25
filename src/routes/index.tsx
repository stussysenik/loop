import { A } from "@solidjs/router";
import { createResource, createSignal, For } from "solid-js";
import { Header } from "~/components/Header";
import { fetchProjects } from "~/lib/api";

const QUICK_PROMPTS = [
  "A developer tooling landing page for Compass",
  "A cybersecurity cloud platform called Vault",
  "An AI infrastructure orchestration system called Meridian",
  "A modern fintech payments API called Northstar",
  "A Scandinavian architectural studio called Vektor",
];

const EDITOR_PARTS = [
  {
    id: "canvas",
    title: "Visual Canvas",
    role: "Part 01 · Visual Preview",
    desc: "Test responsive viewports (Desktop 1440px, Tablet 768px, Mobile 390px) inside an isolated sandbox with sub-second streaming feedback.",
    badge: "Multi-Viewport",
    snippet: "Responsive Sandbox · Scale 100% · Live Iframe",
  },
  {
    id: "blocks",
    title: "Block Architect",
    role: "Part 02 · Section Flow",
    desc: "Inspect, reorder, and refine individual DOM chapters. Shift section hierarchies and customize copy inline without breaking document integrity.",
    badge: "DOM Reordering",
    snippet: "Header · Hero · Features · Showcase · Process · CTA · Footer",
  },
  {
    id: "assets",
    title: "Asset Intelligence",
    role: "Part 03 · Media Library",
    desc: "Integrated Unsplash photography engine. Search high-resolution photography and inject assets directly into Hero, Showcase, or Testimonials.",
    badge: "Unsplash API",
    snippet: "SaaS · Minimal Architecture · Tech · Executive Portraits",
  },
  {
    id: "code",
    title: "DOM & Code Studio",
    role: "Part 04 · Source Inspector",
    desc: "Live bidirectional HTML editor. Inspect line-by-line markup, monitor DOM element depth, and verify zero-dependency runtime footprint.",
    badge: "0-Runtime JS",
    snippet: "<!doctype html> · 14.2 KB · 100% Self-Contained",
  },
  {
    id: "database",
    title: "SQLite Relational Store",
    role: "Part 05 · Relational Core",
    desc: "One local SQLite database (`loop.db`) tracking projects and immutable versions in WAL mode with an interactive read-only SQL query console.",
    badge: "better-sqlite3",
    snippet: "SELECT * FROM projects; · WAL Journal · Zero Lock-In",
  },
  {
    id: "deploy",
    title: "Deploy & Quality Audit",
    role: "Part 06 · Edge CI/CD",
    desc: "Automated SEO, WCAG accessibility, and performance scorecards paired with one-click multi-region edge staging deployment.",
    badge: "Lighthouse 100",
    snippet: "SEO 100 · A11y 100 · Perf 100 · 4 Edge Regions",
  },
];

const SHOWCASE_PROJECTS = [
  {
    title: "Compass DevTool",
    type: "Developer Infrastructure",
    palette: "slate",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    prompt: "A developer tooling landing page for Compass",
  },
  {
    title: "Meridian AI",
    type: "AI Cloud Platform",
    palette: "indigo",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    prompt: "An AI infrastructure orchestration system called Meridian",
  },
  {
    title: "Vektor Studio",
    type: "Architectural Practice",
    palette: "emerald",
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    prompt: "A Scandinavian architectural studio called Vektor",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Runtime Architecture",
    loop: "100% Self-contained single file",
    legacyCms: "Heavy PHP / Node runtime + SQL cluster",
    staticGen: "Multi-file directory + complex build",
  },
  {
    feature: "Client-Side Overhead",
    loop: "0 KB external JS (pure HTML/CSS)",
    legacyCms: "200 KB – 1.5 MB bundle bloat",
    staticGen: "50 KB – 300 KB hydration scripts",
  },
  {
    feature: "Relational Persistence",
    loop: "Native SQLite WAL (loop.db)",
    legacyCms: "External hosted database",
    staticGen: "Git files only (no query console)",
  },
  {
    feature: "Asset Intelligence",
    loop: "Native Unsplash API + 1-click injection",
    legacyCms: "Third-party plugins required",
    staticGen: "Manual download & local hosting",
  },
  {
    feature: "Automated DOM Audit",
    loop: "Real-time SEO, A11y, WCAG scoring",
    legacyCms: "Separate audits or paid tools",
    staticGen: "External CI action scripts",
  },
  {
    feature: "Export & Ownership",
    loop: "Unconditional single HTML file download",
    legacyCms: "Database lock-in & hosting lock-in",
    staticGen: "Vendor deployment dependencies",
  },
];

export default function Home() {
  const [projects] = createResource(fetchProjects);
  const [quickPrompt, setQuickPrompt] = createSignal(QUICK_PROMPTS[0]);
  const [selectedPart, setSelectedPart] = createSignal(0);

  const totalVersions = () =>
    projects() ? projects()!.reduce((s, p) => s + p.versions.length, 0) : 0;

  return (
    <div class="min-h-screen bg-white text-ink-900 selection:bg-ink-100">
      <Header />

      {/* Hero Section */}
      <section id="overview" class="border-b border-ink-100">
        <div class="mx-auto max-w-6xl px-6 pb-24 pt-20 sm:pt-28">
          {/* Status Badge */}
          <div class="inline-flex items-center gap-2 rounded-full border border-ink-100 bg-ink-50/60 px-3.5 py-1 text-[12px] font-medium text-ink-700">
            <span class="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Autonomous Web Synthesis · SQLite WAL · Cerebras AI Engine</span>
          </div>

          <h1 class="mt-6 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-ink-900 sm:text-6xl lg:text-7xl">
            The autonomous web engine for high-trust teams.
          </h1>

          <p class="mt-6 max-w-2xl text-lg leading-relaxed text-ink-700 sm:text-xl">
            Loop translates high-level product intent into production-ready, self-contained web
            assets. Zero external dependencies, immutable version history in local SQLite, and
            instant multi-region edge deployment.
          </p>

          {/* Interactive Prompt Launcher */}
          <div class="mt-10 max-w-2xl rounded-xl border border-ink-100 bg-white p-2 shadow-lg">
            <div class="flex flex-col gap-2 sm:flex-row sm:items-stretch">
              <input
                type="text"
                value={quickPrompt()}
                onInput={(e) => setQuickPrompt(e.currentTarget.value)}
                placeholder="Describe your site (e.g. 'A developer tooling platform called Compass')..."
                class="min-w-0 flex-1 bg-transparent px-4 py-3 text-[14px] text-ink-900 outline-none placeholder:text-ink-300"
              />
              <A
                href={`/editor?q=${encodeURIComponent(quickPrompt())}&auto=1`}
                class="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-ink-900 px-6 py-3 text-[13px] font-medium text-white transition hover:bg-black active:scale-[0.97]"
              >
                <span>Synthesize in Studio</span>
                <svg
                  class="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="m5 12 14 0" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </A>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 border-t border-ink-100 px-3 py-2.5">
              <span class="font-mono text-[11px] text-ink-300">Try Prompt:</span>
              <For each={QUICK_PROMPTS.slice(0, 3)}>
                {(qp) => (
                  <button
                    type="button"
                    onClick={() => setQuickPrompt(qp)}
                    class="rounded border border-ink-100 bg-ink-50/40 px-2.5 py-0.5 text-[11px] text-ink-700 transition hover:border-ink-300 hover:text-ink-900"
                  >
                    {qp}
                  </button>
                )}
              </For>
            </div>
          </div>

          <div class="mt-8 flex flex-wrap items-center gap-4 text-[13px] text-ink-500 font-mono">
            <span>✓ 100% Self-Contained HTML</span>
            <span>·</span>
            <span>✓ SQLite WAL Single-File Core</span>
            <span>·</span>
            <span>✓ Sub-100ms Inference</span>
            <span>·</span>
            <span>✓ Unsplash Asset AI</span>
          </div>
        </div>
      </section>

      {/* Editor Architecture Section: Each View is One Part */}
      <section id="architecture" class="border-b border-ink-100 bg-[#fafafa]">
        <div class="mx-auto max-w-6xl px-6 py-24">
          <div class="max-w-2xl">
            <p class="font-mono text-[12px] uppercase tracking-wider text-ink-500">
              System Architecture
            </p>
            <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              Each view is one dedicated part of the editor.
            </h2>
            <p class="mt-4 text-base leading-relaxed text-ink-700">
              Loop separates the authoring lifecycle into six focused, cohesive views. From visual
              canvas to relational versioning and edge deployment, every operational boundary is
              explicit.
            </p>
          </div>

          {/* Interactive Part Selector Tabs */}
          <div class="mt-12 grid gap-6 lg:grid-cols-[340px_1fr]">
            {/* Left selector menu */}
            <div class="flex flex-col gap-2">
              <For each={EDITOR_PARTS}>
                {(part, idx) => (
                  <button
                    type="button"
                    onClick={() => setSelectedPart(idx())}
                    class={`flex flex-col gap-1 rounded-xl p-4 text-left transition ${
                      selectedPart() === idx()
                        ? "border border-ink-900 bg-white shadow-sm"
                        : "border border-transparent hover:bg-white/60"
                    }`}
                  >
                    <div class="flex items-center justify-between">
                      <span class="font-mono text-[11px] text-ink-500">{part.role}</span>
                      <span class="rounded bg-ink-50 px-2 py-0.5 font-mono text-[10px] text-ink-500">
                        {part.badge}
                      </span>
                    </div>
                    <h3 class="text-[15px] font-semibold text-ink-900">{part.title}</h3>
                    <p class="text-[12px] leading-relaxed text-ink-500 line-clamp-2">{part.desc}</p>
                  </button>
                )}
              </For>
            </div>

            {/* Right Interactive Preview Card */}
            <div class="flex flex-col justify-between overflow-hidden rounded-2xl border border-ink-100 bg-white p-8 shadow-sm">
              <div>
                <div class="flex items-center justify-between border-b border-ink-100 pb-4">
                  <div class="flex items-center gap-2.5">
                    <span class="h-3 w-3 rounded-full bg-ink-900" />
                    <span class="font-mono text-[13px] font-medium text-ink-900">
                      Studio Module: {EDITOR_PARTS[selectedPart()].title}
                    </span>
                  </div>
                  <A
                    href={`/editor?view=${EDITOR_PARTS[selectedPart()].id}`}
                    class="rounded-md border border-ink-100 px-3 py-1 text-[12px] font-medium text-ink-700 transition hover:bg-ink-50 hover:text-ink-900"
                  >
                    Open View in Studio →
                  </A>
                </div>

                <div class="mt-6">
                  <h4 class="text-2xl font-semibold tracking-tight text-ink-900">
                    {EDITOR_PARTS[selectedPart()].title}
                  </h4>
                  <p class="mt-3 text-base leading-relaxed text-ink-700">
                    {EDITOR_PARTS[selectedPart()].desc}
                  </p>
                </div>

                {/* Technical Snippet / Architecture Spec */}
                <div class="mt-6 rounded-xl border border-ink-100 bg-ink-50/50 p-4 font-mono text-[12px] text-ink-700">
                  <div class="flex items-center justify-between text-ink-300 text-[10px] uppercase">
                    <span>Active Interface Capability</span>
                    <span>Verified Component</span>
                  </div>
                  <div class="mt-2 text-[13px] font-medium text-ink-900">
                    {EDITOR_PARTS[selectedPart()].snippet}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div class="mt-8 flex items-center justify-between border-t border-ink-100 pt-6">
                <span class="font-mono text-[11px] text-ink-500">
                  Part {String(selectedPart() + 1).padStart(2, "0")} of 06
                </span>
                <A
                  href={`/editor?view=${EDITOR_PARTS[selectedPart()].id}`}
                  class="rounded-lg bg-ink-900 px-5 py-2 text-[13px] font-medium text-white transition hover:bg-black"
                >
                  Launch {EDITOR_PARTS[selectedPart()].title}
                </A>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Showcase Gallery */}
      <section id="gallery" class="border-b border-ink-100">
        <div class="mx-auto max-w-6xl px-6 py-24">
          <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p class="font-mono text-[12px] uppercase tracking-wider text-ink-500">
                Showcase & Assets
              </p>
              <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
                Synthesized editorial texture with curated imagery.
              </h2>
            </div>
            <A
              href="/editor"
              class="font-mono text-[13px] font-medium text-ink-900 underline hover:opacity-80"
            >
              Explore all templates in Studio →
            </A>
          </div>

          <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <For each={SHOWCASE_PROJECTS}>
              {(proj) => (
                <div class="group flex flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white transition hover:border-ink-300 hover:shadow-md">
                  <div class="relative aspect-[16/10] w-full overflow-hidden bg-ink-50">
                    <img
                      src={proj.image}
                      alt={proj.title}
                      loading="lazy"
                      class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    <span class="absolute left-3 top-3 rounded-md bg-black/70 px-2.5 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
                      {proj.palette}
                    </span>
                  </div>

                  <div class="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span class="font-mono text-[11px] text-ink-500">{proj.type}</span>
                      <h3 class="mt-1 text-[16px] font-semibold text-ink-900">{proj.title}</h3>
                      <p class="mt-2 text-[12px] leading-relaxed text-ink-500">"{proj.prompt}"</p>
                    </div>

                    <div class="mt-6 border-t border-ink-100 pt-4">
                      <A
                        href={`/editor?q=${encodeURIComponent(proj.prompt)}&auto=1`}
                        class="inline-flex w-full items-center justify-center rounded-lg bg-ink-50 py-2 text-[12px] font-medium text-ink-900 transition group-hover:bg-ink-900 group-hover:text-white"
                      >
                        Synthesize in Studio
                      </A>
                    </div>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </section>

      {/* Enterprise Comparison Matrix */}
      <section id="comparison" class="border-b border-ink-100 bg-[#fafafa]">
        <div class="mx-auto max-w-6xl px-6 py-24">
          <div class="max-w-2xl">
            <p class="font-mono text-[12px] uppercase tracking-wider text-ink-500">
              Enterprise Evaluation
            </p>
            <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              Why high-trust teams build with Loop.
            </h2>
            <p class="mt-4 text-base leading-relaxed text-ink-700">
              Compare Loop against traditional monolithic CMS solutions and static site generators.
            </p>
          </div>

          <div class="mt-12 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-sm">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-[13px]">
                <thead>
                  <tr class="border-b border-ink-100 bg-ink-50/50 font-mono text-[11px] text-ink-500 uppercase">
                    <th class="px-6 py-4">Capability</th>
                    <th class="px-6 py-4 font-semibold text-ink-900">Loop Enterprise</th>
                    <th class="px-6 py-4">Legacy CMS Platform</th>
                    <th class="px-6 py-4">Static Site Generators</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-ink-100">
                  <For each={COMPARISON_ROWS}>
                    {(row) => (
                      <tr class="hover:bg-ink-50/20">
                        <td class="px-6 py-4 font-medium text-ink-900">{row.feature}</td>
                        <td class="px-6 py-4 font-medium text-emerald-950 bg-emerald-50/30">
                          <span class="flex items-center gap-1.5">
                            <span class="text-emerald-600 font-bold">✓</span>
                            {row.loop}
                          </span>
                        </td>
                        <td class="px-6 py-4 text-ink-500">{row.legacyCms}</td>
                        <td class="px-6 py-4 text-ink-500">{row.staticGen}</td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Database Status Section */}
      <section id="database" class="border-b border-ink-100">
        <div class="mx-auto max-w-6xl px-6 py-24">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p class="font-mono text-[12px] uppercase tracking-wider text-ink-500">
                Single Source of Truth
              </p>
              <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
                Relational persistence, right at package root.
              </h2>
            </div>
            <A
              href="/editor?view=database"
              class="rounded-lg border border-ink-100 px-4 py-2 text-[13px] font-medium text-ink-700 transition hover:border-ink-300 hover:text-ink-900"
            >
              Open SQL Console in Studio →
            </A>
          </div>

          <div class="mt-10 grid gap-4 sm:grid-cols-3">
            <div class="rounded-xl border border-ink-100 bg-[#fafafa] p-6">
              <span class="font-mono text-[11px] text-ink-500">Stored Projects</span>
              <div class="mt-2 text-3xl font-bold text-ink-900">{projects()?.length ?? 0}</div>
              <p class="mt-2 text-[12px] text-ink-500">Independently versioned project trees</p>
            </div>
            <div class="rounded-xl border border-ink-100 bg-[#fafafa] p-6">
              <span class="font-mono text-[11px] text-ink-500">Recorded Versions</span>
              <div class="mt-2 text-3xl font-bold text-ink-900">{totalVersions()}</div>
              <p class="mt-2 text-[12px] text-ink-500">Immutable versions with rollback</p>
            </div>
            <div class="rounded-xl border border-ink-100 bg-[#fafafa] p-6">
              <span class="font-mono text-[11px] text-ink-500">Database Driver</span>
              <div class="mt-2 text-3xl font-bold text-ink-900">better-sqlite3</div>
              <p class="mt-2 text-[12px] text-ink-500">WAL mode enabled for concurrent writes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise CTA */}
      <section class="border-b border-ink-100 bg-ink-900 text-white">
        <div class="mx-auto flex max-w-5xl flex-col items-center px-6 py-24 text-center">
          <span class="font-mono text-[12px] uppercase tracking-wider text-ink-300">
            Get Started with Loop
          </span>
          <h2 class="mt-4 max-w-xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Start synthesizing production web assets today.
          </h2>
          <p class="mt-6 max-w-lg text-base leading-relaxed text-ink-300">
            Launch the full enterprise studio with live canvas preview, block architect, Unsplash
            media intelligence, code editor, and SQLite relational core.
          </p>

          <div class="mt-10 flex flex-wrap items-center justify-center gap-4">
            <A
              href="/editor"
              class="rounded-lg bg-white px-7 py-3 text-[14px] font-semibold text-ink-900 transition hover:bg-ink-50 active:scale-[0.97]"
            >
              Open Studio Workspace →
            </A>
            <a
              href="#architecture"
              class="rounded-lg border border-white/20 px-7 py-3 text-[14px] font-medium text-white transition hover:bg-white/10"
            >
              Review Architecture
            </a>
          </div>
        </div>
      </section>

      {/* Enterprise Footer */}
      <footer class="bg-white">
        <div class="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-2 text-[14px] font-medium text-ink-900">
            <span aria-hidden="true" class="font-mono text-ink-300">
              ◇
            </span>
            <span>Loop Enterprise</span>
            <span class="font-mono text-[11px] text-ink-300">v0.1.0</span>
          </div>

          <div class="flex flex-wrap items-center gap-6 font-mono text-[12px] text-ink-500">
            <a href="#overview" class="hover:text-ink-900">
              Overview
            </a>
            <a href="#architecture" class="hover:text-ink-900">
              Architecture
            </a>
            <a href="#gallery" class="hover:text-ink-900">
              Showcase
            </a>
            <a href="#comparison" class="hover:text-ink-900">
              Comparison
            </a>
            <A href="/editor" class="text-ink-900 underline">
              Launch Studio
            </A>
          </div>

          <p class="text-[12px] text-ink-300 font-mono">
            Autonomous web generation harness. All exports 100% owned by you.
          </p>
        </div>
      </footer>
    </div>
  );
}
