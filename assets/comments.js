(() => {
  const section = document.querySelector('#comments');
  const lang = document.documentElement.lang;
  const ru = lang === 'ru';
  const canonical = new URL(document.querySelector('link[rel="canonical"]').href);
  const live = location.protocol === 'https:' && location.origin === canonical.origin;
  const githubTheme = new URL('giscus-theme.css', document.currentScript.src);
  githubTheme.search = new URL(document.currentScript.src).search;
  const github = section.querySelector('.giscus');
  const returnKey = github && 'giscus-return:' + github.dataset.term;
  const choiceKey = 'pogromist.comments.provider';
  const panels = [...section.querySelectorAll('[data-provider]')];
  const tabs = [...section.querySelectorAll('[role="tab"]')];
  const loaders = new Map();

  function githubScript(script) {
    // giscus reads the current URL. Keep only its own sign-in parameter.
    const page = new URL(location.href);
    const callback = page.searchParams.get('giscus');
    page.search = '';
    if (callback) page.searchParams.set('giscus', callback);
    history.replaceState(history.state, '', page);
    try { sessionStorage.setItem(returnKey, '1'); } catch {}

    script.src = 'https://giscus.app/client.js';
    script.crossOrigin = 'anonymous';
    Object.assign(script.dataset, github.dataset, {
      mapping: 'specific', strict: '1', reactionsEnabled: '1',
      emitMetadata: '0', inputPosition: 'top', theme: githubTheme.href, lang,
    });
  }

  function remarkScript(script, { host, site, thread }, attempt) {
    window.remark_config = {
      host, site_id: site, url: thread, locale: lang, theme: 'light',
      no_footer: true, inline_confirm: true,
      custom_properties: {
        '--font-family': getComputedStyle(document.body).fontFamily,
        '--primary-color': '36, 91, 91',
        '--primary-brighter-color': '24, 68, 68',
        '--link-color': '36, 91, 91',
        '--link-hover-color': '168, 80, 57',
        '--primary-text-color': '34, 46, 49',
        '--line-color': '222, 223, 216',
      },
    };
    script.type = 'module';
    // A failed module request may be cached, so retry with a fresh URL.
    script.src = host + '/web/embed.mjs' + (attempt > 1 ? '?retry=' + attempt : '');
  }

  for (const panel of panels) {
    const provider = panel.dataset.provider;
    const isGithub = provider === 'github';
    const widget = isGithub ? github : panel.querySelector('#remark42');
    const button = panel.querySelector('button');
    const status = panel.querySelector('[role="status"]');
    const host = widget.dataset.host;
    const localRemark = host && location.hostname === '127.0.0.1' && new URL(host).hostname === '127.0.0.1';
    const available = isGithub ? live && widget.dataset.categoryId : host && (live || localRemark);
    if (!available) {
      const name = isGithub ? 'GitHub Discussions' : 'Remark42';
      status.textContent = ru ? `Локальный предпросмотр без подключения к ${name}.`
        : `Local preview. ${name} is offline.`;
      continue;
    }

    let attempt = 0;
    let previewFrame;
    function load() {
      if (button.disabled || previewFrame) return;
      button.disabled = true;
      status.textContent = ru ? 'Загружаем обсуждение…' : 'Loading discussion…';
      const script = document.createElement('script');
      script.referrerPolicy = 'no-referrer';
      script.async = true;
      if (isGithub) githubScript(script);
      else remarkScript(script, widget.dataset, ++attempt);

      script.onerror = () => {
        script.remove();
        button.disabled = false;
        status.textContent = ru ? 'Не удалось загрузить комментарии. Попробуйте ещё раз.'
          : 'Could not load comments. Try again.';
      };
      script.onload = () => {
        const frame = widget.querySelector('iframe');
        if (!frame) return script.onerror();
        frame.title = (ru ? 'Комментарии · ' : 'Comments · ') + (isGithub ? 'GitHub Discussions' : 'Remark42');
        if (localRemark) {
          // Some in-app browsers close the OAuth popup without refocusing the widget.
          previewFrame = frame;
          button.textContent = ru ? 'Обновить после входа' : 'Refresh after signing in';
          button.disabled = false;
        } else {
          button.hidden = true;
        }
        status.textContent = '';
      };
      document.head.append(script);
    }
    button.hidden = false;
    button.addEventListener('click', () => {
      if (previewFrame) previewFrame.src = previewFrame.src;
      else load();
    });
    loaders.set(provider, load);
  }

  // Hide inactive panels in place. Moving or replacing an iframe discards its draft.
  function select(provider) {
    for (const [index, panel] of panels.entries()) {
      const selected = panel.dataset.provider === provider;
      panel.hidden = !selected;
      const tab = tabs[index];
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
  }

  const callback = github && live && new URL(location.href).searchParams.get('giscus');
  const remarkLink = location.hash.startsWith('#remark42__comment-') && section.querySelector('#remark42');
  let returning = false;
  let savedGithubSession = false;
  if (github && live) {
    // The session belongs to giscus. Check only its presence; giscus validates it.
    try { savedGithubSession = !!localStorage.getItem('giscus-session'); } catch {}
    try {
      returning = !!callback && sessionStorage.getItem(returnKey) === '1';
      sessionStorage.removeItem(returnKey);
    } catch { /* A manual click still works when storage is blocked. */ }
  }
  if (tabs.length) {
    let preferred;
    try { preferred = localStorage.getItem(choiceKey); } catch {}
    const useRemark = remarkLink || (location.hash !== '#discussion' && preferred === 'remark42');
    select(callback || !useRemark ? 'github' : 'remark42');
    section.querySelector('[role="tablist"]').hidden = false;
    for (const [index, tab] of tabs.entries()) {
      const provider = panels[index].dataset.provider;
      tab.addEventListener('click', () => {
        select(provider);
        try { localStorage.setItem(choiceKey, provider); } catch {}
        loaders.get(provider)?.();
      });
      // Moving focus does not load a third-party script. Enter or Space activates the tab.
      tab.addEventListener('keydown', event => {
        const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabs[(next + tabs.length) % tabs.length].focus();
      });
    }
  }
  if (returning || remarkLink) section.scrollIntoView();
  const githubVisible = panels.some(panel => panel.dataset.provider === 'github' && !panel.hidden);
  if (returning || (savedGithubSession && githubVisible)) loaders.get('github')?.();
})();
