import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DEFAULT_PARAMS as p, validParams, validObject, validTask, formatNumber, formula,
  evaluate, inspect, counterexample, checkAnswer
} from '../assets/js/lesson/math.mjs';

const task = (kind, extra) => ({ id: 't1', prompt: 'Проверка', kind, ...extra });
const line = Object.freeze({ a: 0, h: 2, k: -1 });
const down = Object.freeze({ a: -0.5, h: -2.5, k: 0.4 });

function rejected(result, code) {
  assert.equal(result.ok, false);
  assert.equal(result.code, code);
  assert.ok(result.error.length > 0);
  assert.equal(Object.hasOwn(result, 'expected'), false);
}

test('Начальная сцена и запись формул без двойных знаков, лишних единиц и минус нуля', () => {
  assert.deepEqual(p, { a: 1, h: 3, k: 1 });
  assert.equal(formula(p), 'y = (x − 3)² + 1');
  assert.equal(formula(down), 'y = −0,5·(x + 2,5)² + 0,4');
  assert.equal(formula(down, 'en'), 'y = −0.5·(x + 2.5)² + 0.4');
  assert.equal(formula({ a: -1, h: -0, k: -0 }), 'y = −x²');
  assert.equal(formula({ a: 1, h: 0, k: -1 }), 'y = x² − 1');
  assert.equal(formula(line), 'y = −1');
  assert.equal(formatNumber(-0), '0');
  assert.equal(formatNumber(-0.0000001), '−0,0000001');
  assert.throws(() => formula({}), TypeError);
  assert.throws(() => formatNumber(NaN), TypeError);
  assert.throws(() => evaluate(p, '3'), TypeError);
});

test('Входные данные ограничены схемой, диапазонами и шагом ползунков', () => {
  for (const sign of [-1, 1]) {
    assert.ok(validParams({ a: sign * 2, h: sign * 5, k: sign * 5 }));
    assert.ok(validParams({ a: sign * 0.1, h: sign * 4.9, k: sign * 0.3 }));
  }
  const getter = { ...p, get h() { throw new Error('Вычисление свойства запрещено'); } };
  for (const input of [
    null, [], {}, Object.create(p), getter, { a: 1, k: 2 }, { ...p, extra: true }, { ...p, [Symbol()]: 0 },
    ...[2.1, -2.1, 0.05, Infinity, NaN, true, '1', null].map(a => ({ ...p, a })),
    { ...p, h: -5.1 }, { ...p, k: 5.1 }
  ]) {
    assert.equal(validParams(input), false);
    rejected(inspect(input, 'formula'), 'params');
    rejected(counterexample(input, 'alwaysUp'), 'params');
    rejected(checkAnswer(input, task('axis'), 3), 'params');
  }
  for (const object of [undefined, 'other', 'constructor', ['vertex'], { name: 'curve' }]) {
    assert.equal(validObject(p, object), false);
    rejected(inspect(p, object), 'object');
  }
  rejected(counterexample(p, 'unknown'), 'claim');
  rejected(inspect(p, 'formula', 0), 'x');
  for (const x of [undefined, null, '1', -50.001, 50.001, 1.0001]) rejected(inspect(p, 'point', x), 'x');
});

test('Задания содержат только ожидаемые поля, аргумент x нужен для значения функции', () => {
  assert.ok(validTask(p, task('value', { x: -10, independent: true })));
  assert.ok(validTask(p, task('value', { x: 10, id: 'a'.repeat(80), prompt: 'x'.repeat(500) })));
  for (const input of [
    null, task('other'), task('vertex', { x: 0 }), task('axis', { independent: 'true' }),
    task('zero', { prompt: ' ' }), task('axis', { id: '' }), task('axis', { id: 'a'.repeat(81) }),
    task('zero', { prompt: 'x'.repeat(501) }), task('zero', { expected: 0 }), task('value'),
    ...[Infinity, null, -10.001, 10.001, '2', 0.0001].map(x => task('value', { x }))
  ]) {
    assert.equal(validTask(p, input), false);
    rejected(checkAnswer(p, input, 0), 'task');
  }
});

