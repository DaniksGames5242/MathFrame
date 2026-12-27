import { formatNumber, formula, validObject } from './math.mjs';
import { HOME, readNumber } from './scene.mjs';

const byId = id => document.getElementById(id);
// В разборе между вопросами преподаватель снимает задание, но рассказ
// продолжает относиться к занятию, пока ученик сам не откроет исследование.
export const inLesson = state => !state.exploring && !!(state.task || state.player.id);
const setText = (node, value) => {
  if (node.textContent !== value) node.textContent = value;
};

export function setupControls(board, entry, lang) {
  const t = (ru, en) => lang === 'en' ? en : ru;
  const number = value => formatNumber(value, lang);
  const names = {
    curve: t('График', 'Graph'), vertex: t('Вершина', 'Vertex'),
    axisX: t('Ось x', 'x-axis'), axisY: t('Ось y', 'y-axis'),
    symmetry: t('Ось симметрии', 'Axis of symmetry'), formula: t('Формула', 'Equation'),
    a: t('Коэффициент a', 'Coefficient a'), h: t('Сдвиг h', 'Shift h'), k: t('Сдвиг k', 'Shift k'),
    point: t('Точка при x', 'Point at x'),
  };
  const labels = {
    proof: t('Доказательство', 'Proof'), calculation: t('Вычисление', 'Calculation'),
    observation: t('Наблюдение', 'Observation'), counterexample: t('Контрпример', 'Counterexample'),
    unknown: t('Ограничение', 'Limitation'),
  };
  const inspect = byId('inspect'), pointX = byId('inspect-x'), error = byId('inspect-error');
  const equation = byId('lesson-formula'), clear = byId('clear-point');
  const playerPanel = byId('lesson-player'), toggle = byId('play-toggle'), next = byId('play-next');
  const sliders = {};
  let baseline = entry.params;

  function zoom(ratio) {
    const { camera } = board.getState();
    board.run({ type: 'camera', camera: { ...camera, zoom: Math.min(5, Math.max(.5, camera.zoom * ratio)) } });
  }
  byId('zoom-in').onclick = () => zoom(1.25);
  byId('zoom-out').onclick = () => zoom(.8);
  byId('zoom-home').onclick = () => board.run({ type: 'camera', camera: HOME });
  clear.onclick = () => board.run({ type: 'point', point: null });

  for (const [value, name] of Object.entries(names)) inspect.add(new Option(name, value));
  function choose(name, point) {
    error.hidden = true;
    inspect.value = name;
    byId('inspect-point').hidden = name !== 'point';
    if (name === 'point' && point) pointX.value = number(point.x).replace('−', '-');
  }
  inspect.onchange = () => {
    const { point, params } = board.getState();
    const object = inspect.value;
    board.run({ type: 'select', object: validObject(params, object) ? object : null });
    // У прямой нет вершины. Оставляем вопрос в списке, чтобы объяснить это.
    choose(object, point);
  };
  function ask(command) {
    const reply = board.run(command);
    error.hidden = reply.ok;
    if (!reply.ok) {
      error.textContent = reply.error;
      if (command.object === 'point') pointX.focus();
    }
  }
  equation.title = t('Разобрать формулу', 'Explain the equation');
  equation.onclick = () => {
    choose('formula');
    ask({ type: 'inspect', object: 'formula' });
  };
  byId('inspect-go').onclick = () => {
    const object = inspect.value;
    ask({ type: 'inspect', object, ...(object === 'point' ? { x: readNumber(pointX.value) } : {}) });
  };
  pointX.onkeydown = event => {
    if (event.key === 'Enter' && !event.isComposing) byId('inspect-go').click();
  };
  for (const [claim, text] of Object.entries({
    alwaysUp: t('Ветви всегда направлены вверх?', 'Does it always open upward?'),
    alwaysPositive: t('Всегда ли y > 0?', 'Is y always positive?'),
    alwaysHasRoots: t('Всегда ли есть корни?', 'Are there always real roots?'),
    alwaysParabola: t('Всегда ли это парабола?', 'Is it always a parabola?'),
  })) {
    const button = document.createElement('button');
    button.className = 'ls-outline';
    button.textContent = text;
    button.onclick = () => ask({ type: 'counterexample', claim });
    byId('claim-options').append(button);
  }

  for (const [key, name] of Object.entries({
    a: t('Направление и ширина', 'Direction and width'),
    h: t('Сдвиг по горизонтали', 'Horizontal shift'),
    k: t('Сдвиг по вертикали', 'Vertical shift'),
  })) {
    const row = document.createElement('div'), label = document.createElement('label');
    const caption = document.createElement('span'), symbol = document.createElement('b');
    const input = document.createElement('input'), output = document.createElement('output');
    row.className = 'ls-slider';
    label.className = 'ls-slider-line';
    input.id = label.htmlFor = 'param-' + key;
    input.type = 'range';
    input.max = key === 'a' ? 2 : 5;
    input.min = -input.max;
    input.step = '0.1';
    input.oninput = () => board.run({ type: 'set', params: { [key]: input.valueAsNumber } });
    symbol.textContent = key;
    output.htmlFor.add(input.id);
    caption.append(symbol, name);
    label.append(caption, output);
    row.append(label, input);
    byId('sliders').append(row);
    sliders[key] = { input, output, row };
  }
  byId('params-reset').onclick = () => board.run({ type: 'set', params: baseline });
  toggle.onclick = () => {
    const { player, fact } = board.getState();
    const type = fact ? 'resume' : player.status === 'ended' ? 'replay'
      : player.status === 'playing' ? 'pause' : 'resume';
    board.run({ type });
  };
  next.onclick = () => board.run({ type: 'next' });

  function playback({ player, fact }) {
    const { status, index, total, text } = player;
    playerPanel.hidden = !fact && status === 'idle';
    if (playerPanel.hidden) return;
    const playing = status === 'playing', paused = status === 'paused';
    const title = fact ? labels[fact.kind] : playing ? t('Объяснение', 'Explanation')
      : paused ? t('На паузе', 'Paused') : t('Разбор завершён', 'Walkthrough complete');
    setText(byId('player-title'), title);
    setText(byId('frame-counter'), !fact && total ? (index + 1) + ' / ' + total : '');
    setText(byId('player-caption'), fact?.text || text ||
      t('Продолжи рассказ, чтобы вернуть исходные параметры.', 'Resume to restore the original parameters.'));
    setText(toggle, fact && !paused ? t('Закрыть ответ', 'Close answer')
      : playing ? t('Пауза', 'Pause') : paused ? t('Продолжить', 'Resume') : t('Повторить', 'Replay'));
    next.hidden = !!fact || !(playing || paused);
    setText(next, index + 1 < total ? t('Следующий шаг', 'Next step') : t('Завершить', 'Finish'));
  }

  function foot(state) {
    const { fact, selection, task, player, point } = state;
    if (fact?.params) return t('Контрпример', 'Counterexample') + ' · ' + formula(fact.params, lang);
    if (fact) return labels[fact.kind] + ' · ' + (names[fact.objects[0]] || names.curve);
    if (selection && selection !== 'point') return names[selection] + t(' · выбери «Почему так?»', ' · select “Why?”');
    if (player.status === 'playing') return t('Выбери объект, чтобы прервать объяснение.', 'Select an object to interrupt the explanation.');
    if (point) return t('Точка ', 'Point ') + '(' + number(point.x) + t('; ', ', ') + number(point.y) + ')';
    if (task?.kind === 'vertex') return t('Нажми на сетку, чтобы поставить точку.', 'Tap the grid to place a point.');
    if (task?.kind === 'axis') return t('Выбери точку на оси x.', 'Choose a point on the x-axis.');
    return t('Выбери объект на графике или в списке.', 'Select an object on the graph or from the list.');
  }

  return function render({ type, state }) {
    const { camera, params, task, selection, point, highlights } = state;
    byId('zoom-in').disabled = camera.zoom >= 5;
    byId('zoom-out').disabled = camera.zoom <= .5;
    if (type === 'camera') return;
    if (type === 'explore' || type === 'clearTask') baseline = params;
    if (type === 'reset') baseline = entry.params;
    if (type === 'select' || type === 'point' || type === 'ask' || type === 'init' ||
        type === 'explore' || type === 'return' || type === 'reset' || type === 'clearTask') {
      choose(selection || (point ? 'point' : 'curve'), point);
      if (!point) pointX.value = '';
    }
    setText(equation, state.formula);
    equation.classList.toggle('is-long', state.formula.length > 18);
    equation.classList.toggle('is-lit', highlights.includes('formula'));
    clear.hidden = !point || !!state.lastAnswer?.result.correct || !!state.fact?.params;
    setText(byId('plot-note'), foot(state));
    const lesson = inLesson(state);
    byId('mode-task').setAttribute('aria-pressed', String(lesson));
    byId('mode-explore').setAttribute('aria-pressed', String(!lesson));
    byId('parameters').hidden = lesson;
    byId('back-to-task').hidden = !state.exploring;
    if (!task) {
      for (const [key, { input, output, row }] of Object.entries(sliders)) {
        input.value = params[key];
        output.value = number(params[key]);
        row.classList.toggle('is-lit', !state.fact?.params && highlights.includes(key));
      }
      byId('line-note').hidden = params.a !== 0;
    }
    playback(state);
  };
}
