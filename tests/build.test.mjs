import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,access,mkdir,mkdtemp,cp,rm,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));

test('builds excerpt cards, standalone articles and stable feed IDs, then removes all preview-only output', async () => {
  const artifacts = path.resolve(root, 'artifacts');
  await mkdir(artifacts, { recursive: true });
  const fixture = await mkdtemp(path.join(artifacts, 'build-test-'));
  const read = file => readFile(path.join(fixture, 'dist', file), 'utf8');
  const exists = file => access(path.join(fixture, 'dist', file)).then(() => true, () => false);
  const slug = '2026-01-05-article';
  const write = async (file, content) => {
    await mkdir(path.dirname(path.join(fixture, file)), { recursive: true });
    await writeFile(path.join(fixture, file), content);
  };
  const build = env => execFileSync(process.execPath, [path.join(fixture, 'scripts/build.mjs')], {
    cwd: fixture, env: { ...process.env, GA4_MEASUREMENT_ID: '', ...env }, stdio: 'pipe',
  });
  try {
  await write('package.json', '{"type":"module"}');
  for (const file of ['build.mjs', 'content.mjs', 'privacy.mjs', 'analytics.mjs', 'tags.mjs']) {
    await mkdir(path.join(fixture, 'scripts'), { recursive: true });
    await cp(path.join(root, 'scripts', file), path.join(fixture, 'scripts', file));
  }
  await write('site.config.json', JSON.stringify({ title: 'Test blog', author: 'Test', description: 'Test journal', url: 'https://example.com', github: 'https://github.com/Witali', basePath: '', timeZone: 'Europe/Budapest' }));
  await write('content/public-sources.json', JSON.stringify({ repositories: ['Witali/MicroMusic', 'Witali/Web-MIDI-Player', 'Witali/yoRadio'], bitbucketRepositories: [] }));
  await write('content/intro.md', '---\ntitle: Introduction\neyebrow: Journal\n---\nWelcome.');
  await mkdir(path.join(fixture, 'content/projects'), { recursive: true });
  await write('assets/styles.css', 'body{margin:0}');
  for (let day = 1; day <= 4; day++) {
    await write(`content/posts/2026-01-0${day}-entry.md`, `---\ntitle: Entry ${day}\ndate: '2026-01-0${day}'\ntags: [Test, ${day <= 2 ? 'Z80' : 'Intel 8080'}]\n---\nPublished entry ${day}.`);
  }
  await write('content/posts/2999-01-01-future.md', "---\ntitle: Future entry\ndate: '2999-01-01'\ntags: [Z80, Future]\n---\nFuture entry.");
  await write(`drafts/${slug}/index.md`, "---\ntitle: Test article\ndate: '2026-01-05'\nformat: article\ndraft: true\ntags: [Test]\nsources:\n  - label: Material\n    url: https://example.com/material\nvideos:\n  - label: Video\n    url: https://youtu.be/abcdefghijk\n    published: '2026-01-05'\n---\nIntroduction.\n\n<!-- more -->\n\n## Continuation\n\n" + 'Details. '.repeat(20) + '\n\n[![Diagram](images/diagram.svg)](images/diagram.svg)');
  await write(`drafts/${slug}/images/diagram.svg`, '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>');
  // This alias belongs only to the explicit draft preview.
  const draftPath = `drafts/${slug}/index.md`;
  await write(draftPath, (await readFile(path.join(fixture, draftPath), 'utf8')).replace('tags: [Test]', 'tags: [Test, Expedition33-JS]'));
  build({ INCLUDE_DRAFTS: '1', SITE_BASE_PATH: '/blog', SITE_ORIGIN: 'https://example.com' });
  const home = await read('index.html');
  const archive = await read('archive.html');
  const article = await read(`posts/${slug}.html`);
  const feed = await read('feed.xml');
  assert.match(home, new RegExp(`href="/blog/posts/${slug}\\.html"`));
  assert.match(home, /Читать дальше/);
  assert.match(home, new RegExp(`data-post-body="/blog/posts/${slug}\\.json"`));
  assert.match(home, new RegExp(`aria-controls="post-${slug}-body" aria-expanded="false"`));
  for (const page of [home, archive, article]) {
    assert.match(page, /<footer class="entry-footer">[\s\S]*?href="https:\/\/youtu.be\/abcdefghijk"/);
    assert.match(page, /<footer class="entry-footer">[\s\S]*?href="https:\/\/example.com\/material"/);
  }
  assert.doesNotMatch(home, /Continuation/);
  assert.doesNotMatch(archive, /Continuation/);
  assert.match(archive, new RegExp(`id="post-${slug}"`));
  assert.match(article, /<h1>Test article<\/h1>/);
  assert.match(article, /<h2>Continuation<\/h2>/);
  assert.doesNotMatch(article, /class="intro"|class="hero"|journal\.js/);
  assert.match(article, new RegExp(`rel="canonical" href="https://example.com/blog/posts/${slug}\\.html"`));
  assert.match(article, /name="robots" content="noindex,nofollow"/);
  assert.match(article, new RegExp(`src="/blog/assets/posts/${slug}/images/diagram\\.svg"`));
  assert.match(article, new RegExp(`href="/blog/assets/posts/${slug}/images/diagram\\.svg"`));
  assert.equal(await exists(`assets/posts/${slug}/images/diagram.svg`), true);
  const postBody = JSON.parse(await read(`posts/${slug}.json`));
  assert.equal(postBody.id, `post-${slug}`);
  assert.match(postBody.html, /<h2>Continuation<\/h2>/);
  assert.match(postBody.html, /src="\/blog\/assets\/posts\//);
  assert.doesNotMatch(postBody.html, /entry-footer|example.com\/material|youtu.be/);
  assert.match(feed, new RegExp(`<id>https://example.com/blog/archive.html#post-${slug}</id>`));
  assert.match(feed, new RegExp(`<link href="https://example.com/blog/posts/${slug}\\.html"`));
  assert.doesNotMatch(feed, /Continuation/);
  const lazyPage = JSON.parse(await read('entries/2.json'));
  assert.match(lazyPage.html, /href="\/blog\/posts\/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.html"/);
  const topicPath = (html, label) => {
    const control = html.match(new RegExp(`<button[^>]*data-topic-label="${label}"[^>]*>`))?.[0];
    assert.ok(control, `Missing topic ${label}`);
    return control.match(/data-topic-page="([^"]+)"/)[1].replace(/^\/blog\//, '').replace(/^\//, '');
  };
  assert.match(home, /<aside class="sidebar"[^>]*>\s*<div class="sidebar-note sidebar-extra">[\s\S]*?<\/div>\s*<div class="topic-filter"/);
  assert.match(home, /data-topic-label="Все" aria-pressed="true" aria-controls="entries">Все<\/button>/);
  assert.doesNotMatch(home, /data-topic-count/);
  const older = JSON.parse(await read(topicPath(home, 'Z80')));
  assert.doesNotMatch(home, /Published entry 1/);
  assert.match(older.html, /Published entry 1/);
  assert.match(older.html, /Published entry 2/);
  assert.doesNotMatch(older.html, /Published entry [34]|Свежая запись/);
  assert.equal(older.nextPage, null);
  const previewTopicPath = topicPath(home, 'Expedition 33');
  const previewTopic = JSON.parse(await read(previewTopicPath));
  assert.match(previewTopic.html, /Читать дальше/);
  assert.match(previewTopic.html, /Черновик · не опубликован/);
  assert.match(previewTopic.html, /data-post-body="\/blog\/posts\//);
  assert.match(previewTopic.html, /example.com\/material/);
  assert.match(previewTopic.html, /youtu.be/);
  assert.doesNotMatch(previewTopic.html, /Continuation/);
  const testTopic = JSON.parse(await read(topicPath(home, 'Test')));
  assert.equal((testTopic.html.match(/<article /g) ?? []).length, 3);
  assert.match(testTopic.nextPage, /^\/blog\/entries\/topics\/\d+\/2\.json$/);
  const nextTopicPage = JSON.parse(await read(testTopic.nextPage.replace(/^\/blog\//, '')));
  assert.equal((nextTopicPage.html.match(/<article /g) ?? []).length, 2);
  assert.equal(nextTopicPage.nextPage, null);
  await write('dist/posts/stale-draft.html', 'Old draft');
  await write('dist/entries/999.json', '{}');

  build({ INCLUDE_DRAFTS: '', SITE_BASE_PATH: '', SITE_ORIGIN: 'https://example.com' });
  for (const file of ['index.html', 'archive.html', 'feed.xml']) {
    assert.doesNotMatch(await read(file), new RegExp(`${slug}|Expedition 33|Expedition33-JS`));
  }
  const normalHome = await read('index.html');
  assert.match(normalHome, /data-topic-label="Все" aria-pressed="true" aria-controls="entries">Все<\/button>/);
  const normalTopic = JSON.parse(await read(topicPath(normalHome, 'Test')));
  assert.doesNotMatch(normalTopic.html, new RegExp(slug));
  assert.match(normalTopic.nextPage, /^\/entries\/topics\/\d+\/2\.json$/);
  for (const file of await readdir(path.join(fixture, 'dist'), { recursive: true })) {
    if (/\.(html|json|xml)$/.test(file)) assert.doesNotMatch(await read(file), new RegExp(`${slug}|Expedition33-JS|Expedition 33|2999-01-01-future`));
  }
  for (const file of [`posts/${slug}.html`, `posts/${slug}.json`, `assets/posts/${slug}/images/diagram.svg`, 'posts/stale-draft.html', 'entries/999.json']) {
    assert.equal(await exists(file), false, `${file} must not survive a normal build`);
  }
  const published = await read('posts/2026-01-04-entry.html');
  assert.match(published, /Published entry 4/);
  assert.doesNotMatch(published, /Черновик · не опубликован/);
  } finally {
    assert.equal(path.dirname(path.resolve(fixture)), artifacts);
    assert.ok(path.basename(fixture).startsWith('build-test-'));
    await rm(fixture, { recursive: true, force: true });
  }
});
