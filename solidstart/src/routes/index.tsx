import { createResource, For, Show } from "solid-js";
import { Header } from "~/components/Header";
import { Harness } from "~/components/Harness";
import { DatabasePanel } from "~/components/DatabasePanel";
import { fetchProjects } from "~/lib/api";

// Loop — one page, built as a sequence of distinct chapters.
//
// Each chapter earns its own idea and its own vertical rhythm. Chapters are
// separated by white space and a single hairline where needed — never by
// colored bands or cards. The navbar (Header) is the persistent layer; the
// hero orients; the harness is the primary task; the database closes the loop.

const STEPS = [
  {
    n: "01",
    t: "Describe",
    d: "One sentence. A product, a vibe, a name. Loop reads intent, not instructions.",
  },
  {
    n: "02",
    t: "lean4 generates",
    d: "A complete, self-contained site on every run. Each is a new, versioned generation — nothing is ever lost.",
  },
  {
    n: "03",
    t: "Ship or export",
    d: "Preview live, then download a single file or the whole database. Open it anywhere. It is yours.",
  },
];

export default function Home() {
  const [projects] = createResource(fetchProjects);

  return (
    <div class="min-h-screen bg-white">
      <Header />

      {/* Hero — one idea: what this is, and the one action. */}
      <section class="border-b border-ink-100">
        <div class="mx-auto max-w-5xl px-6 pb-20 pt-28">
          <p class="text-[12px] font-medium text-ink-500">
            Managed one-page SaaS · lean4 generations · versioned by default
          </p>
          <h1 class="mt-4 max-w-[18ch] text-4xl font-semibold leading-[1.05] tracking-tight text-ink-900 sm:text-6xl">
            Describe it. Get a designed site, every time.
          </h1>
          <p class="mt-6 max-w-prose text-lg leading-relaxed text-ink-700">
            Loop is the managed harness that turns a sentence into a
            beautiful, self-contained website. lean4 generates each version —
            yours to preview, keep, and export. One loop, constant value.
          </p>
          <div class="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#harness"
              class="rounded-md bg-ink-900 px-5 py-2.5 text-[14px] font-medium text-white transition hover:bg-black active:scale-[0.97]"
            >
              Start generating
            </a>
            <a
              href="#database"
              class="rounded-md border border-ink-100 px-5 py-2.5 text-[14px] font-medium text-ink-700 transition hover:border-ink-300 hover:text-ink-900"
            >
              See the database
            </a>
          </div>
        </div>
      </section>

      {/* The product — the live harness is the centerpiece. */}
      <section id="harness" class="mx-auto max-w-5xl px-6 py-20">
        <Harness />
      </section>

      {/* How the loop works — three steps, separated by space and thin rules. */}
      <section class="border-y border-ink-100">
        <div class="mx-auto max-w-5xl px-6 py-20">
          <p class="text-[12px] font-medium text-ink-500">How the loop works</p>
          <h2 class="mt-3 max-w-[20ch] text-2xl font-semibold leading-tight tracking-tight text-ink-900 sm:text-3xl">
            Describe, generate, ship — on repeat.
          </h2>
          <div class="mt-12 grid gap-px overflow-hidden rounded-xl border border-ink-100 bg-ink-100 sm:grid-cols-3">
            <For each={STEPS}>
              {(step) => (
                <div class="bg-white p-7">
                  <span class="font-mono text-[12px] text-ink-300">
                    {step.n}
                  </span>
                  <h3 class="mt-3 text-[15px] font-medium text-ink-900">
                    {step.t}
                  </h3>
                  <p class="mt-2 text-[14px] leading-relaxed text-ink-700">
                    {step.d}
                  </p>
                </div>
              )}
            </For>
          </div>
        </div>
      </section>

      {/* Database view — the loop, closed. */}
      <section class="mx-auto max-w-5xl px-6 py-20">
        <Show
          when={projects()}
          fallback={
            <div class="rounded-xl border border-ink-100 px-6 py-12 text-center text-[13px] text-ink-300">
              Loading database…
            </div>
          }
        >
          <DatabasePanel projects={projects()!} />
        </Show>
      </section>

      {/* Footer — denser, same typography, flush left. */}
      <footer class="border-t border-ink-100">
        <div class="mx-auto flex max-w-5xl flex-col gap-2 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-2 text-[13px] font-medium text-ink-900">
            <span aria-hidden="true" class="font-mono text-ink-300">◇</span>
            Loop
          </div>
          <p class="text-[12px] text-ink-300">
            Loop · the managed one-page harness. lean4 generations, versioned by default.
          </p>
        </div>
      </footer>
    </div>
  );
}
