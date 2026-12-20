import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.argv.includes('--local-remark42')) {
  const { startRemark42 } = await import('./dev-remark42.mjs');
  await startRemark42(process.argv.includes('--social'));
}
await import('./build.mjs');

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.env.PORT ?? 4173);
const config = JSON.parse(await readFile(new URL('../site.config.json', import.meta.url), 'utf8'));
const mount = (process.env.SITE_BASE_PATH ?? config.basePath).replace(/\/$/, '');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/atom+xml; charset=utf-8' };
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (mount && !url.pathname.startsWith(mount + '/')) { response.writeHead(404).end(); return; }
    const pathname = decodeURIComponent(url.pathname.slice(mount.length));
    const target = path.resolve(root, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
    if (!target.startsWith(root)) { response.writeHead(403).end(); return; }
    if (!pathname.endsWith('/') && (await stat(target)).isDirectory()) {
      response.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
      return;
    }
    const data = await readFile(target);
    response.writeHead(200, { 'Content-Type': mime[path.extname(target)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Страница не найдена');
  }
});
server.listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}/`));
process.on('SIGINT', () => server.close(() => process.exit()));
