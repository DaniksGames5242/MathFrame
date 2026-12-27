import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer } from '../assets/js/lesson/player.mjs';
import { parseEntry, readNumber, sharePath } from '../assets/js/lesson/scene.mjs';

const ask = { type: 'ask', task: { id: 'one', kind: 'vertex', prompt: 'Где вершина?', independent: true } };
const correct = { type: 'answer', answer: { x: 3, y: 1 } };
const camera = { x: 1.5, y: 2, zoom: 2 };
const explain = {
  type: 'explain', id: 'move', frames: [
    { text: 'Посмотри на ось.', objects: ['axisX'], duration: 3000, camera },
    { text: 'Теперь на вершину.', objects: ['vertex', 'formula'], duration: 2000 }
  ]
};

// Подконтрольное время без ожидания и гонок с нагрузкой машины.
function make() {
  let time = 0, id = 0;
  const timers = new Map();
  const clock = {
    performance: { now: () => time },
    setTimeout(cb, delay) { timers.set(++id, { cb, at: time + delay }); return id; },
    clearTimeout(n) { timers.delete(n); }
  };
  function tick(ms) {
    const target = time + ms;
    while (timers.size) {
      assert.equal(timers.size, 1, 'У проигрывателя может быть только один таймер');
      const [n, { cb, at }] = [...timers][0];
      if (at > target) break;
      timers.delete(n);
      time = at;
      cb();
    }
    time = target;
  }
  const api = createPlayer({ clock });
  const events = [];
  api.on(e => events.push(e));
  return { ...api, events, tick };
}

test('Ссылки учителя и десятичный ввод разбираются без потери знака и без выполнения выражений', () => {
  for (const raw of ['', ' ', '0x10', '1e2', 'NaN', 'Infinity', '2*3', '4−1', '1.2.3', null]) {
    assert.equal(readNumber(raw), null);
  }
  assert.equal(readNumber('  −3,5 '), -3.5);
  assert.equal(readNumber('+.5'), .5);
  const params = { a: -0.5, h: 2, k: -1 };
  const path = sharePath(params);
  assert.equal(path, '/lesson/?a=-0.5&h=2&k=-1');
  assert.deepEqual(parseEntry(path.split('?')[1]), { mode: 'scene', params, point: null });
  assert.equal(parseEntry('?a=0&h=0&k=0').params.a, 0);
  assert.deepEqual(parseEntry('?mode=error').point, { x: -3, y: 1 });
  for (const q of ['?a=1', '?mode=error&k=2', '?mode=unknown', '?a=2&h=3&k=2&a=1', '?a=-3&h=0&k=0', '?a=2&h=2.22&k=0']) {
    assert.equal(parseEntry(q).invalid, true);
  }
});

test('Прогресс прямой ссылки привязан к исходным параметрам, даже если график уже изменили', () => {
  const entry = parseEntry('?a=0&h=1&k=3');
  const board = createPlayer({ entry });
  board.run({ type: 'set', params: { a: 2, h: 4 } });
  board.run({ type: 'camera', camera });
  const saved = JSON.parse(JSON.stringify(board.save()));
  const same = createPlayer({ entry: parseEntry('?k=3&h=1&a=0'), saved }).getState();
  assert.ok(same.restored);
  assert.deepEqual(same.params, { a: 2, h: 4, k: 3 });
  assert.deepEqual(same.camera, camera);
  // При a = 0 разные h дают одну и ту же прямую, но разные начальные параметры.
  for (const search of ['?a=0&h=-1&k=3', '?a=2&h=4&k=3', '?a=0&h=1&k=4', '?a=1&h=1&k=3']) {
    const other = parseEntry(search);
    const fresh = createPlayer({ entry: other, saved }).getState();
    assert.equal(fresh.restored, false);
    assert.deepEqual(fresh.params, other.params);
  }
  delete saved.entryParams;
  assert.equal(createPlayer({ entry, saved }).getState().restored, false);
});

