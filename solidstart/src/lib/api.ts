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
): Promise<Project> {
  const data = await request<{ project: Project }>("/api/projects", {
    method: "POST",
    body: JSON.stringify({ prompt, name }),
  });
  return data.project;
}

export async function regenerate(
  id: string,
  prompt: string,
): Promise<Project> {
  const data = await request<{ project: Project }>(
    `/api/projects/${id}`,
    { method: "POST", body: JSON.stringify({ prompt }) },
  );
  return data.project;
}

export async function setActive(id: string): Promise<void> {
  await request(`/api/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify({ active: true }),
  });
}

export async function setVersion(
  id: string,
  versionId: string,
): Promise<void> {
  await request(`/api/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify({ versionId }),
  });
}

export async function deleteProject(id: string): Promise<void> {
  await request(`/api/projects/${id}`, { method: "DELETE" });
}

export function exportVersion(v: {
  id: string;
  html: string;
  meta: { title: string };
}): void {
  // Client-only download; unchanged from before.
  const blob = new Blob([v.html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${v.meta.title}-${v.id}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
