import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../assets/journal.js', import.meta.url), 'utf8');

function journal(fetchResponse, { withFilters = false, archive = false, locale = 'ru' } = {}) {
  const handlers = new Map();
  const requests = [];
  const entries = {
    dataset: { nextPage: withFilters && !archive ? '/blog/entries/2.json' : '' },
    childNodes: [], attributes: new Map(),
    setAttribute(key, value) { this.attributes.set(key, value); },
    removeAttribute(key) { this.attributes.delete(key); },
    querySelectorAll() { return this.childNodes.map(entry => entry.control); },
    replaceChildren(...nodes) { this.childNodes = nodes; },
    insertAdjacentHTML(position, html) {
      for (const match of html.matchAll(/<article id="([^"]+)">/g)) appendPost(match[1]);
    },
    set innerHTML(html) { this.childNodes = []; this.insertAdjacentHTML('beforeend', html); },
    addEventListener: (type, handler) => handlers.set(type, handler),
  };
  let lastClick;
  const click = (control, options = {}) => {
    const event = { target: control, button: 0, ...options, prevented: false, preventDefault() { this.prevented = true; } };
    lastClick = handlers.get('click')(event);
    return { event, done: lastClick };
  };
  function appendPost(id = 'post-example') {
    const attributes = new Map([['aria-expanded', 'false']]);
    const body = { innerHTML: '<p>Introduction.</p>' };
    const footer = { innerHTML: '<a href="https://example.com/material">Material</a>' };
    const message = { hidden: true, textContent: '' };
    const entry = {
      id, scrolls: 0, scrollIntoView() { this.scrolls++; },
      querySelector: selector => ({ '.prose': body, '.post-load-status': message, 'h3': { textContent: 'Example' } })[selector],
    };
    const control = {
      dataset: { postBody: `/blog/posts/${id}.json` }, textContent: 'Читать дальше ↓',
      setAttribute: (key, value) => attributes.set(key, value),
      getAttribute: key => attributes.get(key) ?? null,
      removeAttribute: key => attributes.delete(key),
      closest: selector => selector === '.entry' ? entry : control,
      click() { click(control); },
    };
    entry.control = control;
    entries.childNodes.push(entry);
    return { entry, control, body, footer, message };
  }
  const first = appendPost();
  const pagerHandlers = new Map();
  const filterHandlers = new Map();
  const button = { hidden: true, disabled: false, addEventListener: (type, handler) => pagerHandlers.set(type, handler) };
  const status = { textContent: '' };
  const filterStatus = { textContent: '' };
  const month = { textContent: 'декабрь 2026' };
  const count = { textContent: 'Всего записей: 5' };
  const end = { hidden: !archive };
  const topicControls = ['', 'Z80', 'Intel 8080'].map((label, index) => {
    const attributes = new Map([['aria-pressed', String(index === 0)]]);
    const control = {
      dataset: { topic: index ? String(index) : '', topicLabel: label || 'Все', topicPage: `/blog/entries/topics/${index}/1.json` },
      attributes,
      setAttribute: (key, value) => attributes.set(key, value),
      classList: { toggle() {} },
      closest: selector => selector === 'button[data-topic]' ? control : null,
    };
    return control;
  });
  const filters = { hidden: true, querySelectorAll: () => topicControls, addEventListener: (type, handler) => filterHandlers.set(type, handler) };
  const surfaces = { '#entries': entries, ...(withFilters ? {
    '#topic-filter': filters, '#filter-status': filterStatus, '#feed-month': month,
    '#post-count': count, '#load-more': button, '#load-status': status, '.feed-end': end,
  } : {}) };
  const observations = [];
  vm.runInNewContext(source, {
    document: { documentElement: { lang: locale }, querySelector: selector => surfaces[selector] ?? null },
    window: { IntersectionObserver: true },
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; observations.push(this); }
      observe(target) { this.target = target; }
      disconnect() { this.target = null; }
    },
    fetch: async (url, options) => { requests.push(url); return fetchResponse ? fetchResponse(url, options) : { ok: true, json: async () => ({ id: 'post-example', html: '<p>Introduction.</p><h2>Continuation</h2>' }) }; },
  });
  return { first, requests, appendPost, click, entries, button, status, filterStatus, month, count, end, filters, topicControls, observations,
    selectTopic: index => filterHandlers.get('click')({ target: topicControls[index] }),
    loadNext: () => pagerHandlers.get('click')(),
    keydown(control, key) {
    const event = { target: control, key, prevented: false, preventDefault() { this.prevented = true; } };
    handlers.get('keydown')(event);
    return { event, done: lastClick };
  } };
}

