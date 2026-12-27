import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createPlayer } from '../assets/js/lesson/player.mjs';
import { readNumber, validPoint } from '../assets/js/lesson/scene.mjs';
import { diagnose, observe } from '../assets/js/lesson/tutor/curriculum.mjs';
import { createLesson } from '../assets/js/lesson/tutor/lesson.mjs';
import { createStudy } from '../assets/js/lesson/tutor/study.mjs';
import { generate, prefixes } from '../tools/lesson-tutor/model/generate.mjs';
import { labels, predict, train } from '../tools/lesson-tutor/model/classifier.mjs';
import { compare, metrics } from '../tools/lesson-tutor/model/evaluate.mjs';

const data = generate();

test('Генерация воспроизводится, задачи и синтетические ученики не пересекаются', () => {
  assert.deepEqual(generate(), data);
  assert.notDeepEqual(generate(42).test[0], data.test[0]);
  assert.throws(() => generate(-1));
  assert.throws(() => generate(NaN));
  for (const key of [row => row.learner, row => Math.abs(row.history[0].params.h),
    row => Math.abs(row.history[0].params.k)]) {
    const seen = new Set(data.train.map(key));
    assert.ok(data.test.every(row => !seen.has(key(row))));
  }
  for (const split of Object.values(data)) {
    assert.equal(new Set(split.map(row => row.learner)).size * 2, split.length);
    assert.deepEqual(new Set(split.map(row => row.targets.at(-1))), new Set(labels));
    const signs = new Set(split.map(row => Math.sign(row.history[0].params.h)));
    assert.deepEqual(signs, new Set([-1, 1]));
  }
});

test('Ответы симулятора доступны в полях формы, в том числе число на оси без ввода y', () => {
  const field = value => readNumber(String(value));
  for (const { history, answers } of [...data.train, ...data.test]) {
    assert.equal(answers.length, history.length);
    history.forEach(({ kind }, i) => {
      const answer = answers[i];
      if (kind === 'vertex') {
        assert.ok(validPoint(answer));
        assert.deepEqual({ x: field(answer.x), y: field(answer.y) }, answer);
      } else {
        assert.ok(kind === 'axis' || kind === 'zero');
        assert.equal(typeof answer, 'number');
        assert.equal(field(answer), answer);
        if (kind === 'axis') assert.ok(validPoint({ x: answer, y: 0 }));
      }
    });
  }
});

test('Метки описывают доступные шаги, причины не всегда различимы по наблюдениям', () => {
  const ambiguous = new Map();
  for (const { history, targets, source } of [...data.train, ...data.test]) {
    assert.equal(history.at(-1).stage, 'zero');
    assert.equal(history.length, targets.length);
    assert.equal(targets[0], 'unknown');
    const earlyAxis = source === 'axis' && history.length === 4 && !history[0].assisted && !history[1].assisted;
    for (const target of targets.slice(1, -1)) assert.equal(target, earlyAxis ? 'axis' : 'unknown');
    const help = history.some(r => r.assisted && r.attempt === 1);
    assert.equal(targets.at(-1), help && !earlyAxis ? 'unknown' : source);
    const key = history.map(r => r.error + r.assisted).join('/');
    if (!ambiguous.has(key)) ambiguous.set(key, new Set());
    ambiguous.get(key).add(targets.at(-1));
  }
  assert.ok([...ambiguous.values()].some(set => set.size > 1), 'разные причины могут дать одинаковые наблюдения');
});

test('Отложенные истории воспроизводятся на доске с настоящим порядком вопросов и помощью', () => {
  const clock = { performance: { now: () => 0 }, setTimeout: () => 1, clearTimeout() {} };
  for (const { history, answers } of data.test) {
    const entry = { mode: 'lesson', params: history[0].params, point: null };
    const board = createPlayer({ entry, clock });
    const study = createStudy({ storage: null });
    const observed = [];
    let view;
    const lesson = createLesson(board.tutor, { study, render: s => { view = s; } });
    board.tutor.on(lesson.handle);
    board.tutor.on(e => {
      if (e.type === 'answer') observed.push(observe(e, history[observed.length].stage));
    });
    lesson.open(board.getState());
    answers.forEach((answer, i) => {
      const { stage, assisted, attempt } = history[i];
      assert.equal(board.getState().task.id, 'tutor-' + stage);
      if (assisted && attempt === 1) assert.ok(board.run({ type: 'hint' }).ok);
      const { total } = board.getState().player;
      for (let j = 0; j < total; j++) assert.ok(board.run({ type: 'next' }).ok);
      assert.ok(board.run({ type: 'answer', answer }).ok);
    });
    assert.deepEqual(observed, history);
    assert.equal(view.topic, diagnose(history));
    board.destroy();
  }
});

