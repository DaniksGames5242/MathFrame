// Математика занятия о вершине параболы. Диапазоны те же, что в
// data/examples/vershina-paraboly.gms. На входе только данные, без разбора кода.
export const DEFAULT_PARAMS = Object.freeze({ a: 1, h: 3, k: 1 });
const OBJECTS = ['curve', 'vertex', 'axisX', 'axisY', 'symmetry', 'a', 'h', 'k', 'formula', 'point'];
const TASKS = ['vertex', 'axis', 'zero', 'value', 'direction', 'symmetry', 'extremum'];

// Допустимы только собственные поля с данными, без примесей и вычисляемых свойств.
export function record(input, required, optional = []) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  const proto = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return false;
  return required.every(key => Object.hasOwn(input, key)) &&
    Reflect.ownKeys(input).every(key => {
      if (!required.includes(key) && !optional.includes(key)) return false;
      const field = Object.getOwnPropertyDescriptor(input, key);
      return field.enumerable && Object.hasOwn(field, 'value');
    });
}

export function decimal(n, limit, scale) {
  return Number.isFinite(n) && Math.abs(n) <= limit && Math.round(n * scale) / scale === n;
}

export function validParams(params) {
  return record(params, ['a', 'h', 'k']) &&
    decimal(params.a, 2, 10) && decimal(params.h, 5, 10) && decimal(params.k, 5, 10);
}

export function validObject(params, object) {
  return validParams(params) && OBJECTS.includes(object) &&
    (params.a !== 0 || (object !== 'vertex' && object !== 'symmetry'));
}

const shortText = (s, max) => typeof s === 'string' && s.length <= max && s.trim() !== '';

export function validTask(params, task) {
  if (!validParams(params) || params.a === 0 || !record(task, ['id', 'kind', 'prompt'], ['x', 'independent'])) return false;
  return TASKS.includes(task.kind) && shortText(task.id, 80) && shortText(task.prompt, 500) &&
    (!Object.hasOwn(task, 'independent') || typeof task.independent === 'boolean') &&
    (task.kind === 'value' ? decimal(task.x, 10, 1000) : !Object.hasOwn(task, 'x'));
}

// Слова и формулы для обеих локалей строятся из одних и тех же проверенных
// величин. Их можно показать и озвучить целиком, не обращаясь к переводчику.
function notation(english) {
  const t = (ru, en) => english ? en : ru;
  const numbers = new Intl.NumberFormat(t('ru-RU', 'en-US'), { useGrouping: false, maximumFractionDigits: 10 });
  function num(n) {
    if (!Number.isFinite(n)) throw new TypeError(t('Нужно конечное число.', 'Enter a finite number.'));
    return numbers.format(n || 0).replace('-', '−');
  }
  const term = n => n === 0 ? '' : (n < 0 ? ' − ' : ' + ') + num(Math.abs(n));
  const coords = (x, y) => `(${num(x)}${t('; ', ', ')}${num(y)})`;
  const direction = a => a > 0 ? t('вверх', 'upward') : t('вниз', 'downward');
  function expression({ a, h, k }, x = 'x') {
    if (a === 0) return num(k);
    const factor = a === 1 ? '' : a === -1 ? '−' : num(a) + '·';
    const base = h === 0 && x === 'x' ? 'x' : `(${x}${term(-h)})`;
    return factor + base + '²' + term(k);
  }
  const equation = p => 'y = ' + expression(p);
  const invalidParams = () => fail('params', t(
    'Проверьте значения a, h и k и шаг 0,1.',
    'Check a, h and k. Use increments of 0.1.'));
  return { t, num, term, coords, direction, expression, equation, invalidParams };
}

const ru = notation(false), en = notation(true);
const locale = lang => lang === 'en' ? en : ru;

export function formatNumber(n, lang) {
  return locale(lang).num(n);
}

export function formula(params, lang) {
  const { t, equation } = locale(lang);
  if (!validParams(params)) throw new TypeError(t('Недопустимые параметры графика.', 'Invalid graph parameters.'));
  return equation(params);
}

