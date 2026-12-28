import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import matter from 'gray-matter';
import { escapeHtml as e, loadPosts, loadProjects, markdown } from './content.mjs';
import { verifyPublicSources } from './privacy.mjs';
import { analyticsId, analyticsScript, analyticsConsent } from './analytics.mjs';
import { commentsConfig, commentsLink, commentsPrivacy, commentsSection } from './comments.mjs';
import { commonTopics } from './tags.mjs';
import { translatePosts, translateProjects, englishLabel, ui } from './i18n.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const includeDrafts = process.env.INCLUDE_DRAFTS === '1';
const publicSources = await verifyPublicSources(root, { includeDrafts });
const originalConfig = JSON.parse(await readFile(path.join(root, 'site.config.json'), 'utf8'));
const originalPosts = await loadPosts(path.join(root, 'content/posts'), {
  timeZone: originalConfig.timeZone,
  includeDrafts, draftDirectory: path.join(root, 'drafts'),
});
const originalProjects = await loadProjects(path.join(root, 'content/projects'));
const labels = JSON.parse(await readFile(path.join(root, 'content/en/labels.json'), 'utf8'));
const projectTranslations = JSON.parse(await readFile(path.join(root, 'content/en/projects.json'), 'utf8'));
const englishPosts = await translatePosts(originalPosts, path.join(root, 'content/en/posts'), labels);
const englishProjects = translateProjects(originalProjects, projectTranslations, labels);
const deploymentBasePath = (process.env.SITE_BASE_PATH ?? originalConfig.basePath).replace(/\/$/, '');
if (deploymentBasePath && !/^\/[a-zA-Z0-9_/-]+$/.test(deploymentBasePath)) throw new Error('SITE_BASE_PATH must be empty or an absolute URL path');
const previewComments = process.argv.includes('--preview-comments');
const comments = commentsConfig(originalConfig, publicSources.repositories, process.env, previewComments);
const asset = (file) => `${deploymentBasePath}/assets/${file}`;
const themeAssets = ['styles.css', 'palette.css', 'giscus-theme.css', 'comments.js'];
const themeSources = new Map(await Promise.all(themeAssets.map(async file =>
  [file, await readFile(path.join(root, 'assets', file), 'utf8')])));
const themeVersion = createHash('sha256').update([...themeSources.values()].join('\0')).digest('hex').slice(0, 12);
const normalizeLink = (url) => url.replace(/\/$/, '');
const projectIcons = new Map(originalProjects.flatMap((project) => project.icon ? project.links.map((link) => [normalizeLink(link.url), project.icon]) : []));
const iconFilenames = new Set([...projectIcons.values()].map((file) => path.posix.basename(file)));
const sourceIconPaths = new Set(originalPosts.flatMap(post => post.sources
  .filter(source => source.icon).map(source => deploymentBasePath + post.mediaPath + source.icon)));
