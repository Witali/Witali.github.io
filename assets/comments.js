(() => {
  const section = document.querySelector('#comments');
  const widget = section.querySelector('.giscus');
  const button = section.querySelector('button');
  const status = section.querySelector('[role="status"]');
  const lang = document.documentElement.lang;
  const ru = lang === 'ru';
  const canonical = new URL(document.querySelector('link[rel="canonical"]').href);
  const live = widget.dataset.categoryId && location.protocol === 'https:' && location.origin === canonical.origin;

  // A shared link with a query parameter alone must not opt a reader in.
  const returnKey = 'giscus-return:' + widget.dataset.term;
  let returning = false;
  try {
    returning = sessionStorage.getItem(returnKey) === '1';
    sessionStorage.removeItem(returnKey);
  } catch { /* With storage blocked, the reader can still open comments manually. */ }

  function load() {
    if (button.disabled) return;
    if (!live) {
      status.textContent = ru ? 'Локальный предпросмотр. Комментарии с GitHub здесь не загружаются.'
        : 'Local preview. Comments from GitHub are disabled here.';
      return;
    }
    button.disabled = true;
    status.textContent = ru ? 'Загружаем обсуждение…' : 'Loading discussion…';
    try { sessionStorage.setItem(returnKey, '1'); } catch {}

    // giscus reads the current URL for login and its iframe. Keep only its own callback parameter.
    const page = new URL(location.href);
    const callback = page.searchParams.get('giscus');
    page.search = '';
    if (callback) page.searchParams.set('giscus', callback);
    history.replaceState(history.state, '', page);

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    script.async = true;
    Object.assign(script.dataset, widget.dataset, {
      mapping: 'specific', strict: '1', reactionsEnabled: '1',
      emitMetadata: '0', inputPosition: 'top', theme: 'light', lang,
    });
    script.onerror = () => {
      script.remove();
      button.disabled = false;
      status.textContent = ru ? 'Не удалось загрузить комментарии. Попробуйте ещё раз или откройте GitHub.'
        : 'Could not load comments. Try again or open GitHub.';
    };
    script.onload = () => {
      const frame = widget.querySelector('iframe');
      if (!frame) return script.onerror();
      frame.title = ru ? 'Комментарии на GitHub' : 'GitHub comments';
      button.hidden = true;
      status.textContent = '';
      section.scrollIntoView();
    };
    document.head.append(script);
  }

  button.hidden = false;
  button.addEventListener('click', load);
  if (live && returning && new URL(location.href).searchParams.get('giscus')) load();
})();