test('Обучение детерминировано, не читает идентификаторы и задачи переноса', () => {
  const examples = prefixes(data.train.slice(0, 100));
  assert.ok(examples.every(row => Object.keys(row).sort().join(',') === 'history,label'));
  const model = train(examples);
  assert.deepEqual(model, train(examples));
  const copy = JSON.parse(JSON.stringify(model));
  const history = data.test[0].history;
  const masked = history.map(({ stage, error, assisted, attempt }) => ({ stage, error, assisted, attempt }));
  assert.equal(predict(model, history), predict(copy, masked));
  assert.equal(predict(model, []), 'unknown');
  assert.throws(() => predict(model, [...history, { stage: 'transfer' }]));
  assert.throws(() => train([{ label: 'slip', history: [{ stage: 'extra' }] }]));
  assert.throws(() => train([]));
  assert.ok(Object.values(model.weights).flat().every(Number.isFinite));
  assert.ok(new Set(data.test.map(row => predict(model, row.history))).size > 1);
});

test('Веса зависят от обучающих меток при одних и тех же входах', () => {
  const cases = ['zeroSign', 'none'].map((error, index) => ({
    history: [{ stage: 'initial', error: 'mirror' }, { stage: 'axis', error: 'none' }, { stage: 'zero', error }],
    label: index ? 'slip' : 'sign'
  }));
  const trained = train(cases);
  const swapped = train(cases.map((row, i) => ({ ...row, label: cases[1 - i].label })));
  assert.deepEqual(cases.map(row => predict(trained, row.history)), ['sign', 'slip']);
  assert.deepEqual(cases.map(row => predict(swapped, row.history)), ['slip', 'sign']);
});

test('Метрики учитывают все классы и направление ошибок', () => {
  const rows = labels.map(label => ({ label, prediction: label }));
  rows.push({ label: 'axis', prediction: 'sign' });
  const result = metrics(rows, 'prediction');
  assert.equal(result.accuracy, 5 / 6);
  assert.ok(Math.abs(result.macroF1 - 13 / 15) < 1e-12);
  assert.equal(result.confusion[0][1], 1);
  assert.equal(result.perClass.axis.recall, 0.5);
  assert.equal(result.perClass.sign.precision, 0.5);
});

test('CLI сохраняет данные и веса, по которым воспроизводится сравнение с правилами', t => {
  const dir = mkdtempSync(join(tmpdir(), 'lesson-model-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out = join(dir, 'run');
  const cli = fileURLToPath(new URL('../tools/lesson-tutor/model/run.mjs', import.meta.url));
  for (const seed of ['', ' ', '0x42', '5e2', '1.2', '4294967296']) {
    assert.throws(() => execFileSync(process.execPath, [cli, '--seed', seed], { stdio: 'pipe' }), /seed/);
  }
  const report = JSON.parse(execFileSync(process.execPath, [cli, '--out', out], { encoding: 'utf8' }));
  const read = file => readFileSync(join(out, file), 'utf8');
  assert.equal(report.source, 'synthetic');
  assert.deepEqual(JSON.parse(read('report.json')), report);
  for (const [split, episodes] of Object.entries(data)) {
    assert.deepEqual(read(split + '.jsonl').trim().split('\n').map(line => JSON.parse(line)), episodes);
  }
  const model = JSON.parse(read('model.json'));
  const { complete, earlier } = compare(model, data.test);
  assert.deepEqual(report.complete, complete);
  assert.deepEqual(report.earlier, earlier);
  assert.equal(earlier.initial.n, data.test.length);
  assert.equal(earlier.axis.n, data.test.filter(row => row.history.length >= 3).length);
  assert.equal(earlier.axisRetry.n, data.test.filter(row => row.history.length === 4).length);
  assert.equal(complete.n, data.test.length);
  const { learners, onlyModel, onlyRules, delta, interval95 } = complete.paired;
  assert.equal(learners, data.test.length / 2);
  assert.equal(delta, (onlyModel - onlyRules) / complete.n);
  assert.ok(Math.abs(complete.model.accuracy - complete.rules.accuracy - delta) < 1e-12);
  assert.ok(interval95[0] < delta && delta < interval95[1]);
  // Дублирование записей в пределах каждого ученика не создаёт независимых наблюдений.
  const twice = compare(model, [...data.test, ...data.test]).complete.paired;
  assert.deepEqual(twice.interval95, interval95);
  assert.equal(compare(model, data.test.slice(0, 2)).complete.paired.interval95, null);
  for (const [key, fn] of [['rules', diagnose], ['model', history => predict(model, history)]]) {
    const right = data.test.filter(row => fn(row.history) === row.targets.at(-1));
    assert.equal(complete[key].accuracy, right.length / data.test.length);
    assert.equal(complete[key].confusion.flat().reduce((a, b) => a + b), data.test.length);
    assert.ok(complete[key].macroF1 >= 0 && complete[key].macroF1 <= 1);
  }
});