function linkIcon(url, localIcon) {
  const projectIcon = projectIcons.get(normalizeLink(url));
  const src = localIcon || (projectIcon && asset(projectIcon));
  return src ? `<img class="project-link-icon" src="${e(src)}" width="18" height="18" alt="" loading="lazy">` : '';
}
const outputRoot = path.join(root, 'dist');
if (path.dirname(path.resolve(outputRoot)) !== path.resolve(root) || path.basename(outputRoot) !== 'dist') throw new Error('Unexpected build output');
await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });
await cp(path.join(root, 'assets'), path.join(outputRoot, 'assets'), { recursive: true });
for (const file of ['styles.css', 'giscus-theme.css']) {
  await writeFile(path.join(outputRoot, 'assets', file), themeSources.get(file)
    .replace("url('./palette.css')", `url('./palette.css?v=${themeVersion}')`));
}
for (const locale of ['ru', 'en']) {
const t = ui(locale);
const config = locale === 'ru' ? originalConfig : { ...originalConfig, ...JSON.parse(await readFile(path.join(root, 'content/en/site.json'), 'utf8')) };
const posts = locale === 'ru' ? originalPosts : englishPosts;
const projects = locale === 'ru' ? originalProjects : englishProjects;
const intro = matter(await readFile(path.join(root, locale === 'ru' ? 'content/intro.md' : 'content/en/intro.md'), 'utf8'));
const topics = commonTopics(posts);
const privacyText = await readFile(path.join(root, locale === 'ru' ? 'content/privacy.md' : 'content/en/privacy.md'), 'utf8');
const label = value => locale === 'en' ? englishLabel(value, labels) : value;
const basePath = deploymentBasePath + '/' + locale;
const output = path.join(outputRoot, locale);
await mkdir(output, { recursive: true });
const siteUrl = `${(process.env.SITE_ORIGIN || config.url).replace(/\/$/, '')}${basePath}/`;
const measurementId = analyticsId(process.env.GA4_MEASUREMENT_ID);
const dateLabel = (date, options) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(new Date(`${date}T12:00:00Z`));
const monthLabel = (date) => dateLabel(date, { month: 'long', year: 'numeric' }).replace(' г.', '');
const codeIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const videoLinks = (videos) => videos.length ? `<div class="video-links">${videos.map((video) => `<a class="video-link" href="${e(video.url)}"><span class="play-icon" aria-hidden="true">▶</span><span>${e(video.label)}</span><span aria-hidden="true">↗</span></a>`).join('')}</div>` : '';
const postHref = (post) => `${basePath}${post.path}`;
const postUrl = (post) => new URL(post.path.slice(1), siteUrl).href;
const postMarkup = (html) => html.replaceAll('src="/assets/', `src="${deploymentBasePath}/assets/`)
  .replaceAll('href="/assets/', `href="${deploymentBasePath}/assets/`)
  .replace(/<img src="([^"]+)"([^>]*)>/g, (tag, src, attributes) =>
    sourceIconPaths.has(src) || (src.startsWith(`${deploymentBasePath}/assets/`) && iconFilenames.has(path.posix.basename(src))) ?
      `<img class="project-link-icon" src="${src}"${attributes}>` : tag);
const feedMarkup = (post) => postMarkup(post.hasMore ? post.excerptHtml : post.html)
  .replace(/\b(src|href)="([^"]+)"/g, (attribute, name, url) => url.startsWith(`${deploymentBasePath}/assets/`) ?
    `${name}="${new URL(deploymentBasePath + '/assets/', siteUrl).href}${url.slice(`${deploymentBasePath}/assets/`.length)}"` : attribute) +
  (post.hasMore ? `<p><a href="${e(postUrl(post))}">${t('Читать дальше')} →</a></p>` : '');