test('Подстановка в многочлен совпадает с формой ax² + bx + c на всей сетке параметров', () => {
  // По одной абсциссе для каждого из 418 241 наборов (a, h, k).
  // Коэффициенты раскрытого многочлена хранятся как целые числа вплоть до деления.
  let index = 0;
  for (let a = -20; a <= 20; a++) {
    for (let h = -50; h <= 50; h++) {
      for (let k = -50; k <= 50; k++) {
        const x = (++index * 811) % 100001 - 50000;
        const b = -2 * a * h * 100;
        const c = a * h * h * 10000 + k * 1000000;
        const params = { a: a / 10, h: h / 10, k: k / 10 };
        assert.equal(evaluate(params, x / 1000), (a * x * x + b * x + c) / 10000000);
      }
    }
  }
  assert.equal(evaluate(p, Math.PI), (Math.PI - 3) ** 2 + 1);
  assert.equal(evaluate(p, 60), 3250);
});

test('Вершина и ось симметрии опираются на квадрат, точка на кривой вычисляется подстановкой', () => {
  for (const params of [p, down]) {
    const vertex = inspect(params, 'vertex');
    assert.equal(vertex.kind, 'proof');
    assert.ok(vertex.text.includes(params.a > 0 ? 'y ≥ 1' : 'y ≤ 0,4'));
    assert.equal(inspect(params, 'symmetry').kind, 'proof');
    assert.equal(inspect(params, 'curve').kind, 'observation');
    assert.equal(evaluate(params, params.h), params.k);
    for (const t of [0.125, 1, 5]) {
      const y = evaluate(params, params.h + t);
      assert.equal(y, evaluate(params, params.h - t));
      assert.equal(Math.sign(y - params.k), Math.sign(params.a));
    }
  }
  const point = inspect({ a: -0.1, h: -2.2, k: -0.8 }, 'point', -1.001);
  assert.equal(point.kind, 'calculation');
  assert.deepEqual(point.point, { x: -1.001, y: -0.9437601 });
  assert.ok(point.text.includes('−0,1·(−1,001 + 2,2)² − 0,8 = −0,9437601'));
  assert.equal(inspect(p, 'point', -50).point.y, 2810);
  assert.equal(inspect(p, 'point', 50).point.y, 2210);
});

test('Доказательство сдвига сопоставляет точки для любой абсциссы, включая сдвиг влево', () => {
  for (const [params, ru, en] of [[p, 't + 3', 't + 3'], [down, 't − 2,5', 't − 2.5']]) {
    for (const [lang, shift] of [['ru', ru], ['en', en]]) {
      const { kind, text } = inspect(params, 'h', undefined, lang);
      assert.equal(kind, 'proof');
      assert.ok(text.includes('x = ' + shift));
      assert.ok(text.includes(formula({ ...params, h: 0 }, lang)));
      assert.ok(text.includes('x = t.'));
    }
    for (const x of [-4, 0, 1.5, 3]) {
      assert.equal(evaluate(params, x + params.h), evaluate({ ...params, h: 0 }, x));
    }
  }
  assert.match(inspect({ ...p, h: 0 }, 'h').text, /Горизонтального сдвига нет/);
});

test('Значение функции проверяется до семи знаков и на границах диапазона', () => {
  for (const [params, x, y] of [
    [{ a: 0.1, h: 0, k: 0 }, 0.001, 0.0000001],
    [{ a: -1.9, h: -5, k: 5 }, 9.999, -422.4430019],
    [{ a: 2, h: 5, k: 5 }, -10, 455],
    [{ a: -2, h: -5, k: -5 }, 10, -455]
  ]) {
    const current = task('value', { x });
    const result = checkAnswer(params, current, y);
    assert.ok(result.correct);
    assert.equal(result.expected, y);
    assert.ok(result.text.includes(formatNumber(y)));
    assert.equal(checkAnswer(params, current, y - 0.0000001).correct, false);
  }
});

test('При a = 0 нет вершины и единственной вертикальной оси, прямая остаётся доступной', () => {
  assert.ok(validParams(line));
  assert.equal(evaluate(line, -2.1), line.k);
  for (const object of ['vertex', 'symmetry']) {
    assert.equal(validObject(line, object), false);
    const fact = inspect(line, object);
    assert.equal(fact.kind, 'unknown');
    assert.match(fact.text, /Любая вертикальная/);
    assert.ok(fact.objects.every(id => validObject(line, id)));
  }
  assert.equal(inspect(line, 'point', 1).point.y, line.k);
  for (const kind of ['vertex', 'axis', 'zero', 'value', 'direction', 'symmetry', 'extremum']) {
    rejected(checkAnswer(line, task(kind, kind === 'value' ? { x: 1 } : {}), 0), 'task');
  }
});

