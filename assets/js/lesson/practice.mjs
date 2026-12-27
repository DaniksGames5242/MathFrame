// Небольшая последовательность для работы без модуля преподавателя.
// Не ставит диагнозов и не меняет порядок заданий по результатам ученика.
import { formatNumber, inspect } from './math.mjs';

const exercises = [
  ['vertex', -1, -2, 3],
  ['axis', 1, 4, -2],
  ['zero', 1, -3, 2],
  ['direction', -0.5, 1, 3],
  ['symmetry', 1, 1.5, -2],
  ['extremum', -2, -1, 2],
  ['value', 0.5, 0, -1, 2],
];

function ordinal(task) {
  const match = /^practice-(\d{1,6})$/.exec(task?.id);
  return match ? Number(match[1]) : null;
}

export const inPractice = task => ordinal(task) !== null;

function notation(params, lang) {
  const t = (ru, en) => lang === 'en' ? en : ru;
  const n = value => formatNumber(value, lang);
  const { h } = params;
  const base = h === 0 ? 'x' : 'x ' + (h < 0 ? '+ ' : '− ') + n(Math.abs(h));
  return { t, n, base };
}

function question(kind, params, x, mistake, lang) {
  const { t, n, base } = notation(params, lang);
  switch (kind) {
    case 'vertex':
      if (mistake) return t('Где здесь ошибка? Перемести точку в вершину параболы.',
        'Where is the mistake? Move the point to the vertex of the parabola.');
      return t('Отметь вершину параболы или введи её координаты.',
        'Mark the vertex of the parabola or enter its coordinates.');
    case 'axis':
      return t(`Отметь число ${n(params.h)} на оси x.`, `Mark ${n(params.h)} on the x-axis.`);
    case 'zero':
      return t(`При каком x выражение ${base} равно нулю?`, `For which x is ${base} equal to zero?`);
    case 'direction':
      return t('Куда направлены ветви параболы?', 'Which way does the parabola open?');
    case 'symmetry':
      return t('При каком c прямая x = c делит параболу на две симметричные части?',
        'For which c does the line x = c divide the parabola into two symmetrical halves?');
    case 'extremum':
      return params.a > 0
        ? t('Найди наименьшее значение функции.', 'Find the minimum value of the function.')
        : t('Найди наибольшее значение функции.', 'Find the maximum value of the function.');
    case 'value':
      return t(`Чему равно y при x = ${n(x)}?`, `What is y when x = ${n(x)}?`);
  }
}

export function practiceTask(state, lang) {
  const mistake = !state.task && state.mode === 'error';
  const index = !state.task ? 0 : (ordinal(state.task) ?? 0) % 999999 + 1;
  let kind = 'vertex', params = state.params, x;
  if (index) {
    const [type, a, h, k, at] = exercises[(index - 1) % exercises.length];
    // Следующий круг меняет направление сдвигов. Не повторяем график
    // учительской ссылки в первой самостоятельной задаче.
    const flip = Math.floor((index - 1) / exercises.length) % 2 ||
      (state.params.h === h && state.params.k === k);
    kind = type;
    params = flip ? { a: -a, h: -h, k: -k } : { a, h, k };
    x = at;
  }
  const task = {
    id: 'practice-' + index, kind, independent: index !== 0,
    prompt: question(kind, params, x, mistake, lang),
  };
  if (kind === 'value') task.x = x;
  return { type: 'ask', task, params, ...(mistake ? { point: { x: -3, y: 1 } } : {}) };
}

export function practiceHint({ params, task }, lang) {
  const { t, n, base } = notation(params, lang);
  const { h, k } = params;
  const frame = (text, ...objects) => ({ text, objects });
  const fact = (object, x) => {
    const { text, objects } = inspect(params, object, x, lang);
    return { text, objects };
  };
  const zero = frame(t(
    `Сначала реши уравнение ${base} = 0. При x = ${n(h)} квадрат равен нулю.`,
    `First solve ${base} = 0. At x = ${n(h)}, the square is zero.`), 'formula', 'h', 'axisX');
  let frames;
  switch (task.kind) {
    case 'axis':
      frames = [fact('axisX'), frame(t(
        `Найди на шкале ${n(h)}. У точки на этой оси x = ${n(h)}, а y = 0.`,
        `Find ${n(h)} on the scale. On this axis the point has x = ${n(h)} and y = 0.`), 'h', 'axisX')];
      break;
    case 'direction':
      frames = [frame(t('Сравни коэффициент перед квадратом с нулём.',
        'Compare the coefficient of the squared term with zero.'), 'formula'), fact('a')];
      break;
    case 'value':
      frames = [frame(t(
        `Вместо x подставь ${n(task.x)}. Вычисли квадрат, умножь на коэффициент и прибавь свободное слагаемое.`,
        `Substitute ${n(task.x)} for x. Square the difference, multiply by the coefficient, then add the constant.`),
      'formula'), fact('point', task.x)];
      break;
    case 'symmetry': frames = [zero, fact('symmetry')]; break;
    case 'zero': frames = [zero, fact('h')]; break;
    default:
      frames = [zero, frame(t(
        `Подставь x = ${n(h)} в формулу. Остаётся y = ${n(k)}.`,
        `Substitute x = ${n(h)} into the formula. This leaves y = ${n(k)}.`), 'k', 'axisY', 'vertex'),
      fact('vertex')];
  }
  return { type: 'explain', id: 'steps-' + task.kind, frames };
}
