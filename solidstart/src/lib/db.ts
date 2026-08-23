import type { Database, DatabaseWrapper, Project, Version } from "./types";
import { SCHEMA_VERSION } from "./types";
import { generateVersion, uid } from "./generate";

// One database to rule them all. A single localStorage key holds every project,
// every version, every prompt. No tables, no joins — just one immutable-ish
// shape we replace on every write. Simple, inspectable, exportable.

const KEY = "loop:db";

const EMPTY: Database = {
  projects: [],
  activeProjectId: null,
};

export function loadDB(): Database {
  if (typeof window === "undefined") return { ...EMPTY };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as DatabaseWrapper;
    if (parsed.schema !== SCHEMA_VERSION) return { ...EMPTY };
    return parsed.db;
  } catch {
    return { ...EMPTY };
  }
}

export function saveDB(db: Database): void {
  if (typeof window === "undefined") return;
  const wrapper: DatabaseWrapper = { schema: SCHEMA_VERSION, db };
  window.localStorage.setItem(KEY, JSON.stringify(wrapper));
}

export function createProject(name: string, prompt: string): Database {
  const db = loadDB();
  const firstVersion = generateVersion(prompt);
  const project: Project = {
    id: uid(),
    name: name.trim() || "Untitled project",
    prompt,
    createdAt: Date.now(),
    versions: [firstVersion],
    currentVersionId: firstVersion.id,
  };
  const next: Database = {
    projects: [project, ...db.projects],
    activeProjectId: project.id,
  };
  saveDB(next);
  return next;
}

export function regenerate(projectId: string, prompt: string): Database {
  const db = loadDB();
  const projects = db.projects.map((p) => {
    if (p.id !== projectId) return p;
    const v = generateVersion(prompt);
    return {
      ...p,
      prompt,
      versions: [v, ...p.versions],
      currentVersionId: v.id,
    };
  });
  const next: Database = { ...db, projects };
  saveDB(next);
  return next;
}

export function setVersion(projectId: string, versionId: string): Database {
  const db = loadDB();
  const projects = db.projects.map((p) =>
    p.id === projectId ? { ...p, currentVersionId: versionId } : p,
  );
  const next: Database = { ...db, projects };
  saveDB(next);
  return next;
}

export function setActive(projectId: string | null): Database {
  const db = loadDB();
  saveDB({ ...db, activeProjectId: projectId });
  return loadDB();
}

export function deleteProject(projectId: string): Database {
  const db = loadDB();
  const projects = db.projects.filter((p) => p.id !== projectId);
  const activeProjectId =
    db.activeProjectId === projectId
      ? projects[0]?.id ?? null
      : db.activeProjectId;
  const next: Database = { projects, activeProjectId };
  saveDB(next);
  return next;
}

export function getCurrentVersion(p: Project): Version | undefined {
  return (
    p.versions.find((v) => v.id === p.currentVersionId) ?? p.versions[0]
  );
}

// Export the whole database as a JSON file — your entire loop, portable.
export function exportDB(): void {
  const db = loadDB();
  download(
    JSON.stringify({ schema: SCHEMA_VERSION, db }, null, 2),
    "loop-database.json",
    "application/json",
  );
}

export function exportVersion(v: Version): void {
  download(v.html, `${v.meta.title}-${v.id}.html`, "text/html");
}

function download(content: string, filename: string, type: string): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
