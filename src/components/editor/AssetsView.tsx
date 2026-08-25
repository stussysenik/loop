import { createResource, createSignal, For, Show } from "solid-js";
import { fetchImages } from "~/lib/api";
import type { ImageMedia } from "~/lib/types";

interface AssetsViewProps {
  html: string;
  onUpdateHtml: (newHtml: string) => Promise<void>;
  busy: boolean;
}

const CATEGORIES = [
  { id: "all", label: "All Assets" },
  { id: "saas", label: "SaaS & Product" },
  { id: "architecture", label: "Architecture" },
  { id: "tech", label: "Tech Infrastructure" },
  { id: "portraits", label: "Executive Portraits" },
  { id: "abstract", label: "Monochrome 3D" },
];

export function AssetsView(props: AssetsViewProps) {
  const [selectedCategory, setSelectedCategory] = createSignal("all");
  const [searchQuery, setSearchQuery] = createSignal("");
  const [copiedId, setCopiedId] = createSignal<string | null>(null);
  const [applying, setApplying] = createSignal(false);
  const [successMsg, setSuccessMsg] = createSignal<string | null>(null);

  const [images] = createResource(
    () => ({ category: selectedCategory(), q: searchQuery() }),
    (params) => fetchImages(params.q, params.category),
  );

  async function injectImage(targetSection: "hero" | "showcase" | "avatar", imgUrl: string) {
    let current = props.html;
    if (!current) return;

    setApplying(true);
    try {
      if (targetSection === "hero") {
        // Replace hero image src in HTML
        current = current.replace(
          /(data-section=["']hero["'][\s\S]*?<img[^>]+src=["'])([^"']+)(["'])/i,
          `$1${imgUrl}$3`,
        );
      } else if (targetSection === "showcase") {
        current = current.replace(
          /(data-section=["']showcase["'][\s\S]*?<img[^>]+src=["'])([^"']+)(["'])/i,
          `$1${imgUrl}$3`,
        );
      } else if (targetSection === "avatar") {
        current = current.replace(
          /(data-section=["']testimonial["'][\s\S]*?<img[^>]+src=["'])([^"']+)(["'])/i,
          `$1${imgUrl}$3`,
        );
      }

      await props.onUpdateHtml(current);
      setSuccessMsg(`Image successfully applied to ${targetSection.toUpperCase()} section!`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } finally {
      setApplying(false);
    }
  }

  function copyUrl(img: ImageMedia) {
    navigator.clipboard.writeText(img.url);
    setCopiedId(img.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div class="flex flex-col gap-6">
      {/* Top Banner */}
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white p-5">
        <div>
          <h2 class="text-[15px] font-semibold text-ink-900">Asset & Media Intelligence</h2>
          <p class="text-[13px] text-ink-500">
            Curated high-resolution photography and vector assets with one-click DOM injection.
          </p>
        </div>
        <div class="flex items-center gap-2 font-mono text-[11px] text-ink-500">
          <span class="h-2 w-2 rounded-full bg-emerald-500" />
          Unsplash API Connected
        </div>
      </div>

      {/* Success Notification */}
      <Show when={successMsg()}>
        <div class="flex items-center justify-between rounded-lg border border-ink-900 bg-ink-900 px-4 py-2.5 text-[13px] font-medium text-white">
          <span>{successMsg()}</span>
          <span class="font-mono text-[11px] text-ink-300">Live updated</span>
        </div>
      </Show>

      {/* Search & Category Filter */}
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-1.5">
          <For each={CATEGORIES}>
            {(cat) => (
              <button
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                class={`rounded-md px-3 py-1.5 text-[12px] font-medium transition ${
                  selectedCategory() === cat.id
                    ? "bg-ink-900 text-white"
                    : "border border-ink-100 bg-white text-ink-700 hover:border-ink-300 hover:text-ink-900"
                }`}
              >
                {cat.label}
              </button>
            )}
          </For>
        </div>

        <div class="w-full sm:w-64">
          <input
            type="text"
            value={searchQuery()}
            onInput={(e) => setSearchQuery(e.currentTarget.value)}
            placeholder="Search imagery..."
            class="w-full rounded-md border border-ink-100 bg-white px-3 py-1.5 text-[13px] text-ink-900 outline-none placeholder:text-ink-300 focus:border-ink-900"
          />
        </div>
      </div>

      {/* Image Grid */}
      <Show
        when={!images.loading}
        fallback={
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <For each={[1, 2, 3, 4, 5, 6]}>
              {() => <div class="h-64 animate-pulse rounded-xl bg-ink-50" />}
            </For>
          </div>
        }
      >
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <For
            each={images()}
            fallback={
              <div class="col-span-full rounded-xl border border-dashed border-ink-100 bg-white p-12 text-center text-[13px] text-ink-300">
                No matching imagery found. Try a different search query or category.
              </div>
            }
          >
            {(img) => (
              <div class="group flex flex-col overflow-hidden rounded-xl border border-ink-100 bg-white transition hover:border-ink-300 hover:shadow-sm">
                <div class="relative aspect-[16/10] w-full overflow-hidden bg-ink-50">
                  <img
                    src={img.thumbUrl}
                    alt={img.title}
                    loading="lazy"
                    class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                  <span class="absolute left-2.5 top-2.5 rounded bg-black/60 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
                    {img.category}
                  </span>
                </div>

                <div class="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h4 class="text-[13px] font-medium text-ink-900">{img.title}</h4>
                    <p class="mt-1 text-[11px] text-ink-500">
                      Photo by{" "}
                      <a
                        href={img.photographerUrl}
                        target="_blank"
                        rel="noreferrer"
                        class="underline hover:text-ink-900"
                      >
                        {img.photographer}
                      </a>
                    </p>
                  </div>

                  <div class="mt-4 flex flex-wrap items-center gap-1.5 border-t border-ink-100 pt-3">
                    <button
                      type="button"
                      disabled={applying()}
                      onClick={() => injectImage("hero", img.url)}
                      class="rounded bg-ink-900 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-black disabled:opacity-40"
                    >
                      Set Hero
                    </button>
                    <button
                      type="button"
                      disabled={applying()}
                      onClick={() => injectImage("showcase", img.url)}
                      class="rounded border border-ink-100 bg-white px-2.5 py-1 text-[11px] font-medium text-ink-700 transition hover:bg-ink-50 disabled:opacity-40"
                    >
                      Set Showcase
                    </button>
                    <button
                      type="button"
                      onClick={() => copyUrl(img)}
                      class="ml-auto rounded p-1 text-ink-500 transition hover:bg-ink-50 hover:text-ink-900"
                      title="Copy Image URL"
                    >
                      <Show
                        when={copiedId() === img.id}
                        fallback={
                          <svg
                            class="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.5"
                          >
                            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                          </svg>
                        }
                      >
                        <svg
                          class="h-3.5 w-3.5 text-emerald-600"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </Show>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
