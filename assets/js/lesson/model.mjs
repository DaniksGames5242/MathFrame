import { formatNumber, validParams } from './math.mjs';

// Только заранее проверенный пример из справочника. Никаких подстановок
// пользовательского текста или чисел в код сцены — параметры задаёт setParams.
const sourceUrl = new URL('../../../data/examples/vershina-paraboly.gms', import.meta.url);

async function prepare(lang, signal) {
  const [gms, response] = await Promise.all([
    import('../gms-embed.js'),
    fetch(sourceUrl, { signal, mode: 'same-origin', redirect: 'error' }),
  ]);
  if (!response.ok) throw new Error('GMS source unavailable');
  let source = await response.text();
  if (lang === 'en') {
    source = source.replace('"h (по x)"', '"h (x)"').replace('"k (по y)"', '"k (y)"')
      .replace('При a = 0 график горизонтален. Вершины параболы нет.', 'When a = 0, the graph is a horizontal line with no vertex.')
      .replace('Вершина параболы y = ', 'The parabola y = ')
      .replace(' находится в точке (', ' has its vertex at (');
  }
  const result = await gms.compileScene(source);
  if (!result.success) throw new Error('Invalid GMS scene');
  return { mount: gms.mountHtml, html: result.html };
}

const same = (p, q) => p.a === q.a && p.h === q.h && p.k === q.k;
const round = v => Math.round(v * 10) / 10;

export function setupModel(api, lang) {
  const t = (ru, en) => lang === 'en' ? en : ru;
  const panel = document.getElementById('model-panel');
  const host = document.getElementById('model-host');
  const status = document.getElementById('model-status');
  const toggle = document.getElementById('model-toggle');
  const open = document.getElementById('open-model');
  let active = null, cached = null;

  function detach() {
    if (!active) return;
    const current = active;
    active = null;
    clearTimeout(current.timer);
    current.request.abort();
    current.view?.destroy();
    host.replaceChildren();
    host.removeAttribute('aria-busy');
  }

  function fail() {
    detach();
    cached = null;
    status.textContent = t('Модель не загрузилась. Можно продолжить на доске.', 'The model could not load. You can continue on the board.');
    toggle.disabled = false;
    toggle.textContent = t('Повторить', 'Retry');
  }

  function playback(paused) {
    if (!active?.controls) return;
    if (paused) active.controls.pause();
    else active.controls.resume();
    toggle.textContent = paused ? t('Продолжить', 'Resume') : t('Пауза', 'Pause');
    status.textContent = paused
      ? t('Модель на паузе. Числа и точку по-прежнему можно менять.', 'Paused. You can still change the numbers and select a point.')
      : t('Измени числа или отметь точку. Изменения появятся на доске.', 'Change the numbers or mark a point. The board updates as you go.');
  }

  async function load() {
    if (active || api.getState().task) return;
    if (!panel.open) panel.showModal();
    toggle.disabled = true;
    status.textContent = t('Загружаем модель…', 'Loading model…');
    host.setAttribute('aria-busy', 'true');
    const current = active = { request: new AbortController(), timer: setTimeout(fail, 15000) };
    // После закрытия, повторного открытия или смены задания устаревшие
    // callbacks от прошлого документа не могут управлять доской.
    const live = () => current === active && panel.open && !api.getState().task;
    try {
      const model = cached || await prepare(lang, current.request.signal);
      if (!live()) return;
      current.view = model.mount(host, model.html, {
        flush: true,
        title: t('График с ползунками a, h и k', 'Graph with sliders for a, h and k'),
        onLessonReady(controls) {
          if (!live()) return;
          const state = api.getState();
          if (!controls.setParams(state.params)) return fail();
          current.controls = controls;
          cached = model;
          clearTimeout(current.timer);
          host.removeAttribute('aria-busy');
          toggle.disabled = false;
          playback(document.hidden || state.player.status === 'paused');
        },
        onLoad(frame) {
          if (!live()) return;
          const root = frame.contentDocument.documentElement;
          root.lang = lang;
          // Браузер может подставить белый фон под прозрачный документ
          // с другой цветовой схемой. На нём пропадают светлые подписи GMS.
          const style = getComputedStyle(panel);
          root.style.colorScheme = style.colorScheme;
          root.style.backgroundColor = style.backgroundColor;
        },
        onVar(key, value) {
          if (!live() || !current.controls) return;
          // Начальные публикации могут прийти уже после установки параметров доски.
          const params = current.controls.getState()?.values;
          if (!validParams(params) || params[key] !== value || same(params, api.getState().params)) return;
          if (!api.run({ type: 'set', params }).ok && live()) fail();
        },
        onSelect(hit) {
          if (!live()) return;
          const point = { x: round(hit.x), y: round(hit.y) };
          if (!api.run({ type: 'point', point }).ok || !live()) return;
          if (hit.kind === 'function') api.run({ type: 'select', object: 'curve' });
          const pair = formatNumber(point.x, lang) + t('; ', ', ') + formatNumber(point.y, lang);
          status.textContent = t(`На доске отмечена точка (${pair}).`, `Point (${pair}) marked on the board.`);
        },
      });
    } catch {
      if (live()) fail();
    }
  }

  const unsubscribe = api.on(({ type, state }) => {
    if (!active) return;
    if (state.task || type === 'reset' || type === 'return') {
      detach();
      panel.close();
      return;
    }
    const controls = active.controls;
    if (!controls) return;
    const values = controls.getState()?.values;
    if (!values) return;
    if (!same(values, state.params) && !controls.setParams(state.params)) return fail();
    if (type === 'pause') playback(true);
    if (type === 'frame' || type === 'resume') playback(false);
  });

  function togglePlayback() {
    if (!active) return load();
    if (!active.controls) return;
    const paused = active.controls.getState()?.paused;
    if (paused === undefined) return;
    const { status } = api.getState().player;
    if (paused && status === 'paused') api.run({ type: 'resume' });
    else if (!paused && status === 'playing') api.run({ type: 'pause' });
    else playback(!paused);
  }
  const onClose = () => { if (!panel.open) detach(); };
  open.addEventListener('click', load);
  toggle.addEventListener('click', togglePlayback);
  panel.addEventListener('close', onClose);
  return () => {
    unsubscribe();
    open.removeEventListener('click', load);
    toggle.removeEventListener('click', togglePlayback);
    panel.removeEventListener('close', onClose);
    detach();
    panel.close();
    cached = null;
  };
}
