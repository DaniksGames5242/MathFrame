import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createPlayer } from '../assets/js/lesson/player.mjs';
import { parseEntry } from '../assets/js/lesson/scene.mjs';
import { createLesson } from '../assets/js/lesson/tutor/lesson.mjs';
import { createStudy, EVENT_LIMIT, readStudy } from '../assets/js/lesson/tutor/study.mjs';
import { splitByLearner, summarize } from '../tools/lesson-tutor/study/report.mjs';

// Только искусственные данные. Браузер и UTC-часы подменены для воспроизводимости.
function fixture() {
  const values = new Map([['progress', 'учебный шаг']]);
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  let day = 0;
  let seeds = 0;
  const now = () => Date.UTC(2026, 0, 1 + day, 9);
  const crypto = {
    getRandomValues(bytes) {
      bytes[0] = ++seeds;
      bytes[16] = seeds - 1;
      return bytes;
    }
  };
  const make = () => createStudy({ storage, now, crypto });
  return { values, storage, make, advance: n => { day += n; }, seeds: () => seeds };
}

const params = { a: 1, h: 3, k: 1 };
const check = { a: 1, h: -2, k: -1 };
function attempt(stage, error = 'none', assisted = false, number = 1) {
  return {
    stage, kind: 'vertex', params: stage === 'initial' ? params : check,
    correct: error === 'none', error, assisted, attempt: number
  };
}

test('До согласия нет идентификатора, назначения, записей или выгрузки', () => {
  const env = fixture();
  const study = env.make();
  assert.equal(study.status().consented, false);
  assert.equal(study.status().variant, null);
  for (const e of ['visit', 'start', 'attempt', 'explain', 'extra']) assert.equal(study.record(e), false);
  assert.equal(study.exportData(), null);
  assert.equal(env.seeds(), 0);
  assert.equal(env.values.size, 1);
});

test('Согласие выдаётся профилю, повтор и перезагрузка сохраняют вариант и один визит в день', () => {
  const env = fixture();
  const study = env.make();
  assert.ok(study.consent());
  assert.equal(study.status().variant, 'shift');
  assert.ok(study.record('visit'));
  const another = env.make();
  assert.ok(another.consent());
  assert.equal(env.seeds(), 1);
  assert.deepEqual(another.exportData(), study.exportData());
  env.advance(2);
  assert.ok(another.record('visit'));
  env.advance(-1);
  assert.ok(study.record('visit'));
  assert.deepEqual(study.exportData().events, [{ type: 'visit', day: 0 }, { type: 'visit', day: 2 }]);
  assert.equal(summarize([study.exportData()]).visits.returnedOnLaterUtcDay, 1);
  assert.ok(study.erase());
  assert.equal(another.record('visit'), false);
  assert.equal(another.exportData(), null);
  assert.deepEqual([...env.values], [['progress', 'учебный шаг']]);
  assert.ok(study.consent({ inProgress: true }));
  assert.equal(study.status().variant, 'substitution');
  assert.equal(another.record('start'), false);
  assert.equal(another.status().stale, true);
  assert.equal(another.status().canErase, false);
  assert.equal(another.consent(), false);
  assert.equal(another.erase(), false);
  assert.equal(another.exportData(), null);
  assert.equal(study.status().count, 1);
});

test('Отзыв из другой вкладки в момент записи не оставляет событий', () => {
  const env = fixture();
  const first = env.make();
  first.consent();
  const second = env.make();
  const save = env.storage.setItem;
  env.storage.setItem = (key, value) => {
    assert.ok(second.erase());
    save(key, value);
  };
  assert.equal(first.record('start'), false);
  assert.equal(first.status().consented, false);
  assert.deepEqual([...env.values], [['progress', 'учебный шаг']]);
});

test('Отказ хранилища при удалении выключает запись и даёт повторить удаление', () => {
  const env = fixture();
  const study = env.make();
  study.consent();
  const remove = env.storage.removeItem;
  env.storage.removeItem = () => { throw new Error('недоступно'); };
  assert.equal(study.erase(), false);
  assert.equal(study.status().canErase, true);
  assert.equal(study.record('start'), false);
  assert.equal(study.exportData(), null);
  env.storage.removeItem = remove;
  assert.ok(study.erase());
  assert.deepEqual([...env.values], [['progress', 'учебный шаг']]);
});