test('expands and collapses in place, preserving the footer and caching the downloaded body', async () => {
  const page = journal();
  const { control, body, footer, entry } = page.first;
  const footerHtml = footer.innerHTML;
  assert.equal(control.getAttribute('role'), 'button');
  const action = page.click(control);
  assert.equal(action.event.prevented, true);
  await action.done;
  assert.deepEqual(page.requests, ['/blog/posts/post-example.json']);
  assert.match(body.innerHTML, /Continuation/);
  assert.equal(control.getAttribute('aria-expanded'), 'true');
  assert.match(control.textContent, /Свернуть/);
  assert.equal(footer.innerHTML, footerHtml);
  await page.click(control).done;
  assert.equal(body.innerHTML, '<p>Introduction.</p>');
  assert.equal(control.getAttribute('aria-expanded'), 'false');
  assert.equal(entry.scrolls, 1);
  await page.click(control).done;
  assert.match(body.innerHTML, /Continuation/);
  assert.equal(page.requests.length, 1);
  assert.equal(footer.innerHTML, footerHtml);
});

const fragment = (...ids) => ids.map(id => `<article id="${id}"></article>`).join('');

test('English controls remain English through expansion, filtering and failed requests', async () => {
  const page = journal(async () => ({ ok: true, json: async () => ({
    id: 'post-example', html: fragment('older'), month: 'January 2026', nextPage: null,
  }) }), { withFilters: true, locale: 'en' });
  await page.click(page.first.control).done;
  assert.match(page.first.control.textContent, /Collapse/);
  await page.click(page.first.control).done;
  assert.match(page.first.control.textContent, /Read more/);
  await page.selectTopic(1);
  assert.equal(page.count.textContent, 'Topic: Z80');
  const broken = journal(async () => ({ ok: false }), { withFilters: true, locale: 'en' });
  await broken.click(broken.first.control).done;
  assert.match(broken.first.message.textContent, /Could not load the text/);
  await broken.selectTopic(1);
  assert.match(broken.filterStatus.textContent, /Could not load this topic/);
});
const response = (html, nextPage = null, month = 'январь 2022') => ({ ok: true, json: async () => ({ html, nextPage, month }) });
const ids = page => page.entries.childNodes.map(entry => entry.id);

test('revalidates topic and lazy fragments after a deployment changes their contents', async () => {
  const page = journal((url, options) => {
    if (options?.cache !== 'no-cache') return response(fragment('post-stale-cached-list'));
    return url.endsWith('/1.json') ? response(fragment('post-newly-tagged'), '/blog/entries/topics/1/2.json') : response(fragment('post-older-tagged'));
  }, { withFilters: true });
  await page.selectTopic(1);
  await page.loadNext();
  assert.deepEqual(ids(page), ['post-newly-tagged', 'post-older-tagged']);
  assert.equal(page.button.hidden, true);
});

test('filters older posts with their own lazy pages and restores loaded and expanded nodes on reset', async () => {
  const page = journal(url => {
    if (url === '/blog/entries/topics/1/1.json') return response(fragment('post-old-1', 'post-old-2', 'post-old-3'), '/blog/entries/topics/1/2.json');
    if (url === '/blog/entries/topics/1/2.json') return response(fragment('post-old-4'));
    if (url === '/blog/entries/2.json') return response(fragment('post-general-2'));
    return { ok: true, json: async () => ({ id: 'post-old-1', html: '<p>Expanded older article.</p>' }) };
  }, { withFilters: true });
  assert.equal(page.filters.hidden, false);
  assert.equal(page.button.hidden, false);
  await page.loadNext();
  const initialNodes = [...page.entries.childNodes];
  await page.selectTopic(1);
  assert.deepEqual(ids(page), ['post-old-1', 'post-old-2', 'post-old-3']);
  assert.equal(page.month.textContent, 'январь 2022');
  assert.equal(page.count.textContent, 'Тема: Z80');
  assert.equal(page.topicControls[1].attributes.get('aria-pressed'), 'true');
  assert.equal(page.topicControls[0].attributes.get('aria-pressed'), 'false');
  assert.equal(page.observations[0].target, page.button);
  const older = page.entries.childNodes[0];
  assert.equal(older.control.getAttribute('role'), 'button');
  await page.click(older.control).done;
  await page.loadNext();
  assert.deepEqual(ids(page), ['post-old-1', 'post-old-2', 'post-old-3', 'post-old-4']);
  assert.equal(page.button.hidden, true);
  assert.equal(page.end.hidden, false);
  const requests = page.requests.length;
  await page.selectTopic(0);
  assert.deepEqual(page.entries.childNodes, initialNodes);
  assert.equal(page.count.textContent, 'Всего записей: 5');
  await page.selectTopic(1);
  assert.equal(page.entries.childNodes[0], older);
  assert.equal(older.control.getAttribute('aria-expanded'), 'true');
  assert.equal(page.requests.length, requests);
  await page.click(older.control).done;
  assert.equal(older.querySelector('.prose').innerHTML, '<p>Introduction.</p>');
});

test('discards an in-flight general batch after selecting a topic', async () => {
  let finishGeneral;
  const waiting = new Promise(resolve => { finishGeneral = resolve; });
  const page = journal(url => url === '/blog/entries/2.json' ? waiting : response(fragment('post-filtered')), { withFilters: true });
  const loading = page.loadNext();
  await page.selectTopic(1);
  finishGeneral(response(fragment('post-unrelated')));
  await loading;
  assert.deepEqual(ids(page), ['post-filtered']);
  assert.equal(page.button.hidden, true);
  assert.equal(page.button.disabled, false);
  assert.equal(page.entries.attributes.has('aria-busy'), false);
});

