import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PARAMS as base, checkAnswer, inspect, validParams, validTask } from '../assets/js/lesson/math.mjs';
import { createPlayer } from '../assets/js/lesson/player.mjs';
import { makeScript } from '../assets/js/lesson/scene.mjs';
import { ask, diagnose, frames, hypothesis, issues, nextParams, observe, skills, tasks } from '../assets/js/lesson/tutor/curriculum.mjs';

const vertex = { x: 3, y: 1 };
const mirror = { x: -3, y: 1 };

function row(stage, answer, params = base, assisted = false, attempts = 1) {
  const { task } = ask(stage, params);
  const result = checkAnswer(params, task, answer);
  assert.equal(result.ok, true);
  return observe({ task, answer, result, state: { params }, assisted, attempts }, stage);
}

test('Программа связывает навыки, ошибки и задания движка', () => {
  for (const { requires } of Object.values(skills)) {
    assert.ok(requires.every(name => Object.hasOwn(skills, name)));
  }
  for (const { skill } of Object.values(issues)) assert.ok(skill === null || Object.hasOwn(skills, skill));
  for (const [stage, info] of Object.entries(tasks)) {
    const { task } = ask(stage, base);
    assert.ok(info.skills.every(name => Object.hasOwn(skills, name)));
    assert.ok(validTask(base, task));
    assert.equal(task.id, 'tutor-' + stage);
    assert.equal(task.independent, stage === 'transfer' || stage === 'extra');
  }
  assert.equal(ask('initial', base).point, undefined);
  assert.deepEqual(ask('initial', base, 'ru', true).point, mirror);
  assert.match(ask('axis', base).task.prompt, /3 на оси x/);
  assert.match(ask('zero', base).task.prompt, /x − 3/);
  assert.match(ask('zero', { a: -1, h: -2.5, k: 3 }).task.prompt, /x \+ 2,5/);
  assert.match(ask('zero', { a: -1, h: -2.5, k: 3 }, 'en').task.prompt, /x \+ 2\.5/);
  assert.equal(ask('initial', { ...base, a: 0 }), null);
  assert.equal(ask('unknown', base), null);
  assert.equal(nextParams({ ...base, a: 0 }), null);
  assert.deepEqual(frames('axis', { ...base, a: 0 }), []);
});

test('Перенос и следующее задание меняют обе координаты в допустимом диапазоне', () => {
  const transfer = nextParams(base);
  const extra = nextParams(transfer);
  assert.deepEqual(transfer, { a: 1, h: -2, k: 3 });
  assert.deepEqual(extra, { a: 1, h: 1, k: -2 });
  for (let x = -50; x <= 50; x++) {
    for (let y = -50; y <= 50; y++) {
      const start = { a: -0.5, h: x / 10, k: y / 10 };
      const first = nextParams(start);
      const more = nextParams(first);
      for (const [before, after] of [[start, first], [first, more], [start, more]]) {
        assert.ok(validParams(after));
        assert.equal(before.a, after.a);
        for (const name of ['h', 'k']) {
          assert.notEqual(before[name], after[name]);
          assert.equal(Number.isInteger(before[name]), Number.isInteger(after[name]));
        }
      }
    }
  }
});

test('Разметка следует решению движка и не сохраняет сырой ответ', () => {
  const examples = [
    ['initial', vertex, 'none'], ['initial', mirror, 'mirror'],
    ['initial', { x: 3, y: -1 }, 'height'], ['initial', { x: 4, y: 1 }, 'horizontal'],
    ['initial', { x: 1, y: 3 }, 'swap'], ['initial', { x: 8, y: 8 }, 'other'],
    ['axis', -3, 'axisSide'], ['axis', { x: -2, y: 0 }, 'axisSide'],
    ['axis', 1, 'axisScale'], ['axis', { x: 3, y: 1 }, 'offAxis'],
    ['zero', -3, 'zeroSign'], ['zero', 0, 'other'], ['extra', { x: 3 + 1e-10, y: 1 }, 'none']
  ];
  for (const [stage, answer, error] of examples) {
    const record = row(stage, answer);
    assert.deepEqual(record, {
      stage, kind: tasks[stage].kind, params: base, correct: error === 'none', assisted: false, attempt: 1, error
    });
  }
  assert.equal(observe({ result: { ok: false } }, 'axis'), null);
});

test('Диагностика различает пять исходов по префиксу, без утечки ответа на перенос', () => {
  const wrong = row('initial', mirror);
  const right = row('initial', vertex);
  const axis = row('axis', 3);
  const left = row('axis', -3);
  const zero = row('zero', 3);
  const opposite = row('zero', -3);
  const fresh = row('transfer', { x: -2, y: 3 }, nextParams(base));
  const outcomes = [
    [[wrong, left], 'axis'],
    [[wrong, left, row('axis', 3, base, true, 2), zero], 'axis'],
    [[wrong, row('axis', 2)], 'axis'],
    [[wrong, axis, opposite], 'sign'],
    [[wrong, axis, zero], 'slip'],
    [[right, zero], 'confident'],
    [[], 'unknown'], [[wrong], 'unknown'], [[right], 'unknown'],
    [[wrong, axis], 'unknown'], [[right, opposite], 'unknown'],
    [[wrong, zero], 'unknown'], [[wrong, axis, row('zero', 1)], 'unknown'],
    [[wrong, axis, row('zero', -3, base, true)], 'unknown'],
    [[wrong, axis, row('zero', -3, base, false, 2)], 'unknown'],
    [[wrong, row('axis', -3, base, true), opposite], 'unknown'],
    [[wrong, row('axis', 3, base, true), zero], 'unknown'],
    [[wrong, row('axis', { x: 3, y: 1 }), row('axis', { x: 3, y: 2 }, base, true, 2)], 'axis'],
    [[row('initial', vertex, base, true), zero], 'unknown'],
    [[row('initial', vertex, base, false, 2), zero], 'unknown'],
    [[row('initial', { x: 3, y: 2 }), axis, zero], 'unknown'],
    [[wrong, row('axis', { x: 3, y: 1 }), zero], 'unknown'],
    [[right, row('zero', -2, nextParams(base))], 'unknown']
  ];
  for (const [history, expected] of outcomes) {
    assert.equal(diagnose(history), expected);
    assert.equal(diagnose([...history, fresh]), expected);
    assert.ok(hypothesis(expected));
    assert.notEqual(hypothesis(expected), hypothesis(expected, 'en'));
  }
  assert.match(hypothesis('slip'), /могла/);
  assert.match(hypothesis('unknown'), /мало данных/);
});

