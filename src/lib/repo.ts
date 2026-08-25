// Data-access layer: SQLite rows → the Project/Version shapes the UI renders.
//
// Keeps the domain types (see types.ts) intact so the presentation layer never
// has to know whether storage is a localStorage blob or a relational store.

import { generateVersion } from "./generate";
import { extractName } from "./parse";
import { getDB, uid } from "./sqlite";
import type { Project, Version, VersionMeta } from "./types";

// ----- row shapes (flat, as stored) -----

interface ProjectRow {
  id: string;
  name: string;
  prompt: string;
  created_at: number;
  is_active: number;
}

interface VersionRow {
  id: string;
  project_id: string;
  prompt: string;
  html: string;
  title: string;
  palette: string;
  site_type: string;
  sections: string;
  is_current: number;
  created_at: number;
}

// ----- mappers -----

function toVersion(r: VersionRow): Version {
  const meta: VersionMeta = {
    title: r.title,
    palette: r.palette as VersionMeta["palette"],
    siteType: r.site_type as VersionMeta["siteType"],
    sections: JSON.parse(r.sections) as string[],
  };
  return {
    id: r.id,
    html: r.html,
    prompt: r.prompt,
    createdAt: r.created_at,
    meta,
  };
}

function toProject(p: ProjectRow, rows: VersionRow[]): Project {
  const versions = rows
    .filter((r) => r.project_id === p.id)
    .sort((a, b) => b.created_at - a.created_at)
    .map(toVersion);
  const current = versions.find((v) => v.id === currentVersionId(rows, p.id));
  return {
    id: p.id,
    name: p.name,
    prompt: p.prompt,
    createdAt: p.created_at,
    versions,
    currentVersionId: current?.id ?? versions[0]?.id ?? "",
  };
}

function currentVersionId(rows: VersionRow[], projectId: string): string | null {
  const cur = rows.find((r) => r.project_id === projectId && r.is_current);
  return cur ? cur.id : null;
}

// ----- queries -----

export function listProjects(): Project[] {
  const db = getDB();
  const projects = db
    .prepare("SELECT * FROM projects ORDER BY created_at DESC")
    .all() as ProjectRow[];
  if (projects.length === 0) return [];
  const ids = projects.map((p) => p.id);
  const placeholders = ids.map(() => "?").join(",");
  const versions = db
    .prepare(`SELECT * FROM versions WHERE project_id IN (${placeholders})`)
    .all(...ids) as VersionRow[];
  return projects.map((p) => toProject(p, versions));
}

export function getProject(id: string): Project | null {
  const db = getDB();
  const p = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as ProjectRow | undefined;
  if (!p) return null;
  const all = db.prepare("SELECT * FROM versions WHERE project_id = ?").all(id) as VersionRow[];
  return toProject(p, all);
}

export function getActiveProjectId(): string | null {
  const db = getDB();
  const row = db.prepare("SELECT id FROM projects WHERE is_active = 1").get() as
    | { id: string }
    | undefined;
  return row ? row.id : null;
}

export function setActiveProject(id: string | null): void {
  const db = getDB();
  const tx = db.transaction(() => {
    db.prepare("UPDATE projects SET is_active = 0").run();
    if (id) db.prepare("UPDATE projects SET is_active = 1 WHERE id = ?").run(id);
  });
  tx();
}

/**
 * Create a project seeded with its first version.
 *
 * When `html` is supplied (e.g. LLM output from the streaming endpoint) it is
 * stored verbatim; otherwise the deterministic template engine fills in. The
 * two paths share one persistence shape, so the UI never needs to know which
 * one produced the version.
 */
export function createProject(
  name: string,
  prompt: string,
  html?: string,
  meta?: VersionMeta,
): Project {
  const db = getDB();
  const id = uid();
  const tx = db.transaction(() => {
    db.prepare(
      "INSERT INTO projects (id, name, prompt, created_at, is_active) VALUES (?, ?, ?, ?, 0)",
    ).run(id, name.trim() || "Untitled project", prompt, Date.now());
    insertVersion(db, id, prompt, false, html, meta);
  });
  tx();
  return getProject(id)!;
}

/** Append a new version to an existing project and make it current. */
export function regenerate(
  projectId: string,
  prompt: string,
  html?: string,
  meta?: VersionMeta,
): Project {
  const db = getDB();
  const tx = db.transaction(() => {
    db.prepare("UPDATE projects SET prompt = ? WHERE id = ?").run(prompt, projectId);
    clearCurrent(db, projectId);
    insertVersion(db, projectId, prompt, true, html, meta);
  });
  tx();
  return getProject(projectId)!;
}

export function setVersion(projectId: string, versionId: string): void {
  const db = getDB();
  const tx = db.transaction(() => {
    clearCurrent(db, projectId);
    db.prepare("UPDATE versions SET is_current = 1 WHERE id = ? AND project_id = ?").run(
      versionId,
      projectId,
    );
  });
  tx();
}

export function updateVersionHtml(projectId: string, versionId: string, html: string): Project {
  const db = getDB();
  db.prepare("UPDATE versions SET html = ? WHERE id = ? AND project_id = ?").run(
    html,
    versionId,
    projectId,
  );
  return getProject(projectId)!;
}

export function updateProjectName(id: string, name: string): Project {
  const db = getDB();
  db.prepare("UPDATE projects SET name = ? WHERE id = ?").run(
    name.trim() || "Untitled project",
    id,
  );
  return getProject(id)!;
}

export function deleteProject(id: string): void {
  const db = getDB();
  db.prepare("DELETE FROM projects WHERE id = ?").run(id);
}

function clearCurrent(db: ReturnType<typeof getDB>, projectId: string): void {
  db.prepare("UPDATE versions SET is_current = 0 WHERE project_id = ?").run(projectId);
}

function insertVersion(
  db: ReturnType<typeof getDB>,
  projectId: string,
  prompt: string,
  isCurrent = false,
  html?: string,
  meta?: VersionMeta,
): VersionRow {
  const v =
    html !== undefined
      ? {
          id: uid(),
          html,
          prompt,
          createdAt: Date.now(),
          meta: meta ?? inferredMeta(prompt),
        }
      : generateVersion(prompt, uid());
  db.prepare(
    `INSERT INTO versions
       (id, project_id, prompt, html, title, palette, site_type, sections, is_current, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    v.id,
    projectId,
    prompt,
    v.html,
    v.meta.title,
    v.meta.palette,
    v.meta.siteType,
    JSON.stringify(v.meta.sections),
    isCurrent ? 1 : 0,
    v.createdAt,
  );
  return db.prepare("SELECT * FROM versions WHERE id = ?").get(v.id) as VersionRow;
}

/**
 * Best-effort metadata for LLM-generated HTML, which carries no meta of its
 * own. Title falls back to a parsed product name; palette/siteType are neutral
 * defaults the owner can edit later.
 */
function inferredMeta(prompt: string): VersionMeta {
  return {
    title: extractName(prompt),
    palette: "slate",
    siteType: "saas",
    sections: ["hero", "features", "showcase", "testimonial", "process", "cta", "footer"],
  };
}

export function getCurrentVersion(p: Project): Version | undefined {
  return p.versions.find((v) => v.id === p.currentVersionId) ?? p.versions[0];
}