test('Команды ограничены схемой и правами диалога, отклонение не меняет сцену и таймер', () => {
  const { getState, run, dialog, tutor, events, tick } = make();
  assert.ok(tutor.run(explain).ok);
  const before = getState();
  const getter = Object.defineProperty({}, 'type', { get() { throw Error('getter'); }, enumerable: true });
  for (const command of [
    null, {}, getter, ['pause'], { type: 'constructor' }, { type: 'eval', code: 'bad' },
    { type: 'set', params: { x: 1 } }, { type: 'set', params: { a: '1' } }, { type: 'set', params: {} },
    { type: 'set', params: { a: Infinity } }, { type: 'set', params: { k: 5.1 } },
    { type: 'select', object: 'origin' }, { type: 'inspect', object: 'point' }, { type: 'inspect', object: 'h', x: null },
    { type: 'camera', camera: { ...camera, zoom: 0 } }, { type: 'point', point: { x: 0, y: 50.1 } },
    { type: 'counterexample', claim: 'fake' }, { type: 'pause', code: 'other' },
    { ...explain, frames: [...explain.frames, { text: 'нет', objects: ['point1'] }] },
    { ...explain, frames: [{ text: 'x', objects: [], duration: 20 }] },
    { ...explain, frames: new Array(24) }, { ...explain, frames: Array(25).fill(explain.frames[0]) },
    { ...ask, params: { a: 0, h: 3, k: 1 } }, { ...ask, task: { ...ask.task, solution: '3' } }
  ]) assert.equal(run(command).ok, false);
  for (const command of [ask, explain, { type: 'clearTask' }, { type: 'reset' }, { type: 'explore' }]) {
    assert.equal(dialog.run(command).ok, false);
  }
  assert.deepEqual(getState(), before);
  assert.equal(events.length, 1);
  tick(3000);
  assert.equal(getState().player.index, 1);
});

test('Сценарий принимает только массивы данных и не читает вычисляемые элементы', () => {
  const { run, events } = make();
  const computed = () => Object.defineProperty([], 0, {
    enumerable: true, get() { throw new Error('Вычисление свойства запрещено'); }
  });
  const first = explain.frames[0];
  for (const frames of [
    computed(), [{ ...first, objects: computed() }],
    Object.assign([first], { [Symbol()]: 'extra' }),
    [{ ...first, objects: Object.defineProperty(['curve'], 'extra', { value: true }) }]
  ]) assert.equal(run({ ...explain, frames }).ok, false);
  assert.equal(events.length, 0);
  assert.ok(run({ ...explain, frames: Object.freeze([first]) }).ok);
});

test('Явную паузу получают и внешние источники звука и движения, даже без активного кадра', () => {
  const { run, getState, tick, save, events } = make();
  run({ type: 'inspect', object: 'curve' });
  assert.deepEqual(events.map(e => e.type), ['fact']);
  const before = getState();
  run({ type: 'pause' });
  assert.equal(events.at(-1).type, 'pause');
  assert.deepEqual(getState(), before);
  run(explain);
  tick(750);
  run({ type: 'pause' });
  tick(5000);
  run({ type: 'pause' });
  assert.equal(save().story.remaining, 2250);
  run({ type: 'resume' });
  tick(4250);
  run({ type: 'pause' });
  assert.equal(getState().player.status, 'ended');
  assert.deepEqual(events.filter(e => e.type === 'pause').map(e => e.state.player.status),
    ['idle', 'paused', 'paused', 'ended']);
});

test('Вопрос о точке ставит рассказ на паузу и временно заменяет выделение. Ракурс сохраняется', () => {
  const { getState, run, events, tick } = make();
  run(ask);
  run(explain);
  tick(1200);
  assert.deepEqual(getState().camera, camera);
  assert.deepEqual(getState().highlights, ['axisX']);
  run({ type: 'select', object: 'curve' });
  assert.equal(getState().player.status, 'paused');
  const fact = run({ type: 'inspect', object: 'point', x: -3 });
  assert.deepEqual(fact.point, { x: -3, y: 37 });
  assert.deepEqual(getState().highlights, fact.objects);
  const view = { x: -0.25, y: 2, zoom: 1.75 };
  run({ type: 'camera', camera: view });
  tick(60000);
  assert.equal(getState().player.index, 0);
  run({ type: 'resume' });
  assert.equal(getState().fact, null);
  assert.deepEqual(getState().camera, view);
  assert.deepEqual(getState().highlights, ['axisX']);
  tick(1799);
  assert.equal(getState().player.index, 0);
  tick(1);
  assert.deepEqual(getState().highlights, ['vertex', 'formula']);
  tick(2000);
  assert.equal(getState().player.status, 'ended');
  assert.deepEqual(events.map(e => e.type), ['ask', 'frame', 'pause', 'select', 'fact', 'camera', 'resume', 'frame', 'frame', 'ended']);
  assert.ok(run({ type: 'replay' }).ok);
  assert.equal(getState().player.index, 0);
  assert.ok(run({ type: 'next' }).ok);
  assert.equal(getState().player.index, 1);
});

