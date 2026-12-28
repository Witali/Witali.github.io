import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,access,mkdir,mkdtemp,cp,rm,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));

test('builds both languages, excerpts and stable legacy links, then removes all preview-only output', async () => {
  const artifacts = path.resolve(root, 'artifacts');
  await mkdir(artifacts, { recursive: true });
  const fixture = await mkdtemp(path.join(artifacts, 'build-test-'));
  const read = file => {
    file = file.replaceAll('\\', '/');
    return readFile(path.join(fixture, 'dist', /^(assets|ru|en)\//.test(file) ? file : 'ru/' + file), 'utf8');
  };
  const exists = file => access(path.join(fixture, 'dist', file)).then(() => true, () => false);
  const slug = '2026-01-05-article';
  const write = async (file, content) => {
    await mkdir(path.dirname(path.join(fixture, file)), { recursive: true });
    await writeFile(path.join(fixture, file), content);
  };
  const build = (env, ...flags) => execFileSync(process.execPath, [path.join(fixture, 'scripts/build.mjs'), ...flags], {
    cwd: fixture, env: { ...process.env, GA4_MEASUREMENT_ID: '', GISCUS_CATEGORY_ID: '', REMARK42_URL: '', REMARK42_SITE: '', ...env }, stdio: 'pipe',
  });
  try {
  await write('package.json', '{"type":"module"}');
  for (const file of ['build.mjs', 'content.mjs', 'privacy.mjs', 'analytics.mjs', 'comments.mjs', 'tags.mjs', 'i18n.mjs']) {
    await mkdir(path.join(fixture, 'scripts'), { recursive: true });
    await cp(path.join(root, 'scripts', file), path.join(fixture, 'scripts', file));
  }
  const discussions = { repo: 'example/blog', repoId: 'R_Example', category: 'Announcements' };
  await write('site.config.json', JSON.stringify({ title: 'Test blog', author: 'Test', description: 'Test journal', url: 'https://example.com', github: 'https://github.com/Witali', basePath: '', timeZone: 'Europe/Budapest', discussions }));
  await write('content/public-sources.json', JSON.stringify({ repositories: ['example/blog', 'Witali/MicroMusic', 'Witali/Web-MIDI-Player', 'Witali/yoRadio'], bitbucketRepositories: [] }));
  await write('content/intro.md', '---\ntitle: Introduction\neyebrow: Journal\n---\nWelcome.');
  await write('content/en/intro.md', '---\ntitle: English introduction\neyebrow: Journal\n---\nWelcome.');
  await write('content/privacy.md', '# Privacy');
  await write('content/en/privacy.md', '# Privacy');
  await write('content/en/site.json', '{}');
  await write('content/en/labels.json', '{}');
  await write('content/en/projects.json', '{}');
  await mkdir(path.join(fixture, 'content/projects'), { recursive: true });
  await write('assets/styles.css', "@import url('./palette.css');body{margin:0}");
  await write('assets/palette.css', ':root{--paper:#f8f7f3}');
  await write('assets/giscus-theme.css', "@import url('./palette.css');");
  await write('assets/comments.js', '// Comment loader fixture');
  for (let day = 1; day <= 4; day++) {
    await write(`content/posts/2026-01-0${day}-entry.md`, `---\ntitle: Entry ${day}\ndate: '2026-01-0${day}'\ntags: [Test, ${day <= 2 ? 'Z80' : 'Intel 8080'}]\n---\nPublished entry ${day}.`);
    await write(`content/en/posts/2026-01-0${day}-entry.md`, `---\ntitle: English entry ${day}\n---\nEnglish published entry ${day}.`);
  }
  await write('content/posts/2999-01-01-future.md', "---\ntitle: Future entry\ndate: '2999-01-01'\ntags: [Z80, Future]\n---\nFuture entry.");
  await write(`drafts/${slug}/index.md`, "---\ntitle: Test article\ndate: '2026-01-05'\nformat: article\ndraft: true\ntags: [Test]\nsources:\n  - label: Material\n    url: https://example.com/material\nvideos:\n  - label: Video\n    url: https://youtu.be/abcdefghijk\n    published: '2026-01-05'\n---\nIntroduction.\n\n<!-- more -->\n\n## Continuation\n\n" + 'Details. '.repeat(20) + '\n\n[![Diagram](images/diagram.svg)](images/diagram.svg)');
  await write(`drafts/${slug}/images/diagram.svg`, '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>');
  await write(`content/en/posts/${slug}.md`, '---\ntitle: English article\n---\nEnglish introduction.\n\n<!-- more -->\n\n## English continuation\n\n' + 'Details. '.repeat(20));
  // This alias belongs only to the explicit draft preview.
  const draftPath = `drafts/${slug}/index.md`;
  await write(`drafts/${slug}/images/icon.svg`, '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"/>');
  await write(draftPath, (await readFile(path.join(fixture, draftPath), 'utf8'))
    .replace('tags: [Test]', 'tags: [Test, Expedition33-JS]')
    .replace('label: Material', 'label: Material\n    icon: images/icon.svg')
    .replace('Introduction.', 'Introduction. [![](images/icon.svg)](https://example.com/)'));
  build({ INCLUDE_DRAFTS: '1', SITE_BASE_PATH: '/blog', SITE_ORIGIN: 'https://example.com', GISCUS_CATEGORY_ID: 'DIC_Example' });
  const home = await read('index.html');
  const archive = await read('archive.html');
  const article = await read(`posts/${slug}.html`);
  const feed = await read('feed.xml');
  assert.doesNotMatch(article + feed, /giscus|remark42|#comments|comments\.js/i);
  assert.match(home, /href="\/blog\/ru\/posts\/2026-01-04-entry\.html#comments"/);
  assert.doesNotMatch(home, /article\.html#comments|comments\.js|data-term/);
  assert.match(await read('privacy.html'), /id="comments-privacy"/);
  for (const language of ['ru', 'en']) {
    const page = await read(`${language}/posts/2026-01-04-entry.html`);
    assert.match(page, /data-repo="example\/blog" data-repo-id="R_Example"/);
    assert.match(page, /data-category="Announcements" data-category-id="DIC_Example" data-term="post-2026-01-04-entry"/);
    assert.ok(page.includes(`name="giscus:backlink" content="https://example.com/blog/${language}/posts/2026-01-04-entry.html"`));
    assert.match(page, /src="\/blog\/assets\/comments\.js\?v=[a-f0-9]{12}"/);
    assert.match(page, /href="https:\/\/github\.com\/example\/blog\/discussions\?discussions_q=/);
    assert.doesNotMatch(page, /giscus\.app|analytics-settings|role="tab|remark42/i);
    assert.match(page, language === 'en' ? /Show comments/ : /Показать комментарии/);
  }
  assert.match(home, new RegExp(`href="/blog/ru/posts/${slug}\\.html"`));
  assert.match(home, /Читать дальше/);
  assert.match(home, new RegExp(`data-post-body="/blog/ru/posts/${slug}\\.json"`));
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
  assert.match(article, new RegExp(`rel="canonical" href="https://example.com/blog/ru/posts/${slug}\\.html"`));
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
  assert.match(feed, /<id>https:\/\/example.com\/blog\/<\/id>/);
  assert.match(feed, new RegExp(`<link href="https://example.com/blog/ru/posts/${slug}\\.html"`));
  assert.doesNotMatch(feed, /Continuation/);
  const englishArticle = await read(`en/posts/${slug}.html`);
  for (const html of [home, archive, article, englishArticle]) {
    assert.ok(html.includes(`href="https://example.com/material"><img class="project-link-icon" src="/blog/assets/posts/${slug}/images/icon.svg"`));
  }
  assert.ok(article.includes(`href="https://example.com/"><img class="project-link-icon" src="/blog/assets/posts/${slug}/images/icon.svg"`));
  assert.equal(await exists(`assets/posts/${slug}/images/icon.svg`), true);
  assert.match(englishArticle, /<html lang="en">/);
  assert.match(englishArticle, /English continuation/);
  assert.match(englishArticle, /Draft · unpublished/);
  assert.match(englishArticle, /href="\/blog\/ru\/posts\//);
  assert.match(englishArticle, /name="robots" content="noindex,nofollow"/);
  assert.match(englishArticle, /href="https:\/\/example.com\/material"/);
  const englishPreview = await read('en/index.html');
  assert.match(englishPreview, /Read more/);
  assert.doesNotMatch(englishPreview, /English continuation/);
  const lazyPage = JSON.parse(await read('entries/2.json'));
  assert.match(lazyPage.html, /href="\/blog\/ru\/posts\/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.html"/);
  const topicPath = (html, label) => {
    const control = html.match(new RegExp(`<button[^>]*data-topic-label="${label}"[^>]*>`))?.[0];
    assert.ok(control, `Missing topic ${label}`);
    return control.match(/data-topic-page="([^"]+)"/)[1].replace(/^\/blog\//, '').replace(/^\//, '');
  };
  assert.match(home, /<aside class="sidebar"[^>]*>\s*<div class="sidebar-note sidebar-extra">[\s\S]*?<\/div>\s*<div class="topic-filter"/);
  assert.match(home, /data-topic-label="Все" aria-pressed="true" aria-controls="entries">Все<\/button>/);
  assert.doesNotMatch(home, /data-topic-count/);
  const older = JSON.parse(await read(topicPath(home, 'Z80')));
  assert.match(older.html, /entry\.html#comments/);
  assert.match(lazyPage.html, /entry\.html#comments/);
  assert.doesNotMatch(home, /Published entry 1/);
  assert.match(older.html, /Published entry 1/);
  assert.match(older.html, /Published entry 2/);
  assert.doesNotMatch(older.html, /Published entry [34]|Свежая запись/);
  assert.equal(older.nextPage, null);
  const previewTopicPath = topicPath(home, 'Expedition 33');
  const previewTopic = JSON.parse(await read(previewTopicPath));
  assert.match(previewTopic.html, /Читать дальше/);
  assert.match(previewTopic.html, /Черновик · не опубликован/);
  assert.match(previewTopic.html, /data-post-body="\/blog\/ru\/posts\//);
  assert.match(previewTopic.html, /example.com\/material/);
  assert.match(previewTopic.html, /youtu.be/);
  assert.doesNotMatch(previewTopic.html, /Continuation/);
  const testTopic = JSON.parse(await read(topicPath(home, 'Test')));
  assert.equal((testTopic.html.match(/<article /g) ?? []).length, 3);
  assert.match(testTopic.nextPage, /^\/blog\/ru\/entries\/topics\/\d+\/2\.json$/);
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
  assert.match(normalTopic.nextPage, /^\/ru\/entries\/topics\/\d+\/2\.json$/);
  for (const file of await readdir(path.join(fixture, 'dist'), { recursive: true })) {
    if (/\.(html|json|xml)$/.test(file)) assert.doesNotMatch(await read(file), new RegExp(`${slug}|Expedition33-JS|Expedition 33|2999-01-01-future`));
  }
  for (const file of [`posts/${slug}.html`, `posts/${slug}.json`, `assets/posts/${slug}/images/diagram.svg`, 'posts/stale-draft.html', 'entries/999.json']) {
    assert.equal(await exists(file), false, `${file} must not survive a normal build`);
  }
  const published = await read('posts/2026-01-04-entry.html');
  assert.doesNotMatch(published + normalHome + await read('privacy.html'), /giscus|remark42|#comments|comments\.js/i);
  assert.match(published, /Published entry 4/);
  assert.doesNotMatch(published, /Черновик · не опубликован/);
  const landing = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  assert.match(landing, /location\.replace\("\/en\/"\+/);
  assert.match(landing, /location.search\+location.hash/);
  const englishHome = await read('en/index.html');
  assert.match(englishHome, /English published entry 4/);
  assert.match(englishHome, /data-topic-label="All"/);
  assert.match(englishHome, /hreflang="ru" href="https:\/\/example.com\/ru\/"/);
  assert.match(englishHome, /href="\/en\/posts\/2026-01-04-entry.html"/);
  assert.match(await read('en/feed.xml'), /<id>https:\/\/example.com\/en\/archive.html#post-/);
  const legacy = await readFile(path.join(fixture, 'dist/posts/2026-01-04-entry.html'), 'utf8');
  assert.match(legacy, /\/ru\/posts\/2026-01-04-entry.html/);
  assert.match(await read('en/posts/2026-01-04-entry.html'), /href="\/ru\/posts\/2026-01-04-entry.html" lang="ru"/);
  build({ INCLUDE_DRAFTS: '1', GISCUS_CATEGORY_ID: 'DIC_Example' }, '--preview-comments');
  const preview = await read('en/posts/2026-01-04-entry.html');
  assert.match(preview, /data-category-id=""/);
  assert.match(preview, /role="tablist"/);
  assert.match(preview, /data-host=""/);
  assert.doesNotMatch(preview, /DIC_Example|discussions_q|giscus\.app/);
  for (const language of ['ru', 'en']) {
    const draftPreview = await read(`${language}/posts/${slug}.html`);
    assert.match(draftPreview, /id="comments"/);
    assert.ok(draftPreview.includes(`data-term="post-${slug}"`));
    assert.match(draftPreview, /data-category-id=""/);
    assert.match(draftPreview, /data-host=""/);
    assert.doesNotMatch(draftPreview, /DIC_Example|discussions_q|giscus\.app/);
    assert.ok((await read(`${language}/index.html`)).includes(`${slug}.html#comments`));
    assert.doesNotMatch(await read(`${language}/feed.xml`), /giscus|remark42|#comments|comments\.js/i);
  }

  const site = JSON.parse(await readFile(path.join(fixture, 'site.config.json'), 'utf8'));
  for (const [github, remark42] of [[true, true], [true, false], [false, true], [false, false]]) {
    await write('site.config.json', JSON.stringify({ ...site, comments: { github, remark42 } }));
    build({ INCLUDE_DRAFTS: '1', SITE_BASE_PATH: '/blog', SITE_ORIGIN: 'https://example.com',
      GISCUS_CATEGORY_ID: 'DIC_Example', REMARK42_URL: 'https://comments.example.org/', REMARK42_SITE: 'posts' });
    for (const lang of ['ru', 'en']) {
      const page = await read(`${lang}/posts/2026-01-04-entry.html`);
      const privacy = await read(`${lang}/privacy.html`);
      const index = await read(`${lang}/index.html`);
      const count = Number(github) + Number(remark42);
      assert.equal(page.includes('role="tablist"'), count === 2);
      assert.equal((page.match(/role="tab"/g) ?? []).length, count === 2 ? 2 : 0);
      assert.equal((page.match(/role="tabpanel"/g) ?? []).length, count === 2 ? 2 : 0);
      assert.equal((page.match(/data-provider=/g) ?? []).length, count);
      assert.equal(page.includes('giscus:backlink'), github);
      assert.equal(page.includes('data-term="post-2026-01-04-entry"'), github);
      assert.equal(page.includes('data-thread="https://example.com/blog/en/posts/2026-01-04-entry.html"'), remark42);
      assert.equal(page.includes('data-host="https://comments.example.org" data-site="posts"'), remark42);
      assert.equal(page.includes('comments.js'), count > 0);
      assert.equal(index.includes('entry.html#comments'), count > 0);
      assert.equal(privacy.includes('giscus'), github);
      assert.equal(privacy.includes('Remark42'), remark42);
      assert.doesNotMatch(await read(`${lang}/posts/${slug}.html`) + await read(`${lang}/feed.xml`), /giscus|remark42|#comments|comments\.js/i);
      if (count === 2) {
        assert.match(page, /aria-controls="panel-github"[^>]*>GitHub Discussions<\/button>/);
        assert.match(page, /aria-controls="panel-remark42"[^>]*>Remark42<\/button>/);
      } else {
        assert.doesNotMatch(page, /class="comments-tabs"|aria-labelledby="tab-|class="comments-panel"[^>]* hidden/);
      }
    }
  }
  // A palette-only edit must also invalidate the embed loader, theme and import.
  await write('site.config.json', JSON.stringify({ ...site, comments: { github: true, remark42: false } }));
  const themeEnv = { SITE_BASE_PATH: '/blog', GISCUS_CATEGORY_ID: 'DIC_Example' };
  build(themeEnv);
  const beforeTheme = await read('posts/2026-01-04-entry.html');
  await write('assets/palette.css', ':root{--paper:#f6f5f0}');
  build(themeEnv);
  const afterTheme = await read('posts/2026-01-04-entry.html');
  const version = afterTheme.match(/comments\.js\?v=([a-f0-9]{12})/)[1];
  assert.notEqual(beforeTheme.match(/comments\.js\?v=([a-f0-9]{12})/)[1], version);
  assert.ok(afterTheme.includes(`styles.css?v=${version}`));
  for (const file of ['styles.css', 'giscus-theme.css']) {
    assert.ok((await read(`assets/${file}`)).includes(`palette.css?v=${version}`));
  }
  } finally {
    assert.equal(path.dirname(path.resolve(fixture)), artifacts);
    assert.ok(path.basename(fixture).startsWith('build-test-'));
    await rm(fixture, { recursive: true, force: true });
  }
});
