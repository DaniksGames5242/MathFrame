// Глава «Вершина параболы». Описание навыков и заданий, без отдельной
// проверки ответов. Только движок определяет correct и expected.
import { formatNumber, formula, inspect, validParams } from '../math.mjs';

export const skills = {
  axis: { title: 'Прочитать направление и масштаб оси x', requires: [] },
  zero: { title: 'Найти ноль выражения под квадратом', requires: [] },
  extremum: { title: 'Связать ноль квадрата с минимумом или максимумом', requires: ['zero'] },
  vertex: { title: 'Отметить вершину по двум координатам', requires: ['axis', 'extremum'] },
  transfer: { title: 'Найти вершину при новых числах без подсказки', requires: ['vertex'] }
};

export const tasks = {
  initial: { kind: 'vertex', skills: ['vertex'], independent: false },
  axis: { kind: 'axis', skills: ['axis'], independent: false },
  zero: { kind: 'zero', skills: ['zero'], independent: false },
  transfer: { kind: 'vertex', skills: ['transfer'], independent: true },
  extra: { kind: 'vertex', skills: ['transfer'], independent: true }
};

// Это наблюдаемые ответы, а не утверждения о причине ошибки.
export const issues = {
  none: { skill: null, title: 'Верно' },
  mirror: { skill: 'vertex', title: 'Противоположная абсцисса при верной высоте' },
  horizontal: { skill: 'vertex', title: 'Другая абсцисса при верной высоте' },
  height: { skill: 'extremum', title: 'Неверная высота при верной абсциссе' },
  swap: { skill: 'vertex', title: 'Координаты поменялись местами' },
  axisSide: { skill: 'axis', title: 'Другая сторона от нуля' },
  axisScale: { skill: 'axis', title: 'Другое расстояние от нуля' },
  offAxis: { skill: 'axis', title: 'Точка вне оси x' },
  zeroSign: { skill: 'zero', title: 'Противоположное число при поиске нуля' },
  other: { skill: null, title: 'Другой неверный ответ' }
};

const parabola = params => validParams(params) && params.a !== 0;
const translate = lang => (ru, en) => lang === 'en' ? en : ru;
const bracket = (h, lang, x = 'x') => h === 0 ? x :
  x + (h > 0 ? ' − ' : ' + ') + formatNumber(Math.abs(h), lang);

export function ask(stage, params, lang = 'ru', error = false) {
  if (!Object.hasOwn(tasks, stage) || !parabola(params)) return null;
  const { kind, independent } = tasks[stage];
  const { h, k } = params;
  const t = translate(lang);
  const fix = stage === 'initial' && error && h !== 0;
  const prompts = {
    initial: fix
      ? t('Вершину отметили с ошибкой. Исправь точку на графике.', 'The vertex is marked incorrectly. Move the point to the vertex.')
      : t('Покажи вершину параболы.', 'Mark the vertex of the parabola.'),
    axis: t(`Отметь число ${formatNumber(h, lang)} на оси x.`, `Mark ${formatNumber(h, lang)} on the x-axis.`),
    zero: h === 0
      ? t('При каком x квадрат x² равен нулю?', 'What value of x makes x² zero?')
      : t(`При каком x выражение ${bracket(h, lang)} равно нулю?`, `What value of x makes ${bracket(h, lang)} equal to zero?`),
    transfer: t('Новые числа. Найди вершину без подсказки.', 'New numbers. Find the vertex without a hint.'),
    extra: t('Ещё одна парабола. Где её вершина?', 'One more parabola. Where is its vertex?')
  };
  return {
    type: 'ask', params: { ...params },
    task: { id: `tutor-${stage}`, kind, prompt: prompts[stage], independent },
    ...(fix ? { point: { x: -h, y: k } } : {})
  };
}

