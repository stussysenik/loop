// SQLite-backed persistence for Loop.
//
// This replaces the localStorage single-key blob with a real relational store.
// One file, one schema, no migrations yet — the shape is small and stable.
// Server-only: better-sqlite3 is a native module that cannot run in the browser,
// so this module is imported exclusively by API routes (see src/routes/api/*).

import Database from "better-sqlite3";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// In dev the routes run from src/, in build from .output/. Keep the db next to
// the app root so it survives rebuilds. process.cwd() is the project root for
// the node-server preset.
const DB_PATH = resolve(process.cwd(), "loop.db");

export type DB = Database.Database;

// Singleton connection. SolidStart's node-server preset keeps the process alive
// across requests, so a single shared connection is correct and fast.
let _db: DB | null = null;

export function getDB(): DB {
  if (_db) return _db;
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  _db = db;
  return db;
}

export function migrate(db: DB): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      prompt      TEXT NOT NULL,
      created_at  INTEGER NOT NULL,
      is_active   INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS versions (
      id           TEXT PRIMARY KEY,
      project_id   TEXT NOT NULL,
      prompt       TEXT NOT NULL,
      html         TEXT NOT NULL,
      title        TEXT NOT NULL,
      palette      TEXT NOT NULL,
      site_type    TEXT NOT NULL,
      sections     TEXT NOT NULL,
      is_current   INTEGER NOT NULL DEFAULT 0,
      created_at   INTEGER NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_versions_project ON versions(project_id);
  `);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
