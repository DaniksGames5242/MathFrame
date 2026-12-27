import test from 'node:test';
import assert from 'node:assert/strict';
import commands from '../assets/js/lesson/dialog/commands.js';
import { createPlayer } from '../assets/js/lesson/player.mjs';

const { parse, validate, validParams, validObject } = commands;

const params = { a: 1, h: 3, k: 1 };
const scene = { params, selection: null, task: null, player: { status: 'idle' } };
const task = { ...scene, task: { kind: 'vertex' }, player: { status: 'paused' } };
const inspect = object => ({ type: 'inspect', object });
const clarify = reason => ({ type: 'clarify', reason });

test('Гостевой вход и локальное управление уроком на русском', () => {
  const cases = {
    start: ['Завтра контрольная по параболам, я запутался.', 'Я запуталась', 'Ничего не понимаю', 'Начать'],
    mute: ['Выключи озвучку', 'Останови озвучку', 'Без звука', 'Убери звук', 'Mute', 'Stop narration'],
    speak: ['Озвучь', 'Включи озвучку', 'Прочитай вслух', 'Read aloud'],
    pause: ['Стоп!', 'Пауза', 'Останови рассказ', 'Поставь на паузу'],
    resume: ['Продолжить', 'Продолжай!', 'Вернись к объяснению', 'Дальше'],
    next: ['Следующий кадр', 'Следующий шаг'],
    replay: ['Повтори', 'Ещё раз', 'Объясни ещё раз'],
    hint: ['Подсказка', 'Дай подсказку', 'Подскажи, пожалуйста!'],
  };
  for (const [type, phrases] of Object.entries(cases)) {
    for (const phrase of phrases) assert.deepEqual(parse(phrase, task), { type }, phrase);
  }
  for (const type of ['start', 'mute', 'speak']) {
    assert.equal(validate({ type }, task), null, type + ' доступна только локально');
  }
});

test('Однозначный вопрос, явное выделение и ссылка на выделенное', () => {
  const cases = {
    vertex: ['Где вершина?', 'Покажи вершину параболы', 'Как найти координаты вершины?', 'Покажи, где вершина у этой параболы?'],
    axisX: ['Объясни ось X', 'Где ось абсцисс?', 'Ось икс', 'Ось О икс'],
    axisY: ['Расскажи об оси ординат', 'Ось Y', 'Ось игрек'],
    symmetry: ['Покажи ось симметрии', 'Где ось симметрии параболы?'],
    curve: ['Где график?', 'Парабола', 'Направление ветвей', 'Куда направлены ветви?', 'Which way does it open?'],
    formula: ['Расскажи про формулу', 'Уравнение параболы'],
    a: ['Что означает a?', 'Коэффициент а', 'Почему ветви параболы направлены вверх?', 'Why does it open down?'],
    h: ['Что такое h?', 'За что отвечает аш?', 'Горизонтальный сдвиг', 'Что значит буква h?', 'Почему в скобках минус?'],
    k: ['Объясни k', 'Сдвиг по y'],
  };
  for (const [object, phrases] of Object.entries(cases)) {
    for (const phrase of phrases) assert.deepEqual(parse(phrase, scene), inspect(object), phrase);
    const selected = { ...scene, selection: object };
    assert.deepEqual(parse('А почему здесь так?', selected), inspect(object));
    assert.deepEqual(parse('Что это?', selected), inspect(object));
    assert.deepEqual(parse('Где вершина?', selected), inspect('vertex'));
  }
  assert.deepEqual(parse('Выдели график', scene), { type: 'select', object: 'curve' });
  assert.deepEqual(parse('Укажи на вершину', scene), { type: 'select', object: 'vertex' });
  assert.deepEqual(parse('Сними выделение', scene), { type: 'select', object: null });
});