test('the latest topic wins when requests finish out of order', async () => {
  let finishFirst;
  const waiting = new Promise(resolve => { finishFirst = resolve; });
  const page = journal(url => url.includes('/topics/1/') ? waiting : response(fragment('post-intel')), { withFilters: true });
  const first = page.selectTopic(1);
  await page.selectTopic(2);
  finishFirst(response(fragment('post-z80')));
  await first;
  assert.deepEqual(ids(page), ['post-intel']);
  assert.equal(page.topicControls[2].attributes.get('aria-pressed'), 'true');
  assert.equal(page.filterStatus.textContent, '');
  assert.equal(page.entries.attributes.has('aria-busy'), false);
});

test('failed topic and lazy requests preserve the current feed and allow retries', async () => {
  let topicAttempts = 0;
  let pageAttempts = 0;
  const page = journal(url => {
    if (url.includes('/topics/1/')) return ++topicAttempts === 1 ? { ok: false } : response(fragment('post-z80'), '/blog/entries/topics/1/2.json');
    return ++pageAttempts === 1 ? { ok: false } : response(fragment('post-more'));
  }, { withFilters: true });
  await page.selectTopic(1);
  assert.deepEqual(ids(page), ['post-example']);
  assert.match(page.filterStatus.textContent, /Выберите её ещё раз/);
  assert.equal(page.topicControls[0].attributes.get('aria-pressed'), 'true');
  await page.selectTopic(1);
  assert.deepEqual(ids(page), ['post-z80']);
  // Use the general feed to exercise its manual lazy retry.
  await page.selectTopic(0);
  await page.loadNext();
  assert.match(page.status.textContent, /Попробуйте ещё раз/);
  assert.equal(page.button.disabled, false);
  assert.equal(page.observations[0].target, null);
  await page.loadNext();
  assert.deepEqual(ids(page), ['post-example', 'post-more']);
});

test('archive reset restores its full original catalog after paged topic filtering', async () => {
  const page = journal(() => response(fragment('post-filtered'), '/blog/entries/topics/1/2.json'), { withFilters: true, archive: true });
  page.appendPost('post-archive-old');
  const original = [...page.entries.childNodes];
  assert.equal(page.button.hidden, true);
  await page.selectTopic(1);
  assert.equal(page.button.hidden, false);
  await page.selectTopic(0);
  assert.deepEqual(page.entries.childNodes, original);
  assert.equal(page.button.hidden, true);
  assert.equal(page.end.hidden, false);
});

test('keeps native modified-link navigation and supports Space and newly appended posts', async () => {
  const page = journal();
  assert.equal(page.click(page.first.control, { ctrlKey: true }).event.prevented, false);
  assert.equal(page.requests.length, 0);
  assert.equal(page.click(page.first.control, { button: 1 }).event.prevented, false);
  assert.equal(page.requests.length, 0);
  const key = page.keydown(page.first.control, ' ');
  assert.equal(key.event.prevented, true);
  await key.done;
  assert.equal(page.first.control.getAttribute('aria-expanded'), 'true');
  const appended = page.appendPost();
  await page.click(appended.control).done;
  assert.match(appended.body.innerHTML, /Continuation/);
});

test('accepts accessibility activation without a mouse button field', async () => {
  const page = journal();
  const activation = page.click(page.first.control, { button: undefined });
  assert.equal(activation.event.prevented, true);
  await activation.done;
  assert.equal(page.first.control.getAttribute('aria-expanded'), 'true');
});

test('deduplicates clicks during loading and recovers from a failed request without hiding the footer', async () => {
  let resolve;
  const pending = new Promise(done => { resolve = done; });
  const page = journal(() => pending);
  const first = page.click(page.first.control);
  await page.click(page.first.control).done;
  assert.equal(page.requests.length, 1);
  assert.equal(page.first.control.getAttribute('aria-busy'), 'true');
  resolve({ ok: false });
  await first.done;
  assert.equal(page.first.control.getAttribute('aria-busy'), null);
  assert.equal(page.first.control.getAttribute('aria-expanded'), 'false');
  assert.equal(page.first.body.innerHTML, '<p>Introduction.</p>');
  assert.equal(page.first.message.hidden, false);
  assert.match(page.first.message.textContent, /Попробуйте ещё раз/);
  assert.match(page.first.footer.innerHTML, /Material/);
});

test('rejects a fragment for another post and allows a successful retry', async () => {
  let attempt = 0;
  const page = journal(() => ({ ok: true, json: async () => (++attempt === 1 ? { id: 'another-post', html: '<p>Wrong body</p>' } : { id: 'post-example', html: '<p>Correct body</p>' }) }));
  await page.click(page.first.control).done;
  assert.equal(page.first.control.getAttribute('aria-expanded'), 'false');
  assert.doesNotMatch(page.first.body.innerHTML, /Wrong body/);
  await page.click(page.first.control).done;
  assert.equal(page.first.message.hidden, true);
  assert.match(page.first.body.innerHTML, /Correct body/);
});
