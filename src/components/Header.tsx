import { Menu } from "@ark-ui/solid";
import { A } from "@solidjs/router";
import { createSignal, Show } from "solid-js";

// Clear navbar hierarchy.
//
// Scandinavian wayfinding answers three questions at a glance: where am I
// (brand, flush left), where can I go (section anchors, in reading order),
// and what's the one thing to do (primary action, flush right). No glass blur,
// no gradient mark, no uppercase — the structure carries the hierarchy, not
// decoration. A menu on small screens collapses the same anchors.

const NAV = [
  { href: "/#overview", label: "Overview" },
  { href: "/#architecture", label: "Architecture" },
  { href: "/#gallery", label: "Showcase" },
  { href: "/#comparison", label: "Enterprise" },
  { href: "/editor", label: "Studio", isRoute: true },
];

export function Header() {
  return (
    <header class="sticky top-0 z-30 border-b border-ink-100 bg-white">
      <div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-6">
        {/* Brand — text only, flush left. The home link. */}
        <A
          href="/"
          class="flex items-center gap-2 text-[15px] font-medium tracking-tight text-ink-900"
        >
          <span aria-hidden="true" class="font-mono text-[13px] text-ink-300">
            ◇
          </span>
          <span class="font-semibold">Loop</span>
          <span class="rounded bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] text-ink-500">
            Enterprise
          </span>
        </A>

        {/* Section anchors — the in-page map. Hidden on small screens. */}
        <nav class="hidden items-center gap-7 text-[13px] font-medium text-ink-700 sm:flex">
          {NAV.map((item) =>
            item.isRoute ? (
              <A href={item.href} class="transition hover:text-ink-900">
                {item.label}
              </A>
            ) : (
              <a href={item.href} class="transition hover:text-ink-900">
                {item.label}
              </a>
            ),
          )}
        </nav>

        {/* Primary action — the heaviest element, and the only one. */}
        <div class="flex items-center gap-3">
          <A
            href="/editor"
            class="rounded-md bg-ink-900 px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:bg-black active:scale-[0.97]"
          >
            Launch Studio →
          </A>

          {/* Same anchors, collapsed behind a menu on small screens. */}
          <div class="sm:hidden">
            <Menu.Root>
              <Menu.Trigger class="rounded-md border border-ink-100 px-2.5 py-1.5 text-[13px] font-medium text-ink-700">
                Menu
              </Menu.Trigger>
              <Menu.Positioner>
                <Menu.Content class="z-40 mt-1 w-44 rounded-lg border border-ink-100 bg-white p-1 shadow-sm">
                  {NAV.map((item) => (
                    <MenuItem href={item.href} label={item.label} />
                  ))}
                </Menu.Content>
              </Menu.Positioner>
            </Menu.Root>
          </div>
        </div>
      </div>
    </header>
  );
}

function MenuItem(props: { href: string; label: string }) {
  // Ark Menu.Item is a button by default; render an anchor inside for real
  // hrefs so navigation is semantic and middle-clickable. `value` is required
  // by the menu machine; use the label as its stable key.
  return (
    <Menu.Item value={props.label} class="w-full">
      <a
        href={props.href}
        class="block w-full rounded-md px-3 py-2 text-[13px] font-medium text-ink-700 transition hover:bg-ink-50"
      >
        {props.label}
      </a>
    </Menu.Item>
  );
}
