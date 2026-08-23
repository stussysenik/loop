import { createEffect, createSignal, For, Show } from "solid-js";
import type { Project, Version } from "~/lib/types";
import {
  createProject,
  deleteProject,
  exportVersion,
  getCurrentVersion,
  loadDB,
  regenerate,
  setActive,
  setVersion,
} from "~/lib/db";

// The product loop: describe → generate → preview → version → export.
// Everything persists in the single local database.

const EXAMPLE_PROMPTS = [
  "A landing page for a coffee subscription called Roastly",
  "A portfolio site for a designer named Mira",
  "A SaaS analytics dashboard called Beacon",
  "A restaurant page for a bistro called Lumière",
  "A product page for wireless headphones called Aura",
];

export function Harness(props: { whenReady: (p: Project) => void }) {
  const [db, setDb] = createSignal(loadDB());
  const [prompt, setPrompt] = createSignal("");
  const [generating, setGenerating] = createSignal(false);

  const active = () =>
    db().projects.find((p) => p.id === db().activeProjectId) ?? null;
  const versions = () => active()?.versions ?? [];
  const current = () => {
    const a = active();
    return a ? getCurrentVersion(a) : undefined;
  };

  // Push active project up so the page can render the version rail + db view.
  createEffect(() => {
    const a = active();
    if (a) props.whenReady(a);
  });

  function refresh() {
    setDb({ ...loadDB() });
  }

  async function run(targetPrompt: string) {
    const text = targetPrompt.trim();
    if (!text) return;
    setGenerating(true);
    setPrompt(text);

    // Simulate a beat of generation so it feels like something happened.
    await new Promise((r) => setTimeout(r, 650));

    const a = active();
    const next = a ? regenerate(a.id, text) : createProject(extractName(text), text);
    setDb(next);
    setGenerating(false);
  }

  function onSubmit(e: Event) {
    e.preventDefault();
    run(prompt());
    setPrompt("");
  }

  function onRestore(v: Version) {
    const a = active();
    if (!a) return;
    setDb(setVersion(a.id, v.id));
  }

  function onDeleteProject(id: string) {
    if (!confirm("Delete this project and all its versions?")) return;
    setDb(deleteProject(id));
  }

  return (
    <div class="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* Left: project + version rail */}
      <aside class="flex flex-col gap-4" id="versions">
        <div class="rounded-2xl border border-ink-200 bg-white p-4">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Projects
            </h2>
            <span class="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-600">
              {db().projects.length}
            </span>
          </div>
          <Show
            when={db().projects.length > 0}
            fallback={
              <p class="text-sm text-ink-400">
                No projects yet. Generate one to get started.
              </p>
            }
          >
            <div class="flex flex-col gap-2">
              <For each={db().projects}>
                {(p) => (
                  <button
                    onClick={() => setDb(setActive(p.id))}
                    class={`group flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${
                      p.id === db().activeProjectId
                        ? "border-accent/40 bg-accent/5 text-ink-900"
                        : "border-ink-200 hover:border-ink-300"
                    }`}
                  >
                    <div class="min-w-0">
                      <div class="truncate font-medium">{p.name}</div>
                      <div class="truncate text-xs text-ink-400">
                        {p.versions.length} version
                        {p.versions.length === 1 ? "" : "s"}
                      </div>
                    </div>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteProject(p.id);
                      }}
                      class="ml-2 shrink-0 text-ink-300 opacity-0 transition group-hover:opacity-100 hover:text-rose-500"
                      title="Delete project"
                    >
                      ✕
                    </span>
                  </button>
                )}
              </For>
            </div>
          </Show>
        </div>

        <Show when={active()}>
          <div class="rounded-2xl border border-ink-200 bg-white p-4">
            <h2 class="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
              Version history
            </h2>
            <div class="flex max-h-72 flex-col gap-1.5 overflow-y-auto pr-1">
              <For each={versions()}>
                {(v, i) => (
                  <button
                    onClick={() => onRestore(v)}
                    class={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                      v.id === active()!.currentVersionId
                        ? "border-accent/40 bg-accent/5"
                        : "border-ink-100 hover:border-ink-200"
                    }`}
                  >
                    <div class="flex items-center justify-between">
                      <span class="font-mono font-medium text-ink-700">
                        v{versions().length - i()}
                      </span>
                      <span class="rounded bg-ink-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-ink-500">
                        {v.meta.palette}
                      </span>
                    </div>
                    <div class="mt-0.5 truncate text-ink-400">
                      {v.prompt}
                    </div>
                  </button>
                )}
              </For>
            </div>
          </div>
        </Show>
      </aside>

      {/* Right: prompt + preview */}
      <div class="flex flex-col gap-4">
        <form
          onSubmit={onSubmit}
          class="rounded-2xl border border-ink-200 bg-white p-2 shadow-sm"
        >
          <div class="flex items-center gap-2">
            <input
              type="text"
              value={prompt()}
              onInput={(e) => setPrompt(e.currentTarget.value)}
              placeholder="Describe the one-page site you want…"
              class="flex-1 bg-transparent px-3 py-3 text-[15px] text-ink-800 outline-none placeholder:text-ink-400"
            />
            <button
              type="submit"
              disabled={generating() || !prompt().trim()}
              class="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent-soft px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Show when={!generating()} fallback={<Spinner />}>
                Generate
              </Show>
            </button>
          </div>
          <div class="flex flex-wrap gap-1.5 px-2 pb-2 pt-1">
            <For each={EXAMPLE_PROMPTS}>
              {(ex) => (
                <button
                  type="button"
                  onClick={() => run(ex)}
                  disabled={generating()}
                  class="rounded-full border border-ink-200 px-3 py-1 text-xs text-ink-500 transition hover:border-ink-300 hover:text-ink-800 disabled:opacity-40"
                >
                  {ex}
                </button>
              )}
            </For>
          </div>
        </form>

        {/* Preview */}
        <Show
          when={current()}
          fallback={<EmptyPreview />}
        >
          {(v) => (
            <div class="overflow-hidden rounded-2xl border border-ink-200 bg-ink-100">
              <div class="flex items-center justify-between border-b border-ink-200 bg-white px-4 py-2.5">
                <div class="flex items-center gap-2">
                  <div class="flex gap-1.5">
                    <span class="h-2.5 w-2.5 rounded-full bg-rose-300" />
                    <span class="h-2.5 w-2.5 rounded-full bg-amber-300" />
                    <span class="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                  </div>
                  <span class="ml-2 font-mono text-xs text-ink-400">
                    {v().meta.title.toLowerCase().replace(/\s+/g, "")}.html
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-medium text-ink-500">
                    {v().meta.siteType} · {v().meta.palette}
                  </span>
                  <button
                    onClick={() => exportVersion(v())}
                    class="flex items-center gap-1.5 rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-ink-700"
                  >
                    ↓ Export code
                  </button>
                </div>
              </div>
              <div class="bg-white p-1">
                <iframe
                  srcdoc={v().html}
                  sandbox="allow-same-origin"
                  title="Generated site preview"
                  class="h-[560px] w-full rounded-lg border-0 bg-white"
                />
              </div>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div class="grid h-[420px] place-items-center rounded-2xl border border-dashed border-ink-300 bg-ink-50/50">
      <div class="text-center">
        <div class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent-soft text-xl text-white">
          ◆
        </div>
        <p class="font-medium text-ink-700">Your generated site appears here</p>
        <p class="mt-1 text-sm text-ink-400">
          Describe what you want above and hit Generate.
        </p>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
  );
}

function extractName(prompt: string): string {
  const quoted = prompt.match(/["“']([^"”']+)["”']/);
  if (quoted) return quoted[1].trim();
  const words = prompt.replace(/[.,!?]/g, "").split(/\s+/).slice(0, 3);
  return words.join(" ");
}
