import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer } from '../assets/js/lesson/player.mjs';
import { parseEntry } from '../assets/js/lesson/scene.mjs';
import { createLesson } from '../assets/js/lesson/tutor/lesson.mjs';
import { createStudy } from '../assets/js/lesson/tutor/study.mjs';
import { summarize } from '../tools/lesson-tutor/study/report.mjs';

// Настоящие проверка, пометки о помощи и очередь событий. Лишь время
// останавливаем: следующий кадр приходит по команде пользователя.
function setup(t, { search = '', saved, study = createStudy({ storage: null }), tab, lang = 'ru' } = {}) {
  const clock = { performance: { now: () => 0 }, setTimeout: () => 1, clearTimeout() {} };
  const board = createPlayer({ entry: parseEntry(search), clock, saved, lang });
  const commands = [];
  const api = { ...board.tutor, run(c) { commands.push(c); return board.tutor.run(c); } };
  let view;
  const lesson = createLesson(api, { lang, study, tab, render: s => { view = s; } });
  const off = api.on(lesson.handle);
  lesson.open(api.getState());
  t.after(() => {
    off();
    board.destroy();
    assert.equal(view.error, '');
    assert.ok(commands.every(c => c.type !== 'answer'), 'Преподаватель не отвечает за ученика');
  });
  const send = (type, options = {}) => {
    const result = board.run({ type, ...options });
    assert.ok(result.ok, result.error);
    return result;
  };
  return {
    board, commands, send, snapshot: () => view, state: api.getState, action: lesson.action,
    setSaving: lesson.setSaving,
    answer: answer => send('answer', { answer }).correct,
    play() {
      const n = api.getState().player.total;
      assert.ok(n > 0);
      for (let i = 0; i < n && api.getState().player.status === 'playing'; i++) send('next');
    }
  };
}

const mistake = { x: -3, y: 1 };
const correct = { x: 3, y: 1 };

for (const [topic, first, axis, zero] of [
  ['sign', mistake, 3, -3],
  ['slip', mistake, { x: 3, y: 0 }, 3],
  ['confident', correct, null, 3],
  ['axis', mistake, -3, 3],
  ['unknown', { x: 2, y: 4 }, 3, 7]
]) {
  test('Глава от первой точки до дополнительной задачи · ' + topic, t => {
    const ctx = setup(t, { search: '?mode=error' });
    const { state, snapshot, answer, play, action } = ctx;
    assert.deepEqual(state().point, mistake);
    assert.deepEqual(state().params, { a: 1, h: 3, k: 1 });
    assert.equal(state().task.kind, 'vertex');
    assert.equal(state().attempts, 0);
    answer(first);
    if (axis !== null) {
      assert.equal(state().task.kind, 'axis');
      assert.equal(state().point, null);
      answer(axis);
      if (topic === 'axis') {
        assert.equal(state().task.kind, 'axis');
        assert.equal(state().player.id, 'tutor-axis-guide');
        assert.ok(state().highlights.length);
        play();
        assert.equal(state().task.kind, 'axis');
        assert.equal(state().assisted, true);
        assert.equal(state().attempts, 1);
        answer(3);
      }
    }
    assert.equal(state().task.kind, 'zero');
    answer(zero);
    assert.equal(snapshot().topic, topic);
    assert.equal(state().task, null);
    assert.ok(state().highlights.length > 0);
    play();
    assert.equal(snapshot().phase, 'transfer');
    assert.ok(state().task.independent);
    assert.equal(state().attempts, 0);
    assert.equal(state().assisted, false);
    assert.equal(state().point, null);
    assert.equal(state().player.status, 'idle');
    assert.deepEqual(state().highlights, []);
    const { h, k } = state().params;
    assert.notEqual(h, 3);
    assert.notEqual(k, 1);
    action('extra');
    assert.equal(snapshot().phase, 'transfer');
    assert.ok(answer({ x: h, y: k }));
    assert.equal(snapshot().outcome, 'independent');
    action('extra');
    assert.equal(snapshot().phase, 'extra');
    assert.equal(snapshot().firstResult, 'independent');
    assert.equal(state().assisted, false);
    assert.notEqual(state().params.h, h);
    assert.notEqual(state().params.k, k);
    assert.ok(answer({ x: state().params.h, y: state().params.k }));
    assert.equal(snapshot().outcome, 'independent');
    action('finish');
    assert.equal(state().task, null);
    assert.equal(snapshot().phase, 'finished');
  });
}

function reachCheck(ctx) {
  ctx.answer(correct);
  ctx.answer(3);
  ctx.play();
  assert.equal(ctx.snapshot().phase, 'transfer');
}