test('Переполнение хранилища видно в статусе, прошлые записи остаются доступны', () => {
  const env = fixture();
  const study = env.make();
  study.consent();
  const before = study.exportData();
  const save = env.storage.setItem;
  for (const fail of [() => { throw new Error('QuotaExceededError'); }, () => {}]) {
    env.storage.setItem = fail;
    assert.equal(study.record('start'), false);
    assert.equal(study.status().writeFailed, true);
    assert.equal(study.status().consented, true);
    assert.equal(study.status().canErase, true);
    assert.deepEqual(study.exportData(), before);
  }
  env.storage.setItem = save;
  assert.ok(study.record('start'));
  assert.equal(study.status().writeFailed, false);
  assert.equal(study.status().count, 2);
  assert.ok(study.erase());
});

test('Только известные признаки и относительные дни. Сырые поля не переживают запись и импорт', () => {
  const env = fixture();
  const study = env.make();
  study.consent();
  assert.equal(study.record('unexpected'), false);
  assert.equal(study.record('hint', { stage: 'constructor' }), false);
  assert.equal(study.record('explain', { diagnosis: 'unknown', variant: 'любая строка' }), false);
  assert.equal(study.record('attempt', { ...attempt('initial'), error: 'mirror' }), false);
  assert.equal(study.record('attempt', attempt('initial', 'axisSide')), false);
  assert.equal(study.record('attempt', attempt('initial', 'zeroSign')), false);
  assert.equal(study.record('attempt', { ...attempt('initial'), params: { a: 1, h: Infinity, k: 0 } }), false);
  assert.equal(study.record('attempt', { ...attempt('initial'), correct: false, error: 'чей-то ответ' }), false);
  const initial = attempt('initial', 'mirror');
  const raw = { ...initial, params: { ...params, name: 'Личные данные' },
    answer: { x: -3, y: 1 }, audio: 'Личные данные', timestamp: Date.now() };
  assert.ok(study.record('attempt', raw));
  assert.doesNotMatch(JSON.stringify([...env.values]), /Личные данные|answer|audio|timestamp/);
  const out = study.exportData();
  assert.deepEqual(out.events[1], { type: 'attempt', day: 0, ...initial });
  assert.equal('origin' in out, false);
  out.events[1] = { ...out.events[1], ...raw };
  out.name = 'Личные данные';
  assert.deepEqual(readStudy(out), study.exportData());
  out.events[1].error = 'Личные данные';
  assert.equal(readStudy(out), null);
  assert.equal(study.exportData().events[1].error, 'mirror');
});

test('Закрытые, повреждённые или заполненные хранилища не ломают урок и не включают сбор', () => {
  const denied = () => { throw new Error('недоступно'); };
  for (const [storage, readable] of [
    [null, false], [{ getItem: denied }, false], [{ getItem: () => null, setItem: denied }, true],
    [{ getItem: () => null, setItem() {}, removeItem() {} }, true]
  ]) {
    const study = createStudy({ storage });
    assert.equal(study.consent(), false);
    assert.equal(study.status().consented, false);
    assert.equal(study.record('visit'), false);
    assert.equal(study.exportData(), null);
    assert.equal(study.erase(), readable);
  }
  const env = fixture();
  assert.equal(createStudy({ storage: env.storage, crypto: null }).consent(), false);
  const study = env.make();
  study.consent();
  const key = [...env.values.keys()].find(k => k.endsWith(study.exportData().learner));
  env.values.set(key, '{');
  assert.equal(study.exportData(), null);
  assert.equal(study.record('visit'), false);
  assert.equal(study.status().canErase, true);
  assert.ok(study.erase());
  assert.equal(env.values.size, 1);
});

test('При достижении лимита сохраняется начало, выдача данных и удаление доступны', () => {
  const study = fixture().make();
  study.consent();
  for (let i = 1; i < EVENT_LIMIT; i++) assert.ok(study.record('hint', { stage: 'initial' }));
  assert.equal(study.status().full, true);
  assert.equal(study.record('start'), false);
  assert.equal(study.exportData().events.length, EVENT_LIMIT);
  assert.equal(study.exportData().events[0].type, 'visit');
  assert.ok(study.erase());
});