test('Неоднозначности требуют уточнения, черновик ответа не считается точкой на графике', () => {
  for (const q of ['Почему здесь так?', 'А здесь почему?', 'Почему вот тут так?', 'Что выделено?', 'Покажи ось', 'Вершина или график?', 'Объясни h и k']) {
    assert.deepEqual(parse(q, scene), clarify('object'), q);
  }
  assert.deepEqual(parse('Ось Y', scene, 'object'), inspect('axisY'));
  const selected = { ...task, selection: 'point', point: { x: -3, y: 1 } };
  assert.deepEqual(parse('Что это значит?', selected), clarify('x'));
  const replaced = { ...scene, selection: 'axisX', fact: { kind: 'proof', objects: ['vertex', 'formula'] } };
  assert.deepEqual(parse('Почему здесь так?', replaced), clarify('object'));
  assert.deepEqual(parse('Значение функции?', task), clarify('x'));
  assert.deepEqual(parse('−2,5', task, 'x'), { ...inspect('point'), x: -2.5 });
  assert.deepEqual(parse('Чему равен y при x = 2?', scene), { ...inspect('point'), x: 2 });
  assert.deepEqual(parse('При икс равно минус два', scene), { ...inspect('point'), x: -2 });
  assert.deepEqual(parse('Чему равен игрек, если икс равен двум?', scene), { ...inspect('point'), x: 2 });
  assert.deepEqual(parse('Вычисли f(3.125)', scene), { ...inspect('point'), x: 3.125 });
  assert.deepEqual(parse('Чему равно значение функции в точке −2,5?', scene), { ...inspect('point'), x: -2.5 });
  assert.deepEqual(parse('Посчитай эф от минус трёх', scene), { ...inspect('point'), x: -3 });
  assert.equal(parse('3', task), null, 'число само по себе не проверяется как ответ');
  assert.deepEqual(parse('Дай контрпример', scene), clarify('claim'));
  assert.deepEqual(parse('Корни', scene, 'claim'), { type: 'counterexample', claim: 'alwaysHasRoots' });
  assert.deepEqual(parse('Измени параметр', scene), clarify('parameter'));
  assert.deepEqual(parse('аш минус два', scene, 'parameter'), { type: 'set', params: { h: -2 } });
});

test('Только четыре проверяемых утверждения, без потери условий', () => {
  const cases = {
    alwaysUp: ['Всегда ли ветви вверх?', 'Ветви параболы всегда направлены вверх?', 'Ветви всегда вверх?', 'Always opens upward?'],
    alwaysPositive: ['Всегда ли y положителен?', 'y всегда > 0?', 'Функция всегда положительна?', 'Всегда выше нуля?', 'Always positive?'],
    alwaysHasRoots: ['Всегда ли у параболы есть корни?', 'У функции всегда есть нули?', 'А всегда ли есть действительные корни?', 'Всегда есть корни?', 'Always has roots?'],
    alwaysParabola: ['График всегда парабола?', 'Правда ли, что это всегда парабола?', 'Всегда парабола?', 'Always a parabola?'],
  };
  for (const [claim, phrases] of Object.entries(cases)) {
    const command = { type: 'counterexample', claim };
    assert.deepEqual(validate(command, task), command);
    for (const phrase of phrases) assert.deepEqual(parse(phrase, scene), command, phrase);
  }
  for (const q of ['Ветви вверх?', 'Всегда ли при a > 0 ветви направлены вверх?',
    'У параболы всегда два корня?', 'Всегда ли y ≥ 0?', 'Всегда ли это не парабола?']) {
    assert.equal(parse(q, scene), null, q);
  }
});

