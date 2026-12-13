// Optional anonymous tally for the booth display (Cloudflare Worker + D1, free tier).
// POST /hit {"code":"BLSH"}  → +1 for that type (only after the visitor opts in on the result page)
// GET  /stats                → {"total":123,"counts":{"BLIP":4,...}}
// Stores nothing but 16 counters: no answers, IPs, cookies or timestamps.
interface Env { DB: D1Database; ALLOWED_ORIGINS: string }

const CODES = new Set(['BLIP','BLIH','BLSP','BLSH','BCIP','BCIH','BCSP','BCSH','ELIP','ELIH','ELSP','ELSH','ECIP','ECIH','ECSP','ECSH']);

function cors(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  const ok = env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).includes(origin);
  return ok ? { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' } : {};
}
const json = (body: unknown, status: number, h: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const h = cors(req, env);
    const { pathname } = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (req.method === 'GET' && pathname === '/stats') {
      const { results } = await env.DB.prepare('SELECT code, n FROM tally').all<{ code: string; n: number }>();
      const counts = Object.fromEntries(results.map((r) => [r.code, r.n]));
      return json({ total: results.reduce((s, r) => s + r.n, 0), counts }, 200, h);
    }
    if (req.method === 'POST' && pathname === '/hit') {
      if (!h['access-control-allow-origin']) return json({ error: 'origin not allowed' }, 403, h);
      let code = '';
      try { code = String(((await req.json()) as { code?: unknown }).code ?? ''); } catch { /* bad body */ }
      if (!CODES.has(code)) return json({ error: 'bad code' }, 400, h);
      await env.DB.prepare('UPDATE tally SET n = n + 1 WHERE code = ?').bind(code).run();
      return json({ ok: true }, 200, h);
    }
    return json({ error: 'not found' }, 404, h);
  },
};