test('Вторая попытка, подсказка и вопрос о вершине не считаются успехом с первой попытки', t => {
  const ctx = setup(t);
  reachCheck(ctx);
  const { h, k } = ctx.state().params;
  assert.equal(ctx.answer({ x: 0, y: 0 }), false);
  assert.equal(ctx.snapshot().outcome, 'miss');
  ctx.answer({ x: h, y: k });
  assert.equal(ctx.snapshot().outcome, 'retry');
  ctx.action('extra');
  ctx.send('hint');
  assert.equal(ctx.state().player.id, 'tutor-hint-extra');
  ctx.play();
  const next = ctx.state().params;
  ctx.answer({ x: next.h, y: next.k });
  assert.equal(ctx.snapshot().outcome, 'guided');
  ctx.action('finish');
  assert.equal(ctx.snapshot().firstResult, 'retry');
  assert.equal(ctx.snapshot().extraResult, 'guided');
  ctx.send('reset');
  assert.equal(ctx.snapshot().extraResult, null);
  reachCheck(ctx);
  ctx.send('inspect', { object: 'vertex' });
  assert.equal(ctx.snapshot().assisted, true);
  ctx.answer({ x: h, y: k });
  assert.equal(ctx.snapshot().outcome, 'guided');
});

test('Вопрос, свободное исследование, возврат, восстановление паузы и повтор объяснения', t => {
  const ctx = setup(t);
  ctx.answer(mistake);
  ctx.answer(3);
  ctx.answer(-3);
  const id = ctx.state().player.id;
  ctx.send('inspect', { object: 'h' });
  assert.equal(ctx.state().player.status, 'paused');
  ctx.send('explore');
  ctx.send('set', { params: { a: 0 } });
  assert.equal(ctx.snapshot().phase, 'exploring');
  ctx.send('return');
  assert.equal(ctx.state().player.id, id);
  const restored = setup(t, { saved: ctx.board.save() });
  assert.equal(restored.state().player.id, id);
  assert.equal(restored.state().player.status, 'paused');
  assert.equal(restored.snapshot().phase, 'review');
  restored.send('resume');
  restored.send('replay');
  restored.play();
  assert.equal(restored.snapshot().phase, 'transfer');
  assert.equal(restored.commands.filter(c => c.type === 'ask').length, 1);
});

test('Возврат к самостоятельной задаче сохраняет черновик, помощь, результат и номер попытки', t => {
  const ctx = setup(t);
  reachCheck(ctx);
  ctx.answer(mistake);
  ctx.send('point', { point: { x: 1, y: 2 } });
  const again = setup(t, { saved: ctx.board.save() });
  assert.equal(again.commands.length, 0);
  assert.deepEqual(again.state().point, { x: 1, y: 2 });
  assert.equal(again.snapshot().outcome, 'miss');
  assert.equal(again.state().attempts, 1);
  again.send('explore');
  again.send('return');
  const final = setup(t, { saved: again.board.save() });
  assert.equal(final.state().assisted, true);
  const { h, k } = final.state().params;
  final.answer({ x: h, y: k });
  assert.equal(final.snapshot().outcome, 'guided');
  final.send('reset');
  assert.equal(final.snapshot().phase, 'initial');
  assert.equal(final.snapshot().firstResult, null);
});

test('Чужую задачу не заменяем автоматически. Прямая ссылка сохраняет числа, для прямой вершину не спрашиваем', t => {
  const ctx = setup(t);
  ctx.send('ask', { task: { id: 'outside', kind: 'value', x: 1, prompt: 'y?' } });
  const restored = setup(t, { saved: ctx.board.save() });
  assert.equal(restored.snapshot().phase, 'external');
  assert.equal(restored.commands.length, 0);
  restored.action('start');
  assert.equal(restored.state().task.id, 'tutor-initial');
  const line = setup(t, { search: '?a=0&h=-2&k=4', lang: 'en' });
  line.action('start');
  assert.equal(line.state().task, null);
  line.send('set', { params: { a: -0.5 } });
  line.action('start');
  assert.deepEqual(line.state().params, { a: -0.5, h: -2, k: 4 });
  assert.equal(line.state().task.kind, 'vertex');
  line.answer({ x: -2, y: 4 });
  line.answer(-2);
  assert.equal(line.snapshot().topic, 'confident');
  line.play();
  assert.equal(line.snapshot().phase, 'transfer');
});

