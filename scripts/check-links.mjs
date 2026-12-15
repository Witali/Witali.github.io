import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const landing = await readFile(path.join(root, 'index.html'), 'utf8');
const mount = (landing.match(/location\.replace\("([^"]+)"/)?.[1] ?? '/en/').replace(/\/en\/$/, '');
const files = (await readdir(root, { recursive: true })).map(file => file.replaceAll('\\', '/'));
const failures = [];
const paths = new Set();
let fragments = 0;
const localFile = pathname => {
  if (mount && !pathname.startsWith(mount + '/')) throw new Error('Outside the site path');
  return path.join(root, decodeURIComponent(pathname.slice(mount.length)).replace(/^\//, ''), ...(pathname.endsWith('/') ? ['index.html'] : []));
};

async function inspect(source, file) {
  for (const match of source.matchAll(/\b(?:href|src|data-post-body|data-topic-page|data-next-page)="([^"]+)"/g)) {
    const value = match[1].replaceAll('&amp;', '&');
    if (!value || /^(?:https?:|data:)/.test(value)) continue;
    const url = new URL(value, 'http://preview.local' + mount + '/' + file);
    try {
      await stat(localFile(url.pathname));
      paths.add(url.pathname);
      if (url.hash && (url.pathname.endsWith('.html') || url.pathname.endsWith('/'))) {
        let destination = await readFile(localFile(url.pathname), 'utf8');
        const redirect = destination.match(/location\.replace\("([^"]+)"/);
        if (redirect) destination = await readFile(localFile(redirect[1]), 'utf8');
        if (!destination.includes(`id="${url.hash.slice(1)}"`)) failures.push(`${file}: missing anchor ${url.pathname}${url.hash}`);
        fragments++;
      }
    } catch { failures.push(`${file}: missing path ${url.pathname}`); }
  }
}

const pages = files.filter(file => file.endsWith('.html'));
for (const file of pages) {
  const source = await readFile(path.join(root, file), 'utf8');
  await inspect(source, file);
  const redirect = source.match(/location\.replace\("([^"]+)"/);
  if (redirect) await inspect(`<a href="${redirect[1]}">`, file);
}
for (const file of files.filter(file => file.endsWith('.json'))) {
  const data = JSON.parse(await readFile(path.join(root, file), 'utf8'));
  if (data.html) await inspect(data.html, file);
  if (data.nextPage) await inspect(`<a href="${data.nextPage}">`, file);
}

// Optional HTTP verification against a running local preview, never a public crawler.
const urlIndex = process.argv.indexOf('--url');
if (urlIndex >= 0) {
  const origin = new URL(process.argv[urlIndex + 1]);
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)) throw new Error('Use a local preview URL');
  const requests = [...paths];
  for (let start = 0; start < requests.length; start += 20) {
    await Promise.all(requests.slice(start, start + 20).map(async pathname => {
      try {
        const response = await fetch(new URL(pathname, origin), { signal: AbortSignal.timeout(10000) });
        if (!response.ok) failures.push(`HTTP ${response.status}: ${pathname}`);
        await response.body?.cancel();
      } catch { failures.push(`HTTP connection failed: ${pathname}`); }
    }));
  }
}
console.log(JSON.stringify({ htmlPages: pages.length, localPaths: paths.size, anchors: fragments, failures }, null, 2));
if (failures.length) process.exitCode = 1;
