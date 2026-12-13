// Tiny static server for the exported site (used by `npm run preview` and the OG/icon scripts).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
export function serve(root, port, base = '') {
  const server = http.createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (base) {
      if (p !== base && !p.startsWith(base + '/')) { res.writeHead(302, { location: base + '/' }).end(); return; }
      p = p.slice(base.length) || '/';
    }
    let file = path.join(root, p);
    if (!file.startsWith(path.resolve(root))) { res.writeHead(403).end(); return; }
    try { if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html'); } catch { /* fallthrough */ }
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }).end(body);
    } catch {
      const nf = await readFile(path.join(root, '404.html')).catch(() => 'Not found');
      res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }).end(nf);
    }
  });
  return new Promise((r) => server.listen(port, () => r(server)));
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const [root = 'out', port = '3000'] = process.argv.slice(2);
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');
  await serve(path.resolve(root), +port, base);
  console.log(`serving ${root} on http://localhost:${port}${base}/`);
}
