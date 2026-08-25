import { createSignal, For, Show } from "solid-js";
import type { DeviceViewport, Version } from "~/lib/types";

interface CanvasViewProps {
  version: (Pick<Version, "html"> & Partial<Pick<Version, "meta">>) | null;
  streaming?: boolean;
  prompt: string;
  onPromptChange: (p: string) => void;
  onSubmitPrompt: () => void;
  busy: boolean;
  examplePrompts: string[];
  viewport: DeviceViewport;
  onViewportChange: (v: DeviceViewport) => void;
  zoom: number;
  onZoomChange: (z: number) => void;
}

export function CanvasView(props: CanvasViewProps) {
  const [fullscreen, setFullscreen] = createSignal(false);

  const getViewportWidth = () => {
    switch (props.viewport) {
      case "mobile":
        return "390px";
      case "tablet":
        return "768px";
      case "desktop":
      default:
        return "100%";
    }
  };

  const getViewportHeight = () => {
    switch (props.viewport) {
      case "mobile":
        return "844px";
      case "tablet":
        return "1024px";
      case "desktop":
      default:
        return "100%";
    }
  };

  return (
    <div class="flex flex-col gap-4">
      {/* Canvas Controls Bar */}
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-ink-100 bg-white px-4 py-2.5">
        <div class="flex items-center gap-2">
          {/* Viewport Toggles */}
          <div class="flex items-center rounded-md border border-ink-100 p-0.5">
            <button
              type="button"
              onClick={() => props.onViewportChange("desktop")}
              class={`flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium transition ${
                props.viewport === "desktop"
                  ? "bg-ink-900 text-white"
                  : "text-ink-700 hover:text-ink-900"
              }`}
            >
              <svg
                class="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <rect width="20" height="14" x="2" y="3" rx="2" />
                <line x1="8" x2="16" y1="21" y2="21" />
                <line x1="12" x2="12" y1="17" y2="21" />
              </svg>
              Desktop
            </button>
            <button
              type="button"
              onClick={() => props.onViewportChange("tablet")}
              class={`flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium transition ${
                props.viewport === "tablet"
                  ? "bg-ink-900 text-white"
                  : "text-ink-700 hover:text-ink-900"
              }`}
            >
              <svg
                class="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <rect width="16" height="20" x="4" y="2" rx="2" />
                <line x1="12" x2="12.01" y1="18" y2="18" />
              </svg>
              Tablet
            </button>
            <button
              type="button"
              onClick={() => props.onViewportChange("mobile")}
              class={`flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium transition ${
                props.viewport === "mobile"
                  ? "bg-ink-900 text-white"
                  : "text-ink-700 hover:text-ink-900"
              }`}
            >
              <svg
                class="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <rect width="14" height="20" x="5" y="2" rx="2" />
                <line x1="12" x2="12.01" y1="18" y2="18" />
              </svg>
              Mobile
            </button>
          </div>

          <span class="text-ink-100">|</span>

          {/* Zoom controls */}
          <div class="flex items-center gap-1 text-[12px] font-mono text-ink-500">
            <span>Scale:</span>
            <select
              value={props.zoom}
              onChange={(e) => props.onZoomChange(Number(e.currentTarget.value))}
              class="rounded border border-ink-100 bg-white px-2 py-0.5 text-[12px] font-mono outline-none"
            >
              <option value="100">100%</option>
              <option value="90">90%</option>
              <option value="75">75%</option>
              <option value="50">50%</option>
            </select>
          </div>
        </div>

        <div class="flex items-center gap-2.5">
          <Show when={props.version?.meta}>
            <span class="rounded bg-ink-50 px-2 py-0.5 font-mono text-[11px] text-ink-500">
              {props.version?.meta?.siteType} · {props.version?.meta?.palette}
            </span>
          </Show>

          <button
            type="button"
            onClick={() => setFullscreen(!fullscreen())}
            class="flex items-center gap-1 rounded border border-ink-100 px-2.5 py-1 text-[12px] font-medium text-ink-700 transition hover:border-ink-300 hover:text-ink-900"
          >
            <svg
              class="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
            >
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
            {fullscreen() ? "Exit Preview" : "Expand"}
          </button>
        </div>
      </div>

      {/* Floating Prompt Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          props.onSubmitPrompt();
        }}
        class="rounded-xl border border-ink-100 bg-white shadow-sm"
      >
        <div class="flex items-stretch gap-2 p-2">
          <div class="flex items-center pl-3 text-ink-300">
            <svg
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
            >
              <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z" />
              <path d="m14 7 3 3" />
              <path d="M5 6v4" />
              <path d="M19 14v4" />
            </svg>
          </div>
          <input
            type="text"
            value={props.prompt}
            onInput={(e) => props.onPromptChange(e.currentTarget.value)}
            placeholder="Describe the page or changes you want (e.g. 'A high-converting B2B devtool landing page called Meridian')..."
            class="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-[14px] text-ink-900 outline-none placeholder:text-ink-300"
          />
          <button
            type="submit"
            disabled={props.busy || !props.prompt.trim()}
            class="inline-flex shrink-0 items-center gap-2 rounded-lg bg-ink-900 px-4 py-2.5 text-[13px] font-medium text-white transition hover:bg-black active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Show
              when={!props.busy}
              fallback={
                <>
                  <span class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Generating…
                </>
              }
            >
              <span>Synthesize</span>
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
            </Show>
          </button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 border-t border-ink-100 px-3 py-2">
          <span class="font-mono text-[11px] text-ink-300">Suggestions:</span>
          <For each={props.examplePrompts}>
            {(ex) => (
              <button
                type="button"
                onClick={() => {
                  props.onPromptChange(ex);
                  props.onSubmitPrompt();
                }}
                disabled={props.busy}
                class="rounded border border-ink-100 bg-ink-50/50 px-2.5 py-0.5 text-[11px] text-ink-700 transition hover:border-ink-300 hover:text-ink-900 disabled:opacity-40"
              >
                {ex}
              </button>
            )}
          </For>
        </div>
      </form>

      {/* Render Canvas Container */}
      <div
        class={`relative flex min-h-[620px] items-start justify-center overflow-auto rounded-xl border border-ink-100 bg-ink-50/40 p-4 transition-all ${
          fullscreen() ? "fixed inset-4 z-50 min-h-[90vh] bg-white p-6 shadow-2xl" : ""
        }`}
      >
        <Show
          when={props.version?.html}
          fallback={
            <div class="flex h-[520px] w-full flex-col items-center justify-center rounded-lg border border-dashed border-ink-100 bg-white p-8 text-center">
              <div class="flex h-12 w-12 items-center justify-center rounded-full bg-ink-50 text-ink-500">
                <svg
                  class="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="m9 9 6 6" />
                  <path d="m15 9-6 6" />
                </svg>
              </div>
              <h3 class="mt-4 text-[15px] font-medium text-ink-900">Workspace Canvas Ready</h3>
              <p class="mt-1 max-w-sm text-[13px] text-ink-500">
                Enter a description above or pick a suggested prompt to synthesize a self-contained
                page.
              </p>
            </div>
          }
        >
          <div
            style={{
              width: getViewportWidth(),
              "max-width": "100%",
              transform: `scale(${props.zoom / 100})`,
              "transform-origin": "top center",
            }}
            class="transition-all duration-200"
          >
            {/* Device frame header */}
            <div class="flex items-center justify-between rounded-t-xl border border-b-0 border-ink-100 bg-white px-4 py-2.5">
              <div class="flex items-center gap-2">
                <span class="h-2.5 w-2.5 rounded-full bg-ink-100" />
                <span class="h-2.5 w-2.5 rounded-full bg-ink-100" />
                <span class="h-2.5 w-2.5 rounded-full bg-ink-100" />
                <span class="ml-2 font-mono text-[11px] text-ink-300">
                  {props.version?.meta?.title?.toLowerCase().replace(/\s+/g, "") || "preview"}.html
                </span>
              </div>
              <div class="flex items-center gap-2">
                <Show when={props.streaming}>
                  <span class="flex items-center gap-1 font-mono text-[10px] text-ink-500">
                    <span class="h-2 w-2 animate-ping rounded-full bg-ink-900" />
                    STREAMING
                  </span>
                </Show>
                <span class="font-mono text-[10px] text-ink-300">
                  {props.viewport === "desktop"
                    ? "1440 × 900"
                    : props.viewport === "tablet"
                      ? "768 × 1024"
                      : "390 × 844"}
                </span>
              </div>
            </div>

            {/* Iframe */}
            <div class="overflow-hidden rounded-b-xl border border-ink-100 bg-white shadow-sm">
              <iframe
                srcdoc={props.version?.html}
                title="Canvas Preview"
                style={{ height: getViewportHeight() === "100%" ? "680px" : getViewportHeight() }}
                class="w-full border-0 bg-white"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          </div>
        </Show>
      </div>
    </div>
  );
}