test('Только явные присваивания. Запрещены дубликаты, вычисляемые выражения и посторонние команды', () => {
  for (const q of ['h = −2', 'Установи h на -2', 'аш равно минус два', 'Поставь параметр h равным −2', 'Поставь h равным минус двум']) {
    assert.deepEqual(parse(q, scene), { type: 'set', params: { h: -2 } }, q);
  }
  assert.deepEqual(parse('a=-1,5, h=2 и k = +3', scene), { type: 'set', params: { a: -1.5, h: 2, k: 3 } });
  assert.deepEqual(parse('Задай аш минус два с половиной', scene), { type: 'set', params: { h: -2.5 } });
  assert.deepEqual(parse('Set h to two and a half and k to one', scene), { type: 'set', params: { h: 2.5, k: 1 } });
  for (const q of ['', ' ', null, 'a=1 и a=2', 'h=3 или h=4', 'h-2', 'h = 1+1', 'a=1e2',
    'Что значит h = -2?', 'Не меняй h на 0', 'Не давай подсказку', 'h=1 и продолжай', 'Сделай всё за меня', 'x − 2', 'икс минус два',
    'Проверь (3,1)', '<b>вершина</b>', ' '.repeat(500) + 'пауза']) assert.equal(parse(q, task), null, q);
});

test('Предложения модели сохраняют указанные числа, знак и область утверждения', () => {
  const { proposal } = commands;
  const point = { type: 'inspect', object: 'point', x: -2.5 };
  for (const q of ['Возьми −2,5', 'Для минус двух с половиной', 'При минус два с половиной', 'Use minus two and a half']) {
    assert.deepEqual(proposal(point, task, q), point);
  }
  for (const q of ['Что там в точке?', 'Возьми 2,5', 'При x = −2,501', 'Try plus two and a half']) {
    assert.deepEqual(proposal(point, task, q), clarify('x'));
  }
  const set = { type: 'set', params: { h: -2, k: 3 } };
  assert.deepEqual(proposal(set, scene, 'Сделай h равным минус двум, а k трём'), set);
  assert.deepEqual(proposal(set, scene, 'Сделай h равным минус двум'), clarify('parameter'));
  assert.equal(proposal(set, task, 'h = -2, k = 3'), null);
  const counter = { type: 'counterexample', claim: 'alwaysPositive' };
  assert.deepEqual(proposal(counter, scene, 'Правда, что всегда y > 0?'), counter);
  for (const q of ['Всегда y ≥ 0?', 'Всегда y > 0,1?', 'Если a и k положительны, y всегда положителен?', 'Always positive when a is positive?']) {
    assert.deepEqual(proposal(counter, scene, q), { type: 'unsupported' });
  }
});

test('Клиент и relay принимают одну схему, пересобирая команды без ссылок на оригинал', () => {
  const cmd = { type: 'set', params: { a: 2, h: -5, k: 4.9 } };
  const clean = validate(cmd, scene);
  assert.deepEqual(clean, cmd);
  assert.notEqual(clean, cmd);
  assert.notEqual(clean.params, cmd.params);
  assert.equal(validate(cmd, task), null);
  for (const object of ['curve', 'vertex', 'axisX', 'axisY', 'symmetry', 'a', 'h', 'k', 'formula', 'point']) {
    assert.equal(validObject(object, params), true);
    const select = { type: 'select', object };
    assert.deepEqual(validate(select, task), select);
    const command = object === 'point' ? { ...inspect('point'), x: -0.555 } : inspect(object);
    assert.deepEqual(validate(command, task), command);
  }
  for (const reason of ['object', 'x', 'claim', 'parameter']) assert.deepEqual(validate(clarify(reason), task), clarify(reason));
  for (const type of ['pause', 'resume', 'next', 'replay', 'hint', 'unsupported']) {
    assert.deepEqual(validate({ type }, task), { type });
  }
  for (const type of ['hint', 'pause', 'next', 'replay']) assert.equal(validate({ type }, scene), null);
  assert.deepEqual(validate({ type: 'resume' }, scene), { type: 'resume' });
  const line = { ...scene, params: { a: 0, h: 3, k: 1 } };
  for (const object of ['vertex', 'symmetry']) {
    assert.deepEqual(validate(inspect(object), line), inspect(object));
    assert.equal(validate({ type: 'select', object }, line), null);
  }
  assert.deepEqual(validate(inspect('curve'), line), inspect('curve'));
});