// Один цикл заданий для обоих вариантов объяснения. В каждой колонке
// все значения различны. Сохраняем a и разрядность чисел исходной сцены.
export function nextParams(base) {
  if (!parabola(base)) return null;
  const move = (v, from) => (v * 10 + Math.sign(v) * (Math.round(Math.abs(from) * 10) % 10)) / 10;
  const pool = [[3, 1], [-2, 3], [1, -2], [-3, -1], [2, -3], [-1, 2]]
    .map(([h, k]) => ({ a: base.a, h: move(h, base.h), k: move(k, base.k) }));
  const next = i => pool[(i + 1) % pool.length];
  const index = pool.findIndex(p => p.h === base.h && p.k === base.k);
  if (index >= 0) return next(index);
  // Для произвольной ссылки сразу подбираем две соседние задачи.
  // Даже при возврате в новой вкладке для второй будет достаточно первой.
  const fresh = p => p.h !== base.h && p.k !== base.k;
  return pool.find((p, i) => fresh(p) && fresh(next(i)));
}

// Близость к типичному отвлекающему ответу. Сюда попадают только
// попытки, которые сам движок уже признал неверными.
const close = (x, y) => Math.abs(x - y) <= 1e-8;

function mistake(kind, answer, expected) {
  if (kind === 'axis') {
    const x = typeof answer === 'number' ? answer : answer.x;
    if (typeof answer !== 'number' && !close(answer.y, 0)) return 'offAxis';
    return x * expected < 0 ? 'axisSide' : 'axisScale';
  }
  if (kind === 'zero') return expected !== 0 && close(answer, -expected) ? 'zeroSign' : 'other';
  const { x, y } = answer;
  if (close(x, expected.y) && close(y, expected.x)) return 'swap';
  if (close(y, expected.y)) return expected.x !== 0 && close(x, -expected.x) ? 'mirror' : 'horizontal';
  return close(x, expected.x) ? 'height' : 'other';
}

export function observe(event, stage) {
  const { task, answer, result, state, assisted, attempts } = event ?? {};
  if (!Object.hasOwn(tasks, stage) || task?.kind !== tasks[stage].kind ||
      !parabola(state?.params) || !result?.ok || typeof result.correct !== 'boolean' ||
      typeof assisted !== 'boolean' || !Number.isSafeInteger(attempts) || attempts < 1) return null;
  return {
    stage, kind: task.kind, params: { ...state.params }, correct: result.correct,
    assisted, attempt: attempts, error: result.correct ? 'none' : mistake(task.kind, answer, result.expected)
  };
}

const firstTry = row => row?.attempt === 1 && row.assisted === false;

// Память правил — только следующий вопрос. Для продолжения после
// перезагрузки не нужны ни история ответов, ни координаты ученика.
export function advanceCheck(cue, row) {
  if (row.stage === 'initial') {
    if (!firstTry(row)) return 'unknown';
    if (row.correct) return 'confirm';
    if (row.error === 'mirror') return 'opposite';
    return row.error === 'horizontal' ? 'offset' : 'position';
  }
  if (row.stage === 'axis') {
    if (cue === 'axis') return 'axis';
    if (cue === 'repeat' && row.attempt === 2 && !row.correct) return 'axis';
    if (!firstTry(row) || !['opposite', 'offset', 'position'].includes(cue)) return 'unknown';
    if (!row.correct) {
      const wrongPosition = row.error === 'axisSide' || row.error === 'axisScale';
      return cue !== 'position' && wrongPosition ? 'axis' : 'repeat';
    }
    if (cue === 'opposite') return 'checkSign';
    return cue === 'offset' ? 'checkClick' : 'unknown';
  }
  // Повтор на знакомом числе после показа не подтверждает самостоятельность.
  if (row.stage !== 'zero') return 'unknown';
  if (cue === 'axis') return 'axis';
  if (!firstTry(row)) return 'unknown';
  if (cue === 'confirm' && row.correct) return 'confident';
  if (cue === 'checkSign' && row.error === 'zeroSign') return 'sign';
  if (['checkSign', 'checkClick'].includes(cue) && row.correct) return 'slip';
  return 'unknown';
}

