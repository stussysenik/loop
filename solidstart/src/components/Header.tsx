import { A } from "@solidjs/router";

export function Header() {
  return (
    <header class="fixed inset-x-0 top-0 z-50 glass border-b border-ink-200/60">
      <div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <A href="/" class="flex items-center gap-2 font-bold text-ink-900">
          <span class="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-soft text-sm text-white">
            ◆
          </span>
          <span class="tracking-tight">Loop</span>
        </A>
        <nav class="hidden items-center gap-6 text-sm font-medium text-ink-500 sm:flex">
          <a href="#harness" class="transition hover:text-ink-900">
            Generate
          </a>
          <a href="#versions" class="transition hover:text-ink-900">
            Versions
          </a>
          <a href="#database" class="transition hover:text-ink-900">
            Database
          </a>
        </nav>
        <a
          href="#harness"
          class="rounded-full bg-ink-900 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-ink-700"
        >
          Try it free
        </a>
      </div>
    </header>
  );
}
