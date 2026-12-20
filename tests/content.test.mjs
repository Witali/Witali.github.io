import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { loadPosts, localDay, parsePost } from '../scripts/content.mjs';

const source = (date, body = 'Сделал первую часть. Проверил результат.') => `---\ntitle: Тестовая запись\ndate: '${date}'\ntags: [AVR]\n---\n${body}`;

test('orders posts newest first and hides future days in Budapest', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'blog-content-'));
  try {
    for (const date of ['2026-10-24', '2026-10-26', '2026-10-25']) {
      await writeFile(path.join(directory, `${date}-entry.md`), source(date));
    }
    const posts = await loadPosts(directory, { now: new Date('2026-10-25T20:00:00Z'), timeZone: 'Europe/Budapest' });
    assert.deepEqual(posts.map((post) => post.date), ['2026-10-25', '2026-10-24']);
    assert.equal(localDay(new Date('2026-10-25T23:30:00Z')), '2026-10-26');
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('enforces the ten sentence limit', () => {
  assert.equal(parsePost(source('2026-10-25', 'Готово. '.repeat(10)), '2026-10-25-entry.md').sentences, 10);
  assert.throws(() => parsePost(source('2026-10-25', 'Готово. '.repeat(11)), '2026-10-25-entry.md'), /1–10 sentences/);
});

test('articles may be long and explicit cuts preserve references without exposing the continuation', () => {
  const body = 'Вступление со [ссылкой][project].\n\n<!-- more -->\n\n## Продолжение\n\n' +
    'Подробности. '.repeat(20) + '\n\n[project]: https://example.com/project';
  const article = source('2026-10-25', body).replace('tags: [AVR]', 'tags: [AVR]\nformat: article');
  const post = parsePost(article, '2026-10-25-entry.md');
  assert.equal(post.format, 'article');
  assert.equal(post.hasMore, true);
  assert.equal(post.path, '/posts/2026-10-25-entry.html');
  assert.match(post.excerptHtml, /href="https:\/\/example.com\/project"/);
  assert.doesNotMatch(post.excerptHtml, /Продолжение|Подробности|more/);
  assert.match(post.html, /<h2>Продолжение<\/h2>/);
  assert.doesNotMatch(post.html, /&lt;!-- more --&gt;/);
  assert.throws(() => parsePost(article.replace('format: article', 'format: unknown'), '2026-10-25-entry.md'), /format must/);
});

test('cuts must be single top-level paragraphs and never come from code examples', () => {
  const parse = body => parsePost(source('2026-10-25', body), '2026-10-25-entry.md');
  assert.throws(() => parse('Начало.\n\n<!-- more -->\n\nСередина.\n\n<!-- more -->\n\nКонец.'), /only one/);
  assert.throws(() => parse('<!-- more -->\n\nКонец.'), /introduction and a continuation/);
  assert.throws(() => parse('Начало.\n\n<!-- more -->'), /introduction and a continuation/);
  const example = parse('Пример.\n\n```markdown\n<!-- more -->\n```\n\nКонец.');
  assert.equal(example.hasMore, false);
  assert.match(example.html, /<pre><code[^>]*>&lt;!-- more --&gt;/);
  assert.equal(parse('Короткая запись.').hasMore, false);
  assert.throws(() => parse('Начало.\n\n<!-- more -->\n\n' + 'Далее. '.repeat(11)), /daily posts/);
});

test('automatic excerpts keep whole Markdown blocks and stop before another section', () => {
  const body = `Вступление ${'слово '.repeat(80)}.\n\nВторой абзац.\n\n## Подробности\n\n${'Длинное продолжение '.repeat(60)}.`;
  const post = parsePost(source('2026-10-25', body), '2026-10-25-entry.md');
  assert.equal(post.hasMore, true);
  assert.match(post.excerptHtml, /Второй абзац/);
  assert.doesNotMatch(post.excerptHtml, /Подробности|Длинное продолжение/);
  assert.match(post.html, /Длинное продолжение/);
  assert.equal((post.excerptHtml.match(/<p>/g) ?? []).length, (post.excerptHtml.match(/<\/p>/g) ?? []).length);
});

test('source icons use only the post’s own images directory, even without inline images', () => {
  const parse = (icon, mediaPath) => parsePost(source('2026-10-25').replace('tags: [AVR]',
    `tags: [AVR]\nsources:\n  - label: Project\n    url: https://example.com/\n    icon: ${icon}`),
  '2026-10-25-entry.md', { mediaPath });
  assert.equal(parse('images/radio.png', '/assets/post/').localImages, true);
  assert.throws(() => parse('images/radio.png'), /source icons/);
  for (const icon of ['images/../outside.svg', 'https://example.com/icon.png', 'images/code.js']) {
    assert.throws(() => parse(icon, '/assets/post/'), /source icons/);
  }
});

test('folder articles resolve images while drafts stay opt-in and cannot masquerade as published posts', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'blog-folder-posts-'));
  const published = path.join(directory, 'posts');
  const drafts = path.join(directory, 'drafts');
  try {
    await mkdir(published);
    await mkdir(path.join(drafts, '2026-10-25-entry'), { recursive: true });
    const draft = source('2026-10-25', 'Вступление.\n\n<!-- more -->\n\n[![Схема](images/diagram.svg)](images/diagram.svg)\n\nПодробности.')
      .replace('tags: [AVR]', 'tags: [AVR]\nformat: article\ndraft: true');
    const draftFile = path.join(drafts, '2026-10-25-entry/index.md');
    await writeFile(draftFile, draft);
    const options = { now: new Date('2026-10-26T12:00:00Z'), draftDirectory: drafts };
    assert.deepEqual(await loadPosts(published, options), []);
    const [post] = await loadPosts(published, { ...options, includeDrafts: true });
    assert.equal(post.draft, true);
    assert.equal(post.mediaDirectory, path.join(drafts, '2026-10-25-entry/images'));
    assert.match(post.html, /src="\/assets\/posts\/2026-10-25-entry\/images\/diagram.svg"/);
    assert.match(post.html, /href="\/assets\/posts\/2026-10-25-entry\/images\/diagram.svg"/);
    await writeFile(draftFile, draft.replace('draft: true', 'draft: false'));
    await assert.rejects(loadPosts(published, { ...options, includeDrafts: true }), /must retain draft: true/);
    assert.throws(() => parsePost(draft.replaceAll('images/diagram.svg', 'images/../../outside.svg'), '2026-10-25-entry.md', { mediaPath: '/assets/post/' }), /safe images/);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('drafts stay out of normal builds and require an explicit preview option', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'blog-drafts-'));
  try {
    await writeFile(path.join(directory, '2026-10-24-entry.md'), source('2026-10-24'));
    await writeFile(path.join(directory, '2026-10-25-entry.md'), source('2026-10-25').replace('tags: [AVR]', 'tags: [AVR]\ndraft: true'));
    const options = { now: new Date('2026-10-26T12:00:00Z') };
    assert.deepEqual((await loadPosts(directory, options)).map((post) => post.date), ['2026-10-24']);
    const preview = await loadPosts(directory, { ...options, includeDrafts: true });
    assert.deepEqual(preview.map((post) => post.date), ['2026-10-25', '2026-10-24']);
    assert.equal(preview[0].draft, true);
    assert.throws(() => parsePost(source('2026-10-25').replace('tags: [AVR]', 'tags: [AVR]\ndraft: "false"'), '2026-10-25-entry.md'), /draft must be true or false/);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('rejects invalid dates and filenames that disagree with metadata', () => {
  assert.throws(() => parsePost(source('2026-02-30'), '2026-02-30-entry.md'), /date must be valid/);
  assert.throws(() => parsePost(source('2026-10-24'), '2026-10-25-entry.md'), /date must be valid/);
});

test('renders Markdown while keeping HTML and unsafe links inert', () => {
  const post = parsePost(source('2026-10-25', '**Готово**. <script>alert(1)</script> [переход](javascript:alert(1))'), '2026-10-25-entry.md');
  assert.match(post.html, /<strong>Готово<\/strong>/);
  assert.doesNotMatch(post.html, /<script>|href="javascript:/);
});

test('video metadata accepts YouTube links and rejects other hosts', () => {
  const video = (url) => source('2026-10-25').replace('tags: [AVR]', `tags: [AVR]\nvideos:\n  - label: Видео\n    url: ${url}\n    published: '2026-10-25'`);
  assert.equal(parsePost(video('https://youtu.be/WqFaOTUdEe0'), '2026-10-25-entry.md').videos.length, 1);
  assert.throws(() => parsePost(video('https://example.com/'), '2026-10-25-entry.md'), /YouTube/);
});

test('video publication dates must match the daily post', () => {
  const video = (published) => source('2026-10-25').replace('tags: [AVR]', `tags: [AVR]\nvideos:\n  - label: Видео\n    url: https://youtu.be/WqFaOTUdEe0\n    published: '${published}'`);
  assert.throws(() => parsePost(video('2026-10-24'), '2026-10-25-entry.md'), /publication date must match/);
});

test('the same video cannot be repeated using short and full YouTube URLs', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'blog-videos-'));
  try {
    for (const [date, url] of [['2026-10-24', 'https://youtu.be/WqFaOTUdEe0'], ['2026-10-25', 'https://www.youtube.com/watch?v=WqFaOTUdEe0']]) {
      const post = source(date).replace('tags: [AVR]', `tags: [AVR]\nvideos:\n  - label: Видео\n    url: ${url}\n    published: '${date}'`);
      await writeFile(path.join(directory, `${date}-entry.md`), post);
    }
    await assert.rejects(loadPosts(directory), /already linked in another post/);
  } finally { await rm(directory, { recursive: true, force: true }); }
});
