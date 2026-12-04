import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { escapeHtml as e, loadPosts, loadProjects, markdown } from './content.mjs';
import { verifyPublicSources } from './privacy.mjs';
import { analyticsId, analyticsScript, analyticsConsent } from './analytics.mjs';
import { commonTopics } from './tags.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const includeDrafts = process.env.INCLUDE_DRAFTS === '1';
await verifyPublicSources(root, { includeDrafts });
const config = JSON.parse(await readFile(path.join(root, 'site.config.json'), 'utf8'));
const posts = await loadPosts(path.join(root, 'content/posts'), {
  timeZone: config.timeZone,
  includeDrafts, draftDirectory: path.join(root, 'drafts'),
});
const topics = commonTopics(posts);
const intro = matter(await readFile(path.join(root, 'content/intro.md'), 'utf8'));
const projects = await loadProjects(path.join(root, 'content/projects'));
const basePath = (process.env.SITE_BASE_PATH ?? config.basePath).replace(/\/$/, '');
if (basePath && !/^\/[a-zA-Z0-9_/-]+$/.test(basePath)) throw new Error('SITE_BASE_PATH must be empty or an absolute URL path');
const asset = (file) => `${basePath}/assets/${file}`;
const normalizeLink = (url) => url.replace(/\/$/, '');
const projectIcons = new Map(projects.flatMap((project) => project.icon ? project.links.map((link) => [normalizeLink(link.url), project.icon]) : []));
const iconFilenames = new Set([...projectIcons.values()].map((file) => path.posix.basename(file)));
const linkIcon = (url) => projectIcons.has(normalizeLink(url)) ? `<img class="project-link-icon" src="${e(asset(projectIcons.get(normalizeLink(url))))}" width="18" height="18" alt="" loading="lazy">` : '';
const siteUrl = `${(process.env.SITE_ORIGIN || config.url).replace(/\/$/, '')}${basePath}/`;
const measurementId = analyticsId(process.env.GA4_MEASUREMENT_ID);
const dateLabel = (date, options) => new Intl.DateTimeFormat('ru', { timeZone: 'UTC', ...options }).format(new Date(`${date}T12:00:00Z`));
const monthLabel = (date) => dateLabel(date, { month: 'long', year: 'numeric' }).replace(' г.', '');
const codeIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const videoLinks = (videos) => videos.length ? `<div class="video-links">${videos.map((video) => `<a class="video-link" href="${e(video.url)}"><span class="play-icon" aria-hidden="true">▶</span><span>${e(video.label)}</span><span aria-hidden="true">↗</span></a>`).join('')}</div>` : '';
const postHref = (post) => `${basePath}${post.path}`;
const postUrl = (post) => new URL(post.path.slice(1), siteUrl).href;
const postMarkup = (html) => html.replaceAll('src="/assets/', `src="${basePath}/assets/`)
  .replaceAll('href="/assets/', `href="${basePath}/assets/`)
  .replace(/<img src="([^"]+)"([^>]*)>/g, (tag, src, attributes) =>
    src.startsWith(`${basePath}/assets/`) && iconFilenames.has(path.posix.basename(src)) ?
      `<img class="project-link-icon" src="${src}"${attributes}>` : tag);
const feedMarkup = (post) => postMarkup(post.hasMore ? post.excerptHtml : post.html)
  .replace(/\b(src|href)="([^"]+)"/g, (attribute, name, url) => url.startsWith(`${basePath}/assets/`) ?
    `${name}="${siteUrl}assets/${url.slice(`${basePath}/assets/`.length)}"` : attribute) +
  (post.hasMore ? `<p><a href="${e(postUrl(post))}">Читать дальше →</a></p>` : '');

