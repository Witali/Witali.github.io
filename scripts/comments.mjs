import { escapeHtml as e } from './content.mjs';

export function commentsConfig(config, repositories, categoryId = '', preview = false) {
  categoryId = categoryId.trim();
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

const bubble = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/></svg>';

export function commentsLink(href, t) {
  return `<a class="comments-link" href="${e(href)}#comments">${bubble}${t('Комментарии')}</a>`;
}

export function commentsSection({ repo, repoId, category, categoryId }, postId, basePath, t) {
  // The same stable post ID is used for both translations, including after title edits.
  const search = `https://github.com/${repo}/discussions?discussions_q=${encodeURIComponent(`in:title "${postId}"`)}`;
  return `<section class="comments" id="comments" aria-labelledby="comments-title">
    <h2 id="comments-title">${t('Комментарии')}<span class="heading-dot">.</span></h2>
    <p>${t('У русской и английской версий записи общее обсуждение. Чтобы ответить, войдите через GitHub.')}</p>
    <div class="comments-actions">
      <button type="button" aria-controls="discussion" hidden>${bubble}${t('Показать комментарии')}</button>
      ${categoryId ? `<a href="${e(search)}">${t('Обсуждение на GitHub')} ↗</a>` : ''}
      <a href="${basePath}/privacy.html#comments-privacy">${t('Как работают комментарии')}</a>
    </div>
    <p role="status"></p>
    <div class="giscus" id="discussion" data-repo="${e(repo)}" data-repo-id="${e(repoId)}"
      data-category="${e(category)}" data-category-id="${e(categoryId)}" data-term="${e(postId)}"></div>
  </section>`;
}

export function commentsPrivacy(t, locale) {
  const ru = locale === 'ru';
  return `<h2 id="comments-privacy">${t('Комментарии')}</h2>
    <p>${ru ? 'Обсуждения хранятся в публичном разделе GitHub Discussions. Когда вы нажимаете «Показать комментарии», браузер загружает виджет giscus. Сервис получает IP-адрес, адрес и описание записи.' : 'Comments are public on GitHub Discussions. When you select “Show comments”, your browser loads the giscus widget. The service receives your IP address, the post URL and its description.'}</p>
    <p>${ru ? 'Читать можно без входа. Для ответа или реакции потребуется разрешить giscus действовать от вашего имени на GitHub. После входа виджет снова открывается и сохраняет сеанс в локальном хранилище браузера. Выйти можно в самом виджете.' : 'You can read without signing in. To reply or react, authorize giscus to act on your behalf on GitHub. After sign-in the widget reopens and saves your session in browser local storage. You can sign out in the widget.'}</p>`;
}
