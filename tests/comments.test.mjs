import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { commentsConfig } from '../scripts/comments.mjs';

const source = await readFile(new URL('../assets/comments.js', import.meta.url), 'utf8');
const config = { repo: 'example/blog', repoId: 'R_Example', category: 'Announcements' };
const categoryId = 'DIC_Example';

test('comments require a verified repo and a public category ID outside preview', () => {
  assert.equal(commentsConfig(config, []), null);
  assert.throws(() => commentsConfig(config, [], categoryId), /verified/);
  assert.throws(() => commentsConfig(config, [config.repo], 'wrong'), /GISCUS_CATEGORY_ID/);
  assert.deepEqual(commentsConfig(config, [config.repo], categoryId), { ...config, categoryId });
  assert.equal(commentsConfig(config, [config.repo], categoryId, true).categoryId, '');
});

function browser(url, lang = 'ru', id = categoryId, sessionStorage = new Map()) {
  const scripts = [];
  const location = new URL(url);
  const history = { replaceState: (_, __, page) => { location.href = page.href; } };
  const button = { hidden: true, addEventListener(type, fn) { this[type] = fn; } };
  const status = {};
  const frame = {};
  const widget = {
    dataset: { ...config, categoryId: id, term: 'post-2026-01-04-entry' },
    querySelector: () => frame,
  };
  const section = {
    scrollIntoView() { this.scrolled = true; },
    querySelector: selector => ({ '.giscus': widget, button, '[role="status"]': status })[selector],
  };
  const document = {
    documentElement: { lang },
    querySelector: selector => selector === '#comments' ? section : { href: 'https://blog.example/en/post.html' },
    createElement: () => ({ dataset: {}, remove() {} }),
    head: { append: script => scripts.push(script) },
  };
  vm.runInNewContext(source, { document, history, location, URL, sessionStorage: {
    getItem: key => sessionStorage.get(key), setItem: (key, value) => sessionStorage.set(key, value),
    removeItem: key => sessionStorage.delete(key),
  } });
  return { scripts, button, status, frame, section, location };
}

test('loading is explicit, strips query parameters and maps both languages to one strict term', () => {
  for (const lang of ['en', 'ru']) {
    const page = browser(`https://blog.example/${lang}/post.html?from=feed#comments`, lang);
    assert.equal(page.scripts.length, 0);
    page.button.click();
    page.button.click();
    assert.equal(page.scripts.length, 1);
    const [script] = page.scripts;
    assert.equal(script.src, 'https://giscus.app/client.js');
    assert.equal(script.referrerPolicy, 'no-referrer');
    assert.equal(page.location.search, '');
    assert.equal(script.dataset.lang, lang);
    assert.equal(script.dataset.mapping, 'specific');
    assert.equal(script.dataset.term, 'post-2026-01-04-entry');
    assert.equal(script.dataset.strict, '1');
    assert.equal(script.dataset.categoryId, categoryId);
    script.onload();
    assert.ok(page.button.hidden);
    assert.equal(page.status.textContent, '');
  }
});

test('only a reader who already opened this discussion resumes it on a sign-in return', () => {
  const url = 'https://blog.example/en/post.html?from=feed&giscus=sample';
  assert.equal(browser(url).scripts.length, 0);
  const session = new Map();
  browser('https://blog.example/en/post.html', 'en', categoryId, session).button.click();
  const page = browser(url, 'en', categoryId, session);
  assert.equal(page.location.search, '?giscus=sample');
  assert.equal(page.scripts.length, 1);
  page.scripts[0].onload();
  assert.ok(page.section.scrolled);
});

test('previews never contact giscus, even on a sign-in return', () => {
  for (const page of [
    browser('http://127.0.0.1:4173/?giscus=sample'), browser('https://preview.example/'),
    browser('https://blog.example/', 'ru', ''),
  ]) {
    page.button.click();
    assert.equal(page.scripts.length, 0);
    assert.match(page.status.textContent, /предпросмотр/);
  }
});

test('a failed script leaves a usable retry button', () => {
  const page = browser('https://blog.example/', 'en');
  page.button.click();
  page.scripts[0].onerror();
  assert.match(page.status.textContent, /Try again/);
  page.button.click();
  assert.equal(page.scripts.length, 2);
});