test('Границы диапазона, шаг и координаты проверяются без округления или приведения строк', () => {
  for (let n = -50; n <= 50; n++) {
    assert.equal(validParams({ a: n / 10, h: 0, k: 0 }), Math.abs(n) <= 20);
    assert.equal(validParams({ a: 0, h: n / 10, k: -n / 10 }), true);
  }
  assert.equal(validParams({ h: 1 }), false);
  assert.equal(validParams({ h: 1 }, true), true);
  for (const invalid of [null, [], {}, 'a', { a: 2.1 }, { h: -5.1 }, { k: 5.1 }, { h: 0.01 },
    { k: NaN }, { h: Infinity }, { a: '1' }, { key: 1 }, { h: 1, typo: 2 }, { h: 1.0000000000000002 }]) {
    assert.equal(validate({ type: 'set', params: invalid }, scene), null);
  }
  for (const x of [undefined, '2', null, [], NaN, -Infinity, 0.0001, 50.001]) {
    assert.equal(validate({ ...inspect('point'), x }, scene), null);
  }
  assert.equal(validate(inspect('point'), scene), null);
});

test('Свободный текст модели и операции за пределами диалога отклоняются целиком', () => {
  for (const type of ['answer', 'ask', 'explain', 'clearTask', 'point', 'camera', 'narration', 'spoken', 'reset', 'code']) {
    assert.equal(validate({ type }, task), null, type);
  }
  const inherited = Object.create({ type: 'inspect' });
  inherited.object = 'vertex';
  const accessor = { get type() { throw new Error('нельзя вызывать'); } };
  for (const invalid of [null, true, undefined, '{"type":"pause"}', [inspect('vertex')], Object.create(null),
    inherited, accessor, { type: 'pause', text: 'любой текст' }, { type: 'hint', [Symbol()]: 'extra' },
    { type: 'select', object: ['vertex'] }, inspect('axis'), { ...inspect('curve'), x: 2 }, { type: 'set' },
    { type: 'clarify', reason: 'любой вопрос' }, { type: 'counterexample', claim: 'alwaysDown' },
    { type: 'unsupported', html: '<b>текст</b>' }, JSON.parse('{"type":"pause","__proto__":{}}')]) {
    assert.equal(validate(invalid, task), null);
  }
  assert.equal(validate(inspect('vertex'), null), null);
});

test('English commands and replies to local clarification prompts', () => {
  const cases = [
    ['Start', { type: 'start' }], ['I’m confused', { type: 'start' }],
    ['Pause', { type: 'pause' }], ['Continue', { type: 'resume' }],
    ['Next frame', { type: 'next' }], ['Repeat', { type: 'replay' }],
    ['Hint', { type: 'hint' }], ['Please give me a hint', { type: 'hint' }],
    ['Where is the vertex?', inspect('vertex')], ['Show the axis of symmetry', inspect('symmetry')],
    ['Where’s the y-axis?', inspect('axisY')], ['What does h mean?', inspect('h')],
    ['Highlight the graph', { type: 'select', object: 'curve' }], ['Clear selection', { type: 'select', object: null }],
    ['Why here?', clarify('object')], ['Explain the axis', clarify('object')],
    ['X-axis', inspect('axisX'), 'object'], ['Point', clarify('x'), 'object'],
    ['Minus two', { ...inspect('point'), x: -2 }, 'x'],
    ['What is y when x = -2.5?', { ...inspect('point'), x: -2.5 }],
    ['Set h to minus two', { type: 'set', params: { h: -2 } }],
    ['Set parameters', clarify('parameter')], ['h −2', { type: 'set', params: { h: -2 } }, 'parameter'],
    ['Does it always open upward?', { type: 'counterexample', claim: 'alwaysUp' }],
    ['Does the function always have roots?', { type: 'counterexample', claim: 'alwaysHasRoots' }],
    ['Is y always positive?', { type: 'counterexample', claim: 'alwaysPositive' }],
    ['Is it always a parabola?', { type: 'counterexample', claim: 'alwaysParabola' }],
    ['Give me a counterexample', clarify('claim')],
    ['Opens upward', { type: 'counterexample', claim: 'alwaysUp' }, 'claim'],
    ['y > 0', { type: 'counterexample', claim: 'alwaysPositive' }, 'claim'],
    ['Has roots', { type: 'counterexample', claim: 'alwaysHasRoots' }, 'claim'],
    ['Is a parabola', { type: 'counterexample', claim: 'alwaysParabola' }, 'claim'],
  ];
  for (const [phrase, command, reason] of cases) assert.deepEqual(parse(phrase, scene, reason), command, phrase);
  assert.deepEqual(parse('Why here?', { ...scene, selection: 'axisX' }), inspect('axisX'));
  for (const phrase of ['Does the graph always open upward if a > 0?', 'Is y always nonnegative?', 'Do not set h to 1']) {
    assert.equal(parse(phrase, scene), null, phrase);
  }
});

