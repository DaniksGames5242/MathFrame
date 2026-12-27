// node tools/lesson-tutor/model/run.mjs [--seed 5242] [--out НОВЫЙ_КАТАЛОГ]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { train } from './classifier.mjs';
import { defaultSeed, generate, prefixes } from './generate.mjs';
import { compare } from './evaluate.mjs';

const { values } = parseArgs({ options: {
  seed: { type: 'string', default: String(defaultSeed) },
  out: { type: 'string' }
} });
if (!/^\d+$/.test(values.seed)) throw new TypeError('--seed требует целого десятичного числа');
if (values.out?.trim() === '') throw new TypeError('--out требует путь к новому каталогу');
const seed = Number(values.seed);
const data = generate(seed);
const model = train(prefixes(data.train));
function describe(rows) {
  return {
    learners: new Set(rows.map(row => row.learner)).size,
    distinctGraphs: new Set(rows.map(row => JSON.stringify(row.history[0].params))).size,
    episodes: rows.length
  };
}
const report = {
  source: 'synthetic', seed,
  train: describe(data.train), test: describe(data.test),
  coefficients: Object.values(model.weights).flat().length,
  ...compare(model, data.test)
};

if (values.out) {
  mkdirSync(values.out);
  const write = (file, contents) => writeFileSync(join(values.out, file), contents + '\n');
  for (const [split, episodes] of Object.entries(data)) {
    write(split + '.jsonl', episodes.map(row => JSON.stringify(row)).join('\n'));
  }
  write('model.json', JSON.stringify(model));
  write('report.json', JSON.stringify(report, null, 2));
}
console.log(JSON.stringify(report, null, 2));