function lesson(id, { variant = 'shift', diagnosis = 'sign', mode = 'lesson',
  help = false, retry = false, abandon = false, inProgress = false } = {}) {
  const study = fixture().make();
  study.consent({ inProgress });
  assert.ok(study.record('start', { mode }));
  assert.ok(study.record('attempt', attempt('initial', 'mirror')));
  assert.ok(study.record('explain', { diagnosis, variant: ['sign', 'unknown'].includes(diagnosis) ? variant : null }));
  assert.ok(study.record('offer', { kind: 'vertex', params: check }));
  if (!abandon) {
    if (help) assert.ok(study.record('hint', { stage: 'transfer' }));
    assert.ok(study.record('attempt', attempt('transfer', retry ? 'mirror' : 'none')));
    if (retry) assert.ok(study.record('attempt', attempt('transfer', 'none', false, 2)));
    assert.ok(study.record('extra'));
    assert.ok(study.record('attempt', attempt('extra')));
  }
  return { ...study.exportData(), learner: id.toString(16).padStart(8, '0').padEnd(32, '0'), variant };
}

test('Первое самостоятельное решение отделено от помощи, повтора, отсева и позднего согласия', () => {
  const repeat = lesson(1, { retry: true });
  repeat.events.push(...lesson(1).events.slice(1));
  const result = summarize([
    repeat, lesson(2, { help: true }), lesson(3, { abandon: true }), lesson(4),
    lesson(5, { inProgress: true })
  ]);
  assert.equal(result.visits.consented, 5);
  assert.equal(result.visits.late, 1);
  assert.deepEqual(result.firstLesson, {
    started: 4, offered: 4, attempted: 3, firstUnassisted: 2, firstWithHelp: 1,
    firstCorrectUnassisted: 1, retried: 1, correctAfterRetry: 1, choseExtra: 3,
    attemptedExtra: 3, documentedPerStart: .25, correctAmongUnassisted: .5
  });
  assert.equal(summarize([]).firstLesson.documentedPerStart, null);
  assert.equal(summarize([]).firstLesson.correctAmongUnassisted, null);
});

test('Сравнение отдельно по диагнозу и условиям задачи, без обычного разбора', () => {
  const matched = lesson(2, { variant: 'substitution' });
  const first = lesson(1, { retry: true });
  const inputs = [
    first, matched, lesson(3, { diagnosis: 'unknown' }), lesson(4, { mode: 'error' }),
    lesson(5, { diagnosis: 'axis' })
  ];
  const result = summarize(inputs);
  assert.equal(result.randomizedExplanations.length, 3);
  const group = result.randomizedExplanations.find(g => g.mode === 'lesson' && g.diagnosis === 'sign');
  assert.equal(group.substitution.firstCorrectUnassisted, 1);
  assert.equal(group.shift.firstCorrectUnassisted, 0);
  assert.equal(group.sameTaskInBothArms, true);
  assert.equal(group.shiftMinusSubstitution.delta, -1);
  // По одному ученику в группе. Даже противоположные результаты совместимы с нулевой разностью.
  const [low, high] = group.shiftMinusSubstitution.interval95;
  assert.equal(low, -1);
  assert.ok(Math.abs(high - (-1 + Math.SQRT2 * 1.96 ** 2 / (1 + 1.96 ** 2))) < 1e-12);
  assert.equal(summarize([first]).randomizedExplanations[0].shiftMinusSubstitution, null);
  matched.events.find(e => e.type === 'offer').params.h = 2;
  const changed = summarize([matched, first]).randomizedExplanations[0];
  assert.equal(changed.sameTaskInBothArms, false);
  assert.equal(changed.shiftMinusSubstitution, null);
});

