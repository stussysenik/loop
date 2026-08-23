import { For, Show } from "solid-js";
import type { Project, Version } from "~/lib/types";
import { exportDB, getCurrentVersion } from "~/lib/db";

// The single source of truth, made visible. One database, every project,
// every version, every prompt — inspectable and exportable as JSON.

export function DatabasePanel(props: { projects: Project[] }) {
  const totalVersions = () =>
    props.projects.reduce((sum, p) => sum + p.versions.length, 0);
  const totalSize = () => {
    const bytes = new Blob([JSON.stringify(props.projects)]).size;
    return bytes > 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${bytes} B`;
  };

  function preview(v: Version): string {
    return v.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 90);
  }

  return (
    <div id="database" class="rounded-2xl border border-ink-200 bg-white">
      <div class="flex items-center justify-between border-b border-ink-200 px-5 py-4">
        <div>
          <h2 class="text-sm font-semibold text-ink-900">
            One database
          </h2>
          <p class="text-xs text-ink-400">
            {props.projects.length} project
            {props.projects.length === 1 ? "" : "s"} · {totalVersions()}{" "}
            versions · {totalSize()}
          </p>
        </div>
        <button
          onClick={exportDB}
          disabled={props.projects.length === 0}
          class="rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:border-ink-300 disabled:opacity-40"
        >
          ↓ Export DB
        </button>
      </div>
      <div class="max-h-[480px] overflow-y-auto">
        <Show
          when={props.projects.length > 0}
          fallback={
            <div class="px-5 py-10 text-center text-sm text-ink-400">
              The database is empty. Generate a site to write the first record.
            </div>
          }
        >
          <For each={props.projects}>
            {(p) => (
              <div class="border-b border-ink-100 last:border-0">
                <div class="flex items-center justify-between px-5 py-3">
                  <div class="flex items-center gap-2">
                    <span class="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-accent to-accent-soft text-[10px] text-white">
                      ◆
                    </span>
                    <span class="text-sm font-medium text-ink-800">
                      {p.name}
                    </span>
                  </div>
                  <span class="font-mono text-[11px] text-ink-400">
                    {p.id}
                  </span>
                </div>
                <For each={p.versions}>
                  {(v) => (
                    <div
                      class={`flex items-center gap-3 px-5 py-2 text-xs ${
                        v.id === getCurrentVersion(p)!.id
                          ? "bg-accent/5"
                          : ""
                      }`}
                    >
                      <span class="w-10 shrink-0 font-mono font-medium text-ink-500">
                        v{p.versions.indexOf(v) + 1}
                      </span>
                      <span class="w-16 shrink-0 rounded bg-ink-100 px-1.5 py-0.5 text-center text-[10px] font-medium uppercase text-ink-500">
                        {v.meta.palette}
                      </span>
                      <span class="flex-1 truncate text-ink-600">
                        {v.prompt}
                      </span>
                      <span class="shrink-0 font-mono text-[10px] text-ink-300">
                        {preview(v)}…
                      </span>
                    </div>
                  )}
                </For>
              </div>
            )}
          </For>
        </Show>
      </div>
    </div>
  );
}