test('Отрицательный и нулевой сдвиги не подменяют знак в диагностике', () => {
  const left = { a: -1.5, h: -1.2, k: -2.3 };
  assert.equal(diagnose([
    row('initial', { x: 1.2, y: -2.3 }, left),
    row('axis', -1.2, left), row('zero', 1.2, left)
  ]), 'sign');
  const centred = { a: 1, h: 0, k: 0 };
  assert.equal(row('zero', 0, centred).error, 'none');
  assert.equal(row('zero', 1, centred).error, 'other');
  assert.equal(row('initial', { x: -1, y: 0 }, centred).error, 'horizontal');
  assert.match(ask('zero', centred).task.prompt, /квадрат x²/);
  assert.match(frames('axisBridge', centred)[0].text, /На оси y/);
  assert.match(frames('unknown', centred)[1].text, /0² = 0/);
});

test('Подсказки не ставят точку и не выдают ответ стрелками сдвига', () => {
  for (const topic of ['hintAxis', 'hintZero', 'hintVertex']) {
    for (const step of frames(topic, base)) {
      assert.equal(step.params, undefined);
      assert.ok(step.objects.every(o => ['axisX', 'axisY', 'formula'].includes(o)));
      assert.doesNotMatch(step.text, /x = 3|\(3; 1\)/);
    }
  }
  assert.ok(frames('axis', base).at(-1).objects.includes('h'), 'При разборе ошибки показываем направление стрелкой');
});

test('Подстановка показывает оба знака и десятичную запись для языка страницы', () => {
  const left = { a: -1.5, h: -2.5, k: 3.1 };
  const [wrong, right] = frames('sign', left, 'en');
  assert.match(wrong.text, /\(2\.5 \+ 2\.5\)²/);
  assert.match(right.text, /\(−2\.5 \+ 2\.5\)² = 0.+y = 3\.1/);
  assert.match(frames('sign', left)[1].text, /\(−2,5 \+ 2,5\)² = 0.+y = 3,1/);
  assert.match(frames('slip', left, 'en')[0].text, /maximum.+3\.1/);
  assert.match(frames('slip', base)[0].text, /минимум.+1/);
});

test('Обе локали и оба способа объяснения дают допустимые кадры без ложного минимума', () => {
  const cases = [base, { a: -1.2, h: -2.4, k: -5 }, { a: 2, h: 0, k: -2.5 }, { a: -1, h: 0, k: 0 }];
  const topics = ['axis', 'axisBridge', 'hintAxis', 'hintZero', 'hintVertex', 'sign', 'unknown', 'slip', 'confident'];
  for (const params of cases) for (const lang of ['ru', 'en']) for (const topic of topics) {
    for (const variant of ['shift', 'substitution']) {
      const story = frames(topic, params, lang, variant);
      const locked = !['sign', 'unknown'].includes(topic) || variant !== 'shift';
      const script = makeScript('test', story, params, locked);
      assert.ok(script, topic);
      if (!locked) assert.notDeepEqual(script.steps[0].params, params, 'Сдвиг действительно меняет график');
      assert.deepEqual(script.steps.at(-1).params, params);
      assert.ok(story.every(step => step.objects.length && !/NaN|undefined|Infinity/.test(step.text)));
      if (lang === 'en') assert.ok(story.every(step => !/[а-яё]/i.test(step.text)));
      if (['sign', 'unknown', 'axisBridge'].includes(topic)) {
        const description = story.map(step => step.text).join(' ');
        assert.match(description, params.a > 0 ? /минимум|minimum/ : /максимум|maximum/);
        assert.equal(story.at(-1).text, inspect(params, 'vertex', undefined, lang).text);
      }
    }
  }
});

test('На реальной доске сдвиг меняет график, а подстановка объясняет отличие f(−3) от f(3)', () => {
  const board = createPlayer();
  try {
    const run = command => assert.ok(board.tutor.run(command).ok);
    run({ type: 'explain', id: 'shift', frames: frames('sign', base, 'ru', 'shift') });
    assert.equal(board.getState().params.h, 0);
    run({ type: 'next' });
    assert.equal(board.getState().params.h, 3);
    assert.ok(board.getState().highlights.includes('vertex'));
    run({ type: 'next' });
    run({ type: 'next' });
    assert.equal(board.getState().player.status, 'ended');
    const substitute = frames('sign', base);
    assert.match(substitute[0].text, /x = −3.+\(−3 − 3\)².+y = 37/);
    assert.match(substitute[1].text, /x = 3.+\(3 − 3\)² = 0.+y = 1/);
    run(ask('initial', base));
    run({ type: 'explain', id: 'hint', frames: frames('hintVertex', base) });
    assert.equal(board.getState().assisted, true);
  } finally { board.destroy(); }
});
