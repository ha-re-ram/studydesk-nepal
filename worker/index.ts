export interface Env {
  ASSETS: Fetcher;
  GEMINI_API_KEY?: string;
}

const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'] as const;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * Extracts readable reply text from any Gemini Interactions API or generateContent payload.
 */
function extractReplyText(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  // 1. Direct top-level text fields
  if (typeof obj.output_text === 'string' && obj.output_text.trim()) return obj.output_text.trim();
  if (typeof obj.text === 'string' && obj.text.trim()) return obj.text.trim();

  // 2. Standard generateContent candidates
  const candidates = Array.isArray(obj.candidates) ? obj.candidates : [];
  for (const cand of candidates) {
    const parts = (cand as { content?: { parts?: Array<{ text?: string }> } })?.content?.parts;
    if (Array.isArray(parts)) {
      const joined = parts
        .map((p) => (typeof p?.text === 'string' ? p.text : ''))
        .join('')
        .trim();
      if (joined) return joined;
    }
  }

  // 3. Interactions API outputs / output / steps / interaction.outputs
  const nestedObj = (obj.interaction ?? obj) as Record<string, unknown>;
  const lists = [nestedObj.outputs, nestedObj.output, nestedObj.steps].filter(Array.isArray) as unknown[][];
  for (const list of lists) {
    const collected: string[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      // Skip explicit thinking/thought blocks when final text exists
      if (rec.type === 'thought' || rec.type === 'thinking') continue;
      if (typeof rec.text === 'string' && rec.text.trim()) {
        collected.push(rec.text.trim());
      } else if (Array.isArray(rec.content)) {
        for (const c of rec.content) {
          if (c && typeof c === 'object') {
            const cRec = c as Record<string, unknown>;
            if (typeof cRec.text === 'string' && cRec.text.trim()) {
              collected.push(cRec.text.trim());
            }
          }
        }
      } else if (Array.isArray(rec.parts)) {
        for (const p of rec.parts) {
          if (p && typeof p === 'object') {
            const pRec = p as Record<string, unknown>;
            if (typeof pRec.text === 'string' && pRec.text.trim()) {
              collected.push(pRec.text.trim());
            }
          }
        }
      }
    }
    if (collected.length > 0) return collected.join('\n\n');
  }

  return null;
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 20000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Health / status check so UI knows if Worker secret is configured (never reveals key)
    if (url.pathname === '/api/gemini/status' && request.method === 'GET') {
      return json({ configured: Boolean(env.GEMINI_API_KEY?.trim()) });
    }

    // Secure server-side proxy to Gemini with automatic fallback on 503/429/empty
    if (url.pathname === '/api/gemini' && request.method === 'POST') {
      const apiKey = env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        return json({ error: 'GEMINI_API_KEY Worker secret is not configured yet.' }, 503);
      }

      let body: { prompt?: string };
      try {
        body = (await request.json()) as { prompt?: string };
      } catch {
        return json({ error: 'Invalid JSON request body.' }, 400);
      }

      const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt) return json({ error: 'Prompt is required.' }, 400);
      if (prompt.length > 16000) return json({ error: 'Prompt exceeds maximum length.' }, 400);

      let lastErr = '';

      // Attempt 1: gemini-4-hydrogen via Interactions API
      try {
        const res = await fetchWithTimeout(
          GEMINI_INTERACTIONS_URL,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              model: 'gemini-4-hydrogen',
              input: prompt,
            }),
          },
          18000
        );
        const raw = await res.text();
        if (res.ok) {
          const parsed = JSON.parse(raw);
          const reply = extractReplyText(parsed);
          if (reply) return json({ reply, modelUsed: 'gemini-4-hydrogen' });
          lastErr = `Empty parse from gemini-4-hydrogen`;
        } else {
          lastErr = `gemini-4-hydrogen (${res.status}): ${raw.slice(0, 180)}`;
        }
      } catch (e) {
        lastErr = e instanceof Error ? `gemini-4-hydrogen: ${e.message}` : 'gemini-4-hydrogen failed';
      }

      // Attempts 2 & 3: reliable fallback via generateContent
      for (const model of FALLBACK_MODELS) {
        try {
          const res = await fetchWithTimeout(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
              },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
              }),
            },
            18000
          );
          const raw = await res.text();
          if (res.ok) {
            const parsed = JSON.parse(raw);
            const reply = extractReplyText(parsed);
            if (reply) return json({ reply, modelUsed: model });
            lastErr = `Empty parse from ${model}`;
          } else {
            lastErr = `${model} (${res.status}): ${raw.slice(0, 180)}`;
          }
        } catch (e) {
          lastErr = e instanceof Error ? `${model}: ${e.message}` : `${model} failed`;
        }
      }

      return json(
        {
          error: 'All Gemini models are temporarily busy or unavailable. Please try again in a moment.',
          detail: lastErr,
        },
        503
      );
    }

    // Serve static PWA assets with SPA fallback
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