test('Каждый контрпример опровергает конкретное утверждение без изменения исходной сцены', () => {
  const claims = {
    alwaysUp: q => q.a < 0,
    alwaysPositive: q => q.a !== 0 && evaluate(q, q.h) < 0,
    alwaysHasRoots: q => -q.k / q.a < 0,
    alwaysParabola: q => q.a === 0
  };
  for (const initial of [p, down, line, Object.freeze({ a: 0, h: 0, k: 0 })]) {
    for (const [claim, verify] of Object.entries(claims)) {
      const fact = counterexample(initial, claim);
      assert.equal(fact.kind, 'counterexample');
      assert.notEqual(fact.params, initial);
      assert.ok(validParams(fact.params) && verify(fact.params));
      assert.ok(fact.text.includes(formula(fact.params)));
      assert.ok(fact.objects.every(id => validObject(fact.params, id)));
    }
  }
});

test('Все семь видов ответа проверяются независимо от текста задания, ошибка не раскрывает ответ', () => {
  for (const [params, kind, expected, wrong] of [
    [p, 'vertex', { x: 3, y: 1 }, { x: -3, y: 1 }], [p, 'axis', 3, { x: 3, y: 1 }],
    [p, 'zero', 3, -3], [p, 'direction', 'up', 'down'], [down, 'direction', 'down', 'up'],
    [down, 'symmetry', -2.5, 2.5], [down, 'extremum', 0.4, -2.5], [down, 'value', -2.725, 0]
  ]) {
    const current = task(kind, { independent: true, ...(kind === 'value' ? { x: 0 } : {}) });
    const right = checkAnswer(params, current, expected), miss = checkAnswer(params, current, wrong);
    assert.ok(right.ok && right.correct && right.objects.every(id => validObject(params, id)));
    assert.ok(miss.ok && !miss.correct);
    assert.deepEqual(miss.expected, expected);
    assert.deepEqual(miss.objects, []);
    assert.doesNotMatch(miss.text, /[0-9]|вверх|вниз/);
  }
  assert.ok(checkAnswer(p, task('axis'), { x: 3, y: 0 }).correct);
  assert.ok(checkAnswer(p, task('vertex'), { x: 3 + 1e-9, y: 1 - 1e-9 }).correct);
  assert.equal(checkAnswer(p, task('axis'), 3 + 2e-8).correct, false);
});

test('Невалидный ответ отличается от математической ошибки, строки в числа не превращаются', () => {
  for (const value of [null, undefined, '3', true, [3], {}, { x: 3 }, { x: '3', y: 1 }, { x: 3, y: 1, z: 0 }, NaN, Infinity]) {
    for (const kind of ['vertex', 'axis', 'zero', 'direction', 'symmetry', 'extremum']) {
      rejected(checkAnswer(p, task(kind), value), 'answer');
    }
  }
  rejected(checkAnswer(p, task('value', { x: 3 }), '1'), 'answer');
  rejected(checkAnswer(p, task('direction'), 'UP'), 'answer');
});

test('Локальные английские объяснения сохраняют вид вывода, числа и действия на доске', () => {
  for (const params of [p, down, line]) {
    for (const id of ['curve', 'vertex', 'axisX', 'axisY', 'symmetry', 'a', 'h', 'k', 'formula', 'point']) {
      const x = id === 'point' ? -1.25 : undefined;
      const ru = inspect(params, id, x), en = inspect(params, id, x, 'en');
      assert.equal(ru.kind, en.kind);
      assert.deepEqual(ru.objects, en.objects);
      assert.deepEqual(ru.text.match(/\d+/g), en.text.match(/\d+/g));
      assert.doesNotMatch(en.text, /[А-ЯЁа-яё]/);
      assert.ok(ru.objects.every(object => validObject(params, object)));
    }
  }
  assert.match(checkAnswer(down, task('extremum'), 0.4, 'en').text, /maximum value is 0\.4/);
});