function renderPost(post, index, { full = false, catalog = posts } = {}) {
  const month = !full && index > 0 && catalog[index - 1].date.slice(0, 7) !== post.date.slice(0, 7) ? `<p class="month-label month-break">${monthLabel(post.date)}</p>` : '';
  const truncated = !full && post.hasMore;
  const postHtml = postMarkup(truncated ? post.excerptHtml : post.html);
  const tags = post.tags.map((tag) => `<span class="tag">${e(label(tag))}</span>`).join('');
  const sources = post.sources.length ? `<div class="sources"><span>${post.format === 'article' ? t('Материалы') : t('Проекты в записи')}</span>${post.sources.map((source) => {
    const icon = source.icon && deploymentBasePath + post.mediaPath + source.icon;
    return `<a href="${e(source.url)}">${linkIcon(source.url, icon)}${e(source.label)} <span aria-hidden="true">↗</span></a>`;
  }).join('')}</div>` : '';
  const footer = post.videos.length || post.sources.length ? `<footer class="entry-footer">${videoLinks(post.videos)}${sources}</footer>` : '';
  const discussion = comments && !full && (!post.draft || previewComments) ? commentsLink(postHref(post), t) : '';
  const heading = full ? `<h1>${e(post.title)}</h1>` : `<h3><a href="${postHref(post)}">${e(post.title)}</a></h3>`;
  return `${month}<article class="entry${full ? ' entry-full' : ''}" id="${post.id}" data-tags="${e(post.tags.join('|'))}">
    <div class="entry-date"><time datetime="${post.date}" aria-label="${e(dateLabel(post.date, { day: 'numeric', month: 'long', year: 'numeric' }))}"><span class="day">${dateLabel(post.date, { day: '2-digit' })}</span><span>${dateLabel(post.date, { month: 'short' }).replace('.', '')}</span></time><span class="weekday">${dateLabel(post.date, { weekday: 'short' })}</span></div>
    <div class="entry-content"><div class="entry-meta">${tags}${post.draft ? `<span class="latest">${t('Черновик · не опубликован')}</span>` : post === posts[0] ? `<span class="latest">${t('Свежая запись')}</span>` : ''}</div>
    ${heading}<div class="prose" id="${post.id}-body">${postHtml}</div>${truncated ? `<a class="read-more" href="${postHref(post)}" data-post-body="${basePath}/posts/${post.filename.replace(/\.md$/, '')}.json" aria-controls="${post.id}-body" aria-expanded="false" aria-label="${e(`${t('Читать дальше')}: ${post.title}`)}">${t('Читать дальше')} <span aria-hidden="true">↓</span></a><p class="post-load-status" role="status" hidden></p>` : ''}${footer}${discussion}</div>
  </article>`;
}

function renderProject(project, index) {
  return `<article class="project-card" id="project-${e(project.id)}"><div class="project-card-top"><span class="project-number">${String(index + 1).padStart(2, '0')}</span><span>${e(project.category)}</span></div><h3>${e(project.title)}</h3><div class="prose">${project.html}</div><div class="project-links">${project.links.map((link) => `<a href="${e(link.url)}">${linkIcon(link.url)}${e(link.label)} <span aria-hidden="true">↗</span></a>`).join('')}</div>${videoLinks(project.videos)}</article>`;
}

function renderProjects() {
  const current = projects.filter((project) => project.group !== 'bitbucket');
  const bitbucket = projects.filter((project) => project.group === 'bitbucket');
  const count = projects.length;
  const noun = locale === 'en' ? (count === 1 ? 'project' : 'projects') : count % 10 === 1 && count % 100 !== 11 ? 'проект' : [2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100) ? 'проекта' : 'проектов';
  return `<section class="project-section" id="projects" aria-labelledby="projects-title"><div class="journal-heading"><div><p class="eyebrow">${t('Публичные репозитории и разработки')}</p><h1 id="projects-title">${t('Мои проекты')}<span class="heading-dot">.</span></h1></div><span class="project-total">${count} ${noun}</span></div><p class="section-description">${t('Мои публичные проекты: маленькие процессоры, музыка, эмуляторы, аналоговое железо и веб-приложения.')}</p><div class="project-grid">${current.map(renderProject).join('\n')}</div>${bitbucket.length ? `<h2 class="project-group-title" id="bitbucket-projects">${t('Ещё проекты на Bitbucket')}</h2><div class="project-grid">${bitbucket.map((project, index) => renderProject(project, current.length + index)).join('\n')}</div>` : ''}</section>`;
}