// Для пакетного сравнения с моделью применяются те же переходы, что на доске.
// Результат самостоятельной проверки не участвует в выборе объяснения.
export function diagnose(history) {
  const initial = history?.[0];
  if (!Array.isArray(history) || initial?.stage !== 'initial' || !parabola(initial.params)) return 'unknown';
  const { a, h, k } = initial.params;
  let cue = advanceCheck(null, initial), done = false;
  for (const row of history.slice(1)) {
    if (row?.stage === 'transfer' || row?.stage === 'extra') break;
    if (done || row?.params?.a !== a || row.params.h !== h || row.params.k !== k ||
        !['axis', 'zero'].includes(row.stage)) return 'unknown';
    cue = advanceCheck(cue, row);
    done = row.stage === 'zero';
  }
  return done || cue === 'axis' ? cue : 'unknown';
}

export function hypothesis(topic, lang = 'ru') {
  const t = translate(lang);
  const messages = {
    axis: t('Похоже, стоит проверить направление и масштаб оси x.', 'It may help to check the direction and scale of the x-axis.'),
    sign: t('Похоже, возникла путаница со знаком сдвига.', 'The sign of the horizontal shift may be the tricky part.'),
    confident: t('Обе проверки пройдены без подсказки.', 'Both checks were correct without hints.'),
    slip: t('Первая отметка могла быть случайной.', 'The first mark may have been a slip.'),
    unknown: t('Пока мало данных, чтобы понять причину.', 'There is not enough evidence to tell what happened yet.')
  };
  return Object.hasOwn(messages, topic) ? messages[topic] : messages.unknown;
}

const frame = (text, ...objects) => ({ text, objects });

