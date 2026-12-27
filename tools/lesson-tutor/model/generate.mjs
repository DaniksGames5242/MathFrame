// Синтетические траектории. Причину выбирает генератор до первого ответа.
// Решение diagnose мы не читаем ни при разметке, ни при выборе задания.
import { checkAnswer } from '../../../assets/js/lesson/math.mjs';
import { ask, observe } from '../../../assets/js/lesson/tutor/curriculum.mjs';
import { labels } from './classifier.mjs';

export const defaultSeed = 5242;

function draw(seed) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  }
  return {
    chance: p => random() < p,
    pick: options => options[Math.floor(random() * options.length)]
  };
}

// Источник ошибки скрыт от классификатора. Даже при одном источнике бывают
// разные ответы, а (-h,k) может возникнуть сразу в трёх основных сценариях.
function simulate(params, source, scale, { chance, pick }) {
  const { h, k } = params;
  const answers = [], history = [], targets = [];
  function probe(stage, preferred, alternatives) {
    const { task } = ask(stage, params);
    const repeat = stage === 'axis' && history.at(-1)?.stage === 'axis';
    const assisted = repeat || chance(0.04);
    const answer = chance(0.08) ? pick(alternatives) : preferred;
    const result = checkAnswer(params, task, answer);
    if (!result.ok) throw new Error(result.error);
    const event = { task, state: { params }, answer, result, assisted, attempts: repeat ? 2 : 1 };
    const observation = observe(event, stage);
    history.push(observation);
    answers.push(answer);
    // В начале мало данных. До вопроса о нуле наблюдаема только
    // повторившаяся ошибка чтения оси. Поздняя помощь не стирает предыдущие наблюдения.
    const first = history.filter(r => r.attempt === 1);
    const early = first.filter(r => r.stage !== 'zero');
    const axisEvidence = source === 'axis' && early.length === 2 && early.every(r => !r.correct && !r.assisted);
    const full = stage === 'zero' && first.every(r => !r.assisted);
    targets.push(full || axisEvidence ? source : 'unknown');
    return observation.correct;
  }

  const vertex = { x: h, y: k }, mirror = { x: -h, y: k };
  const misread = scale ? h * 2 : -h;
  const height = { x: h, y: k + 1 };
  const click = { x: h + pick([-1, 1]), y: k };
  const initial = {
    axis: { x: misread, y: k }, sign: mirror, confident: vertex,
    slip: pick([mirror, mirror, click, height]),
    unknown: pick([height, { x: k, y: h }, { x: 0, y: 0 }, click])
  };
  if (!probe('initial', initial[source], [vertex, mirror, click, height])) {
    // В форме задания на оси вводят только x. Ошибиться можно стороной,
    // масштабом или отметкой в начале координат. Ординату фиксирует доска.
    const choices = [h, -h, h * 2, 0];
    const axis = source === 'axis' ? misread : source === 'unknown' ? pick(choices) : h;
    if (!probe('axis', axis, choices)) {
      // Повтор на том же задании после объяснения всегда с помощью.
      probe('axis', chance(0.65) ? h : axis, choices);
    }
  }
  const numbers = [h, -h, 0, h + 1];
  probe('zero', source === 'sign' ? -h : source === 'unknown' ? pick(numbers) : h, numbers);
  return { source, answers, history, targets };
}

export function generate(seed = defaultSeed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error('seed должен быть целым от 0 до 4294967295');
  function split(name, count, magnitudes, rng) {
    const signed = () => rng.pick([-1, 1]) * rng.pick(magnitudes);
    const rows = [];
    for (let i = 0; i < count; i++) {
      const learner = name + '-' + i;
      const source = rng.pick(labels), scale = rng.chance(0.25);
      const h = signed();
      for (const shift of [h, -h]) {
        const params = { a: rng.pick([-1, 1]), h: shift, k: signed() };
        rows.push({ learner, ...simulate(params, source, scale, rng) });
      }
    }
    return rows;
  }
  return {
    train: split('train', 600, [1, 3, 5], draw(seed)),
    test: split('test', 300, [2, 4], draw((seed + 1) >>> 0))
  };
}

export function prefixes(episodes) {
  return episodes.flatMap(({ history, targets }) => targets.map((label, index) => ({
    history: history.slice(0, index + 1), label
  })));
}