test('Разность учитывает отсев после начала разбора и скрыта при подмене варианта', () => {
  const earlyExit = lesson(1, { abandon: true });
  earlyExit.events.pop(); // Разбор начат, но до новой задачи ученик не дошёл.
  const success = lesson(2);
  const guided = lesson(3, { variant: 'substitution', help: true });
  const inputs = [earlyExit, success, guided];
  const group = summarize(inputs).randomizedExplanations[0];
  assert.equal(group.shift.started, 2);
  assert.equal(group.shift.offered, 1);
  assert.equal(group.shift.correctAmongUnassisted, 1);
  assert.equal(group.shiftMinusSubstitution.delta, 0.5);
  assert.ok(group.shiftMinusSubstitution.interval95[0] < 0);
  guided.events.find(e => e.type === 'explain').variant = 'shift';
  const mixed = summarize(inputs).randomizedExplanations[0];
  assert.equal(mixed.mismatchedAssignment, 1);
  assert.equal(mixed.shiftMinusSubstitution, null);
});

test('Оба варианта на настоящей доске дают одну проверочную задачу. Раскрытие вершины считается помощью', t => {
  const env = fixture();
  const reports = [];
  for (const variant of ['shift', 'substitution']) {
    const study = env.make();
    assert.ok(study.consent());
    const board = createPlayer({ entry: parseEntry('?mode=error'), lang: 'ru' });
    const lesson = createLesson(board.tutor, { study, render() {} });
    const off = board.tutor.on(lesson.handle);
    t.after(() => { off(); board.destroy(); });
    lesson.open(board.tutor.getState());
    for (const answer of [{ x: -3, y: 1 }, 3, -3]) assert.ok(board.run({ type: 'answer', answer }).ok);
    const steps = board.tutor.getState().player.total;
    for (let i = 0; i < steps; i++) assert.ok(board.run({ type: 'next' }).ok);
    const { task, params: { h, k } } = board.tutor.getState();
    assert.ok(task.independent);
    if (variant === 'substitution') assert.ok(board.run({ type: 'inspect', object: 'vertex' }).ok);
    assert.ok(board.run({ type: 'answer', answer: { x: h, y: k } }).correct);
    const report = study.exportData();
    assert.equal(report.variant, variant);
    assert.equal(report.events.find(e => e.type === 'explain').variant, variant);
    assert.deepEqual(report.events.filter(e => e.type === 'attempt').map(e => e.error),
      ['mirror', 'none', 'zeroSign', 'none']);
    reports.push(report);
    study.erase();
  }
  const { firstLesson, randomizedExplanations } = summarize(reports);
  assert.equal(firstLesson.firstWithHelp, 1);
  assert.equal(firstLesson.firstCorrectUnassisted, 1);
  assert.equal(randomizedExplanations.length, 1);
  assert.equal(randomizedExplanations[0].sameTaskInBothArms, true);
});

test('Снимки объединяются до разбиения по ученику. Конфликты и неверный формат отклоняются', () => {
  const a = lesson(1), b = lesson(5);
  const partial = { ...a, events: a.events.slice(0, 3) };
  assert.deepEqual(splitByLearner([partial, b, a, b]), { train: [a], test: [b] });
  assert.deepEqual(splitByLearner([a, b, partial]), { train: [a], test: [b] });
  assert.throws(() => summarize([a, { ...a, variant: 'substitution' }]), /истории/);
  assert.throws(() => summarize([{ ...a, learner: 'Имя' }]), /формату/);
  assert.equal(JSON.stringify(summarize([a])).includes(a.learner), false);
});

test('CLI пишет только явно запрошенные выборки, отказывается перезаписывать файлы', t => {
  const dir = mkdtempSync(join(tmpdir(), 'lesson-study-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'input.json');
  const out = join(dir, 'split');
  const cli = fileURLToPath(new URL('../tools/lesson-tutor/study/report.mjs', import.meta.url));
  const run = () => spawnSync(process.execPath, [cli, '--split', out, file], { encoding: 'utf8' });
  const a = lesson(1), b = lesson(5);
  writeFileSync(file, JSON.stringify([a, b, a]));
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), summarize([a, b]));
  assert.deepEqual(JSON.parse(readFileSync(join(out, 'train.json'))), [a]);
  assert.deepEqual(JSON.parse(readFileSync(join(out, 'test.json'))), [b]);
  assert.equal(run().status, 1);
});
