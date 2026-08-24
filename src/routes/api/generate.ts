// /api/generate — real LLM generation, streamed token-by-token via SSE.
//
// The client sends a prompt; we forward it to Cerebras (OpenAI-shaped chat
// API, streaming) and relay each token to the client as it arrives. The client
// accumulates the HTML and renders a live preview as it is written. On stream
// completion the client persists the result as a versioned project.
//
// This is the generation backbone every later feature (conversational editing,
// GenUI protocol, project views) builds on.

import type { APIEvent } from "@solidjs/start/server";
import { SYSTEM_PROMPT } from "~/lib/prompt";

const CEREBRAS_BASE = "https://api.cerebras.ai/v1";
// Model is env-overridable; default is the strongest available instruct model
// on this Cerebras key. (The old "llama3.1-70b" never existed on the account.)
const MODEL = process.env.CEREBRAS_MODEL ?? "gpt-oss-120b";

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const prompt = String(body.prompt ?? "").trim();
  if (!prompt) {
    return new Response(JSON.stringify({ error: "prompt required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const apiKey = process.env.CEREBRAS_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "CEREBRAS_API_KEY is not configured" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${CEREBRAS_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        temperature: 0.4,
        max_tokens: 4096,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      }),
    });
  } catch (_e) {
    return new Response(JSON.stringify({ error: "upstream request failed" }), {
      status: 502,
      headers: { "content-type": "application/json" },
    });
  }

  const stream = upstream.body;
  if (!upstream.ok || !stream) {
    const text = await upstream.text().catch(() => "");
    return new Response(
      JSON.stringify({ error: `upstream ${upstream.status}`, detail: text.slice(0, 500) }),
      { status: 502, headers: { "content-type": "application/json" } },
    );
  }

  // Relay the upstream SSE stream to the client, re-chunked so a token can't
  // be split across two SSE frames. Each data line is forwarded verbatim.
  const relay = new ReadableStream({
    async start(controller) {
      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const enc = new TextEncoder();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let idx = buffer.indexOf("\n");
          while (idx !== -1) {
            const line = buffer.slice(0, idx);
            buffer = buffer.slice(idx + 1);
            if (line === "") {
              idx = buffer.indexOf("\n");
              continue;
            }
            controller.enqueue(enc.encode(`${line}\n`));
            idx = buffer.indexOf("\n");
          }
        }
        // Flush any trailing partial line.
        if (buffer.length > 0) controller.enqueue(enc.encode(`${buffer}\n`));
      } catch (streamError) {
        controller.error(streamError);
      } finally {
        controller.close();
        reader.releaseLock();
      }
    },
  });

  return new Response(relay, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
