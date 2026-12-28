import { readFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { parsePost, markdown } from './content.mjs';

// Russian metadata owns dates, visibility, taxonomy and source URLs.
// Translations contain prose and titles, never independent publication flags.
export async function translatePosts(posts, directory, labels) {
  const translated = [];
  for (const post of posts) {
    let source;
    try { source = await readFile(path.join(directory, post.filename), 'utf8'); }
    catch (error) {
      if (error.code === 'ENOENT' && post.draft) continue;
      throw new Error(`Missing English translation: ${post.filename}`, { cause: error });
    }
    const { data, content } = matter(source);
    if (Object.keys(data).some(key => !['title', 'description'].includes(key))) {
      throw new Error(`${post.filename}: translations may override only title and description`);
    }
    if (!data.title || !content.trim()) throw new Error(`${post.filename}: incomplete English translation`);
    const links = items => items.map(link => ({ ...link, label: englishLabel(link.label, labels) }));
    translated.push({ ...parsePost(matter.stringify(content, {
      title: data.title, ...(data.description ? { description: data.description } : {}),
      date: post.date, draft: post.draft, format: post.format, tags: post.tags,
      sources: links(post.sources), videos: links(post.videos),
    }), post.filename, { mediaPath: `/assets/posts/${post.filename.replace(/\.md$/, '')}/` }),
    mediaDirectory: post.mediaDirectory });
  }
  return translated;
}

export function englishLabel(value, labels) {
  if (labels[value]) return labels[value];
  if (/[А-Яа-яЁё]/.test(value)) throw new Error(`Missing English label: ${value}`);
  return value;
}

export function translateProjects(projects, translations, labels) {
  return projects.map(project => {
    const translation = translations[project.id];
    if (!translation?.title || !translation.category || !translation.body) throw new Error(`Missing English project: ${project.id}`);
    const links = items => items.map(link => ({ ...link, label: englishLabel(link.label, labels) }));
    return { ...project, title: translation.title, category: translation.category,
      html: markdown.render(translation.body), links: links(project.links), videos: links(project.videos) };
  });
}

export const englishUi = {
  'Комментарии': 'Comments', 'Показать комментарии': 'Show comments',
  'Как работают комментарии': 'How comments work',
  'Управление комментариями на GitHub': 'Manage comments on GitHub',
  'Редактирование и удаление комментариев доступны на GitHub.': 'Edit and delete comments on GitHub.',
  'В каждом сервисе своё обсуждение, общее для двух языков.': 'Each service has its own discussion, shared by both languages.',
  'У русской и английской версий записи общее обсуждение.': 'The English and Russian versions share this discussion.',
  'Чтобы ответить, войдите через GitHub.': 'Sign in with GitHub to reply.',
  'Чтобы открыть комментарии, включите JavaScript.': 'Enable JavaScript to view comments.',
  'Сервис комментариев': 'Comment service',
  'Материалы': 'References', 'Проекты в записи': 'Projects in this post',
  'Черновик · не опубликован': 'Draft · unpublished', 'Свежая запись': 'Latest post',
  'Читать дальше': 'Read more', 'проекты': 'projects', 'конфиденциальность': 'privacy',
  'дневник разработки': 'development journal', 'Публичные репозитории и разработки': 'Public repositories and projects',
  'Мои проекты': 'My projects', 'Ещё проекты на Bitbucket': 'More projects on Bitbucket',
  'Мои публичные проекты: маленькие процессоры, музыка, эмуляторы, аналоговое железо и веб-приложения.': 'My public projects: tiny processors, music, emulators, analog circuits and web applications.',
  'К статье': 'Skip to article', 'К тексту': 'Skip to content', 'К проектам': 'Skip to projects', 'К записям': 'Skip to posts',
  'Основная навигация': 'Main navigation', 'Дневник': 'Journal', 'Проекты': 'Projects', 'Об авторе': 'About', 'Все записи': 'All posts',
  'Что нового на верстаке': 'New on the workbench',
  'Мастерская в стиле ZX Spectrum: программист, чемодан электроники, кот и ретрокомпьютер': 'A ZX Spectrum-style workshop: programmer, electronics case, cat and retro computer',
  'Код. Паяльник. Ещё одна идея.': 'Code. Soldering iron. One more idea.', 'Личная территория экспериментов': 'My own corner for experiments',
  'Заметки с рабочего стола': 'Notes from the workbench', 'Дневник разработки': 'Development journal',
  'Темы и о дневнике': 'Topics and about this journal', 'Впихнуть невпихуемое': 'Fitting the impossible',
  'Музыка на крошечном AVR, звук на Z80 и другие задачи, которые слишком интересны, чтобы их отложить.': 'Music on a tiny AVR, sound on a Z80, and other challenges too interesting to put aside.',
  'Проверяю на практике.': 'Putting it to the test.', 'По темам': 'Browse by topic', 'Все': 'All', 'На верстаке': 'On the workbench',
  'Музыка на маленьких процессорах': 'Music on tiny processors', 'Синтезатор прямо в браузере': 'A synthesizer in your browser', 'Радио, экраны и ESP32': 'Radio, displays and ESP32',
  'Все проекты': 'All projects', 'Коротко о сделанном.': 'Brief notes on finished work.', 'Свежие записи — сверху.': 'Newest posts first.',
  'Первые записи скоро появятся': 'The first posts are coming soon', 'Всего записей': 'Total posts',
  'Показать ещё записи': 'Load more posts', 'Все записи в архиве': 'Browse the full archive',
  'Пока всё. Продолжение — на верстаке.': 'That is all for now. More on the workbench.',
  'Конфиденциальность': 'Privacy', 'Настройки аналитики': 'Analytics settings', 'Наверх': 'Back to top',
};

export function ui(locale) {
  return value => {
    if (locale === 'ru') return value;
    if (!(value in englishUi)) throw new Error(`Missing English UI: ${value}`);
    return englishUi[value];
  };
}