test('Озвучка ведёт кадры, отбрасываются опоздавшие события и зависшая озвучка завершается', () => {
  const { run, dialog, getState, tick } = make();
  dialog.run({ type: 'narration', enabled: true });
  run(explain);
  tick(5000);
  const spoken = { type: 'spoken', id: explain.id, index: 0 };
  assert.equal(getState().player.index, 0);
  run({ type: 'pause' });
  assert.equal(dialog.run(spoken).ok, false);
  run({ type: 'resume' });
  assert.equal(dialog.run({ ...spoken, id: 'old' }).ok, false);
  assert.ok(dialog.run(spoken).ok);
  assert.equal(dialog.run(spoken).ok, false);
  assert.equal(getState().player.index, 1);
  tick(30000);
  assert.equal(getState().player.status, 'ended');
  run({ type: 'replay' });
  dialog.run({ type: 'narration', enabled: false });
  tick(3000);
  assert.equal(getState().player.index, 1);
});

test('Повторная проверка не удваивает успех. Данные событий и команд изолированы', () => {
  const { run, getState, on, events } = make();
  const command = structuredClone(ask);
  run(command);
  command.task.prompt = 'Изменено';
  const off = on(e => { e.state.params.h = 999; if (e.result) e.result.correct = false; });
  assert.equal(run({ type: 'set', params: { h: -3 } }).code, 'locked');
  assert.equal(run({ type: 'answer', answer: { x: -3, y: 1 } }).correct, false);
  assert.equal(run({ type: 'answer', answer: '3' }).ok, false);
  run({ type: 'hint' });
  const answer = run(correct);
  assert.ok(answer.correct);
  answer.correct = false;
  assert.equal(run(correct).ok, false);
  assert.equal(getState().attempts, 2);
  assert.equal(getState().params.h, 3);
  assert.equal(getState().task.prompt, ask.task.prompt);
  assert.ok(getState().lastAnswer.result.correct);
  assert.ok(events.at(-1).assisted);
  off();
});

test('Подсветка сдвига засчитывается как помощь только до верного ответа', () => {
  const { run, getState, events } = make();
  for (const [object, kind, answer] of [['h', 'axis', 3], ['k', 'extremum', 1]]) {
    run({ ...ask, task: { ...ask.task, kind } });
    run({ type: 'select', object: 'curve' });
    assert.equal(getState().assisted, false);
    run({ type: 'select', object });
    assert.ok(getState().assisted);
    run({ type: 'select', object: null });
    assert.ok(run({ type: 'answer', answer }).correct);
    assert.ok(events.at(-1).assisted);
  }
  run(ask);
  run(correct);
  run({ type: 'select', object: 'h' });
  assert.equal(getState().assisted, false);
});

test('Преподаватель может синхронно дать задание, не изменяя событие проверенной попытки', () => {
  const { run, on, tutor } = make();
  const order = [];
  on(e => { if (e.type === 'answer') tutor.run({ ...ask, task: { ...ask.task, id: 'two' } }); });
  on(e => order.push([e.type, e.state.task.id]));
  run(ask);
  run(correct);
  assert.deepEqual(order, [['ask', 'one'], ['answer', 'one'], ['ask', 'two']]);
});

test('Временное исследование сохраняет упражнение, отметку и ход рассказа', () => {
  const { run, getState, save, tick } = make();
  run(ask);
  run({ type: 'point', point: { x: -3, y: 1 } });
  run(explain);
  tick(3000);
  run({ type: 'explore' });
  assert.equal(getState().task, null);
  assert.ok(getState().exploring);
  assert.ok(run({ type: 'set', params: { a: 0 } }).ok);
  assert.equal(run({ type: 'inspect', object: 'vertex' }).kind, 'unknown');
  assert.equal(save().params.a, 1);
  const view = { ...camera, zoom: 3 };
  run({ type: 'camera', camera: view });
  run({ type: 'return' });
  assert.deepEqual(getState().camera, view);
  assert.equal(getState().task.id, 'one');
  assert.equal(getState().params.a, 1);
  assert.deepEqual(getState().point, { x: -3, y: 1 });
  assert.equal(getState().player.index, 1);
  assert.equal(getState().player.status, 'paused');
  assert.equal(getState().fact, null);
  assert.ok(getState().assisted);
});

test('Загрузка прогресса заново проверяет ответ, числа и сценарий. Звук сам не стартует', () => {
  const { run, save, tick } = make();
  run(ask);
  run({ type: 'answer', answer: { x: -3, y: 1 } });
  run(explain);
  tick(1250);
  const saved = JSON.parse(JSON.stringify(save()));
  assert.equal(saved.story.remaining, 1750);
  const restored = createPlayer({ saved }).getState();
  assert.equal(restored.restored, true);
  assert.equal(restored.player.status, 'paused');
  assert.equal(restored.lastAnswer.result.correct, false);
  assert.equal(restored.lastAnswer.result.expected.x, 3);
  for (const bad of [null, {}, { ...saved, params: { a: 0, h: 1, k: 0 } }, { ...saved, answer: '3' },
    { ...saved, story: { ...saved.story, index: -1 } }, { ...saved, selection: 'unknown' }]) {
    assert.equal(createPlayer({ saved: bad }).getState().restored, false);
  }
});

