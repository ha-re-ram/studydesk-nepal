export interface Env {
  ASSETS: Fetcher;
  GEMINI_API_KEY?: string;
}

const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Health / status check so UI knows if Worker secret is configured (never reveals key)
    if (url.pathname === '/api/gemini/status' && request.method === 'GET') {
      return json({ configured: Boolean(env.GEMINI_API_KEY?.trim()) });
    }

    // Secure server-side proxy to Gemini Interactions API
    if (url.pathname === '/api/gemini' && request.method === 'POST') {
      const apiKey = env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        return json(
          { error: 'GEMINI_API_KEY Worker secret is not configured yet.' },
          503
        );
      }

      let body: { prompt?: string; model?: string };
      try {
        body = (await request.json()) as { prompt?: string; model?: string };
      } catch {
        return json({ error: 'Invalid JSON request body.' }, 400);
      }

      const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt) {
        return json({ error: 'Prompt is required.' }, 400);
      }
      if (prompt.length > 16000) {
        return json({ error: 'Prompt exceeds maximum allowed length.' }, 400);
      }

      const upstream = await fetch(GEMINI_INTERACTIONS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'gemini-4-hydrogen',
          input: prompt,
        }),
      });

      const rawText = await upstream.text();
      if (!upstream.ok) {
        return json(
          {
            error: `Gemini upstream error (${upstream.status})`,
            detail: rawText.slice(0, 300),
          },
          upstream.status
        );
      }

      try {
        const data = JSON.parse(rawText) as {
          outputs?: Array<{ text?: string }>;
          output_text?: string;
          text?: string;
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
        const lastText = [...outputs].reverse().find((o) => typeof o?.text === 'string')?.text;
        const reply =
          lastText ??
          data?.output_text ??
          data?.text ??
          data?.candidates?.[0]?.content?.parts?.[0]?.text ??
          'No response received from Gemini.';
        return json({ reply });
      } catch {
        return json({ error: 'Unexpected non-JSON response from Gemini.' }, 502);
      }
    }

    // Serve static PWA assets with SPA fallback
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
