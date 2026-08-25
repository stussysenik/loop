// Thin client for the SQLite-backed API. Replaces the localStorage db module.
// Every call is a plain fetch to a file-based API route; the server does the
// real work against better-sqlite3. Project shapes match src/lib/types.ts.

import { isServer } from "solid-js/web";
import type { Project } from "./types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export async function fetchProjects(): Promise<Project[]> {
  // During SSR there is no base URL for a relative fetch, and the data will
  // re-load on the client after hydration anyway — so return empty and let
  // the browser take over.
  if (isServer) return [];
  const data = await request<{ projects: Project[] }>("/api/projects");
  return data.projects;
}

export async function createProject(
  prompt: string,
  name?: string,
  html?: string,
  meta?: Project["versions"][number]["meta"],
): Promise<Project> {
  const data = await request<{ project: Project }>("/api/projects", {
    method: "POST",
    body: JSON.stringify({ prompt, name, html, meta }),
  });
  return data.project;
}

export async function regenerate(
  id: string,
  prompt: string,
  html?: string,
  meta?: Project["versions"][number]["meta"],
): Promise<Project> {
  const data = await request<{ project: Project }>(`/api/projects/${id}`, {
    method: "POST",
    body: JSON.stringify({ prompt, html, meta }),
  });
  return data.project;
}

/**
 * Stream a generation from the Cerebras endpoint. `onChunk` receives the
 * accumulated HTML as it arrives (for a live preview); resolves with the full
 * document once the stream closes. Throws on a non-SSE error response.
 */
export async function streamGenerate(
  prompt: string,
  onChunk: (accumulated: string) => void,
): Promise<string> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText} ${detail}`.trim());
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let accumulated = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx = buffer.indexOf("\n");
    while (idx !== -1) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      if (!line.startsWith("data:")) {
        idx = buffer.indexOf("\n");
        continue;
      }
      const payload = line.slice(5).trim();
      if (payload === "[DONE]") break;
      try {
        const json = JSON.parse(payload);
        const delta: string | undefined = json.choices?.[0]?.delta?.content;
        if (delta) {
          accumulated += delta;
          onChunk(accumulated);
        }
      } catch {
        // Ignore keep-alive comments and non-JSON lines.
      }
      idx = buffer.indexOf("\n");
    }
  }
  return accumulated;
}

export async function setActive(id: string): Promise<void> {
  await request(`/api/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify({ active: true }),
  });
}

export async function setVersion(id: string, versionId: string): Promise<void> {
  await request(`/api/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify({ versionId }),
  });
}

export async function deleteProject(id: string): Promise<void> {
  await request(`/api/projects/${id}`, { method: "DELETE" });
}

export async function updateProjectName(id: string, name: string): Promise<Project> {
  const data = await request<{ project: Project }>(`/api/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name }),
  });
  return data.project;
}

export async function updateVersionHtml(
  id: string,
  versionId: string,
  html: string,
): Promise<Project> {
  const data = await request<{ project: Project }>(`/api/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify({ versionId, html }),
  });
  return data.project;
}

export async function fetchImages(query?: string, category?: string): Promise<ImageMedia[]> {
  if (isServer) return [];
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  const data = await request<{ images: ImageMedia[] }>(`/api/images?${params.toString()}`);
  return data.images;
}

export async function auditPage(html: string): Promise<AuditResult> {
  return await request<AuditResult>("/api/audit", {
    method: "POST",
    body: JSON.stringify({ html }),
  });
}

export async function deployPage(
  projectId: string,
  versionId: string,
  html: string,
): Promise<DeployResult> {
  return await request<DeployResult>("/api/deploy", {
    method: "POST",
    body: JSON.stringify({ projectId, versionId, html }),
  });
}

export async function runSqlQuery(query: string): Promise<SqlQueryResult> {
  return await request<SqlQueryResult>("/api/db/query", {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}

export function exportVersion(v: { id: string; html: string; meta: { title: string } }): void {
  // Client-only download; unchanged from before.
  const blob = new Blob([v.html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${v.meta.title.toLowerCase().replace(/\s+/g, "-") || "site"}-${v.id || "export"}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
