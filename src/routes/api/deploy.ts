// /api/deploy — simulates enterprise edge staging deployments.
// Returns deployment status, live staging URL, regional latency, and build logs.

import type { APIEvent } from "@solidjs/start/server";
import type { DeployResult } from "~/lib/types";

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const projectId = String(body.projectId ?? "p-default");
  const versionId = String(body.versionId ?? "v-latest").slice(0, 8);

  const deploymentId = `dpl_${Math.random().toString(36).slice(2, 10)}`;
  const stagingUrl = `https://edge-${projectId.slice(0, 6)}-${versionId}.loop-preview.internal`;

  const logs = [
    `[${new Date().toISOString()}] Initializing edge deployment pipeline...`,
    `[${new Date().toISOString()}] Validating self-contained DOM bundle (0 dependencies)...`,
    `[${new Date().toISOString()}] Compiling edge routing manifests and SSL certificates...`,
    `[${new Date().toISOString()}] Replicating to global edge clusters (FRA, LHR, JFK, NRT)...`,
    `[${new Date().toISOString()}] Deployment verified live: TTFB 24ms at edge.`,
  ];

  const result: DeployResult = {
    deploymentId,
    status: "ready",
    stagingUrl,
    deployedAt: Date.now(),
    edgeRegions: ["Frankfurt (fra1)", "London (lhr1)", "New York (jfk1)", "Tokyo (nrt1)"],
    ttfbMs: 24,
    sslStatus: "active",
    logs,
  };

  return new Response(JSON.stringify(result), {
    headers: { "content-type": "application/json" },
  });
}
