import { NextRequest, NextResponse } from 'next/server';
import dns from 'dns';

// ---------------------------------------------------------------------------
// DNS monkey-patch: force api.groq.com to resolve via IPv4 (dns.resolve4)
// instead of the OS getaddrinfo stack, which hangs for 8–11 s on some
// networks before falling back to IPv6 — and then times out because outbound
// IPv6 is blocked.  This is safe: resolve4 returns the same Cloudflare IPs
// in milliseconds and must be applied once, at module load time.
// ---------------------------------------------------------------------------
const _originalLookup = dns.lookup.bind(dns);
(dns as typeof dns).lookup = function patchedLookup(
  hostname: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  optionsOrCb: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  maybeCallback?: any,
) {
  // Normalise overloads: (hostname, cb) | (hostname, options, cb)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let options: Record<string, any> = {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let callback: (...args: any[]) => void;

  if (typeof optionsOrCb === 'function') {
    callback = optionsOrCb;
  } else {
    options = optionsOrCb ?? {};
    callback = maybeCallback;
  }

  if (hostname === 'api.groq.com') {
    dns.resolve4(hostname, (err, addresses) => {
      if (err || !addresses?.length) {
        return _originalLookup(hostname, options, callback);
      }
      if (options.all) {
        callback(null, addresses.map((address) => ({ address, family: 4 })));
      } else {
        callback(null, addresses[0], 4);
      }
    });
    return;
  }

  return _originalLookup(hostname, options, callback);
} as typeof dns.lookup;

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------
export async function POST(req: NextRequest) {
  let text: string;

  try {
    const body = await req.json();
    text = body?.text;
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body.' },
      { status: 400 },
    );
  }

  if (!text || typeof text !== 'string') {
    return NextResponse.json(
      { error: 'Field "text" is required and must be a string.' },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content:
              'You are a grammar checker. Correct the grammar of the given text and explain the changes. Respond ONLY in JSON format: {"original": "...", "corrected": "...", "explanation": "..."}',
          },
          { role: 'user', content: text },
        ],
        temperature: 0.2,
      }),
    });

    clearTimeout(timeoutId);

    if (!groqRes.ok) {
      const errorText = await groqRes.text();
      throw new Error(`Groq API returned status ${groqRes.status}: ${errorText}`);
    }

    const data = await groqRes.json();
    const raw: string = data.choices?.[0]?.message?.content ?? '{}';
    const clean = raw.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    return NextResponse.json(result);
  } catch (err) {
    clearTimeout(timeoutId);
    console.error('Grammar check error:', err);
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return NextResponse.json(
      {
        error: 'Failed to process grammar check.',
        details: isAbort
          ? 'The request to the external grammar service timed out.'
          : (err as Error).message,
      },
      { status: 500 },
    );
  }
}
