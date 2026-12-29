import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { commentsConfig } from '../scripts/comments.mjs';

const source = await readFile(new URL('../assets/comments.js', import.meta.url), 'utf8');
const config = { repo: 'example/blog', repoId: 'R_Example', category: 'Announcements' };
const categoryId = 'DIC_Example';

const env = { GISCUS_CATEGORY_ID: categoryId, REMARK42_URL: 'https://comments.example.org' };

test('only configured and enabled services are used, including in the single-service cases', () => {
  const site = { discussions: config };
  const allowed = [config.repo];
  assert.equal(commentsConfig(site, allowed), null);
  assert.throws(() => commentsConfig(site, [], env), /verified/);
  assert.throws(() => commentsConfig(site, allowed, { GISCUS_CATEGORY_ID: 'wrong' }), /GISCUS_CATEGORY_ID/);
  assert.deepEqual(commentsConfig(site, allowed, { GISCUS_CATEGORY_ID: categoryId }), { github: { ...config, categoryId } });
  assert.deepEqual(commentsConfig({}, [], { REMARK42_URL: env.REMARK42_URL }), { remark42: { host: env.REMARK42_URL, site: 'blog' } });
  assert.deepEqual(commentsConfig(site, allowed, env, true), {
    github: { ...config, categoryId: '' }, remark42: { host: '', site: 'blog' },
  });
  const off = { comments: { github: false, remark42: false } };
  assert.equal(commentsConfig(off, [], { REMARK42_URL: 'invalid', GISCUS_CATEGORY_ID: 'invalid' }, true), null);
  const onlyGithub = { ...site, comments: { remark42: false } };
  assert.deepEqual(Object.keys(commentsConfig(onlyGithub, allowed, env, true)), ['github']);
  assert.throws(() => commentsConfig({ comments: { github: 'false' } }, []), /booleans/);
});

test('rejects unsafe Remark42 origins, allowing only a local HTTP pair for previews', () => {
  for (const REMARK42_URL of ['broken', 'http://example.org', 'https://example.org/?x', 'https://example.org/path',
    'https://user@example.org', 'https://example.org/#fragment', 'http://127.0.0.1:4284']) {
    assert.throws(() => commentsConfig({}, [], { REMARK42_URL }), /REMARK42_URL/);
  }
  assert.throws(() => commentsConfig({}, [], { REMARK42_URL: env.REMARK42_URL, REMARK42_SITE: 'bad/value' }), /REMARK42_SITE/);
  const local = { comments: { github: false } };
  const server = { REMARK42_URL: 'http://127.0.0.1:4284', SITE_ORIGIN: 'http://127.0.0.1:4184' };
  assert.equal(commentsConfig(local, [], server, true).remark42.host, server.REMARK42_URL);
});

function browser(url, lang = 'ru', id = categoryId, sessionStorage = new Map(), providers = ['github'], preferences = new Map(), host = env.REMARK42_URL) {
  const scripts = [];
  const location = new URL(url);
  const history = { replaceState: (_, __, page) => { location.href = page.href; } };
  const control = () => ({
    hidden: true, addEventListener(type, fn) { this[type] = fn; },
    setAttribute(key, value) { this[key] = value; }, focus() { this.focused = true; },
  });
  const tabs = providers.length > 1 ? providers.map(control) : [];
  const panels = providers.map(provider => {
    const button = control();
    const status = {};
    const frame = {};
    const widget = {
      dataset: provider === 'github' ? { ...config, categoryId: id, term: 'post-2026-01-04-entry' }
        : { host, site: 'blog', thread: 'https://blog.example/en/post.html' },
      querySelector: () => frame,
    };
    return {
      dataset: { provider }, button, status, frame, widget,
      querySelector: selector => ({ '#remark42': widget, button, '[role="status"]': status })[selector],
    };
  });
  const section = {
    scrollIntoView() { this.scrolled = true; },
    querySelector: selector => ({
      '.giscus': panels[providers.indexOf('github')]?.widget, '#remark42': panels[providers.indexOf('remark42')]?.widget,
      '[role="tablist"]': {},
    })[selector],
    querySelectorAll: selector => selector === '[data-provider]' ? panels : tabs,
  };
  const document = {
    documentElement: { lang },
    currentScript: { src: 'https://blog.example/journal/assets/comments.js?v=abc123' },
    querySelector: selector => selector === '#comments' ? section : { href: 'https://blog.example/en/post.html' },
    createElement: () => ({ dataset: {}, remove() {} }),
    head: { append: script => scripts.push(script) },
  };
  const storage = map => ({
    getItem: key => map.get(key), setItem: (key, value) => map.set(key, value),
    removeItem: key => map.delete(key),
  });
  const window = {};
  vm.runInNewContext(source, { document, history, location, URL, window, getComputedStyle: () => ({ fontFamily: 'sans-serif' }),
    sessionStorage: storage(sessionStorage), localStorage: storage(preferences) });
  return { ...panels[0], panels, tabs, scripts, section, location, window };
}