export function evaluate(params, x) {
  if (!validParams(params) || !Number.isFinite(x)) throw new TypeError('Проверьте параметры графика и значение x.');
  const { a, h, k } = params;
  if (a === 0) return k || 0;
  // Для точек и задач считаем числитель в целых единицах 10⁻⁷.
  // При |x| ≤ 50, |h| ≤ 5, |a| ≤ 2 он по модулю меньше 2³⁶.
  if (decimal(x, 50, 1000)) {
    const dx = Math.round(x * 1000) - Math.round(h * 1000);
    return (Math.round(a * 10) * dx * dx + Math.round(k * 10) * 1_000_000) / 10_000_000 || 0;
  }
  // Отрисовке кривой нужны и промежуточные точки произвольной точности.
  return a * (x - h) ** 2 + k;
}

const fact = (kind, text, objects, data) => ({ ok: true, kind, text, objects, ...data });
const fail = (code, error) => ({ ok: false, code, error });

export function inspect(params, object, x, lang) {
  const { t, num, term, coords, direction, expression, equation, invalidParams } = locale(lang);
  if (!validParams(params)) return invalidParams();
  if (!OBJECTS.includes(object)) return fail('object', t('Выберите объект на доске.', 'Select an object on the board.'));
  if (object === 'point' ? !decimal(x, 50, 1000) : x !== undefined) {
    return fail('x', t(
      'Только для точки нужен x от −50 до 50 с точностью до тысячных.',
      'Only points need x. Use a value from −50 to 50 with up to three decimal places.'));
  }
  const { a, h, k } = params;
  const H = num(h), K = num(k), A = num(a);
  const sign = a > 0 ? '>' : '<', bound = a > 0 ? '≥' : '≤';
  if (!validObject(params, object)) {
    return fact('unknown', t(
      `При a = 0 получается прямая y = ${K}. У неё нет вершины параболы. Любая вертикальная прямая служит осью симметрии.`,
      `When a = 0, the graph is the line y = ${K}. It has no parabolic vertex. Every vertical line is an axis of symmetry.`
    ), ['a', 'curve']);
  }
  switch (object) {
    case 'curve':
      return fact('observation', a === 0
        ? t(`На доске горизонтальная прямая y = ${K}.`, `The board shows the horizontal line y = ${K}.`)
        : t(`На доске парабола ${equation(params)}. Её ветви направлены ${direction(a)}.`,
            `The board shows the parabola ${equation(params)}. It opens ${direction(a)}.`), ['curve']);
    case 'formula':
      return fact('calculation', t(
        `В формулу y = a(x − h)² + k подставим a = ${A}, h = ${H}, k = ${K}. Получим ${equation(params)}.`,
        `Substitute a = ${A}, h = ${H}, k = ${K} into y = a(x − h)² + k. This gives ${equation(params)}.`
      ), ['formula', 'curve']);
    case 'axisX':
      return fact('observation', t(
        'Ось x идёт горизонтально. Справа от нуля числа положительные, слева отрицательные. На этой оси y = 0.',
        'The x-axis is horizontal. Positive numbers are to the right of zero, negative numbers to the left. On this axis, y = 0.'
      ), ['axisX']);
    case 'axisY':
      return fact('observation', t(
        'Ось y идёт вертикально. Выше нуля числа положительные, ниже отрицательные. На этой оси x = 0.',
        'The y-axis is vertical. Positive numbers are above zero, negative numbers below. On this axis, x = 0.'
      ), ['axisY']);
    case 'vertex': {
      const square = expression({ a: 1, h, k: 0 });
      return fact('proof', t(
        `Квадрат ${square} неотрицателен и равен нулю только при x = ${H}. Так как a = ${A} ${sign} 0, то y ${bound} ${K}. Равенство достигается в вершине ${coords(h, k)}.`,
        `The square ${square} is nonnegative and equals zero only at x = ${H}. Since a = ${A} ${sign} 0, we get y ${bound} ${K}. Equality holds at the vertex ${coords(h, k)}.`
      ), ['vertex', 'formula']);
    }
    case 'symmetry':
      return fact('proof', t(
        `Пусть t ≥ 0 — расстояние до прямой x = ${H}. По обе стороны от неё выражение x${term(-h)} принимает значения −t и t. Их квадраты равны, значит, высоты точек совпадают. Ось симметрии — прямая x = ${H}.`,
        `Let t ≥ 0 be the distance to the line x = ${H}. On either side, x${term(-h)} takes the values −t and t. Their squares are equal, so both points have the same height. The axis of symmetry is x = ${H}.`
      ), ['symmetry', 'curve']);
    case 'a':
      if (a === 0) return fact('proof', t(
        `При a = 0 произведение a(x − h)² равно нулю для любого x. Остаётся прямая y = ${K}.`,
        `When a = 0, the product a(x − h)² is zero for every x. This leaves the line y = ${K}.`
      ), ['a', 'curve']);
      return fact('proof', t(
        `При удалении от x = ${H} квадрат растёт. Так как a = ${A} ${sign} 0, значение y ${a > 0 ? 'растёт' : 'убывает'}. Ветви направлены ${direction(a)}.`,
        `As x moves away from ${H}, the square increases. Since a = ${A} ${sign} 0, y ${a > 0 ? 'increases' : 'decreases'}. The parabola opens ${direction(a)}.`
      ), ['a', 'curve']);
    case 'h': {
      if (a === 0) return fact('proof', t(
        `Квадрат умножается на ноль. При любом h остаётся y = ${K}.`,
        `The square is multiplied by zero. Every h gives y = ${K}.`
      ), ['h', 'curve']);
      if (h === 0) return fact('proof', t(
        'При h = 0 имеем x − h = x. Горизонтального сдвига нет.',
        'When h = 0, we get x − h = x. There is no horizontal shift.'
      ), ['h', 'axisX', 'vertex']);
      const base = equation({ a, h: 0, k }), distance = num(Math.abs(h));
      return fact('proof', t(
        `Уравнение x${term(-h)} = 0 даёт x = ${H}. Для любого t при x = t${term(h)} получаем x${term(-h)} = t. Высота та же, что у графика ${base} при x = t. Весь график сдвигается на ${distance} ${h > 0 ? 'вправо' : 'влево'}.`,
        `Solving x${term(-h)} = 0 gives x = ${H}. For any t, setting x = t${term(h)} gives x${term(-h)} = t. This gives the same height as on the graph of ${base} at x = t. The whole graph shifts ${distance} to the ${h > 0 ? 'right' : 'left'}.`
      ), ['h', 'axisX', 'vertex']);
    }
    case 'k': {
      const base = equation({ a, h, k: 0 });
      const shift = k === 0 ? t('Вертикального сдвига нет.', 'There is no vertical shift.') : t(
        `Все точки графика ${base} сдвигаются на ${num(Math.abs(k))} ${k > 0 ? 'вверх' : 'вниз'}.`,
        `Every point on the graph of ${base} shifts ${k > 0 ? 'up' : 'down'} by ${num(Math.abs(k))}.`);
      return fact('proof', t(
        `К каждому значению a(x − h)² прибавляется k = ${K}. ${shift}`,
        `We add k = ${K} to every value of a(x − h)². ${shift}`
      ), ['k', 'axisY', 'curve']);
    }
    case 'point': {
      const y = evaluate(params, x);
      const substitution = a === 0 ? '' : expression(params, num(x)) + ' = ';
      const calculation = `f(${num(x)}) = ${substitution}${num(y)}.`;
      return fact('calculation', t(
        `${calculation} Точка ${coords(x, y)} лежит на графике.`,
        `${calculation} The point ${coords(x, y)} lies on the graph.`
      ), ['point', 'curve'], { point: { x, y } });
    }
  }
}

