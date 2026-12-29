import { escapeHtml as e } from './content.mjs';

function githubConfig(config, repositories, categoryId, preview) {
  if (!categoryId && !preview) return null;
  if (!config || !repositories.includes(config.repo) || !/^[\w.-]+\/[\w.-]+$/.test(config.repo)) {
    throw new Error('Comments require a verified public repository');
  }
  if (!/^R_[\w-]+$/.test(config.repoId) || !config.category?.trim()) {
    throw new Error('Invalid GitHub Discussions configuration');
  }
  if (categoryId && !/^DIC_[\w-]{6,64}$/.test(categoryId)) {
    throw new Error('GISCUS_CATEGORY_ID must be a public GitHub discussion category ID');
  }
  return { ...config, categoryId: preview ? '' : categoryId };
}

function remarkConfig(env, preview) {
  const value = env.REMARK42_URL?.trim();
  if (!value) return preview ? { host: '', site: '' } : null;
  const site = env.REMARK42_SITE?.trim() || 'blog';
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(site)) throw new Error('Invalid REMARK42_SITE');

  // The embed runs on our page. Allow HTTP only between two loopback servers.
  const url = URL.parse(value);
  const local = url?.hostname === '127.0.0.1' && URL.parse(env.SITE_ORIGIN)?.hostname === '127.0.0.1';
  if (!url || !(url.protocol === 'https:' || (local && url.protocol === 'http:')) ||
      url.username || url.password || /[?#\\\s]/.test(value) || url.pathname !== '/') {
    throw new Error('REMARK42_URL must be an HTTPS origin without credentials, path, query or fragment');
  }
  return { host: preview && !local ? '' : url.origin, site };
}

export function commentsConfig({ comments, discussions }, repositories, env = {}, preview = false) {
  const { github = true, remark42 = true } = comments ?? {};
  if (typeof github !== 'boolean' || typeof remark42 !== 'boolean') {
    throw new Error('comments.github and comments.remark42 must be booleans');
  }
  const providers = {};
  if (github) {
    const config = githubConfig(discussions, repositories, env.GISCUS_CATEGORY_ID?.trim() || '', preview);
    if (config) providers.github = config;
  }
  if (remark42) {
    const config = remarkConfig(env, preview);
    if (config) providers.remark42 = config;
  }
  return Object.keys(providers).length ? providers : null;
}

const bubble = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/></svg>';

export function commentsLink(href, t) {
  return `<a class="comments-link" href="${e(href)}#comments">${bubble}${t('Комментарии')}</a>`;
}

const names = { github: 'GitHub Discussions', remark42: 'Remark42' };

function panel(provider, config, postId, thread, tabbed, t) {
  const github = provider === 'github';
  // Each service keeps its existing, language-independent thread key.
  const widget = github
    ? `<div class="giscus" id="discussion" data-repo="${e(config.repo)}" data-repo-id="${e(config.repoId)}"
        data-category="${e(config.category)}" data-category-id="${e(config.categoryId)}" data-term="${e(postId)}"></div>`
    : `<div id="remark42" data-host="${e(config.host)}" data-site="${e(config.site)}" data-thread="${e(thread)}"></div>`;
  const attributes = tabbed ? `role="tabpanel" aria-labelledby="tab-${provider}"${github ? '' : ' hidden'}` : '';
  return `<div class="comments-panel" data-provider="${provider}" id="panel-${provider}" ${attributes}>
    <div class="comments-actions">
      <button type="button" aria-controls="${github ? 'discussion' : 'remark42'}" hidden>${bubble}${t('Показать комментарии')}</button>
      ${github && config.categoryId ? `<span>${t('Чтобы ответить, войдите через GitHub.')}</span>` : ''}
    </div>
    <p role="status"></p>
    ${widget}
  </div>`;
}

export function commentsSection(providers, postId, thread, basePath, t) {
  const keys = Object.keys(providers);
  const tabbed = keys.length > 1;
  const tabs = tabbed ? `<div class="comments-tabs" role="tablist" aria-label="${t('Сервис комментариев')}" hidden>
    ${keys.map((key, i) => `<button type="button" role="tab" id="tab-${key}" aria-controls="panel-${key}"
      aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${names[key]}</button>`).join('')}
  </div>` : '';
  return `<section class="comments" id="comments" aria-labelledby="comments-title">
    <div class="comments-heading">
      <h2 id="comments-title">${t('Комментарии')}<span class="heading-dot">.</span></h2>
      <a href="${basePath}/privacy.html#comments-privacy">${t('Как работают комментарии')}</a>
    </div>
    <p>${tabbed ? t('В каждом сервисе своё обсуждение, общее для двух языков.') : t('У русской и английской версий записи общее обсуждение.')}</p>
    <noscript>${t('Чтобы открыть комментарии, включите JavaScript.')}</noscript>
    ${tabs}
    ${keys.map(key => panel(key, providers[key], postId, thread, tabbed, t)).join('')}
  </section>`;
}

export function commentsPrivacy({ github, remark42 }, t, locale) {
  const ru = locale === 'ru';
  const paragraphs = [
    github && remark42 && (ru
      ? 'На странице два независимых обсуждения. Браузер запоминает выбранную вкладку, чтобы показать её при следующем посещении. Выбор не переносит сообщения в другой сервис.'
      : 'The discussions are separate. Your browser remembers the selected tab for future visits. Switching tabs keeps messages in their original service.'),
    github && (ru
      ? 'При нажатии «Показать комментарии» браузер загружает giscus. Сервис получает IP-адрес, адрес и описание записи. Читать можно без входа. Для ответа или реакции нужно разрешить giscus действовать от вашего имени на GitHub. После входа виджет сохраняет сеанс в браузере. Пока этот сеанс сохранён, комментарии под записями открываются автоматически. Выйти можно в самом виджете; на новых страницах снова появится кнопка «Показать комментарии».'
      : 'Selecting “Show comments” loads giscus. It receives your IP address, the post URL and its description. You can read without signing in. To reply or react, authorize giscus to act on your behalf on GitHub. The widget saves your session in your browser. While that session is stored, comments open automatically on post pages. You can sign out in the widget; new pages will show the “Show comments” button again.'),
    github && (ru
      ? 'Для редактирования или удаления своего комментария нажмите на время публикации рядом с именем автора. Откроется сообщение в GitHub Discussions; после входа выберите нужное действие в меню «⋯» у сообщения.'
      : 'To edit or delete your own comment, select the timestamp next to the author’s name. This opens the comment in GitHub Discussions; sign in, then choose the action from the comment’s “⋯” menu.'),
    remark42 && (ru
      ? 'При открытии Remark42 сервер получает IP-адрес, адрес и заголовок записи. Для входа используются cookies. При входе через соцсеть Remark42 получает данные профиля. Рядом с комментарием будут видны имя или логин и аватар.'
      : 'When you open Remark42, its server receives your IP address, the post URL and its title. Sign-in uses cookies. If you sign in through a social network, Remark42 receives profile data. Your name or username and avatar appear alongside your comments.'),
    ru ? 'Опубликованные комментарии и имена авторов видны читателям обеих языковых версий.'
      : 'Readers of both versions can see published comments and display names.',
  ];
  return `<h2 id="comments-privacy">${t('Комментарии')}</h2>${paragraphs.filter(Boolean).map(text => `<p>${e(text)}</p>`).join('')}`;
}
