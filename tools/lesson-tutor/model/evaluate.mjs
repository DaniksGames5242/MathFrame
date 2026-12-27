import { diagnose } from '../../../assets/js/lesson/tutor/curriculum.mjs';
import { labels, predict } from './classifier.mjs';
import { prefixes } from './generate.mjs';

export function metrics(rows, key) {
  if (!rows.length) throw new Error('Нет проверочных примеров');
  const confusion = labels.map(() => labels.map(() => 0));
  for (const row of rows) {
    const i = labels.indexOf(row.label), j = labels.indexOf(row[key]);
    if (i < 0 || j < 0) throw new Error('Неизвестный класс в оценке');
    confusion[i][j]++;
  }
  const sum = a => a.reduce((x, y) => x + y, 0);
  const perClass = Object.fromEntries(labels.map((label, i) => {
    const tp = confusion[i][i];
    const support = sum(confusion[i]), predicted = sum(confusion.map(row => row[i]));
    return [label, { support, precision: tp / (predicted || 1), recall: tp / (support || 1),
      f1: 2 * tp / (support + predicted || 1) }];
  }));
  return {
    accuracy: sum(confusion.map((row, i) => row[i])) / rows.length,
    macroF1: sum(Object.values(perClass).map(row => row.f1)) / labels.length,
    perClass, confusion
  };
}

// Сопоставляем решения на тех же задачах. Две траектории одного
// условного ученика связаны, поэтому ошибку разности оцениваем по ученикам.
function paired(rows) {
  const groups = new Map();
  let onlyModel = 0, onlyRules = 0;
  for (const { learner, rules, model, label } of rows) {
    const diff = Number(model === label) - Number(rules === label);
    if (diff > 0) onlyModel++;
    if (diff < 0) onlyRules++;
    const group = groups.get(learner) ?? { n: 0, sum: 0 };
    group.n++;
    group.sum += diff;
    groups.set(learner, group);
  }
  const delta = (onlyModel - onlyRules) / rows.length;
  const n = groups.size;
  let interval95 = null;
  if (n > 1) {
    const ss = [...groups.values()].reduce((s, g) => s + (g.sum - g.n * delta) ** 2, 0);
    const se = Math.sqrt(ss * n / (n - 1)) / rows.length;
    interval95 = [Math.max(-1, delta - 1.96 * se), Math.min(1, delta + 1.96 * se)];
  }
  return { learners: n, onlyModel, onlyRules, delta, interval95 };
}

export function compare(model, test) {
  const rows = test.flatMap(episode => prefixes([episode]).map(({ history, label }) => {
    const last = history.at(-1).stage;
    const step = last === 'axis' && history.length > 2 ? 'axisRetry' : last;
    return { learner: episode.learner, label, step, rules: diagnose(history), model: predict(model, history) };
  }));
  const complete = rows.filter(r => r.step === 'zero');
  const earlier = {};
  for (const step of ['initial', 'axis', 'axisRetry']) {
    const part = rows.filter(r => r.step === step);
    if (!part.length) continue;
    const summary = key => ({
      accuracy: part.filter(r => r[key] === r.label).length / part.length,
      decided: part.filter(r => r[key] !== 'unknown').length / part.length
    });
    earlier[step] = { n: part.length, rules: summary('rules'), model: summary('model') };
  }
  return {
    labels,
    complete: {
      n: complete.length, rules: metrics(complete, 'rules'), model: metrics(complete, 'model'),
      paired: paired(complete)
    },
    earlier
  };
}