function renderPost(post, index, { full = false, catalog = posts } = {}) {
  const month = !full && index > 0 && catalog[index - 1].date.slice(0, 7) !== post.date.slice(0, 7) ? `<p class="month-label month-break">${monthLabel(post.date)}</p>` : '';
  const truncated = !full && post.hasMore;
  const postHtml = postMarkup(truncated ? post.excerptHtml : post.html);
  const tags = post.tags.map((tag) => `<span class="tag">${e(tag)}</span>`).join('');
  const sources = post.sources.length ? `<div class="sources"><span>${post.format === 'article' ? 'Материалы' : 'Проекты в записи'}</span>${post.sources.map((source) => `<a href="${e(source.url)}">${linkIcon(source.url)}${e(source.label)} <span aria-hidden="true">↗</span></a>`).join('')}</div>` : '';
  const footer = post.videos.length || post.sources.length ? `<footer class="entry-footer">${videoLinks(post.videos)}${sources}</footer>` : '';
  const heading = full ? `<h1>${e(post.title)}</h1>` : `<h3><a href="${postHref(post)}">${e(post.title)}</a></h3>`;
  return `${month}<article class="entry${full ? ' entry-full' : ''}" id="${post.id}" data-tags="${e(post.tags.join('|'))}">
    <div class="entry-date"><time datetime="${post.date}" aria-label="${e(dateLabel(post.date, { day: 'numeric', month: 'long', year: 'numeric' }))}"><span class="day">${dateLabel(post.date, { day: '2-digit' })}</span><span>${dateLabel(post.date, { month: 'short' }).replace('.', '')}</span></time><span class="weekday">${dateLabel(post.date, { weekday: 'short' })}</span></div>
    <div class="entry-content"><div class="entry-meta">${tags}${post.draft ? '<span class="latest">Черновик · не опубликован</span>' : post === posts[0] ? '<span class="latest">Свежая запись</span>' : ''}</div>
    ${heading}<div class="prose" id="${post.id}-body">${postHtml}</div>${truncated ? `<a class="read-more" href="${postHref(post)}" data-post-body="${basePath}/posts/${post.filename.replace(/\.md$/, '')}.json" aria-controls="${post.id}-body" aria-expanded="false" aria-label="${e(`Читать дальше: ${post.title}`)}">Читать дальше <span aria-hidden="true">↓</span></a><p class="post-load-status" role="status" hidden></p>` : ''}${footer}</div>
  </article>`;
}

function renderProject(project, index) {
  return `<article class="project-card" id="project-${e(project.id)}"><div class="project-card-top"><span class="project-number">${String(index + 1).padStart(2, '0')}</span><span>${e(project.category)}</span></div><h3>${e(project.title)}</h3><div class="prose">${project.html}</div><div class="project-links">${project.links.map((link) => `<a href="${e(link.url)}">${linkIcon(link.url)}${e(link.label)} <span aria-hidden="true">↗</span></a>`).join('')}</div>${videoLinks(project.videos)}</article>`;
}

function renderProjects() {
  const current = projects.filter((project) => project.group !== 'bitbucket');
  const bitbucket = projects.filter((project) => project.group === 'bitbucket');
  const count = projects.length;
  const noun = count % 10 === 1 && count % 100 !== 11 ? 'проект' : [2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100) ? 'проекта' : 'проектов';
  return `<section class="project-section" id="projects" aria-labelledby="projects-title"><div class="journal-heading"><div><p class="eyebrow">Публичные репозитории и разработки</p><h1 id="projects-title">Мои проекты<span class="heading-dot">.</span></h1></div><span class="project-total">${count} ${noun}</span></div><p class="section-description">Мои публичные проекты: маленькие процессоры, музыка, эмуляторы, аналоговое железо и веб-приложения.</p><div class="project-grid">${current.map(renderProject).join('\n')}</div>${bitbucket.length ? `<h2 class="project-group-title" id="bitbucket-projects">Ещё проекты на Bitbucket</h2><div class="project-grid">${bitbucket.map((project, index) => renderProject(project, current.length + index)).join('\n')}</div>` : ''}</section>`;
}

