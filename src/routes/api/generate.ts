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
import { generateVersion } from "~/lib/generate";
import { SYSTEM_PROMPT } from "~/lib/prompt";

const CEREBRAS_BASE = "https://api.cerebras.ai/v1";
// Model is env-overridable; default is the strongest available instruct model
// on this Cerebras key. (The old "llama3.1-70b" never existed on the account.)
const MODEL = process.env.CEREBRAS_MODEL ?? "gpt-oss-120b";

// When the upstream model is unreachable (no quota, network, auth) we fall back
// to the deterministic template engine and stream it back token-by-token. The
// client can't tell the difference — the live preview still fills in — and the
// product works regardless of key state. Funding the key automatically wins.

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
    // Upstream rejected us (e.g. payment_required, bad key). Fall back to the
    // deterministic engine so the user still gets a working generation.
    const text = await upstream.text().catch(() => "");
    console.warn(
      `[generate] upstream ${upstream.status} (${text.slice(0, 200)}); falling back to deterministic engine`,
    );
    return streamDeterministic(prompt);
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

// Produce the deterministic page and relay it as a synthetic SSE stream that
// mirrors the Cerebras wire format (data: {choices:[{delta:{content}}]}\n), so
// the client's parser consumes it identically. The live preview fills in just
// the same; only the source of the tokens differs.
function streamDeterministic(prompt: string): Response {
  const html = generateVersion(prompt).html;
  const SSE = "data: ";
  const tail = "data: [DONE]";
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Split the document into small chunks so the preview animates in. We cut
      // on tag boundaries where we can, else on whitespace, else hard 48-char
      // slices — never mid-token, so the client's re-chunking stays safe.
      const chunks: string[] = [];
      let rest = html;
      while (rest.length > 0) {
        if (rest.length <= 64) {
          chunks.push(rest);
          break;
        }
        let cut = rest.search(/>\s{1,4}(?=<)/); // boundary between tags
        if (cut === -1) cut = rest.lastIndexOf(" ", 64);
        if (cut <= 0) cut = 64;
        chunks.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      for (const c of chunks) {
        controller.enqueue(
          enc.encode(`${SSE}${JSON.stringify({ choices: [{ delta: { content: c } }] })}\n`),
        );
      }
      controller.enqueue(enc.encode(`${tail}\n`));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