function renderPage(view = 'home', post) {
const archive = view === 'archive';
const projectsOnly = view === 'projects';
const privacyOnly = view === 'privacy';
const postOnly = view === 'post';
const compact = projectsOnly || privacyOnly || postOnly;
const pageUrl = postOnly ? postUrl(post) : compact ? `${siteUrl}${view}.html` : archive ? `${siteUrl}archive.html` : siteUrl;
const relativePage = postOnly ? post.path.slice(1) : view === 'home' ? '' : view + '.html';
const otherLocale = locale === 'ru' ? 'en' : 'ru';
const counterpart = !postOnly || (otherLocale === 'en' ? englishPosts : originalPosts).some(item => item.id === post.id);
const alternateUrl = lang => `${(process.env.SITE_ORIGIN || config.url).replace(/\/$/, '')}${deploymentBasePath}/${lang}/${relativePage}`;
const discussion = postOnly && (!post.draft || previewComments) && comments ? commentsSection(comments, post.id, alternateUrl('en'), basePath, t) : '';
const title = postOnly ? `${post.title} — ${config.title}` : projectsOnly ? `${config.title} — ${t('проекты')}` : privacyOnly ? `${config.title} — ${t('конфиденциальность')}` : `${config.title} — ${t('дневник разработки')}`;
const description = postOnly ? post.description || post.excerptText.replace(/\s+/g, ' ').slice(0, 200) : config.description;
return `<!doctype html>
<html lang="${locale}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}"><meta name="theme-color" content="#f8f7f3">
${postOnly && post.draft ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="canonical" href="${e(pageUrl)}">${counterpart ? ['en', 'ru'].map(lang => `<link rel="alternate" hreflang="${lang}" href="${e(alternateUrl(lang))}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${e(alternateUrl('en'))}">` : ''}<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/atom+xml" title="${e(config.title)}" href="${basePath}/feed.xml">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
<meta property="og:type" content="${postOnly ? 'article' : 'website'}"><meta property="og:locale" content="${locale === 'ru' ? 'ru_RU' : 'en_US'}"><meta property="og:url" content="${e(pageUrl)}">
<meta property="og:image" content="${e(new URL(asset('workbench-zx-spectrum.png'), siteUrl).href)}">
<link rel="stylesheet" href="${asset('styles.css')}?v=${themeVersion}">${compact ? '' : `<script src="${asset('journal.js')}" defer></script>`}
${discussion && comments.github ? `<meta name="giscus:backlink" content="${e(pageUrl)}">` : ''}
${discussion ? `<script src="${asset('comments.js')}?v=${themeVersion}" defer></script>` : ''}
${analyticsScript(measurementId, deploymentBasePath, siteUrl)}
</head><body id="top">
<a class="skip-link" href="${postOnly ? `#${post.id}` : privacyOnly ? '#privacy' : projectsOnly ? '#projects' : '#journal'}">${postOnly ? t('К статье') : privacyOnly ? t('К тексту') : projectsOnly ? t('К проектам') : t('К записям')}</a>
<header class="site-header wrap"><a class="brand" href="${compact ? `${basePath}/` : '#top'}"><span class="brand-icon">${codeIcon}</span>${e(config.title)}<span class="brand-dot">.</span></a>
<nav aria-label="${t('Основная навигация')}"><a${compact ? '' : ' class="current"'} href="${compact ? `${basePath}/#journal` : '#journal'}">${t('Дневник')}</a><a${projectsOnly ? ' class="current" aria-current="page"' : ''} href="${basePath}/projects.html">${t('Проекты')}</a><a href="${compact ? `${basePath}/#about` : '#about'}">${t('Об авторе')}</a><a class="github-link" href="${e(config.github)}">GitHub <span aria-hidden="true">↗</span></a><span class="language-switch" role="group" aria-label="${locale === 'en' ? 'Language' : 'Язык'}">${['en', 'ru'].filter(lang => counterpart || lang === locale).map(lang => `<a href="${deploymentBasePath}/${lang}/${relativePage}" lang="${lang}" hreflang="${lang}"${lang === locale ? ' aria-current="page"' : ''}>${lang.toUpperCase()}</a>`).join('')}</span></nav></header>
<main class="wrap${postOnly ? ' post-page' : compact ? ' projects-page' : ''}">
${postOnly ? `<a class="back-to-journal" href="${basePath}/archive.html#${post.id}">← ${t('Все записи')}</a>${renderPost(post, posts.indexOf(post), { full: true })}${discussion}` : privacyOnly ? `<section class="privacy-page prose" id="privacy">${markdown.render(privacyText)}${comments ? commentsPrivacy(comments, t, locale) : ''}</section>` : projectsOnly ? renderProjects() : `
<section class="intro" id="about" aria-labelledby="intro-title">
<div class="intro-copy"><p class="eyebrow"><span class="status-dot"></span>${e(intro.data.eyebrow)}</p><h1 id="intro-title">${e(intro.data.title)}</h1><div class="intro-text prose">${markdown.render(intro.content)}</div><a class="text-link" href="#journal">${t('Что нового на верстаке')} <span aria-hidden="true">↓</span></a></div>
<figure class="hero"><img src="${asset('workbench-zx-spectrum.png')}" width="1672" height="941" alt="${t('Мастерская в стиле ZX Spectrum: программист, чемодан электроники, кот и ретрокомпьютер')}" fetchpriority="high"><figcaption><span>${t('Код. Паяльник. Ещё одна идея.')}</span><span>${t('Личная территория экспериментов')}</span></figcaption></figure>
</section>
<section class="journal" id="journal" aria-labelledby="journal-title"><div class="journal-heading"><div><p class="eyebrow">${t('Заметки с рабочего стола')}</p><h2 id="journal-title">${t('Дневник разработки')}<span class="heading-dot">.</span></h2></div><a class="rss-link" href="${basePath}/feed.xml">RSS <span aria-hidden="true">↗</span></a></div>
<div class="journal-layout"><aside class="sidebar" aria-label="${t('Темы и о дневнике')}">
<div class="sidebar-note sidebar-extra"><span class="small-code">${codeIcon}</span><h3>${t('Впихнуть невпихуемое')}</h3><p>${t('Музыка на крошечном AVR, звук на Z80 и другие задачи, которые слишком интересны, чтобы их отложить.')}</p><span class="handwritten">${t('Проверяю на практике.')}</span></div>
<div class="topic-filter" id="topic-filter" hidden><p class="eyebrow" id="topics-label">${t('По темам')}</p><div class="filters" role="group" aria-labelledby="topics-label"><button class="filter active" type="button" data-topic="" data-topic-label="${t('Все')}" aria-pressed="true" aria-controls="entries">${t('Все')}</button>${topics.map((topic) => `<button class="filter" type="button" data-topic="${topic.id}" data-topic-label="${e(label(topic.label))}" data-topic-page="${basePath}/entries/topics/${topic.id}/1.json" aria-pressed="false" aria-controls="entries">${e(label(topic.label))}</button>`).join('')}</div><p id="filter-status" role="status"></p></div>
<div class="sidebar-extra">
<div class="projects"><p class="eyebrow">${t('На верстаке')}</p><a href="https://witali.github.io/MicroMusic/"><span>${linkIcon('https://witali.github.io/MicroMusic/')}MicroMusic<small>${t('Музыка на маленьких процессорах')}</small></span>↗</a><a href="https://witali.github.io/Web-MIDI-Player/"><span>${linkIcon('https://witali.github.io/Web-MIDI-Player/')}Web MIDI Player<small>${t('Синтезатор прямо в браузере')}</small></span>↗</a><a href="https://github.com/Witali/yoRadio"><span>yoRadio<small>${t('Радио, экраны и ESP32')}</small></span>↗</a></div>
<a class="all-projects" href="${basePath}/projects.html">${t('Все проекты')} <span aria-hidden="true">↗</span></a>
<p class="sidebar-caption">${t('Коротко о сделанном.')}<br>${t('Свежие записи — сверху.')}</p></div></aside>
<div class="feed">
<p class="month-label"><span id="feed-month">${posts.length ? monthLabel(posts[0].date) : t('Первые записи скоро появятся')}</span><span id="post-count" aria-live="polite">${t('Всего записей')}: ${posts.length}</span></p>
<div id="entries" data-next-page="${!archive && posts.length > 3 ? `${basePath}/entries/2.json` : ''}">${(archive ? posts : posts.slice(0, 3)).map(renderPost).join('\n')}</div>
<div class="load-more"><button id="load-more" type="button" hidden>${t('Показать ещё записи')} <span aria-hidden="true">↓</span></button><p id="load-status" role="status"></p>${!archive && posts.length > 3 ? `<a class="archive-link" href="${basePath}/archive.html#journal">${t('Все записи в архиве')} ↗</a>` : ''}</div>
<p class="feed-end" ${!archive && posts.length > 3 ? 'hidden' : ''}><span></span>${t('Пока всё. Продолжение — на верстаке.')}<span></span></p></div>
</div></section>
`}
</main><footer class="site-footer wrap"><p>© ${posts[0]?.date.slice(0, 4) ?? new Date().getUTCFullYear()} ${e(config.author)} <span>·</span> ${e(config.title)}</p><div class="footer-links">${measurementId || comments ? `<a href="${basePath}/privacy.html">${t('Конфиденциальность')}</a>` : ''}${measurementId ? `<button type="button" id="analytics-settings" aria-controls="analytics-consent" aria-expanded="false">${t('Настройки аналитики')}</button>` : ''}<a href="#top">${t('Наверх')} ↑</a></div></footer>
${analyticsConsent(measurementId, basePath, locale)}
</body></html>`;
}

const feedId = locale === 'ru' ? siteUrl.replace(/ru\/$/, '') : siteUrl;
const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>${e(config.title)}</title><subtitle>${e(config.description)}</subtitle><id>${e(feedId)}</id><link href="${e(siteUrl)}"/><link href="${e(siteUrl)}feed.xml" rel="self"/><updated>${posts[0]?.date ?? '2026-10-25'}T12:00:00Z</updated><author><name>${e(config.author)}</name></author>${posts.map((post) => `<entry><title>${e(post.title)}</title><id>${e(feedId)}archive.html#${post.id}</id><link href="${e(postUrl(post))}"/><updated>${post.date}T12:00:00Z</updated><content type="html">${e(feedMarkup(post))}</content></entry>`).join('')}</feed>`;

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
  if (locale === 'ru' && post.mediaDirectory) await copyImages(post.mediaDirectory, path.join(outputRoot, 'assets/posts', post.filename.replace(/\.md$/, ''), 'images'));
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
if (locale === 'ru') {
  await writeFile(path.join(outputRoot, 'feed.xml'), feed);
  await cp(path.join(output, 'entries'), path.join(outputRoot, 'entries'), { recursive: true });
  for (const post of posts) {
    if (post.hasMore) { await mkdir(path.join(outputRoot, 'posts'), { recursive: true }); await cp(path.join(output, post.path.replace(/\.html$/, '.json')), path.join(outputRoot, post.path.replace(/\.html$/, '.json'))); }
  }
}
console.log(`Built ${posts.length} posts → dist/ (${siteUrl})`);

}
const redirect = (target, language) => `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="${e(new URL(target, process.env.SITE_ORIGIN || originalConfig.url).href)}"><title>${language === 'en' ? 'Continue to the journal' : 'Перейти в дневник'}</title><script>location.replace(${JSON.stringify(target)}+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=${e(target)}"></head><body><a href="${e(target)}">${language === 'en' ? 'Continue in English' : 'Перейти на русскую версию'}</a></body></html>`;
await writeFile(path.join(outputRoot, 'index.html'), redirect(deploymentBasePath + '/en/', 'en'));
for (const name of ['archive', 'projects', 'privacy']) await writeFile(path.join(outputRoot, name + '.html'), redirect(deploymentBasePath + '/ru/' + name + '.html', 'ru'));
await mkdir(path.join(outputRoot, 'posts'), { recursive: true });
for (const post of originalPosts) await writeFile(path.join(outputRoot, post.path), redirect(deploymentBasePath + '/ru' + post.path, 'ru'));
await writeFile(path.join(outputRoot, '.nojekyll'), '');