function renderPage(view = 'home', post) {
const archive = view === 'archive';
const projectsOnly = view === 'projects';
const privacyOnly = view === 'privacy';
const postOnly = view === 'post';
const compact = projectsOnly || privacyOnly || postOnly;
const pageUrl = postOnly ? postUrl(post) : compact ? `${siteUrl}${view}.html` : archive ? `${siteUrl}archive.html` : siteUrl;
const title = postOnly ? `${post.title} — ${config.title}` : projectsOnly ? `${config.title} — проекты` : privacyOnly ? `${config.title} — конфиденциальность` : `${config.title} — дневник разработки`;
const description = postOnly ? post.description || post.excerptText.replace(/\s+/g, ' ').slice(0, 200) : config.description;
return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}"><meta name="theme-color" content="#f8f7f3">
${postOnly && post.draft ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="canonical" href="${e(pageUrl)}"><link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/atom+xml" title="${e(config.title)}" href="${basePath}/feed.xml">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
<meta property="og:type" content="${postOnly ? 'article' : 'website'}"><meta property="og:locale" content="ru_RU"><meta property="og:url" content="${e(pageUrl)}">
<meta property="og:image" content="${e(new URL(asset('workbench-zx-spectrum.png'), siteUrl).href)}">
<link rel="stylesheet" href="${asset('styles.css')}">${compact ? '' : `<script src="${asset('journal.js')}" defer></script>`}
${analyticsScript(measurementId, basePath, siteUrl)}
</head><body id="top">
<a class="skip-link" href="${postOnly ? `#${post.id}` : privacyOnly ? '#privacy' : projectsOnly ? '#projects' : '#journal'}">${postOnly ? 'К статье' : privacyOnly ? 'К тексту' : projectsOnly ? 'К проектам' : 'К записям'}</a>
<header class="site-header wrap"><a class="brand" href="${compact ? `${basePath}/` : '#top'}"><span class="brand-icon">${codeIcon}</span>${e(config.title)}<span class="brand-dot">.</span></a>
<nav aria-label="Основная навигация"><a${compact ? '' : ' class="current"'} href="${compact ? `${basePath}/#journal` : '#journal'}">Дневник</a><a${projectsOnly ? ' class="current" aria-current="page"' : ''} href="${basePath}/projects.html">Проекты</a><a href="${compact ? `${basePath}/#about` : '#about'}">Об авторе</a><a class="github-link" href="${e(config.github)}">GitHub <span aria-hidden="true">↗</span></a></nav></header>
<main class="wrap${postOnly ? ' post-page' : compact ? ' projects-page' : ''}">
${postOnly ? `<a class="back-to-journal" href="${basePath}/archive.html#${post.id}">← Все записи</a>${renderPost(post, posts.indexOf(post), { full: true })}` : privacyOnly ? `<section class="privacy-page prose" id="privacy"><p class="eyebrow">О данных посетителей</p><h1>Конфиденциальность</h1>
<p>Google Analytics 4 помогает понять, какие страницы блога читают и как используют сайт.</p>
<h2>Ваш выбор</h2><p>Google Analytics загружается только после нажатия «Разрешить». Если вы отклоните сбор статистики, код Google Analytics не загружается. Изменить выбор можно кнопкой «Настройки аналитики» внизу страницы.</p>
<h2>Что попадает в статистику</h2><p>Посещения страниц, действия на сайте и технические сведения о браузере и устройстве обрабатываются Google. В адресе страницы, передаваемом счётчику, убраны параметры запроса и фрагмент после #; для источника перехода передаётся только адрес сайта. Рекламная персонализация и Google Signals отключены.</p>
<h2>Хранение в браузере</h2><p>Выбор сохраняется в этом браузере на 180 дней. После согласия Google Analytics может сохранять cookies с префиксом pogromist для распознавания посещений; срок их действия настроен на 180 дней. При отзыве согласия эти cookies удаляются и страница перезагружается без счётчика.</p>
<p>Подробнее: <a href="https://policies.google.com/technologies/partner-sites">как Google использует данные с сайтов, работающих с его сервисами</a>.</p></section>` : projectsOnly ? renderProjects() : `
<section class="intro" id="about" aria-labelledby="intro-title">
<div class="intro-copy"><p class="eyebrow"><span class="status-dot"></span>${e(intro.data.eyebrow)}</p><h1 id="intro-title">${e(intro.data.title)}</h1><div class="intro-text prose">${markdown.render(intro.content)}</div><a class="text-link" href="#journal">Что нового на верстаке <span aria-hidden="true">↓</span></a></div>
<figure class="hero"><img src="${asset('workbench-zx-spectrum.png')}" width="1672" height="941" alt="Мастерская в стиле ZX Spectrum: программист, чемодан электроники, кот и ретрокомпьютер" fetchpriority="high"><figcaption><span>Код. Паяльник. Ещё одна идея.</span><span>Личная территория экспериментов</span></figcaption></figure>
</section>
<section class="journal" id="journal" aria-labelledby="journal-title"><div class="journal-heading"><div><p class="eyebrow">Заметки с рабочего стола</p><h2 id="journal-title">Дневник разработки<span class="heading-dot">.</span></h2></div><a class="rss-link" href="${basePath}/feed.xml">RSS <span aria-hidden="true">↗</span></a></div>
<div class="topic-filter" id="topic-filter" hidden><p class="eyebrow" id="topics-label">По темам</p><div class="filters" role="group" aria-labelledby="topics-label"><button class="filter active" type="button" data-topic="" data-topic-label="Все" data-topic-count="${posts.length}" aria-pressed="true" aria-controls="entries">Все <span>${posts.length}</span></button>${topics.map((topic) => `<button class="filter" type="button" data-topic="${topic.id}" data-topic-label="${e(topic.label)}" data-topic-count="${topic.posts.length}" data-topic-page="${basePath}/entries/topics/${topic.id}/1.json" aria-pressed="false" aria-controls="entries">${e(topic.label)} <span>${topic.posts.length}</span></button>`).join('')}</div><p id="filter-status" role="status"></p></div>
<div class="journal-layout"><div class="feed">
<p class="month-label"><span id="feed-month">${posts.length ? monthLabel(posts[0].date) : 'Первые записи скоро появятся'}</span><span id="post-count" aria-live="polite">Всего записей: ${posts.length}</span></p>
<div id="entries" data-next-page="${!archive && posts.length > 3 ? `${basePath}/entries/2.json` : ''}">${(archive ? posts : posts.slice(0, 3)).map(renderPost).join('\n')}</div>
<div class="load-more"><button id="load-more" type="button" hidden>Показать ещё записи <span aria-hidden="true">↓</span></button><p id="load-status" role="status"></p>${!archive && posts.length > 3 ? `<a class="archive-link" href="${basePath}/archive.html#journal">Все записи в архиве ↗</a>` : ''}</div>
<p class="feed-end" ${!archive && posts.length > 3 ? 'hidden' : ''}><span></span>Пока всё. Продолжение — на верстаке.<span></span></p></div>
<aside class="sidebar" aria-label="О дневнике"><div class="sidebar-note"><span class="small-code">${codeIcon}</span><h3>Впихнуть невпихуемое</h3><p>Музыка на крошечном AVR, звук на Z80 и другие задачи, которые слишком интересны, чтобы их отложить.</p><span class="handwritten">Проверяю на практике.</span></div>
<div class="projects"><p class="eyebrow">На верстаке</p><a href="https://witali.github.io/MicroMusic/"><span>${linkIcon('https://witali.github.io/MicroMusic/')}MicroMusic<small>Музыка на маленьких процессорах</small></span>↗</a><a href="https://witali.github.io/Web-MIDI-Player/"><span>${linkIcon('https://witali.github.io/Web-MIDI-Player/')}Web MIDI Player<small>Синтезатор прямо в браузере</small></span>↗</a><a href="https://github.com/Witali/yoRadio"><span>yoRadio<small>Радио, экраны и ESP32</small></span>↗</a></div>
<a class="all-projects" href="${basePath}/projects.html">Все проекты <span aria-hidden="true">↗</span></a>
<p class="sidebar-caption">Коротко о сделанном.<br>Свежие записи — сверху.</p></aside></div></section>
`}
</main><footer class="site-footer wrap"><p>© ${posts[0]?.date.slice(0, 4) ?? new Date().getUTCFullYear()} ${e(config.author)} <span>·</span> ${e(config.title)}</p><div class="footer-links">${measurementId ? `<a href="${basePath}/privacy.html">Конфиденциальность</a><button type="button" id="analytics-settings" aria-controls="analytics-consent" aria-expanded="false">Настройки аналитики</button>` : ''}<a href="#top">Наверх ↑</a></div></footer>
${analyticsConsent(measurementId, basePath)}
</body></html>`;
}

const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>${e(config.title)}</title><subtitle>${e(config.description)}</subtitle><id>${e(siteUrl)}</id><link href="${e(siteUrl)}"/><link href="${e(siteUrl)}feed.xml" rel="self"/><updated>${posts[0]?.date ?? '2026-10-25'}T12:00:00Z</updated><author><name>${e(config.author)}</name></author>${posts.map((post) => `<entry><title>${e(post.title)}</title><id>${e(siteUrl)}archive.html#${post.id}</id><link href="${e(postUrl(post))}"/><updated>${post.date}T12:00:00Z</updated><content type="html">${e(feedMarkup(post))}</content></entry>`).join('')}</feed>`;

const output = path.join(root, 'dist');
// Only the fixed generated directory may be cleared, including old draft pages/media.
if (path.dirname(path.resolve(output)) !== path.resolve(root) || path.basename(output) !== 'dist') throw new Error('Unexpected build output');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true });
await writeFile(path.join(output, 'index.html'), renderPage());
await writeFile(path.join(output, 'archive.html'), renderPage('archive'));
await writeFile(path.join(output, 'projects.html'), renderPage('projects'));
await writeFile(path.join(output, 'privacy.html'), renderPage('privacy'));
await mkdir(path.join(output, 'posts'), { recursive: true });
async function copyImages(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    if (entry.isDirectory()) await copyImages(path.join(from, entry.name), path.join(to, entry.name));
    else if (entry.isFile() && /\.(?:svg|png|jpe?g|webp|gif|avif)$/i.test(entry.name)) await cp(path.join(from, entry.name), path.join(to, entry.name));
    else throw new Error('Post images/ may contain only image files and directories');
  }
}
for (const post of posts) {
  await writeFile(path.join(output, post.path), renderPage('post', post));
  if (post.hasMore) await writeFile(path.join(output, post.path.replace(/\.html$/, '.json')), JSON.stringify({ id: post.id, html: postMarkup(post.html) }));
  if (post.mediaDirectory) await copyImages(post.mediaDirectory, path.join(output, 'assets/posts', post.filename.replace(/\.md$/, ''), 'images'));
}
await mkdir(path.join(output, 'entries'), { recursive: true });
async function writePages(catalog, directory, first = 0) {
  await mkdir(path.join(output, directory), { recursive: true });
  for (let start = first; start < catalog.length; start += 3) {
    const page = start / 3 + 1;
    await writeFile(path.join(output, directory, `${page}.json`), JSON.stringify({
      html: catalog.slice(start, start + 3).map((post, index) => renderPost(post, start + index, { catalog })).join('\n'),
      month: monthLabel(catalog[start].date),
      nextPage: start + 3 < catalog.length ? `${basePath}/${directory}/${page + 1}.json` : null,
    }));
  }
}
await writePages(posts, 'entries', 3);
for (const topic of topics) await writePages(topic.posts, `entries/topics/${topic.id}`);
await writeFile(path.join(output, 'feed.xml'), feed);
await writeFile(path.join(output, '.nojekyll'), '');
console.log(`Built ${posts.length} posts → dist/ (${siteUrl})`);