// Каждое утверждение относится ко всему семейству y = a(x − h)² + k.
// Предъявляем конкретный график и проверяем условие, которое опровергает тезис.
export function counterexample(params, claim, lang) {
  const { t, num, equation, invalidParams } = locale(lang);
  if (!validParams(params)) return invalidParams();
  const p = { ...params };
  const witness = (text, objects) => fact('counterexample',
    `${t('Контрпример —', 'A counterexample is')} ${equation(p)}. ${text}`, objects, { params: p });
  switch (claim) {
    case 'alwaysUp':
      p.a = -Math.abs(p.a || 1);
      return witness(t(
        `При a = ${num(p.a)} < 0 ветви направлены вниз.`,
        `Since a = ${num(p.a)} < 0, the parabola opens downward.`
      ), ['a', 'curve']);
    case 'alwaysPositive':
      p.a = p.a || 1;
      p.k = -Math.abs(p.k || 1);
      return witness(t(
        `В вершине f(${num(p.h)}) = ${num(p.k)} < 0.`,
        `At the vertex, f(${num(p.h)}) = ${num(p.k)} < 0.`
      ), ['vertex', 'curve']);
    case 'alwaysHasRoots':
      p.a = Math.abs(p.a || 1);
      p.k = Math.abs(p.k || 1);
      return witness(t(
        `Квадрат неотрицателен и a = ${num(p.a)} > 0, поэтому y ≥ ${num(p.k)} > 0. Действительных корней нет.`,
        `The square is nonnegative and a = ${num(p.a)} > 0, so y ≥ ${num(p.k)} > 0. There are no real roots.`
      ), ['axisX', 'vertex', 'curve']);
    case 'alwaysParabola':
      p.a = 0;
      return witness(t(
        'При a = 0 слагаемое с квадратом исчезает. График — горизонтальная прямая.',
        'When a = 0, the squared term vanishes. The graph is a horizontal line.'
      ), ['a', 'curve']);
    default:
      return fail('claim', t('Это утверждение пока нельзя проверить на доске.', 'The board cannot check that claim yet.'));
  }
}

