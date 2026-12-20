import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';

// Raw HTML stays disabled; Markdown links also use markdown-it's URL validation.
export const markdown = new MarkdownIt({ html: false, typographer: true });
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function localDay(now = new Date(), timeZone = 'Europe/Budapest') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  return ['year', 'month', 'day'].map((name) => parts.find((part) => part.type === name).value).join('-');
}

function youtubeVideoId(value) {
  const url = new URL(value);
  if (url.hostname === 'youtu.be') return url.pathname.slice(1).split('/')[0];
  if (!['youtube.com', 'www.youtube.com'].includes(url.hostname)) return null;
  if (url.pathname === '/watch') return url.searchParams.get('v');
  return /^\/(?:shorts|embed|live)\/([\w-]{11})(?:\/|$)/.exec(url.pathname)?.[1];
}

function links(value, filename, { youtube = false } = {}) {
  if (value == null) return [];
  if (!Array.isArray(value) || value.some((link) => {
    try {
      const url = new URL(link.url);
      return typeof link.label !== 'string' || !link.label.trim() || url.protocol !== 'https:' ||
        (youtube && !/^[\w-]{11}$/.test(youtubeVideoId(link.url) ?? ''));
    } catch { return true; }
  })) throw new Error(`${filename}: links need a label and a valid ${youtube ? 'YouTube' : 'HTTPS'} URL`);
  return value;
}

function plainText(tokens) {
  return tokens.filter((token) => token.type === 'inline').map((token) =>
    (token.children ?? []).map((child) => child.type === 'softbreak' ? ' ' :
      ['text', 'code_inline'].includes(child.type) ? child.content : '').join('')
  ).join(' ');
}

function blocks(tokens) {
  const result = [];
  for (let start = 0; start < tokens.length;) {
    let end = start + 1;
    if (tokens[start].nesting === 1) {
      while (end < tokens.length && !(tokens[end].nesting === -1 && tokens[end].level === tokens[start].level)) end++;
      end++;
    }
    result.push(tokens.slice(start, end));
    start = end;
  }
  return result;
}

function automaticExcerpt(tokens) {
  const groups = blocks(tokens);
  if (plainText(tokens).length <= 1100 && groups.length <= 8) return tokens;
  const excerpt = [];
  let paragraphs = 0;
  for (const group of groups) {
    if (paragraphs && (group[0].type === 'heading_open' || group[0].type === 'hr' ||
      plainText([...excerpt, ...group]).length > 900)) break;
    excerpt.push(...group);
    if (group[0].type === 'paragraph_open' && plainText(group).trim()) paragraphs++;
    if (paragraphs === 2) break;
  }
  return excerpt.length < tokens.length ? excerpt : tokens;
}