test('switching keeps independent frames mounted and only remembers the selected tab', () => {
  const prefs = new Map();
  const open = (url = 'https://blog.example/ru/post.html') => browser(url, 'ru', categoryId, new Map(), ['github', 'remark42'], prefs);
  const page = open();
  const [github, remark] = page.tabs;
  assert.equal(github['aria-selected'], 'true');
  assert.equal(page.panels[1].hidden, true);
  github.keydown({ key: 'ArrowRight', preventDefault() {} });
  assert.ok(remark.focused);
  assert.equal(page.scripts.length, 0);
  remark.click();
  assert.equal(page.window.remark_config.url, 'https://blog.example/en/post.html');
  assert.equal(page.window.remark_config.locale, 'ru');
  assert.equal(page.scripts[0].src, env.REMARK42_URL + '/web/embed.mjs');
  github.click();
  assert.equal(page.scripts[1].src, 'https://giscus.app/client.js');
  page.scripts[0].onload();
  page.scripts[1].onload();
  assert.ok(page.panels[1].hidden);
  remark.click();
  assert.equal(page.panels[1].hidden, false);
  assert.equal(page.scripts.length, 2);
  assert.equal(remark.tabIndex, 0);
  const restored = open();
  assert.equal(restored.tabs[1]['aria-selected'], 'true');
  assert.equal(restored.scripts.length, 0);
  assert.equal(open('https://blog.example/en/post.html#discussion').tabs[0]['aria-selected'], 'true');
  assert.equal(open('https://blog.example/?giscus=sample').tabs[0]['aria-selected'], 'true');
  const linked = open('https://blog.example/#remark42__comment-sample');
  assert.ok(linked.section.scrolled);
  assert.equal(linked.scripts.length, 0);
});

test('a failed provider can retry while the other remains usable', () => {
  const page = browser('https://blog.example/', 'en', categoryId, new Map(), ['github', 'remark42']);
  page.tabs[1].click();
  page.scripts[0].onerror();
  page.tabs[0].click();
  page.scripts[1].onload();
  assert.match(page.panels[1].status.textContent, /Try again/);
  assert.equal(page.status.textContent, '');
  page.tabs[1].click();
  assert.match(page.scripts[2].src, /retry=2/);
  assert.equal(page.window.remark_config.locale, 'en');
});

test('Remark42 alone needs no GitHub configuration, tabs or storage', () => {
  const page = browser('https://blog.example/en/post.html', 'en', '', new Map(), ['remark42']);
  assert.equal(page.scripts.length, 0);
  page.button.click();
  assert.equal(page.scripts[0].type, 'module');
  page.scripts[0].onload();
  assert.ok(page.button.hidden);
  assert.equal(page.window.remark_config.site_id, 'blog');
});

test('local OAuth refresh reloads only the widget and requires an explicit click', () => {
  const page = browser('http://127.0.0.1:4184/', 'ru', '', new Map(), ['github', 'remark42'], new Map(), 'http://127.0.0.1:4284');
  const { frame, button } = page.panels[1];
  let refreshes = 0;
  Object.defineProperty(frame, 'src', {
    get: () => 'http://127.0.0.1:4284/web/iframe.html',
    set: url => { assert.equal(url, frame.src); refreshes++; },
  });
  page.tabs[1].click();
  page.scripts[0].onload();
  assert.equal(button.disabled, false);
  assert.equal(button.textContent, 'Обновить после входа');
  page.tabs[0].click();
  page.tabs[1].click();
  assert.equal(refreshes, 0);
  button.click();
  assert.equal(refreshes, 1);
  assert.equal(page.scripts.length, 1);
});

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
    assert.equal(script.dataset.theme, 'https://blog.example/journal/assets/giscus-theme.css?v=abc123');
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

test('saved giscus sessions open posts in both languages without scrolling or changing session data', () => {
  for (const lang of ['ru', 'en']) {
    const saved = new Map([['giscus-session', '"test-session"']]);
    const page = browser(`https://blog.example/${lang}/another-post.html?from=feed`, lang, categoryId, new Map(), ['github'], saved);
    assert.equal(page.scripts.length, 1);
    assert.equal(page.scripts[0].dataset.emitMetadata, '0');
    assert.equal(page.section.scrolled, undefined);
    assert.equal(saved.get('giscus-session'), '"test-session"');
    page.scripts[0].onload();
    assert.ok(page.button.hidden);
    saved.delete('giscus-session');
    const signedOut = browser(`https://blog.example/${lang}/next-post.html`, lang, categoryId, new Map(), ['github'], saved);
    assert.equal(signedOut.scripts.length, 0);
    assert.equal(signedOut.button.hidden, false);
  }
});

test('automatic opening respects another selected provider and handles blocked storage', () => {
  const saved = new Map([['giscus-session', '"test-session"'], ['pogromist.comments.provider', 'remark42']]);
  const other = browser('https://blog.example/ru/post.html', 'ru', categoryId, new Map(), ['github', 'remark42'], saved);
  assert.equal(other.tabs[1]['aria-selected'], 'true');
  assert.equal(other.scripts.length, 0);
  other.tabs[0].click();
  assert.equal(other.scripts.length, 1);

  const blocked = { get() { throw new Error('Storage blocked'); } };
  const page = browser('https://blog.example/en/post.html', 'en', categoryId, new Map(), ['github'], blocked);
  assert.equal(page.scripts.length, 0);
  assert.equal(page.button.hidden, false);
  page.button.click();
  assert.equal(page.scripts.length, 1);
});

test('previews never contact giscus, even on a sign-in return', () => {
  const saved = new Map([['giscus-session', '"test-session"']]);
  for (const page of [
    browser('http://127.0.0.1:4173/?giscus=sample'), browser('https://preview.example/'),
    browser('https://blog.example/', 'ru', ''),
    browser('http://127.0.0.1:4173/', 'ru', categoryId, new Map(), ['github'], saved),
    browser('https://preview.example/', 'ru', categoryId, new Map(), ['github'], saved),
    browser('https://blog.example/', 'ru', '', new Map(), ['github'], saved),
  ]) {
    assert.ok(page.button.hidden);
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
