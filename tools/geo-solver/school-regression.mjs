import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solveGeometryProblem } from '../../assets/js/geo/geo-problem.js';

const trig = /тригонометр|синус|косинус|тангенс|\b(?:sin|cos|tan|tg|ctg)\b/i;
const expected = [
  ['Сумма двух углов параллелограмма равна 100°. Найдите больший угол параллелограмма.', 130, '°'],
  ['Найдите боковую сторону равнобедренного треугольника, если основание равно 16, а высота, проведённая к основанию, равна 6.', 10, ''],
  ['Длина прямоугольника 1 м, ширина 10 см. Найдите площадь в квадратных сантиметрах.', 1000, 'см²'],
  ['Длина прямоугольника 50 см, ширина 0,5 м. Найдите периметр в метрах.', 2, 'м'],
  ['Сторона квадрата 1/2 м. Найдите его периметр.', 2, 'м'],
  ['Сторона квадрата 1½ дм. Найдите его периметр в дециметрах.', 6, 'дм'],
  ['Сторона квадрата $\\frac{1}{2}$ метра. Найдите его периметр.', 2, 'м'],
  ['Сторона квадрата 1 1/2 м. Найдите его периметр.', 6, 'м'],
  ['Периметр квадрата 20 см. Найдите площадь в квадратных миллиметрах.', 2500, 'мм²'],
  ['Площадь квадрата 0,04 м². Найдите периметр в сантиметрах.', 80, 'см'],
  ['В треугольнике ABC AB = 3 м, BC = 400 см, угол ABC = 90°. Найдите AC в метрах.', 5, 'м'],
  ['В прямоугольном треугольнике ABC угол C = 90°, угол A = 30°, AB = 10 см. Найдите BC.', 5, 'см', /катет напротив угла 30°/i],
  ['Для 6 класса. В прямоугольном треугольнике ABC угол C = 90°, угол A = 30°, катет BC = 10 см. Найдите гипотенузу AB без тригонометрии.', 20, 'см', /катет напротив угла 30°/i],
  ['В прямоугольном треугольнике ABC угол C = 90°, гипотенуза AB = 30 см, угол B = 60°. Найдите BC.', 15, 'см', /30°/],
  ['В равнобедренном треугольнике ABC AB = BC = 7 см, угол B = 60°. Найдите AC.', 7, 'см', /углы при основании равны/],
  ['В равнобедренной трапеции ABCD основания AD = 12 и BC = 6, угол A равен 45°. Найдите площадь трапеции.', 27, '', /катеты равны/],
];
for (const [text, value, unit, how] of expected) test(text, async () => {
  const r = await solveGeometryProblem(text);
  assert.equal(r.ok, true, r.error);
  assert.equal(r.answers.length, 1);
  assert.ok(Math.abs(r.answers[0].value - value) < 1e-7, JSON.stringify(r.answers));
  assert.equal(r.answers[0].unit, unit);
  if (how) {
    const proof = r.steps.map(s => s.html).join(' ');
    assert.match(proof, how);
    assert.doesNotMatch(proof, trig);
  }
});

for (const text of [
  'Найдите периметр треугольника со сторонами 1, 2 и 4.',
  'Найдите площадь квадрата со стороной 0 см.',
  'Найдите площадь квадрата со стороной -4 см.',
  'Сторона квадрата 6 см, площадь квадрата 49 см². Найдите периметр.',
  'В равнобедренном треугольнике основание 10, боковая сторона 4. Найдите периметр.',
  'Найдите площадь прямоугольника длиной 6 см.',
  'В треугольнике ABC AB = 3, BC = 4. Найдите AC.',
  'В треугольнике ABC сторона AB = -3, BC = 4. Найдите AC.',
  'Сторона квадрата 1/0 м. Найдите его периметр.',
]) test('никакого численного ответа: ' + text, async () => {
  const r = await solveGeometryProblem(text);
  assert.equal(r.ok, false, JSON.stringify(r.answers));
  assert.equal(r.answers, undefined);
  assert.ok(r.error);
});

test('Запрет тригонометрии действует и для запасного ИИ-маршрута', async () => {
  const text = 'В треугольнике ABC AB = 4, BC = 6, угол B = 55°. Найдите AC.';
  let aiCalled = false;
  const aiSolve = async () => { aiCalled = true; return { steps: ['По теореме косинусов'], answer: 'число' }; };
  const limited = await solveGeometryProblem(text, { noTrig: true, aiSolve });
  assert.equal(limited.ok, false);
  assert.match(limited.error, /без тригонометрии/);
  assert.equal(aiCalled, false);
  const unrestricted = await solveGeometryProblem(text);
  assert.equal(unrestricted.ok, true);
  assert.match(unrestricted.steps.map(s => s.html).join(' '), trig);
});
