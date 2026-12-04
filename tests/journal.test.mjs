import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../assets/journal.js', import.meta.url), 'utf8');

function journal(fetchResponse) {
  const handlers = new Map();
  const controls = [];
  const requests = [];
  const entries = {
    dataset: { nextPage: '' },
    querySelectorAll: () => controls,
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
    controls.push(control);
    return { entry, control, body, footer, message };
  }
  const first = appendPost();
  vm.runInNewContext(source, {
    document: { querySelector: selector => selector === '#entries' ? entries : null },
    fetch: async url => { requests.push(url); return fetchResponse ? fetchResponse(url) : { ok: true, json: async () => ({ id: 'post-example', html: '<p>Introduction.</p><h2>Continuation</h2>' }) }; },
  });
  return { first, requests, appendPost, click, keydown(control, key) {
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
