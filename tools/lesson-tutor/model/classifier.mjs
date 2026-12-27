// Многоклассовая логистическая регрессия для локального сравнения с правилами.
// Вход предсказателя совпадает с входом diagnose. Задачи переноса запрещены.
export const labels = ['axis', 'sign', 'confident', 'slip', 'unknown'];

function features(history) {
  const tokens = ['bias'];
  let axisSeen = false;
  for (const { stage, error, assisted, attempt } of history) {
    if (!['initial', 'axis', 'zero'].includes(stage)) throw new Error('Возможны только диагностические шаги');
    const slot = stage === 'axis' && axisSeen ? 'axisRetry' : stage;
    if (stage === 'axis') axisSeen = true;
    tokens.push(slot + ':' + error);
    if (assisted) tokens.push(slot + ':help');
    if (attempt > 1) tokens.push(slot + ':retry');
  }
  return tokens;
}

function softmax(weights, tokens) {
  const logits = labels.map(() => 0);
  for (const token of tokens) {
    const row = weights[token];
    if (row) for (let i = 0; i < labels.length; i++) logits[i] += row[i];
  }
  const max = Math.max(...logits);
  const exp = logits.map(n => Math.exp(n - max));
  const sum = exp.reduce((a, b) => a + b);
  return exp.map(n => n / sum);
}

export function train(examples) {
  if (!examples.length) throw new Error('Нет обучающих примеров');
  const data = examples.map(({ history, label }) => {
    if (!labels.includes(label)) throw new Error('Неизвестный класс');
    return { tokens: features(history), target: labels.indexOf(label) };
  });
  const vocabulary = [...new Set(data.flatMap(row => row.tokens))];
  const zeros = () => Object.fromEntries(vocabulary.map(token => [token, labels.map(() => 0)]));
  const weights = zeros();
  // Фиксированные гиперпараметры, полная выборка за шаг. Порядок случаев
  // детерминирован. Градиент усредняется по обучающим префиксам.
  for (let epoch = 0; epoch < 160; epoch++) {
    const gradient = zeros();
    for (const { tokens, target } of data) {
      const diff = softmax(weights, tokens);
      diff[target]--;
      for (const token of tokens) {
        for (let i = 0; i < diff.length; i++) gradient[token][i] += diff[i];
      }
    }
    for (const token of vocabulary) {
      const row = weights[token];
      for (let i = 0; i < row.length; i++) {
        row[i] -= gradient[token][i] / data.length + 0.001 * row[i];
      }
    }
  }
  return { labels, weights };
}

export function predict(model, history) {
  if (!history.length) return 'unknown';
  const p = softmax(model.weights, features(history));
  return model.labels[p.indexOf(Math.max(...p))];
}