const near = (a, b) => Math.abs(a - b) <= 1e-8;
const pointAnswer = value => record(value, ['x', 'y']) && Number.isFinite(value.x) && Number.isFinite(value.y);

export function checkAnswer(params, task, answer, lang) {
  const { t, num, term, coords, direction, invalidParams } = locale(lang);
  if (!validParams(params)) return invalidParams();
  if (!validTask(params, task)) return fail('task', t('Проверьте параметры задания.', 'Check the task parameters.'));
  const { a, h, k } = params;
  // expected предназначено для преподавателя. Подсветка и текст при ошибке
  // не выдают ответ ученику и не подменяют его собственную следующую попытку.
  const result = (correct, expected, text, objects) => fact('calculation',
    correct ? t('Верно. ', 'Correct. ') + text : t('Пока неверно.', 'Not quite.'),
    correct ? objects : [], { correct, expected });
  switch (task.kind) {
    case 'vertex':
      if (!pointAnswer(answer)) return fail('answer', t('Укажите обе координаты вершины.', 'Enter both vertex coordinates.'));
      return result(near(answer.x, h) && near(answer.y, k), { x: h, y: k }, t(
        `Вершина в точке ${coords(h, k)}.`, `The vertex is at ${coords(h, k)}.`
      ), ['vertex']);
    case 'axis': {
      const point = pointAnswer(answer);
      if (!point && !Number.isFinite(answer)) return fail('answer', t('Укажите число на оси x.', 'Mark a number on the x-axis.'));
      const correct = point ? near(answer.x, h) && near(answer.y, 0) : near(answer, h);
      return result(correct, h, t(
        `На оси x это точка ${coords(h, 0)}.`, `This is the point ${coords(h, 0)} on the x-axis.`
      ), ['axisX']);
    }
    case 'direction': {
      if (answer !== 'up' && answer !== 'down') return fail('answer', t('Выберите направление ветвей.', 'Choose an opening direction.'));
      const expected = a > 0 ? 'up' : 'down';
      return result(answer === expected, expected, t(
        `Ветви направлены ${direction(a)}.`, `The parabola opens ${direction(a)}.`
      ), ['a', 'curve']);
    }
  }
  if (!Number.isFinite(answer)) return fail('answer', t('Введите число.', 'Enter a number.'));
  switch (task.kind) {
    case 'value': {
      const y = evaluate(params, task.x);
      return result(near(answer, y), y, `f(${num(task.x)}) = ${num(y)}.`, ['point']);
    }
    case 'zero':
      return result(near(answer, h), h, t(
        `При x = ${num(h)} выражение x${term(-h)} равно нулю.`,
        `At x = ${num(h)}, the expression x${term(-h)} equals zero.`
      ), ['h']);
    case 'symmetry':
      return result(near(answer, h), h, t(
        `Ось симметрии — прямая x = ${num(h)}.`, `The axis of symmetry is x = ${num(h)}.`
      ), ['symmetry']);
    case 'extremum':
      return result(near(answer, k), k, t(
        `${a > 0 ? 'Наименьшее' : 'Наибольшее'} значение функции равно ${num(k)}.`,
        `The ${a > 0 ? 'minimum' : 'maximum'} value is ${num(k)}.`
      ), ['vertex']);
  }
}
