import { useSearchParams } from "@solidjs/router";
import { createResource, createSignal, For, onMount, Show } from "solid-js";
import { AssetsView } from "~/components/editor/AssetsView";
import { BlocksView } from "~/components/editor/BlocksView";
import { CanvasView } from "~/components/editor/CanvasView";
import { CodeView } from "~/components/editor/CodeView";
import { DatabaseView } from "~/components/editor/DatabaseView";
import { DeployAuditView } from "~/components/editor/DeployAuditView";
import {
  createProject,
  deleteProject,
  exportVersion,
  fetchProjects,
  regenerate,
  setActive,
  setVersion,
  streamGenerate,
  updateVersionHtml,
} from "~/lib/api";
import type { DeviceViewport, EditorView, Project, Version } from "~/lib/types";

const EXAMPLE_PROMPTS = [
  "A landing page for a devtool called Compass",
  "A product page for a cybersecurity platform called Vault",
  "A SaaS analytics dashboard called Beacon",
  "A landing page for an AI infrastructure startup called Meridian",
  "A platform page for a fintech API called Northstar",
];

const VIEWS: Array<{ id: EditorView; label: string; icon: string }> = [
  { id: "canvas", label: "Canvas", icon: "preview" },
  { id: "blocks", label: "Blocks", icon: "sections" },
  { id: "assets", label: "Assets", icon: "media" },
  { id: "code", label: "Code & DOM", icon: "code" },
  { id: "database", label: "Database", icon: "db" },
  { id: "deploy", label: "Deploy & Audit", icon: "deploy" },
];

