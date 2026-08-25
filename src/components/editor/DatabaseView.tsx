import { createSignal, For, onMount, Show } from "solid-js";
import { runSqlQuery } from "~/lib/api";
import type { Project, SqlQueryResult, Version } from "~/lib/types";

interface DatabaseViewProps {
  projects: Project[];
  activeProjectId: string | null;
  onPickProject: (p: Project) => void;
  onRestoreVersion: (v: Version) => void;
  onDeleteProject: (id: string) => void;
}

const PRESET_QUERIES = [
  {
    name: "All Projects",
    sql: "SELECT id, name, prompt, datetime(created_at/1000, 'unixepoch') as created FROM projects ORDER BY created_at DESC;",
  },
  {
    name: "All Versions",
    sql: "SELECT id, project_id, title, palette, site_type, prompt FROM versions ORDER BY created_at DESC;",
  },
  {
    name: "Versions by Palette",
    sql: "SELECT palette, count(*) as count FROM versions GROUP BY palette;",
  },
  {
    name: "Projects Schema",
    sql: "PRAGMA table_info(projects);",
  },
  {
    name: "Versions Schema",
    sql: "PRAGMA table_info(versions);",
  },
];

export function DatabaseView(props: DatabaseViewProps) {
  const [query, setQuery] = createSignal(PRESET_QUERIES[0].sql);
  const [queryResult, setQueryResult] = createSignal<SqlQueryResult | null>(null);
  const [queryLoading, setQueryLoading] = createSignal(false);
  const [queryError, setQueryError] = createSignal<string | null>(null);

  const totalVersions = () => props.projects.reduce((sum, p) => sum + p.versions.length, 0);
  const totalSizeBytes = () => new Blob([JSON.stringify(props.projects)]).size;
  const formattedSize = () => {
    const b = totalSizeBytes();
    return b > 1024 ? `${(b / 1024).toFixed(1)} KB` : `${b} B`;
  };

  async function executeQuery(sqlText?: string) {
    const text = (sqlText || query()).trim();
    if (!text) return;
    setQueryLoading(true);
    setQueryError(null);
    try {
      const res = await runSqlQuery(text);
      setQueryResult(res);
    } catch (err) {
      setQueryError(err instanceof Error ? err.message : "Query execution failed");
      setQueryResult(null);
    } finally {
      setQueryLoading(false);
    }
  }

  onMount(() => {
    executeQuery(PRESET_QUERIES[0].sql);
  });

  return (
    <div class="flex flex-col gap-6">
      {/* Top SQLite Stats Banner */}
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-ink-100 bg-white p-4">
          <span class="font-mono text-[11px] text-ink-500">Database Engine</span>
          <div class="mt-1 flex items-center gap-2">
            <span class="h-2 w-2 rounded-full bg-emerald-500" />
            <span class="text-[14px] font-medium text-ink-900">SQLite (WAL Mode)</span>
          </div>
          <span class="mt-1 block font-mono text-[11px] text-ink-300">loop.db at root</span>
        </div>

        <div class="rounded-xl border border-ink-100 bg-white p-4">
          <span class="font-mono text-[11px] text-ink-500">Total Projects</span>
          <div class="mt-1 text-[18px] font-semibold text-ink-900">{props.projects.length}</div>
          <span class="mt-1 block font-mono text-[11px] text-ink-300">Relational records</span>
        </div>

        <div class="rounded-xl border border-ink-100 bg-white p-4">
          <span class="font-mono text-[11px] text-ink-500">Immutable Versions</span>
          <div class="mt-1 text-[18px] font-semibold text-ink-900">{totalVersions()}</div>
          <span class="mt-1 block font-mono text-[11px] text-ink-300">Zero data loss</span>
        </div>

        <div class="rounded-xl border border-ink-100 bg-white p-4">
          <span class="font-mono text-[11px] text-ink-500">Storage Footprint</span>
          <div class="mt-1 text-[18px] font-semibold text-ink-900">{formattedSize()}</div>
          <span class="mt-1 block font-mono text-[11px] text-ink-300">Lightweight payload</span>
        </div>
      </div>

      {/* Interactive SQL Query Console */}
      <div class="rounded-xl border border-ink-100 bg-white p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4">
          <div>
            <h3 class="text-[14px] font-semibold text-ink-900">Interactive SQL Console</h3>
            <p class="text-[12px] text-ink-500">
              Execute read-only SQL queries directly against SQLite.
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <For each={PRESET_QUERIES}>
              {(preset) => (
                <button
                  type="button"
                  onClick={() => {
                    setQuery(preset.sql);
                    executeQuery(preset.sql);
                  }}
                  class="rounded border border-ink-100 bg-ink-50/50 px-2 py-1 text-[11px] font-medium text-ink-700 transition hover:border-ink-300 hover:text-ink-900"
                >
                  {preset.name}
                </button>
              )}
            </For>
          </div>
        </div>

        <div class="mt-4 flex gap-2">
          <input
            type="text"
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
            placeholder="SELECT * FROM projects;"
            class="min-w-0 flex-1 rounded-lg border border-ink-100 bg-ink-50/20 px-3 py-2 font-mono text-[13px] text-ink-900 outline-none focus:border-ink-900"
          />
          <button
            type="button"
            disabled={queryLoading() || !query().trim()}
            onClick={() => executeQuery()}
            class="rounded-lg bg-ink-900 px-4 py-2 text-[12px] font-medium text-white transition hover:bg-black disabled:opacity-40"
          >
            {queryLoading() ? "Running…" : "Run SQL"}
          </button>
        </div>

        <Show when={queryError()}>
          <div class="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
            {queryError()}
          </div>
        </Show>

        <Show when={queryResult()}>
          <div class="mt-4 overflow-hidden rounded-lg border border-ink-100">
            <div class="flex items-center justify-between border-b border-ink-100 bg-ink-50/60 px-3 py-1.5 font-mono text-[11px] text-ink-500">
              <span>{queryResult()?.rowCount} rows returned</span>
              <span>Execution: {queryResult()?.executionTimeMs} ms</span>
            </div>
            <div class="max-h-64 overflow-auto">
              <table class="w-full text-left font-mono text-[12px]">
                <thead class="sticky top-0 bg-ink-50 text-ink-700">
                  <tr>
                    <For each={queryResult()?.columns}>
                      {(col) => (
                        <th class="border-b border-ink-100 px-3 py-2 font-medium">{col}</th>
                      )}
                    </For>
                  </tr>
                </thead>
                <tbody class="divide-y divide-ink-100 bg-white">
                  <For each={queryResult()?.rows}>
                    {(row) => (
                      <tr class="hover:bg-ink-50/40">
                        <For each={queryResult()?.columns}>
                          {(col) => (
                            <td class="max-w-xs truncate px-3 py-2 text-ink-700">
                              {String(row[col] ?? "NULL")}
                            </td>
                          )}
                        </For>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>
          </div>
        </Show>
      </div>

      {/* Projects & Versions Timeline Table */}
      <div class="rounded-xl border border-ink-100 bg-white p-5">
        <h3 class="text-[14px] font-semibold text-ink-900">Project Versions & Relational Store</h3>
        <p class="text-[12px] text-ink-500">
          Inspect versions history and switch current live version.
        </p>

        <div class="mt-4 divide-y divide-ink-100">
          <For
            each={props.projects}
            fallback={
              <div class="py-8 text-center text-[13px] text-ink-300">
                No projects saved yet. Synthesize your first page to populate SQLite.
              </div>
            }
          >
            {(p) => (
              <div class="py-4">
                <div class="flex items-center justify-between gap-4">
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <h4 class="text-[14px] font-medium text-ink-900">{p.name}</h4>
                      <Show when={p.id === props.activeProjectId}>
                        <span class="rounded bg-ink-900 px-1.5 py-0.2 text-[10px] font-medium text-white">
                          Active Workspace
                        </span>
                      </Show>
                    </div>
                    <span class="font-mono text-[11px] text-ink-300">{p.id}</span>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => props.onPickProject(p)}
                      class="rounded border border-ink-100 px-2.5 py-1 text-[11px] font-medium text-ink-700 transition hover:border-ink-300 hover:text-ink-900"
                    >
                      Open in Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete project "${p.name}" and all versions?`)) {
                          props.onDeleteProject(p.id);
                        }
                      }}
                      class="rounded border border-ink-100 p-1 text-ink-300 transition hover:border-ink-300 hover:text-ink-900"
                      title="Delete project"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Versions sub-list */}
                <div class="mt-3 flex flex-col gap-1.5 pl-4 border-l-2 border-ink-100">
                  <For each={p.versions}>
                    {(v, idx) => (
                      <div
                        class={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-[12px] transition ${
                          v.id === p.currentVersionId
                            ? "bg-ink-50 font-medium"
                            : "hover:bg-ink-50/50"
                        }`}
                      >
                        <div class="flex items-center gap-2.5 min-w-0">
                          <span class="font-mono text-[11px] text-ink-500">
                            v{p.versions.length - idx()}
                          </span>
                          <span class="rounded bg-ink-100/60 px-1.5 py-0.5 font-mono text-[10px] text-ink-700">
                            {v.meta.palette}
                          </span>
                          <span class="truncate text-ink-700 max-w-sm">{v.prompt}</span>
                        </div>

                        <div class="flex items-center gap-2">
                          <Show
                            when={v.id === p.currentVersionId}
                            fallback={
                              <button
                                type="button"
                                onClick={() => props.onRestoreVersion(v)}
                                class="font-mono text-[11px] text-ink-500 underline hover:text-ink-900"
                              >
                                Restore
                              </button>
                            }
                          >
                            <span class="font-mono text-[10px] text-emerald-700">
                              ● Live Active
                            </span>
                          </Show>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
