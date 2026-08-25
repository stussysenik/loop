// /api/db/query — safe, read-only SQL query runner for the SQLite database panel.
// Allows users to inspect tables (projects, versions), explore raw relational data,
// and verify schemas directly.

import type { APIEvent } from "@solidjs/start/server";
import { getDB } from "~/lib/sqlite";
import type { SqlQueryResult } from "~/lib/types";

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const query = String(body.query ?? "").trim();

  if (!query) {
    return new Response(JSON.stringify({ error: "query required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  // Security check: strictly read-only
  const normalized = query.toUpperCase();
  const isReadOnly =
    (normalized.startsWith("SELECT") ||
      normalized.startsWith("EXPLAIN") ||
      normalized.startsWith("PRAGMA")) &&
    !normalized.includes("DELETE") &&
    !normalized.includes("UPDATE") &&
    !normalized.includes("INSERT") &&
    !normalized.includes("DROP") &&
    !normalized.includes("ALTER") &&
    !normalized.includes("TRUNCATE");

  if (!isReadOnly) {
    return new Response(
      JSON.stringify({
        error: "Only read-only queries (SELECT, EXPLAIN, PRAGMA) are permitted in this console.",
      }),
      { status: 403, headers: { "content-type": "application/json" } },
    );
  }

  try {
    const db = getDB();
    const startTime = performance.now();
    const stmt = db.prepare(query);
    const rows = stmt.all() as Record<string, unknown>[];
    const executionTimeMs = Math.round((performance.now() - startTime) * 100) / 100;

    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

    const result: SqlQueryResult = {
      columns,
      rows,
      rowCount: rows.length,
      executionTimeMs,
    };

    return new Response(JSON.stringify(result), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "SQL execution failed",
      }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }
}