test('Ошибка в сохранении не запускает занятие на неверном кадре или без отметки о помощи', () => {
  const { run, save } = make();
  run(ask);
  run(explain);
  const saved = save();
  const { story } = saved;
  for (const bad of [
    { ...saved, story: false }, { ...saved, story: { ...story, remaining: 60000 } },
    { ...saved, story: { ...story, ended: true, remaining: 0 } },
    { ...saved, story: { ...story, index: 1, ended: true, remaining: 100 } },
    { ...saved, assisted: false }, { ...saved, assisted: false, story: null, selection: 'vertex' },
    { ...saved, get version() { throw new Error('getter'); } },
    { ...saved, story: { ...story, get frames() { throw new Error('getter'); } } }
  ]) {
    const state = createPlayer({ saved: bad }).getState();
    assert.equal(state.restored, false);
    assert.equal(state.player.status, 'idle');
    assert.equal(state.task, null);
  }
  // Получить объяснение уже после верного ответа можно без потери самостоятельности.
  run(ask);
  run(correct);
  run(explain);
  run({ type: 'next' });
  run({ type: 'next' });
  const solved = createPlayer({ saved: save() }).getState();
  assert.ok(solved.restored && solved.lastAnswer.result.correct);
  assert.equal(solved.assisted, false);
  assert.equal(solved.player.status, 'ended');
});

test('Подсказка после ошибки сохраняется для следующей попытки и не меняет предыдущую', () => {
  const { run, save } = make();
  run(ask);
  run({ type: 'answer', answer: { x: -3, y: 1 } });
  run({ type: 'hint' });
  const saved = JSON.parse(JSON.stringify(save()));
  const restored = createPlayer({ saved });
  assert.ok(restored.getState().assisted);
  assert.equal(restored.getState().lastAnswer.assisted, false);
  assert.ok(restored.run(correct).correct);
  assert.ok(createPlayer({ saved: restored.save() }).getState().lastAnswer.assisted);
  assert.equal(createPlayer({ saved: { ...saved, answerAssisted: 'false' } }).getState().restored, false);
  assert.equal(createPlayer({ saved: { ...saved, assisted: false, answerAssisted: true } }).getState().restored, false);
  // В первых снимках v1 был один общий признак помощи.
  delete saved.answerAssisted;
  const legacy = createPlayer({ saved }).getState();
  assert.ok(legacy.restored && legacy.lastAnswer.assisted);
});

test('Завершение после изменения последнего кадра возвращает его параметры и сохраняет ракурс', () => {
  const { run, getState, events, tick } = make();
  const last = { text: 'Вершина в точке (3; 1).', objects: ['vertex'] };
  run({ ...explain, frames: [last] });
  run({ type: 'set', params: { a: 0 } });
  assert.equal(getState().player.status, 'paused');
  assert.equal(getState().player.text, '');
  assert.deepEqual(getState().highlights, []);
  run({ type: 'camera', camera });
  run({ type: 'next' });
  assert.equal(events.at(-1).type, 'ended');
  assert.equal(events.at(-1).state.formula, 'y = (x − 3)² + 1');
  assert.equal(getState().player.text, last.text);
  assert.deepEqual(getState().highlights, ['vertex']);
  assert.deepEqual(getState().camera, camera);
  tick(60000);
  assert.equal(events.filter(e => e.type === 'ended').length, 1);
});

test('Контрпример и вмешательство в свободный сценарий не меняют исходное условие', () => {
  const { run, getState, tick, events, destroy } = make();
  const frames = explain.frames.map((f, i) => ({ ...f, params: { a: 1, h: i, k: 1 } }));
  run({ ...explain, frames });
  const result = run({ type: 'counterexample', claim: 'alwaysUp' });
  assert.equal(result.params.a, -1);
  assert.equal(getState().params.a, 1);
  run({ type: 'set', params: { h: -4 } });
  assert.equal(getState().params.h, -4);
  run({ type: 'resume' });
  assert.equal(getState().params.h, 0);
  tick(3000);
  assert.equal(getState().params.h, 1);
  const n = events.length;
  destroy();
  tick(60000);
  assert.equal(events.length, n);
});
