import { createEffect, createSignal, Show } from "solid-js";
import { exportVersion } from "~/lib/api";

interface CodeViewProps {
  html: string;
  onUpdateHtml: (newHtml: string) => Promise<void>;
  title?: string;
  busy: boolean;
}

export function CodeView(props: CodeViewProps) {
  const [code, setCode] = createSignal("");
  const [dirty, setDirty] = createSignal(false);
  const [saving, setSaving] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  createEffect(() => {
    setCode(props.html || "");
    setDirty(false);
  });

  const linesCount = () => (code() ? code().split("\n").length : 0);
  const sizeKb = () => {
    const bytes = new Blob([code()]).size;
    return (bytes / 1024).toFixed(1);
  };
  const domNodes = () => (code().match(/<[a-z0-9]+[^>]*>/gi) ?? []).length;

  async function applyChanges() {
    if (!code().trim()) return;
    setSaving(true);
    try {
      await props.onUpdateHtml(code());
      setDirty(false);
    } finally {
      setSaving(false);
    }
  }

  function copyCode() {
    navigator.clipboard.writeText(code());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadHtml() {
    exportVersion({
      id: "code-export",
      html: code(),
      meta: { title: props.title || "site" },
    });
  }

  return (
    <div class="flex flex-col gap-5">
      {/* Code Header Controls */}
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white p-4">
        <div class="flex items-center gap-3">
          <span class="rounded bg-ink-50 px-2.5 py-1 font-mono text-[11px] text-ink-700">
            HTML5 Self-Contained Document
          </span>
          <span class="font-mono text-[11px] text-ink-300">
            {linesCount()} lines · {sizeKb()} KB · {domNodes()} DOM elements
          </span>
        </div>

        <div class="flex items-center gap-2">
          <Show when={dirty()}>
            <span class="font-mono text-[11px] text-amber-600">Unsaved changes</span>
          </Show>

          <button
            type="button"
            disabled={!dirty() || saving()}
            onClick={applyChanges}
            class="rounded-md bg-ink-900 px-3.5 py-1.5 text-[12px] font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving() ? "Applying…" : "Apply to Live Preview"}
          </button>

          <button
            type="button"
            onClick={copyCode}
            class="rounded-md border border-ink-100 px-3 py-1.5 text-[12px] font-medium text-ink-700 transition hover:bg-ink-50"
          >
            {copied() ? "Copied ✓" : "Copy Code"}
          </button>

          <button
            type="button"
            onClick={downloadHtml}
            class="rounded-md border border-ink-100 px-3 py-1.5 text-[12px] font-medium text-ink-700 transition hover:bg-ink-50"
          >
            Export .html
          </button>
        </div>
      </div>

      {/* Code Editor Container */}
      <div class="relative overflow-hidden rounded-xl border border-ink-100 bg-[#0d0d0d] font-mono text-[13px] leading-relaxed text-[#e6e6e6] shadow-md">
        <div class="flex items-center justify-between border-b border-white/10 bg-black/40 px-4 py-2 text-[11px] text-white/50">
          <div class="flex items-center gap-2">
            <span class="h-2 w-2 rounded-full bg-white/20" />
            <span>index.html</span>
          </div>
          <span>UTF-8 · Zero Runtime JS</span>
        </div>

        <textarea
          value={code()}
          onInput={(e) => {
            setCode(e.currentTarget.value);
            setDirty(true);
          }}
          spellcheck={false}
          class="h-[620px] w-full resize-y bg-transparent p-5 font-mono text-[13px] leading-relaxed text-[#e6e6e6] outline-none selection:bg-white/20"
        />
      </div>
    </div>
  );
}
