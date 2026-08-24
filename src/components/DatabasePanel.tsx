import { For, Show } from "solid-js";
import type { Project, Version } from "~/lib/types";

// The single source of truth, made visible. One SQLite database, every project,
// every version, every prompt — inspectable in a flat list. Current version is
// marked inline; records are grouped by proximity, not boxed into cards.

export function DatabasePanel(props: { projects: Project[] }) {
  const totalVersions = () =>
    props.projects.reduce((sum, p) => sum + p.versions.length, 0);
  const totalSize = () => {
    const bytes = new Blob([JSON.stringify(props.projects)]).size;
    return bytes > 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
  };

  function strip(html: string): string {
    return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  return (
    <div id="database" class="rounded-xl border border-ink-100 bg-white">
      <div class="flex items-center justify-between gap-4 border-b border-ink-100 px-5 py-4">
        <div>
          <h2 class="text-[14px] font-medium text-ink-900">Database</h2>
          <p class="text-[12px] text-ink-300">
            {props.projects.length} project
            {props.projects.length === 1 ? "" : "s"} · {totalVersions()}{" "}
            versions · {totalSize()}
          </p>
        </div>
        <span class="rounded bg-ink-50 px-2.5 py-1 font-mono text-[11px] text-ink-500">
          loop.db
        </span>
      </div>

      <Show
        when={props.projects.length > 0}
        fallback={
          <div class="px-5 py-12 text-center text-[13px] text-ink-300">
            The database is empty. Generate a site to write the first record.
          </div>
        }
      >
        <div class="divide-y divide-ink-100">
          <For each={props.projects}>
            {(p) => (
              <div>
                <div class="flex items-center justify-between gap-4 px-5 py-3">
                  <div class="min-w-0">
                    <div class="truncate text-[13px] font-medium text-ink-900">
                      {p.name}
                    </div>
                    <div class="truncate font-mono text-[11px] text-ink-300">
                      {p.id}
                    </div>
                  </div>
                  <span class="shrink-0 rounded bg-ink-50 px-2 py-0.5 font-mono text-[10px] text-ink-500">
                    {p.versions.length} v
                  </span>
                </div>
                <For each={p.versions}>
                  {(v) => (
                    <div
                      class={`flex items-baseline gap-3 px-5 py-2 text-[12px] ${
                        v.id === p.currentVersionId ? "bg-ink-50" : ""
                      }`}
                    >
                      <span class="w-8 shrink-0 font-mono text-ink-500">
                        v{p.versions.indexOf(v) + 1}
                      </span>
                      <span class="w-14 shrink-0 rounded bg-ink-50 px-1.5 py-0.5 text-center font-mono text-[10px] text-ink-500">
                        {v.meta.palette}
                      </span>
                      <span class="min-w-0 flex-1 truncate text-ink-700">
                        {v.prompt}
                      </span>
                      <span class="hidden shrink-0 font-mono text-[10px] text-ink-300 sm:block">
                        {strip(v.html).slice(0, 40)}…
                      </span>
                    </div>
                  )}
                </For>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
