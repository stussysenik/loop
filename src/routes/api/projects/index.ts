// /api/projects — list all or create one.
//
// SolidStart wires file-based API routes: named exports GET/POST/PUT/DELETE
// match the HTTP method. GET may return a plain object (serialized as JSON);
// every other method must return a Response.

import type { APIEvent } from "@solidjs/start/server";
import { createProject, listProjects, setActiveProject } from "~/lib/repo";

export async function GET() {
  return { projects: listProjects() };
}

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const prompt = String(body.prompt ?? "").trim();
  if (!prompt) {
    return new Response(JSON.stringify({ error: "prompt required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }
  const name = body.name ?? extractName(prompt);
  const project = createProject(name, prompt);
  setActiveProject(project.id);
  return new Response(JSON.stringify({ project }), {
    status: 201,
    headers: { "content-type": "application/json" },
  });
}

// Best-effort name extraction mirrors the old client-side helper so a bare
// prompt still yields a readable project title.
function extractName(prompt: string): string {
  const quoted = prompt.match(/["“']([^"”']+)["”']/);
  if (quoted) return quoted[1].trim();
  const words = prompt
    .replace(/[.,!?]/g, "")
    .split(/\s+/)
    .slice(0, 3);
  return words.join(" ") || "Untitled project";
}
