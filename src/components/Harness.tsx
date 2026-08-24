import { createResource, createSignal, For, Show } from "solid-js";
import {
  createProject,
  deleteProject,
  exportVersion,
  fetchProjects,
  regenerate,
  setActive,
  setVersion,
  streamGenerate,
} from "~/lib/api";
import type { Project, Version } from "~/lib/types";

// The product loop: describe → generate → preview → version → export.
//
// Every state change is an async call to the SQLite-backed API. We keep a
// local mirror of the project list so the UI feels immediate, then reconcile
// after each mutation returns. Layout is a two-column grid on desktop (project
// rail + prompt/preview) and stacks on mobile — the rail slides above the
// prompt so you always pick a project before generating.

const EXAMPLE_PROMPTS = [
  "A landing page for a devtool called Compass",
  "A product page for a cybersecurity platform called Vault",
  "A SaaS analytics dashboard called Beacon",
  "A landing page for an AI infrastructure startup called Meridian",
  "A platform page for a fintech API called Northstar",
];

export function Harness() {
  const [projects, { refetch }] = createResource(fetchProjects);
  const [activeId, setActiveId] = createSignal<string | null>(null);
  const [prompt, setPrompt] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  // Accumulated HTML while a generation streams in, so the preview fills in
  // token by token. Null when idle.
  const [streamingHtml, setStreamingHtml] = createSignal<string | null>(null);

  const active = () => projects()?.find((p) => p.id === activeId()) ?? null;
  const versions = () => active()?.versions ?? [];
  const current = () => {
    const a = active();
    return a ? (a.versions.find((v) => v.id === a.currentVersionId) ?? a.versions[0]) : undefined;
  };

  async function run(targetPrompt: string) {
    const text = targetPrompt.trim();
    if (!text || busy()) return;
    setBusy(true);
    setError(null);
    setStreamingHtml(null);
    try {
      // Stream the generation into a live preview, then persist the finished
      // document as a versioned project.
      const html = await streamGenerate(text, setStreamingHtml);
      const a = active();
      const project = a
        ? await regenerate(a.id, text, html)
        : await createProject(text, undefined, html);
      setActiveId(project.id);
      await refetch();
      setPrompt("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setStreamingHtml(null);
      setBusy(false);
    }
  }

  async function onPick(p: Project) {
    setActiveId(p.id);
    try {
      await setActive(p.id);
    } catch {
      /* local mirror already reflects intent */
    }
  }

  function onSubmit(e: Event) {
    e.preventDefault();
    run(prompt());
  }

  async function onRestore(v: Version) {
    const a = active();
    if (!a) return;
    try {
      await setVersion(a.id, v.id);
      await refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not switch version");
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteProject(id);
      if (activeId() === id) setActiveId(null);
      await refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete project");
    }
  }

  return (
    <div class="grid gap-6 lg:grid-cols-[280px_1fr]">
      {/* Left rail: project + version list */}
      <aside class="flex flex-col gap-5" id="versions">
        <Rail
          projects={projects() ?? []}
          activeId={activeId()}
          onPick={onPick}
          onDelete={onDelete}
        />
        <Show when={active()}>
          <VersionRail versions={versions()} currentId={current()?.id} onRestore={onRestore} />
        </Show>
      </aside>

      {/* Right: prompt + preview */}
      <div class="flex flex-col gap-5">
        <form onSubmit={onSubmit} class="rounded-xl border border-ink-100 bg-white">
          <div class="flex items-stretch gap-2 p-2">
            <input
              type="text"
              value={prompt()}
              onInput={(e) => setPrompt(e.currentTarget.value)}
              placeholder="Describe the one-page site you want…"
              class="min-w-0 flex-1 bg-transparent px-3 py-3 text-[15px] text-ink-900 outline-none placeholder:text-ink-300"
            />
            <button
              type="submit"
              disabled={busy() || !prompt().trim()}
              class="shrink-0 rounded-lg bg-ink-900 px-5 py-3 text-[13px] font-medium text-white transition hover:bg-black active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Show
                when={!busy()}
                fallback={
                  <span class="inline-flex items-center gap-2">
                    <Spinner /> Working
                  </span>
                }
              >
                Generate
              </Show>
            </button>
          </div>
          <div class="flex flex-wrap gap-1.5 border-t border-ink-100 px-2.5 py-2.5">
            <For each={EXAMPLE_PROMPTS}>
              {(ex) => (
                <button
                  type="button"
                  onClick={() => run(ex)}
                  disabled={busy()}
                  class="rounded-md border border-ink-100 px-3 py-1 text-[12px] text-ink-700 transition hover:border-ink-300 hover:text-ink-900 disabled:opacity-40"
                >
                  {ex}
                </button>
              )}
            </For>
          </div>
        </form>

        <Show when={error()}>
          <p class="rounded-lg border border-ink-100 bg-ink-50 px-4 py-3 text-[13px] text-ink-700">
            {error()}
          </p>
        </Show>

        <Show when={streamingHtml()} fallback={null}>
          {(html) => <Preview version={{ html: html() }} streaming />}
        </Show>
        <Show when={!streamingHtml() && current()} fallback={<EmptyPreview />}>
          {(v) => <Preview version={v()} />}
        </Show>
      </div>
    </div>
  );
}

function Rail(props: {
  projects: Project[];
  activeId: string | null;
  onPick: (p: Project) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div class="rounded-xl border border-ink-100 bg-white">
      <div class="flex items-center justify-between px-4 py-3">
        <h2 class="text-[12px] font-medium text-ink-500">Projects</h2>
        <span class="font-mono text-[11px] text-ink-300">{props.projects.length}</span>
      </div>
      <Show
        when={props.projects.length > 0}
        fallback={
          <p class="px-4 pb-4 text-[13px] text-ink-300">No projects yet. Generate one to begin.</p>
        }
      >
        <div class="flex flex-col gap-1 px-2 pb-2">
          <For each={props.projects}>
            {(p) => (
              <div
                class={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-left transition ${
                  p.id === props.activeId
                    ? "bg-ink-50 text-ink-900"
                    : "hover:bg-ink-50 text-ink-700"
                }`}
              >
                <button
                  type="button"
                  onClick={() => props.onPick(p)}
                  class="min-w-0 flex-1 text-left"
                >
                  <div class="truncate text-[13px] font-medium">{p.name}</div>
                  <div class="truncate font-mono text-[11px] text-ink-300">
                    {p.versions.length} version{p.versions.length === 1 ? "" : "s"}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Delete this project and all its versions?")) props.onDelete(p.id);
                  }}
                  class="ml-2 shrink-0 text-ink-300 opacity-0 transition group-hover:opacity-100 hover:text-ink-900"
                  title="Delete project"
                  aria-label={`Delete ${p.name}`}
                >
                  ✕
                </button>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}

function VersionRail(props: {
  versions: Version[];
  currentId: string | undefined;
  onRestore: (v: Version) => void;
}) {
  return (
    <div class="rounded-xl border border-ink-100 bg-white">
      <h2 class="px-4 py-3 text-[12px] font-medium text-ink-500">Versions</h2>
      <div class="max-h-72 overflow-y-auto px-2 pb-2">
        <div class="flex flex-col gap-1">
          <For each={props.versions}>
            {(v, i) => (
              <button
                type="button"
                onClick={() => props.onRestore(v)}
                class={`flex items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                  v.id === props.currentId ? "bg-ink-50" : "hover:bg-ink-50"
                }`}
              >
                <div class="min-w-0">
                  <div class="font-mono text-[12px] font-medium text-ink-700">
                    v{props.versions.length - i()}
                  </div>
                  <div class="truncate text-[12px] text-ink-300">{v.prompt}</div>
                </div>
                <span class="ml-2 shrink-0 rounded bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] text-ink-500">
                  {v.meta.palette}
                </span>
              </button>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}

function Preview(props: {
  version: Pick<Version, "html"> & Partial<Pick<Version, "meta">>;
  streaming?: boolean;
}) {
  const title = () => props.version.meta?.title?.toLowerCase().replace(/\s+/g, "") ?? "generating";
  return (
    <div class="overflow-hidden rounded-xl border border-ink-100">
      <div class="flex items-center justify-between gap-3 border-b border-ink-100 bg-white px-4 py-2.5">
        <div class="flex items-center gap-3">
          <div class="flex gap-1.5" aria-hidden="true">
            <span class="h-2.5 w-2.5 rounded-full bg-ink-100" />
            <span class="h-2.5 w-2.5 rounded-full bg-ink-100" />
            <span class="h-2.5 w-2.5 rounded-full bg-ink-100" />
          </div>
          <span class="font-mono text-[12px] text-ink-300">{title()}.html</span>
        </div>
        <div class="flex items-center gap-2">
          <Show
            when={!props.streaming}
            fallback={
              <span class="inline-flex items-center gap-1.5 rounded bg-ink-50 px-2 py-1 font-mono text-[11px] text-ink-500">
                <Spinner /> Generating
              </span>
            }
          >
            <span class="rounded bg-ink-50 px-2 py-1 font-mono text-[11px] text-ink-500">
              {props.version.meta?.siteType} · {props.version.meta?.palette}
            </span>
            <button
              type="button"
              onClick={() =>
                exportVersion({
                  id: "",
                  html: props.version.html,
                  meta: { title: props.version.meta?.title ?? "site" },
                })
              }
              class="rounded-md bg-ink-900 px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-black"
            >
              Export code
            </button>
          </Show>
        </div>
      </div>
      <div class="bg-ink-50 p-1">
        <iframe
          srcdoc={props.version.html}
          title="Generated site preview"
          class="h-[560px] w-full rounded-lg border-0 bg-white"
        />
      </div>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div class="grid h-[420px] place-items-center rounded-xl border border-dashed border-ink-100 bg-white">
      <div class="text-center">
        <p class="text-[15px] font-medium text-ink-900">Your generated site appears here</p>
        <p class="mt-1 text-[13px] text-ink-300">
          Describe what you want above and choose generate.
        </p>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <span class="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
  );
}