// Подсказки не меняют условие и не выдают координаты вершины. Для показа
// сдвига в sign/unknown сначала закрывают задание, затем проигрывают
// оба графика и оставляют на доске исходные параметры.
export function frames(topic, params, lang = 'ru', variant = 'substitution') {
  if (!parabola(params)) return [];
  const { h, k, a } = params;
  const t = translate(lang);
  const num = n => formatNumber(n, lang);
  const H = num(h);
  const fact = object => {
    const { text, objects } = inspect(params, object, undefined, lang);
    return { text, objects };
  };
  if (topic === 'axis' || topic === 'hintAxis') {
    const steps = [
      fact('axisX'),
      frame(t('Найди две подписи на оси. Вычти левое число из правого. Раздели разность на число промежутков между ними. Получишь шаг шкалы.',
        'Choose two labels. Subtract the left number from the right and divide by the number of gaps between them. This gives one step.'), 'axisX')
    ];
    if (topic === 'axis') {
      const action = h === 0
        ? t('Найди пересечение осей. Здесь начинается отсчёт.', 'Find the intersection of the axes. This is the origin.')
        : t(`От нуля двигайся ${h > 0 ? 'вправо' : 'влево'} по оси x до числа ${H}. Перетащи туда отметку.`,
            `Move ${num(Math.abs(h))} units ${h > 0 ? 'right' : 'left'} from zero on the x-axis. Drag your mark there.`);
      steps.push(frame(action, 'axisX', 'axisY', 'h'));
    }
    return steps;
  }
  if (topic === 'hintVertex') {
    return [
      frame(t('Сначала найди x, при котором квадрат равен нулю.', 'First find the x that makes the square zero.'), 'formula', 'axisX'),
      frame(t('Что останется от формулы? Это вторая координата вершины.', 'What remains in the formula? This is the second coordinate of the vertex.'), 'formula', 'axisY')
    ];
  }
  if (topic === 'hintZero') {
    const cue = h === 0
      ? t('Запиши квадрат как произведение x · x. Когда произведение равно нулю?', 'Write the square as x · x. When is a product zero?')
      : h > 0
        ? t('У каких двух чисел разность равна нулю?', 'When is the difference of two numbers zero?')
        : t('Какие два числа в сумме дают ноль?', 'Which two numbers add up to zero?');
    return [frame(cue, 'formula')];
  }
  const extreme = a > 0 ? t('минимум', 'minimum') : t('максимум', 'maximum');
  if (topic === 'slip') {
    return [frame(t(`При x = ${H} квадрат равен нулю, поэтому ${extreme} функции равен ${num(k)}.`,
      `At x = ${H} the square is zero, so the ${extreme} of the function is ${num(k)}.`), 'axisX', 'symmetry', 'vertex')];
  }
  if (topic === 'confident') {
    return [frame(t('Вершина и ноль выражения под квадратом найдены верно. Попробуй тот же приём с другими числами.',
      'You found the vertex and the value that makes the square zero. Try the same idea with new numbers.'), 'vertex', 'h')];
  }
  const end = fact('vertex');
  if (topic === 'axisBridge') {
    const cue = h === 0
      ? t(`На оси y квадрат x² равен нулю. Здесь ${extreme} функции.`,
          `On the y-axis, x² is zero. The function reaches its ${extreme} here.`)
      : t(`Найди пересечение вертикали x = ${H} с графиком. Здесь ${bracket(h, lang)} = 0. В этой точке ${extreme} функции.`,
          `Find where the vertical line x = ${H} meets the graph. Here ${bracket(h, lang)} = 0 and the function reaches its ${extreme}.`);
    return [frame(cue, h === 0 ? 'axisY' : 'axisX', 'symmetry', 'vertex'), end];
  }
  if (topic !== 'sign' && topic !== 'unknown') return [];
  if (variant === 'shift') {
    if (h === 0 && k === 0) {
      const right = { a, h: 1, k };
      return [
        { ...frame(t(`Сравним с ${formula(right, lang)}. Здесь вершина на единицу правее начала координат.`,
          `Compare with ${formula(right, lang)}. Its vertex is one unit to the right of the origin.`),
          'curve', 'vertex', 'h'), params: right },
        { ...frame(t(`Вернём исходный график. Сдвига нет. В начале координат у функции ${extreme}.`,
          `Back to the original graph. There is no shift. The function reaches its ${extreme} at the origin.`),
          'axisX', 'axisY', 'vertex'), params: { ...params } },
        end
      ];
    }
    const base = h !== 0 ? { a, h: 0, k } : { a, h, k: 0 };
    const f = formula(base, lang);
    return [
      { ...frame(t(`Посмотри на вершину параболы ${f}. Здесь ${extreme} функции.`,
        `Look for the ${extreme} of ${f}.`), 'curve', 'vertex'), params: base },
      { ...fact(h !== 0 ? 'h' : 'k'), params: { ...params } },
      end
    ];
  }
  const sample = h === 0 ? 1 : topic === 'sign' ? -h : 0;
  const test = inspect(params, 'point', sample, lang).point;
  const target = inspect(params, 'point', h, lang).point;
  const square = x => h === 0 ? num(x) + '²' : `(${bracket(h, lang, num(x))})²`;
  return [
    frame(t(`Подставим x = ${num(test.x)}. Квадрат ${square(test.x)} больше нуля. Получаем y = ${num(test.y)}.`,
      `Try x = ${num(test.x)}. The square ${square(test.x)} is positive. We get y = ${num(test.y)}.`), 'formula', 'axisX'),
    frame(t(`При x = ${H} получаем ${square(h)} = 0. Остаётся y = ${num(target.y)}. Это ${extreme} функции.`,
      `At x = ${H}, we get ${square(h)} = 0. This leaves y = ${num(target.y)}, the ${extreme} of the function.`),
      'h', 'k', 'vertex'),
    end
  ];
}