test('Реальный player выдаёт факт, прерывает рассказ и восстанавливает реплику по командам диалога', t => {
  const board = createPlayer();
  t.after(() => board.destroy());
  const { dialog, tutor } = board;
  const command = q => {
    const state = dialog.getState();
    return validate(parse(q, state), state);
  };
  const run = q => {
    const result = dialog.run(command(q));
    assert.equal(result.ok, true, q);
    return result;
  };
  const ask = { id: 'first', kind: 'vertex', prompt: 'Где вершина?', independent: true };
  assert.equal(tutor.run({ type: 'ask', task: ask }).ok, true);
  assert.equal(command('h = −2'), null);
  assert.equal(tutor.run({ type: 'explain', id: 'direct', frames: [
    { text: 'Посмотри на формулу.', objects: ['formula'] },
    { text: 'Теперь укажи на график.', objects: ['curve'] },
  ] }).ok, true);
  const before = dialog.getState();
  run('Выдели ось x');
  assert.equal(dialog.getState().player.status, 'paused');
  const fact = run('Почему здесь так?');
  assert.equal(fact.kind, 'observation');
  assert.deepEqual(dialog.getState().fact, fact);
  assert.deepEqual(dialog.getState().highlights, ['axisX']);
  run('Продолжить');
  assert.deepEqual(dialog.getState().player, before.player);
  assert.deepEqual(dialog.getState().highlights, before.highlights);
  assert.equal(dialog.getState().fact, null);
  run('Следующий кадр');
  assert.equal(dialog.getState().player.index, 1);
  run('Следующий кадр');
  assert.equal(dialog.getState().player.status, 'ended');
  assert.equal(command('Следующий кадр'), null);
  run('Повтори');
  assert.deepEqual(dialog.getState().player, before.player);
  run('Пауза');
  run('Подсказка');
  assert.equal(dialog.getState().assisted, true);
  assert.equal(board.run({ type: 'answer', answer: { x: 3, y: 1 } }).correct, true);
  assert.equal(command('Подсказка'), null);
});

test('Точность и вид вывода оставлены движку, в том числе для a = 0 и граничных x', t => {
  const board = createPlayer();
  t.after(() => board.destroy());
  const { dialog } = board;
  const query = q => {
    const state = dialog.getState();
    const result = dialog.run(validate(parse(q, state), state));
    assert.equal(result.ok, true, q);
    return result;
  };
  query('a = -0,5, h = −2, k = 1');
  const original = dialog.getState().params;
  assert.equal(query('Где вершина?').kind, 'proof');
  assert.equal(query('Всегда ли ветви вверх?').kind, 'counterexample');
  assert.deepEqual(dialog.getState().params, original);
  for (const x of [-50, -49.999, 0, 0.001, 50]) {
    const fact = query('f(' + x + ')');
    assert.equal(fact.kind, 'calculation');
    assert.equal(fact.point.x, x);
    assert.deepEqual(dialog.getState().fact, fact);
  }
  query('a = 0');
  const missing = query('Где ось симметрии?');
  assert.equal(missing.kind, 'unknown');
  assert.deepEqual(dialog.getState().fact, missing);
  assert.equal(validate(parse('Выдели вершину'), dialog.getState()), null);
});
