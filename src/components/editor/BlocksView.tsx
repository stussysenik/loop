import { createSignal, For, Show } from "solid-js";

interface BlockItem {
  id: string;
  name: string;
  type: string;
  visible: boolean;
  contentSnippet: string;
  rawHtml: string;
}

interface BlocksViewProps {
  html: string;
  onUpdateHtml: (newHtml: string) => Promise<void>;
  busy: boolean;
}

export function BlocksView(props: BlocksViewProps) {
  const [saving, setSaving] = createSignal(false);
  const [editBlockId, setEditBlockId] = createSignal<string | null>(null);
  const [editTitle, setEditTitle] = createSignal("");

  // Parse HTML into discrete section blocks using section markers or semantic tags
  const blocks = () => {
    const raw = props.html;
    if (!raw) return [];

    const sectionRegex =
      /<!--\s*SECTION_START:([a-z0-9_-]+)\s*-->([\s\S]*?)<!--\s*SECTION_END:\1\s*-->/gi;
    const matches: BlockItem[] = [];

    for (const match of raw.matchAll(sectionRegex)) {
      const id = match[1];
      const sectionHtml = match[2];
      let snippet = "";

      const hMatch = sectionHtml.match(/<h[1-3][^>]*>([^<]+)<\/h[1-3]>/i);
      if (hMatch) snippet = hMatch[1].trim();

      matches.push({
        id,
        name: id.charAt(0).toUpperCase() + id.slice(1),
        type: id,
        visible: true,
        contentSnippet: snippet || `${id} block structure`,
        rawHtml: match[0],
      });
    }

    // Fallback if no comments found: parse by data-section or standard semantic tags
    if (matches.length === 0) {
      const tagRegex =
        /<(header|section|footer)[^>]*data-section=["']([^"']+)["'][^>]*>([\s\S]*?)<\/\1>/gi;
      for (const match of raw.matchAll(tagRegex)) {
        const id = match[2];
        const sectionHtml = match[3];
        const hMatch = sectionHtml.match(/<h[1-3][^>]*>([^<]+)<\/h[1-3]>/i);
        matches.push({
          id,
          name: id.charAt(0).toUpperCase() + id.slice(1),
          type: id,
          visible: true,
          contentSnippet: hMatch ? hMatch[1].trim() : `${id} section`,
          rawHtml: match[0],
        });
      }
    }

    return matches;
  };

  async function moveBlock(index: number, direction: "up" | "down") {
    const list = [...blocks()];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    // Reconstruct HTML document by replacing body contents
    const currentHtml = props.html;
    const bodyStartIdx = currentHtml.indexOf("<body>");
    const bodyEndIdx = currentHtml.indexOf("</body>");

    if (bodyStartIdx !== -1 && bodyEndIdx !== -1) {
      const newBodyContent = list.map((b) => b.rawHtml).join("\n");
      const updated =
        currentHtml.slice(0, bodyStartIdx + 6) +
        "\n" +
        newBodyContent +
        "\n" +
        currentHtml.slice(bodyEndIdx);

      setSaving(true);
      try {
        await props.onUpdateHtml(updated);
      } finally {
        setSaving(false);
      }
    }
  }

  function startEdit(block: BlockItem) {
    setEditBlockId(block.id);
    setEditTitle(block.contentSnippet);
    setEditBody("");
  }

  async function saveInlineEdit(blockId: string) {
    let currentHtml = props.html;
    const bList = blocks();
    const target = bList.find((b) => b.id === blockId);
    if (!target) return;

    if (editTitle().trim()) {
      // Replace the main heading inside this section's rawHtml
      const updatedBlockHtml = target.rawHtml.replace(
        /(<h[1-3][^>]*>)([^<]+)(<\/h[1-3]>)/i,
        `$1${editTitle().trim()}$3`,
      );
      currentHtml = currentHtml.replace(target.rawHtml, updatedBlockHtml);

      setSaving(true);
      try {
        await props.onUpdateHtml(currentHtml);
        setEditBlockId(null);
      } finally {
        setSaving(false);
      }
    }
  }

  return (
    <div class="flex flex-col gap-6">
      {/* Header Info */}
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white p-5">
        <div>
          <h2 class="text-[15px] font-semibold text-ink-900">Block Architect & Section Flow</h2>
          <p class="text-[13px] text-ink-500">
            Inspect, reorder, and refine the DOM chapters composing your page.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <span class="rounded bg-ink-50 px-2.5 py-1 font-mono text-[11px] text-ink-500">
            {blocks().length} Chapters Indexed
          </span>
          <Show when={saving()}>
            <span class="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-500">
              <span class="h-2 w-2 animate-ping rounded-full bg-ink-900" />
              Saving…
            </span>
          </Show>
        </div>
      </div>

      {/* Block List */}
      <div class="flex flex-col gap-3">
        <For
          each={blocks()}
          fallback={
            <div class="rounded-xl border border-dashed border-ink-100 bg-white p-12 text-center text-[13px] text-ink-300">
              No structured sections detected. Synthesize a page in the Canvas to populate chapters.
            </div>
          }
        >
          {(block, index) => (
            <div class="rounded-xl border border-ink-100 bg-white p-4 transition hover:border-ink-300">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span class="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 font-mono text-[11px] font-medium text-ink-700">
                    {String(index() + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <div class="flex items-center gap-2">
                      <h3 class="text-[14px] font-medium text-ink-900">{block.name}</h3>
                      <span class="rounded bg-ink-50/80 px-1.5 py-0.5 font-mono text-[10px] text-ink-500">
                        &lt;{block.type}&gt;
                      </span>
                    </div>
                    <p class="mt-0.5 truncate text-[12px] text-ink-500 max-w-md">
                      {block.contentSnippet}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(block)}
                    class="rounded border border-ink-100 px-2.5 py-1 text-[12px] font-medium text-ink-700 transition hover:border-ink-300 hover:text-ink-900"
                  >
                    Edit Copy
                  </button>

                  <button
                    type="button"
                    disabled={index() === 0 || saving()}
                    onClick={() => moveBlock(index(), "up")}
                    class="rounded border border-ink-100 p-1.5 text-ink-700 transition hover:border-ink-300 hover:text-ink-900 disabled:opacity-30"
                    title="Move section up"
                  >
                    <svg
                      class="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                    >
                      <path d="m18 15-6-6-6 6" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    disabled={index() === blocks().length - 1 || saving()}
                    onClick={() => moveBlock(index(), "down")}
                    class="rounded border border-ink-100 p-1.5 text-ink-700 transition hover:border-ink-300 hover:text-ink-900 disabled:opacity-30"
                    title="Move section down"
                  >
                    <svg
                      class="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Inline Editor Drawer */}
              <Show when={editBlockId() === block.id}>
                <div class="mt-4 border-t border-ink-100 pt-4">
                  <label
                    for={`edit-title-${block.id}`}
                    class="block text-[11px] font-mono text-ink-500"
                  >
                    Heading / Title Content:
                  </label>
                  <div class="mt-1.5 flex gap-2">
                    <input
                      id={`edit-title-${block.id}`}
                      type="text"
                      value={editTitle()}
                      onInput={(e) => setEditTitle(e.currentTarget.value)}
                      class="min-w-0 flex-1 rounded-md border border-ink-100 px-3 py-1.5 text-[13px] text-ink-900 outline-none focus:border-ink-900"
                    />
                    <button
                      type="button"
                      disabled={saving()}
                      onClick={() => saveInlineEdit(block.id)}
                      class="rounded-md bg-ink-900 px-3.5 py-1.5 text-[12px] font-medium text-white transition hover:bg-black disabled:opacity-40"
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditBlockId(null)}
                      class="rounded-md border border-ink-100 px-3 py-1.5 text-[12px] font-medium text-ink-700 transition hover:bg-ink-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </Show>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
