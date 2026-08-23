import { createSignal, Show } from "solid-js";
import { Header } from "~/components/Header";
import { Harness } from "~/components/Harness";
import { DatabasePanel } from "~/components/DatabasePanel";
import type { Project } from "~/lib/types";
import { loadDB } from "~/lib/db";

export default function Home() {
  const [active, setActive] = createSignal<Project | null>(null);

  return (
    <div class="min-h-screen">
      <Header />

      {/* Hero — levelsio style: big type, quiet confidence, one clear CTA */}
      <section class="relative overflow-hidden pt-32 pb-16">
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 grid-bg opacity-60"
        />
        <div
          aria-hidden="true"
          class="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-br from-accent/15 to-accent-soft/10 blur-3xl"
        />
        <div class="relative mx-auto max-w-4xl px-5 text-center">
          <span class="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1 text-xs font-medium text-ink-500 shadow-sm">
            <span class="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-accent" />
            Generate · version · export — all in one place
          </span>
          <h1 class="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-ink-900 sm:text-7xl">
            Describe it.
            <br />
            <span class="text-gradient">Get a designed site.</span>
          </h1>
          <p class="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-500 sm:text-xl">
            Loop turns a sentence into a beautiful, self-contained one-page
            website. Every generation is versioned. Every version is yours to
            export. All in one database.
          </p>
          <div class="mt-8 flex items-center justify-center gap-3">
            <a
              href="#harness"
              class="rounded-full bg-gradient-to-r from-accent to-accent-soft px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:opacity-90"
            >
              Start generating →
            </a>
            <a
              href="#database"
              class="rounded-full border border-ink-200 bg-white px-6 py-3 text-sm font-semibold text-ink-700 transition hover:border-ink-300"
            >
              See the database
            </a>
          </div>
        </div>
      </section>

      {/* The product — live harness */}
      <section id="harness" class="mx-auto max-w-6xl px-5 py-12">
        <Harness whenReady={setActive} />
      </section>

      {/* How the loop works */}
      <section class="mx-auto max-w-6xl px-5 py-16">
        <div class="grid gap-px overflow-hidden rounded-2xl border border-ink-200 bg-ink-200 sm:grid-cols-3">
          {[
            {
              n: "01",
              t: "Describe",
              d: "One sentence. A product, a vibe, a name. Loop reads intent, not instructions.",
            },
            {
              n: "02",
              t: "Generate & version",
              d: "A complete HTML site, every time. Each run is a new version — nothing is ever lost.",
            },
            {
              n: "03",
              t: "Export",
              d: "Download a self-contained file or the whole database. Open it anywhere. It's yours.",
            },
          ].map((step) => (
            <div class="bg-white p-8">
              <span class="font-mono text-xs font-semibold text-accent">
                {step.n}
              </span>
              <h3 class="mt-3 text-lg font-bold text-ink-900">{step.t}</h3>
              <p class="mt-2 text-sm leading-relaxed text-ink-500">
                {step.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Database view */}
      <section class="mx-auto max-w-6xl px-5 pb-20">
        <DatabasePanel projects={loadDB().projects} />
      </section>

      {/* Footer */}
      <footer class="border-t border-ink-200 py-10">
        <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 sm:flex-row">
          <div class="flex items-center gap-2 text-sm font-semibold text-ink-700">
            <span class="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-accent to-accent-soft text-[11px] text-white">
              ◆
            </span>
            Loop
          </div>
          <p class="text-xs text-ink-400">
            Built with SolidStart · One database, every version, zero backend.
          </p>
        </div>
      </footer>
    </div>
  );
}