function memory() {
  const values = new Map();
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test('Восстановление на каждом шаге не сбрасывает проверку и не повторяет старт и ответы', t => {
  for (const [topic, steps] of [
    ['confident', [correct, 3]],
    ['slip', [mistake, 3, 3]],
    ['sign', [mistake, 3, -3]],
    ['axis', [mistake, -3, 3, 3]],
    ['unknown', [mistake, 3, 5]]
  ]) {
    const storage = memory(), tab = memory();
    const study = createStudy({ storage });
    assert.ok(study.consent());
    const reload = ctx => setup(t, { tab, study, saved: ctx.board.save() });
    let ctx = setup(t, { tab, study });
    ctx.send('point', { point: { x: -0.721, y: 1.235 } });
    for (const answer of steps) {
      assert.equal(tab.values.size, 1);
      const value = [...tab.values.values()][0];
      assert.doesNotMatch(value, /answer|point|0\.721|1\.235|learner|events|time|history/);
      ctx = reload(ctx);
      assert.equal(ctx.commands.length, 0);
      if (ctx.state().player.status === 'paused') {
        ctx.send('resume');
        ctx.play();
      }
      ctx.answer(answer);
    }
    assert.equal(ctx.snapshot().topic, topic);
    assert.equal(tab.values.size, 0);
    ctx.play();
    ctx = reload(ctx);
    const { h, k } = ctx.state().params;
    ctx.answer({ x: h, y: k });
    ctx.action('extra');
    ctx = reload(ctx);
    assert.equal(ctx.snapshot().firstResult, 'independent');
    const { events } = study.exportData();
    assert.equal(events.filter(e => e.type === 'start').length, 1);
    assert.equal(events.filter(e => e.type === 'attempt').length, steps.length + 1);
    assert.equal(events.filter(e => e.type === 'explain').length, 1);
    assert.equal(events.filter(e => e.type === 'offer').length, 1);
    assert.equal(events.filter(e => e.type === 'extra').length, 1);
    ctx.send('reset');
    assert.equal(tab.values.size, 0);
  }
});

test('Отказ хранилища и чужой контекст не создают ложную уверенность и не меняют условие', t => {
  const denied = () => { throw new Error('недоступно'); };
  for (const tab of [null, { setItem: denied, getItem: denied, removeItem: denied },
    { getItem: () => 'oops' }, { getItem: () => '{"for":"другое задание","cue":"confirm"}' }]) {
    const ctx = setup(t, { tab });
    ctx.answer(correct);
    const restored = setup(t, { tab, saved: ctx.board.save() });
    assert.equal(restored.state().task.kind, 'zero');
    restored.answer(3);
    assert.equal(restored.snapshot().topic, 'unknown');
    restored.play();
    assert.equal(restored.snapshot().phase, 'transfer');
    assert.equal(restored.state().assisted, false);
  }
});

test('Дополнительная задача отличается и от исходной сцены, и от первой проверки', t => {
  const tab = memory(), search = '?a=1&h=1&k=-2';
  const ctx = setup(t, { tab, search });
  ctx.action('start');
  const first = ctx.state().params;
  ctx.answer({ x: first.h, y: first.k });
  ctx.answer(first.h);
  ctx.play();
  const second = ctx.state().params;
  assert.equal(tab.values.size, 0);
  const restored = setup(t, { tab: memory(), search, saved: ctx.board.save() });
  restored.answer({ x: second.h, y: second.k });
  restored.action('extra');
  const third = restored.state().params;
  for (const key of ['h', 'k']) assert.equal(new Set([first[key], second[key], third[key]]).size, 3);
});

test('Режимы и языки не подменяют диагноз при возврате к тому же графику', t => {
  const tab = memory();
  const ru = setup(t, { tab });
  ru.answer(mistake);
  ru.answer(3);
  const en = setup(t, { tab, lang: 'en' });
  en.answer(correct);
  const error = setup(t, { tab, search: '?mode=error' });
  error.answer(mistake);
  assert.equal(tab.values.size, 3);
  const first = setup(t, { tab, saved: ru.board.save() });
  first.answer(3);
  assert.equal(first.snapshot().topic, 'slip');
  const second = setup(t, { tab, saved: en.board.save(), lang: 'en' });
  second.answer(3);
  assert.equal(second.snapshot().topic, 'confident');
  assert.equal(tab.values.size, 1);
  error.setSaving(false);
  assert.equal(tab.values.size, 0);
  error.answer(3);
  assert.equal(tab.values.size, 0);
  error.setSaving(true);
  assert.equal(tab.values.size, 1);
  error.answer(-3);
  assert.equal(error.snapshot().topic, 'sign');
});

test('Переходы по ссылке не теряют старт и завершение другого занятия', t => {
  const study = createStudy({ storage: memory() });
  assert.ok(study.consent());
  const search = '?a=1&h=3&k=1';
  const scene = setup(t, { study, search });
  scene.action('start');
  // Перезагрузили сцену до ответа и потеряли sessionStorage.
  const first = setup(t, { study, search, saved: scene.board.save() });
  reachCheck(first);
  for (const other of [{ search: '?mode=error' }, { lang: 'en', search }]) {
    const ctx = setup(t, { study, ...other });
    if (ctx.snapshot().phase === 'ready') ctx.action('start');
    reachCheck(ctx);
    ctx.answer(mistake);
  }
  const report = () => summarize([study.exportData()]).firstLesson;
  assert.equal(report().offered, 1);
  assert.equal(report().attempted, 0);
  const resume = setup(t, { study, search, saved: first.board.save() });
  resume.answer({ x: -2, y: 3 });
  assert.equal(report().firstCorrectUnassisted, 1);
  assert.equal(study.exportData().events.filter(e => e.type === 'start').length, 3);
  resume.send('reset');
  assert.equal(resume.snapshot().phase, 'ready');
});

test('Старая доска с теми же числами не приносит чужой успех в сравнение объяснений', t => {
  const study = createStudy({ storage: memory() });
  const previous = setup(t, { study });
  reachCheck(previous);
  assert.ok(study.consent());
  const first = setup(t, { study, search: '?mode=error' });
  first.answer(mistake);
  first.answer(3);
  first.answer(-3);
  first.play();
  const resume = setup(t, { study, saved: previous.board.save() });
  resume.answer({ x: -2, y: 3 });
  const report = summarize([study.exportData()]);
  assert.equal(report.firstLesson.attempted, 0);
  assert.equal(report.randomizedExplanations.length, 1);
  const group = report.randomizedExplanations[0];
  assert.equal(group.mode, 'error');
  assert.equal(group.lang, 'ru');
  assert.equal(group.shift.attempted + group.substitution.attempted, 0);
});

test('После решения в автономной практике можно продолжить без повторной проверки и записи', t => {
  for (const [prefix, answer, phase] of [
    [[], correct, 'zero'], [[mistake], 3, 'zero'], [[correct], 3, 'review']
  ]) {
    const study = createStudy({ storage: memory() });
    assert.ok(study.consent());
    const first = setup(t, { study });
    for (const value of prefix) first.answer(value);
    const practice = createPlayer({ saved: first.board.save() });
    assert.ok(practice.run({ type: 'answer', answer }).correct);
    const resume = setup(t, { study, saved: practice.save() });
    practice.destroy();
    assert.equal(resume.snapshot().phase, 'checked');
    assert.equal(resume.commands.length, 0);
    resume.action('continue');
    assert.equal(resume.snapshot().phase, phase);
    assert.equal(study.exportData().events.filter(e => e.type === 'attempt').length, prefix.length);
    if (phase === 'zero') resume.answer(3);
    resume.play();
    assert.equal(resume.snapshot().phase, 'transfer');
  }
});

test('Сильно приближённая доска показывает оси, сдвиг и подсказку. Вопрос не сбрасывает новый ракурс', t => {
  const home = { x: 0, y: 0, zoom: 1 };
  const zoom = { x: 5, y: -5, zoom: 5 };
  const ctx = setup(t, { search: '?a=-2&h=5&k=-5' });
  ctx.action('start');
  ctx.send('camera', { camera: zoom });
  ctx.answer({ x: 5, y: 0 });
  assert.deepEqual(ctx.state().camera, home);
  ctx.send('camera', { camera: zoom });
  ctx.send('hint');
  assert.deepEqual(ctx.state().camera, home);
  ctx.play();
  ctx.answer(5);
  ctx.send('camera', { camera: zoom });
  ctx.answer(6);
  assert.equal(ctx.state().params.h, 0);
  assert.deepEqual(ctx.state().camera, home);
  ctx.send('camera', { camera: zoom });
  ctx.send('inspect', { object: 'axisX' });
  ctx.send('resume');
  assert.deepEqual(ctx.state().camera, zoom);
  const origin = setup(t, { search: '?a=-2&h=0&k=0' });
  origin.action('start');
  origin.answer({ x: 0, y: 1 });
  origin.answer(0);
  origin.send('camera', { camera: { x: -1, y: 0, zoom: 5 } });
  origin.answer(6);
  assert.equal(origin.state().params.h, 1);
  assert.deepEqual(origin.state().camera, home);
});