export default function EditorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, { refetch }] = createResource(fetchProjects);

  const [activeId, setActiveId] = createSignal<string | null>(null);
  const [activeView, setActiveView] = createSignal<EditorView>(
    (searchParams.view as EditorView) || "canvas",
  );
  const [viewport, setViewport] = createSignal<DeviceViewport>("desktop");
  const [zoom, setZoom] = createSignal(100);

  const [prompt, setPrompt] = createSignal(searchParams.q || "");
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [streamingHtml, setStreamingHtml] = createSignal<string | null>(null);

  const active = () => {
    const list = projects();
    if (!list || list.length === 0) return null;
    if (activeId()) {
      return list.find((p) => p.id === activeId()) ?? list[0];
    }
    return list[0];
  };

  const currentVersion = () => {
    const a = active();
    if (!a || a.versions.length === 0) return undefined;
    return a.versions.find((v) => v.id === a.currentVersionId) ?? a.versions[0];
  };

  const activeHtml = () => streamingHtml() || currentVersion()?.html || "";

  onMount(async () => {
    if (searchParams.id) {
      setActiveId(searchParams.id);
    }
    if (searchParams.q && searchParams.auto === "1") {
      runGenerate(searchParams.q);
    }
  });

  async function runGenerate(targetPrompt?: string) {
    const text = (targetPrompt || prompt()).trim();
    if (!text || busy()) return;
    setBusy(true);
    setError(null);
    setStreamingHtml(null);

    try {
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

  async function onPickProject(p: Project) {
    setActiveId(p.id);
    try {
      await setActive(p.id);
    } catch {
      /* local mirror reflects intent */
    }
  }

  async function onRestoreVersion(v: Version) {
    const a = active();
    if (!a) return;
    try {
      await setVersion(a.id, v.id);
      await refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not switch version");
    }
  }

  async function onDeleteProject(id: string) {
    try {
      await deleteProject(id);
      if (activeId() === id) setActiveId(null);
      await refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete project");
    }
  }

  async function onUpdateHtml(newHtml: string) {
    const a = active();
    const v = currentVersion();
    if (!a || !v) return;
    try {
      await updateVersionHtml(a.id, v.id, newHtml);
      await refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update HTML");
    }
  }

  function handleViewChange(v: EditorView) {
    setActiveView(v);
    setSearchParams({ view: v });
  }

  return (
    <div class="min-h-screen bg-[#fafafa] text-ink-900">
      {/* Enterprise Workspace Top Navigation */}
      <header class="sticky top-0 z-40 border-b border-ink-100 bg-white shadow-xs">
        <div class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Left: Brand + Project Selector */}
          <div class="flex items-center gap-3">
            <a
              href="/"
              class="flex items-center gap-2 font-medium tracking-tight text-ink-900 hover:opacity-80"
              title="Return to Landing Page"
            >
              <span aria-hidden="true" class="font-mono text-[13px] text-ink-300">
                ◇
              </span>
              <span class="font-semibold">Loop</span>
              <span class="rounded bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] text-ink-500">
                Studio
              </span>
            </a>

            <span class="text-ink-100">/</span>

            {/* Project Picker Dropdown */}
            <div class="flex items-center gap-2">
              <select
                value={active()?.id || ""}
                onChange={(e) => {
                  const target = projects()?.find((p) => p.id === e.currentTarget.value);
                  if (target) onPickProject(target);
                }}
                class="max-w-[160px] truncate rounded-md border border-ink-100 bg-white px-2.5 py-1 text-[13px] font-medium text-ink-900 outline-none hover:border-ink-300 sm:max-w-[220px]"
              >
                <For each={projects()} fallback={<option value="">No projects created</option>}>
                  {(p) => (
                    <option value={p.id}>
                      {p.name} ({p.versions.length}v)
                    </option>
                  )}
                </For>
              </select>

              <button
                type="button"
                onClick={() => {
                  setActiveId(null);
                  setActiveView("canvas");
                  setPrompt("");
                }}
                class="rounded-md border border-ink-100 bg-white p-1 text-ink-700 transition hover:border-ink-300 hover:text-ink-900"
                title="Create New Project"
              >
                <svg
                  class="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M5 12h14" />
                  <path d="M12 5v14" />
                </svg>
              </button>
            </div>
          </div>

          {/* Center: Editor View Tabs */}
          <nav class="hidden items-center rounded-lg border border-ink-100 bg-ink-50/60 p-1 md:flex">
            <For each={VIEWS}>
              {(v) => (
                <button
                  type="button"
                  onClick={() => handleViewChange(v.id)}
                  class={`flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px] font-medium transition ${
                    activeView() === v.id
                      ? "bg-white text-ink-900 shadow-xs"
                      : "text-ink-700 hover:text-ink-900"
                  }`}
                >
                  {v.label}
                </button>
              )}
            </For>
          </nav>

          {/* Right Actions */}
          <div class="flex items-center gap-2.5">
            <div class="hidden items-center gap-1.5 font-mono text-[11px] text-ink-500 lg:flex">
              <span class="h-2 w-2 rounded-full bg-emerald-500" />
              <span>SQLite WAL</span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (currentVersion()) {
                  exportVersion({
                    id: currentVersion()!.id,
                    html: currentVersion()!.html,
                    meta: { title: currentVersion()!.meta?.title || "site" },
                  });
                }
              }}
              disabled={!currentVersion()}
              class="rounded-md bg-ink-900 px-3.5 py-1.5 text-[12px] font-medium text-white transition hover:bg-black active:scale-[0.97] disabled:opacity-40"
            >
              Export Code
            </button>
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div class="flex overflow-x-auto border-t border-ink-100 bg-white px-2 py-1 md:hidden">
          <For each={VIEWS}>
            {(v) => (
              <button
                type="button"
                onClick={() => handleViewChange(v.id)}
                class={`shrink-0 rounded-md px-3 py-1.5 text-[12px] font-medium transition ${
                  activeView() === v.id ? "bg-ink-900 text-white" : "text-ink-700"
                }`}
              >
                {v.label}
              </button>
            )}
          </For>
        </div>
      </header>

      {/* Main Workspace View Container */}
      <main class="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Show when={error()}>
          <div class="mb-5 flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-800">
            <span>{error()}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              class="font-mono text-[11px] underline"
            >
              Dismiss
            </button>
          </div>
        </Show>

        <Show when={activeView() === "canvas"}>
          <CanvasView
            version={
              streamingHtml()
                ? { html: streamingHtml()!, meta: currentVersion()?.meta }
                : currentVersion() || null
            }
            streaming={Boolean(streamingHtml())}
            prompt={prompt()}
            onPromptChange={setPrompt}
            onSubmitPrompt={() => runGenerate()}
            busy={busy()}
            examplePrompts={EXAMPLE_PROMPTS}
            viewport={viewport()}
            onViewportChange={setViewport}
            zoom={zoom()}
            onZoomChange={setZoom}
          />
        </Show>

        <Show when={activeView() === "blocks"}>
          <BlocksView html={activeHtml()} onUpdateHtml={onUpdateHtml} busy={busy()} />
        </Show>

        <Show when={activeView() === "assets"}>
          <AssetsView html={activeHtml()} onUpdateHtml={onUpdateHtml} busy={busy()} />
        </Show>

        <Show when={activeView() === "code"}>
          <CodeView
            html={activeHtml()}
            onUpdateHtml={onUpdateHtml}
            title={currentVersion()?.meta?.title}
            busy={busy()}
          />
        </Show>

        <Show when={activeView() === "database"}>
          <DatabaseView
            projects={projects() || []}
            activeProjectId={active()?.id || null}
            onPickProject={onPickProject}
            onRestoreVersion={onRestoreVersion}
            onDeleteProject={onDeleteProject}
          />
        </Show>

        <Show when={activeView() === "deploy"}>
          <DeployAuditView
            html={activeHtml()}
            projectId={active()?.id || "p-default"}
            versionId={currentVersion()?.id || "v-default"}
            title={currentVersion()?.meta?.title || "site"}
          />
        </Show>
      </main>
    </div>
  );
}
