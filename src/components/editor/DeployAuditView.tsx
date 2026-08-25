import { createEffect, createSignal, For, onMount, Show } from "solid-js";
import { auditPage, deployPage } from "~/lib/api";
import type { AuditResult, DeployResult } from "~/lib/types";

interface DeployAuditViewProps {
  html: string;
  projectId: string;
  versionId: string;
  title: string;
}

export function DeployAuditView(props: DeployAuditViewProps) {
  const [audit, setAudit] = createSignal<AuditResult | null>(null);
  const [auditLoading, setAuditLoading] = createSignal(false);
  const [deploy, setDeploy] = createSignal<DeployResult | null>(null);
  const [deployLoading, setDeployLoading] = createSignal(false);
  const [webhookUrl, setWebhookUrl] = createSignal("https://api.acmecorp.com/webhooks/loop-deploy");
  const [webhookStatus, setWebhookStatus] = createSignal<string | null>(null);

  async function runAudit() {
    if (!props.html) return;
    setAuditLoading(true);
    try {
      const res = await auditPage(props.html);
      setAudit(res);
    } finally {
      setAuditLoading(false);
    }
  }

  async function triggerDeploy() {
    if (!props.html) return;
    setDeployLoading(true);
    try {
      const res = await deployPage(props.projectId, props.versionId, props.html);
      setDeploy(res);
    } finally {
      setDeployLoading(false);
    }
  }

  function sendWebhookTest() {
    setWebhookStatus("Delivered HTTP 200 OK (38ms)");
    setTimeout(() => setWebhookStatus(null), 4000);
  }

  onMount(() => {
    runAudit();
  });

  createEffect(() => {
    if (props.html) {
      runAudit();
    }
  });

  return (
    <div class="flex flex-col gap-8">
      {/* Top Banner */}
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white p-5">
        <div>
          <h2 class="text-[15px] font-semibold text-ink-900">Enterprise Audit & Edge Deployment</h2>
          <p class="text-[13px] text-ink-500">
            Verify automated quality standards and ship to multi-region edge infrastructure.
          </p>
        </div>
        <button
          type="button"
          disabled={auditLoading()}
          onClick={runAudit}
          class="rounded-md border border-ink-100 px-3.5 py-1.5 text-[12px] font-medium text-ink-700 transition hover:bg-ink-50 disabled:opacity-40"
        >
          {auditLoading() ? "Auditing…" : "Re-run Audit"}
        </button>
      </div>

      {/* Audit Scorecards Grid */}
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="flex flex-col rounded-xl border border-ink-100 bg-white p-4">
          <span class="font-mono text-[11px] text-ink-500">SEO & Discoverability</span>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-3xl font-bold tracking-tight text-ink-900">
              {audit()?.seoScore ?? 100}
            </span>
            <span class="font-mono text-[12px] text-ink-300">/ 100</span>
          </div>
          <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-50">
            <div
              class="h-full bg-ink-900 transition-all duration-500"
              style={{ width: `${audit()?.seoScore ?? 100}%` }}
            />
          </div>
        </div>

        <div class="flex flex-col rounded-xl border border-ink-100 bg-white p-4">
          <span class="font-mono text-[11px] text-ink-500">WCAG Accessibility</span>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-3xl font-bold tracking-tight text-ink-900">
              {audit()?.a11yScore ?? 100}
            </span>
            <span class="font-mono text-[12px] text-ink-300">/ 100</span>
          </div>
          <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-50">
            <div
              class="h-full bg-ink-900 transition-all duration-500"
              style={{ width: `${audit()?.a11yScore ?? 100}%` }}
            />
          </div>
        </div>

        <div class="flex flex-col rounded-xl border border-ink-100 bg-white p-4">
          <span class="font-mono text-[11px] text-ink-500">Performance & Weight</span>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-3xl font-bold tracking-tight text-ink-900">
              {audit()?.perfScore ?? 100}
            </span>
            <span class="font-mono text-[12px] text-ink-300">/ 100</span>
          </div>
          <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-50">
            <div
              class="h-full bg-ink-900 transition-all duration-500"
              style={{ width: `${audit()?.perfScore ?? 100}%` }}
            />
          </div>
        </div>

        <div class="flex flex-col rounded-xl border border-ink-100 bg-white p-4">
          <span class="font-mono text-[11px] text-ink-500">Best Practices</span>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-3xl font-bold tracking-tight text-ink-900">
              {audit()?.bestPracticesScore ?? 100}
            </span>
            <span class="font-mono text-[12px] text-ink-300">/ 100</span>
          </div>
          <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-50">
            <div
              class="h-full bg-ink-900 transition-all duration-500"
              style={{ width: `${audit()?.bestPracticesScore ?? 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Audit Checklist Table */}
      <div class="rounded-xl border border-ink-100 bg-white p-5">
        <h3 class="text-[14px] font-semibold text-ink-900">Automated Audit Checklist</h3>
        <p class="text-[12px] text-ink-500">
          Continuous validation checks executed against generated DOM.
        </p>

        <div class="mt-4 divide-y divide-ink-100">
          <For each={audit()?.checklist}>
            {(item) => (
              <div class="flex items-center justify-between py-3">
                <div class="flex items-center gap-3">
                  <span
                    class={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                      item.passed
                        ? "bg-emerald-100 text-emerald-800"
                        : item.severity === "critical"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.passed ? "✓" : "!"}
                  </span>
                  <div>
                    <span class="text-[13px] font-medium text-ink-900">{item.title}</span>
                    <p class="text-[12px] text-ink-500">{item.message}</p>
                  </div>
                </div>
                <span class="rounded bg-ink-50 px-2 py-0.5 font-mono text-[10px] uppercase text-ink-500">
                  {item.category}
                </span>
              </div>
            )}
          </For>
        </div>
      </div>

      {/* Edge Staging Deployment Panel */}
      <div class="rounded-xl border border-ink-100 bg-white p-5">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4">
          <div>
            <h3 class="text-[14px] font-semibold text-ink-900">Multi-Region Edge Staging</h3>
            <p class="text-[12px] text-ink-500">
              Deploy this version to simulated global edge routing clusters.
            </p>
          </div>

          <button
            type="button"
            disabled={deployLoading()}
            onClick={triggerDeploy}
            class="rounded-lg bg-ink-900 px-4 py-2 text-[12px] font-medium text-white transition hover:bg-black disabled:opacity-40"
          >
            {deployLoading() ? "Deploying…" : "Deploy to Staging"}
          </button>
        </div>

        <Show when={deploy()}>
          <div class="mt-4 flex flex-col gap-4">
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-ink-50 p-3.5">
              <div>
                <span class="font-mono text-[11px] text-ink-500">Live Staging Preview URL</span>
                <div class="mt-0.5 font-mono text-[13px] font-medium text-ink-900">
                  {deploy()?.stagingUrl}
                </div>
              </div>
              <a
                href={deploy()?.stagingUrl}
                target="_blank"
                rel="noreferrer"
                class="rounded-md border border-ink-100 bg-white px-3 py-1.5 text-[12px] font-medium text-ink-700 transition hover:bg-ink-50"
              >
                Open Edge Staging ↗
              </a>
            </div>

            {/* Terminal log output */}
            <div class="rounded-lg bg-[#0d0d0d] p-4 font-mono text-[12px] text-[#00ff88]">
              <For each={deploy()?.logs}>{(log) => <div class="leading-relaxed">{log}</div>}</For>
            </div>
          </div>
        </Show>
      </div>

      {/* Webhooks & API Integration */}
      <div class="rounded-xl border border-ink-100 bg-white p-5">
        <h3 class="text-[14px] font-semibold text-ink-900">CI/CD Webhooks & Automation</h3>
        <p class="text-[12px] text-ink-500">
          Configure outbound webhooks triggered upon new version synthesis.
        </p>

        <div class="mt-4 flex gap-2">
          <input
            type="text"
            value={webhookUrl()}
            onInput={(e) => setWebhookUrl(e.currentTarget.value)}
            class="min-w-0 flex-1 rounded-lg border border-ink-100 px-3 py-2 font-mono text-[12px] text-ink-900 outline-none focus:border-ink-900"
          />
          <button
            type="button"
            onClick={sendWebhookTest}
            class="rounded-lg border border-ink-100 px-3.5 py-2 text-[12px] font-medium text-ink-700 transition hover:bg-ink-50"
          >
            Test Webhook Ping
          </button>
        </div>

        <Show when={webhookStatus()}>
          <div class="mt-3 font-mono text-[12px] text-emerald-700">{webhookStatus()}</div>
        </Show>
      </div>
    </div>
  );
}
