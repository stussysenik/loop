// /api/projects/:id — read, switch active, regenerate, or delete a project.

import type { APIEvent } from "@solidjs/start/server";
import {
  deleteProject,
  getProject,
  regenerate,
  setActiveProject,
  setVersion,
  updateProjectName,
  updateVersionHtml,
} from "~/lib/repo";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function notFound() {
  return json({ error: "not found" }, 404);
}

export async function GET(event: APIEvent) {
  const project = getProject(event.params.id);
  if (!project) return notFound();
  return json({ project });
}

// POST /api/projects/:id — regenerate with a new prompt (appends a version).
export async function POST(event: APIEvent) {
  const id = event.params.id;
  const body = await event.request.json();
  const prompt = String(body.prompt ?? "").trim();
  if (!prompt) return json({ error: "prompt required" }, 400);
  const project = regenerate(id, prompt);
  setActiveProject(id);
  return json({ project });
}

// PUT /api/projects/:id — set the active version, update name, or update version HTML.
export async function PUT(event: APIEvent) {
  const id = event.params.id;
  const body = await event.request.json();
  if (body.name) {
    updateProjectName(id, body.name);
  }
  if (body.html && body.versionId) {
    updateVersionHtml(id, body.versionId, body.html);
  }
  if (body.active) {
    setActiveProject(id);
  }
  if (body.versionId && !body.html) {
    setVersion(id, body.versionId);
  }
  const project = getProject(id);
  if (!project) return notFound();
  return json({ project });
}

export async function DELETE(event: APIEvent) {
  deleteProject(event.params.id);
  setActiveProject(null);
  return json({ ok: true });
}