export function parsePost(source, filename, { mediaPath } = {}) {
  const { data, content } = matter(source);
  const match = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/.exec(filename);
  if (!match) throw new Error(`Invalid post filename: ${filename}`);
  const date = String(data.date ?? match[1]);
  const parsedDate = new Date(`${date}T12:00:00Z`);
  if (date !== match[1] || Number.isNaN(parsedDate.valueOf()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new Error(`${filename}: date must be valid and match the filename`);
  }
  if (typeof data.title !== 'string' || !data.title.trim()) throw new Error(`${filename}: title is required`);
  if (!Array.isArray(data.tags) || !data.tags.length || data.tags.some((tag) => typeof tag !== 'string')) {
    throw new Error(`${filename}: tags must be a nonempty string array`);
  }
  if (data.draft != null && typeof data.draft !== 'boolean') {
    throw new Error(`${filename}: draft must be true or false`);
  }
  const format = data.format ?? 'daily';
  if (!['daily', 'article'].includes(format)) throw new Error(`${filename}: format must be daily or article`);
  if (data.description != null && typeof data.description !== 'string') throw new Error(`${filename}: description must be a string`);
  const environment = {};
  let tokens = markdown.parse(content, environment);
  const cuts = tokens.flatMap((token, index) => token.type === 'paragraph_open' && token.level === 0 &&
    tokens[index + 1]?.type === 'inline' && /^<!--\s*more\s*-->$/i.test(tokens[index + 1].content.trim()) ? [index] : []);
  if (cuts.length > 1) throw new Error(`${filename}: use only one <!-- more --> marker`);
  let excerptTokens;
  if (cuts.length) {
    const cut = cuts[0];
    excerptTokens = tokens.slice(0, cut);
    const rest = tokens.slice(cut + 3);
    if (!plainText(excerptTokens).trim() || !rest.length) throw new Error(`${filename}: the cut needs an introduction and a continuation`);
    tokens = [...excerptTokens, ...rest];
  } else excerptTokens = automaticExcerpt(tokens);
  let localImages = false;
  function rewriteMedia(items) {
    for (const token of items) {
      for (const attribute of ['src', 'href']) {
        const value = token.attrGet(attribute);
        if (!value?.startsWith('images/')) continue;
        if (!mediaPath || !/^images\/(?:[\p{L}\p{N}_-]+\/)*[\p{L}\p{N}_.-]+\.(?:svg|png|jpe?g|webp|gif|avif)$/iu.test(value)) {
          throw new Error(`${filename}: local images need a post folder and a safe images/ path`);
        }
        token.attrSet(attribute, `${mediaPath}${value}`);
        localImages = true;
      }
      if (token.children) rewriteMedia(token.children);
    }
  }
  rewriteMedia(tokens);
  const sources = links(data.sources, filename);
  for (const { icon } of sources) {
    if (icon == null) continue;
    if (!mediaPath || typeof icon !== 'string' || !/^images\/[a-z0-9-]+\.(?:svg|png|webp)$/.test(icon)) {
      throw new Error(`${filename}: source icons need a post folder and a local images/ path`);
    }
    localImages = true;
  }
  const text = plainText(tokens);
  const sentences = [...new Intl.Segmenter('ru', { granularity: 'sentence' }).segment(text)]
    .filter((item) => item.segment.trim()).length;
  if (!text.trim() || (format === 'daily' && sentences > 10)) throw new Error(`${filename}: use 1–10 sentences for daily posts (found ${sentences}); use format: article for a long article`);
  const videos = links(data.videos, filename, { youtube: true });
  for (const video of videos) {
    if (video.published !== date) throw new Error(`${filename}: video publication date must match the post date`);
  }
  return {
    title: data.title.trim(), date, draft: data.draft === true, format, description: data.description?.trim(),
    tags: [...new Set(data.tags)], sources, mediaPath,
    videos,
    id: `post-${match[1]}-${match[2]}`, path: `/posts/${match[1]}-${match[2]}.html`, filename, text, sentences, localImages,
    excerptText: plainText(excerptTokens), hasMore: excerptTokens.length < tokens.length,
    html: markdown.renderer.render(tokens, markdown.options, environment),
    excerptHtml: markdown.renderer.render(excerptTokens, markdown.options, environment),
  };
}

export async function loadProjects(directory) {
  const files = (await readdir(directory)).filter((file) => file.endsWith('.md'));
  const projects = await Promise.all(files.map(async (file) => {
    const { data, content } = matter(await readFile(path.join(directory, file), 'utf8'));
    if (!data.title || !data.category || !Number.isInteger(data.order) || !content.trim()) throw new Error(`${file}: project title, category, order and description are required`);
    if (data.icon && !/^project-icons\/[a-z0-9-]+\.(svg|png|webp)$/.test(data.icon)) throw new Error(`${file}: use a local project icon`);
    return { ...data, id: file.replace(/\.md$/, ''), html: markdown.render(content),
      links: links(data.links, file), videos: links(data.videos, file, { youtube: true }) };
  }));
  return projects.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

export async function loadPosts(directory, { now = new Date(), timeZone, includeDrafts = false, draftDirectory } = {}) {
  const today = localDay(now, timeZone);
  async function readPosts(from) {
    const entries = await readdir(from, { withFileTypes: true });
    return Promise.all(entries.filter((entry) => entry.isFile() && entry.name.endsWith('.md') ||
      entry.isDirectory() && /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(entry.name)).map(async (entry) => {
      const folder = entry.isDirectory();
      const filename = folder ? `${entry.name}.md` : entry.name;
      const source = path.join(from, entry.name, ...(folder ? ['index.md'] : []));
      const post = parsePost(await readFile(source, 'utf8'), filename, {
        mediaPath: folder ? `/assets/posts/${entry.name}/` : undefined,
      });
      return { ...post, mediaDirectory: post.localImages ? path.join(from, entry.name, 'images') : undefined };
    }));
  }
  const posts = await readPosts(directory);
  if (includeDrafts && draftDirectory) {
    const drafts = await readPosts(draftDirectory);
    if (drafts.some((post) => !post.draft)) throw new Error('Posts in drafts/ must retain draft: true');
    posts.push(...drafts);
  }
  if (new Set(posts.map((post) => post.id)).size !== posts.length) throw new Error('Duplicate post filename');
  const linkedVideos = new Set();
  for (const post of posts) {
    for (const video of post.videos) {
      const id = youtubeVideoId(video.url);
      if (linkedVideos.has(id)) throw new Error(`${post.filename}: video is already linked in another post`);
      linkedVideos.add(id);
    }
  }
  return posts.filter((post) => post.date <= today && (includeDrafts || !post.draft)).sort((a, b) => b.date.localeCompare(a.date) || a.filename.localeCompare(b.filename));
}
