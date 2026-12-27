// Обычный defer-скрипт на /lesson/. Подписка нужна уже во время загрузки
// модулей: другой участник доски может успеть сменить состояние сцены.
(() => {
  const active = new WeakMap();

  function mount(host, api) {
    active.get(host)?.();
    let lesson, snapshot, stopped = false;
    const unsubscribe = api.on(event => {
      if (lesson) lesson.handle(event);
      else snapshot = event.state;
    });
    snapshot = api.getState();

    if (!document.querySelector('link[data-mf-tutor]')) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/assets/js/lesson/tutor/tutor.css';
      css.dataset.mfTutor = '';
      document.head.append(css);
    }

    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      unsubscribe();
      lesson?.destroy();
      active.delete(host);
      host.replaceChildren();
    };
    active.set(host, cleanup);
    const lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
    const load = async () => {
      try {
        const { createTutor } = await import('./view.mjs');
        if (stopped) return;
        lesson = createTutor(host, api, lang);
        lesson.open(snapshot);
        snapshot = null;
      } catch {
        if (stopped) return;
        lesson?.destroy();
        lesson = null;
        const notice = document.createElement('p');
        notice.setAttribute('role', 'status');
        notice.textContent = lang === 'en'
          ? 'Could not load the lesson steps. Check your connection.'
          : 'Шаги занятия не загрузились. Проверь подключение к сети.';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.textContent = lang === 'en' ? 'Reload page' : 'Обновить страницу';
        retry.className = 'ls-outline';
        retry.onclick = () => window.location.reload();
        host.replaceChildren(notice, retry);
      }
    };
    // У синхронного mount по-прежнему есть функция отписки. Страница
    // может дождаться первого задания или открыть практику при сбое импорта.
    cleanup.ready = load().then(() => !stopped && Boolean(lesson));
    cleanup.start = () => lesson?.start();
    return cleanup;
  }
  window.MathFrameTutor = { mount };
})();
