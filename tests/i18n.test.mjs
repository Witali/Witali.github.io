import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parsePost, loadPosts, loadProjects } from '../scripts/content.mjs';
import { readFile } from 'node:fs/promises';
import { translateProjects, englishLabel } from '../scripts/i18n.mjs';
import { commonTopics } from '../scripts/tags.mjs';
import { translatePosts } from '../scripts/i18n.mjs';

test('translations preserve publication metadata and cannot override visibility or source URLs', async () => {
  const artifacts = new URL('../artifacts/', import.meta.url);
  await mkdir(artifacts, { recursive: true });
  const directory = await mkdtemp(new URL('i18n-test-', artifacts));
  const name = '2026-01-01-example.md';
  const original = parsePost("---\ntitle: Оригинал\ndate: '2026-01-01'\ndraft: true\ntags: [Речь]\nsources:\n  - label: Материалы\n    url: https://example.com/source\n---\nВступление.", name);
  try {
    assert.deepEqual(await translatePosts([original], directory, {}), []);
    await assert.rejects(translatePosts([{ ...original, draft: false }], directory, {}), /Missing English translation/);
    await writeFile(path.join(directory, name), '---\ntitle: English title\n---\nEnglish text.');
    const [translated] = await translatePosts([original], directory, { Материалы: 'References' });
    assert.equal(translated.draft, true);
    assert.equal(translated.id, original.id);
    assert.equal(translated.date, original.date);
    assert.deepEqual(translated.tags, original.tags);
    assert.equal(translated.sources[0].url, original.sources[0].url);
    assert.equal(translated.sources[0].label, 'References');
    await writeFile(path.join(directory, name), '---\ntitle: English title\ndraft: false\n---\nEnglish text.');
    await assert.rejects(translatePosts([original], directory, {}), /may override only/);
  } finally {
    assert.equal(path.dirname(path.resolve(directory)), fileURLToPath(artifacts).replace(/[\\/]$/, ''));
    assert.ok(path.basename(directory).startsWith('i18n-test-'));
    await rm(directory, { recursive: true, force: true });
  }
});

test('the complete published catalog has English text and matching topics, assets and references', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const labels = JSON.parse(await readFile(path.join(root, 'content/en/labels.json'), 'utf8'));
  const originals = await loadPosts(path.join(root, 'content/posts'));
  const english = await translatePosts(originals, path.join(root, 'content/en/posts'), labels);
  assert.deepEqual(english.map(post => post.id), originals.map(post => post.id));
  assert.deepEqual(commonTopics(english).map(topic => topic.posts.map(post => post.id)), commonTopics(originals).map(topic => topic.posts.map(post => post.id)));
  for (const [index, post] of english.entries()) {
    assert.doesNotMatch(post.title + post.text + post.sources.map(link => link.label).join(' '), /[А-Яа-яЁё]/);
    assert.deepEqual(post.sources.map(link => link.url), originals[index].sources.map(link => link.url));
    assert.deepEqual(post.videos.map(video => [video.url, video.published]), originals[index].videos.map(video => [video.url, video.published]));
    for (const tag of post.tags) assert.doesNotMatch(englishLabel(tag, labels), /[А-Яа-яЁё]/);
  }
  const projects = await loadProjects(path.join(root, 'content/projects'));
  const translations = JSON.parse(await readFile(path.join(root, 'content/en/projects.json'), 'utf8'));
  for (const project of translateProjects(projects, translations, labels)) {
    assert.doesNotMatch(project.title + project.category + project.html, /[А-Яа-яЁё]/);
  }
});
