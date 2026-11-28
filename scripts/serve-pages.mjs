// Verification-only static host: no SPA fallback or production backend.
import { createServer } from 'node:http';
import { URL } from 'node:url';
import { readFile, lstat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
const root = resolve('browser-dist');
const prefix = '/gordoshex/';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};
const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    if (url.pathname === '/gordoshex') {
      response.writeHead(308, { Location: prefix }).end();
      return;
    }
    if (!url.pathname.startsWith(prefix)) {
      response.writeHead(404).end();
      return;
    }
    const relative = decodeURIComponent(url.pathname.slice(prefix.length));
    const file = resolve(root, relative || 'index.html');
    if (!file.startsWith(root + sep) || !(await lstat(file)).isFile()) {
      response.writeHead(404).end();
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      'Content-Type': types[extname(file)] ?? 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404).end();
  }
});
server.listen(4175, '127.0.0.1', () => {
  process.stdout.write('Pages simulation: http://127.0.0.1:4175/gordoshex/\n');
});
