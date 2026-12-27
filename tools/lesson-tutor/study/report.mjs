// Локальный анализ явно переданных выгрузок. Печатаем только агрегаты.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EVENT_LIMIT, readStudy } from '../../../assets/js/lesson/tutor/study.mjs';

function uniqueReports(inputs) {
  const reports = new Map();
  for (const input of inputs) {
    const next = readStudy(input);
    if (!next) throw new Error('Выгрузка не соответствует формату исследования.');
    const prev = reports.get(next.learner);
    // Два экспорта одного ученика допустимы только как продолжение одной истории.
    if (prev) {
      const n = Math.min(prev.events.length, next.events.length);
      const prefix = report => JSON.stringify({ ...report, events: report.events.slice(0, n) });
      if (prefix(prev) !== prefix(next)) throw new Error('Разные истории с одним кодом ученика.');
      if (prev.events.length >= next.events.length) continue;
    }
    reports.set(next.learner, next);
  }
  return [...reports.values()].sort((a, b) => a.learner.localeCompare(b.learner));
}

export function splitByLearner(inputs) {
  const split = { train: [], test: [] };
  for (const report of uniqueReports(inputs)) {
    // Первые 32 бита случайной метки, независимы от назначения объяснения.
    const bucket = parseInt(report.learner.slice(0, 8), 16) % 5;
    split[bucket === 0 ? 'test' : 'train'].push(report);
  }
  return split;
}

function counters() {
  return {
    started: 0, offered: 0, attempted: 0, firstUnassisted: 0, firstWithHelp: 0,
    firstCorrectUnassisted: 0, retried: 0, correctAfterRetry: 0,
    choseExtra: 0, attemptedExtra: 0
  };
}

function add(counts, path) {
  counts.started++;
  const offer = path.findIndex(e => e.type === 'offer');
  if (offer < 0) return null;
  counts.offered++;
  const task = path[offer];
  const attempts = path.slice(offer + 1).filter(e => e.type === 'attempt' && e.stage === 'transfer'
    && JSON.stringify(e.params) === JSON.stringify(task.params));
  const first = attempts[0];
  if (!first) return task;
  const before = path.slice(offer + 1, path.indexOf(first));
  const helped = first.assisted || before.some(e => e.type === 'hint' && e.stage === 'transfer');
  counts.attempted++;
  if (first.attempt === 1) {
    counts[helped ? 'firstWithHelp' : 'firstUnassisted']++;
    if (!helped && first.correct) counts.firstCorrectUnassisted++;
  }
  if (attempts.some(e => e.attempt > 1)) counts.retried++;
  if (attempts.some(e => e.attempt > 1 && e.correct)) counts.correctAfterRetry++;
  const extra = path.findIndex(e => e.type === 'extra');
  if (extra > path.indexOf(first)) {
    counts.choseExtra++;
    if (path.slice(extra + 1).some(e => e.type === 'attempt' && e.stage === 'extra')) counts.attemptedExtra++;
  }
  return task;
}

function rates(counts) {
  const success = counts.firstCorrectUnassisted;
  return {
    ...counts,
    documentedPerStart: counts.started ? success / counts.started : null,
    correctAmongUnassisted: counts.firstUnassisted ? success / counts.firstUnassisted : null
  };
}

export function summarize(inputs) {
  const { train, test } = splitByLearner(inputs);
  const funnel = counters();
  const groups = new Map();
  let late = 0, full = 0, returned = 0, incomplete = 0;
  for (const report of [...train, ...test]) {
    const { events, variant } = report;
    if (events.some(e => e.type === 'visit' && e.day > 0)) returned++;
    if (events.length === EVENT_LIMIT) full++;
    if (report.inProgress) { late++; continue; }
    // Не склеиваем разные прохождения, не считаем повторный старт новым учеником.
    const begin = events.findIndex(e => e.type !== 'visit');
    if (begin < 0) continue;
    if (events[begin].type !== 'start') { incomplete++; continue; }
    const next = events.findIndex((e, i) => i > begin && e.type === 'start');
    const path = events.slice(begin, next < 0 ? events.length : next);
    add(funnel, path);
    const explanation = path.findIndex(e => e.type === 'explain');
    if (explanation < 0) continue;
    const { diagnosis, variant: shown } = path[explanation];
    if (!['sign', 'unknown'].includes(diagnosis) || shown === null) continue;
    const before = path.slice(0, explanation);
    const initial = before.find(e => e.type === 'attempt' && e.stage === 'initial');
    if (!initial || initial.attempt !== 1 || before.some(e => e.type === 'offer')) continue;
    const helped = before.some(e => e.type === 'hint' || e.assisted);
    const conditions = { diagnosis, mode: path[0].mode, initial: initial.params, helped };
    const key = JSON.stringify(conditions);
    if (!groups.has(key)) {
      groups.set(key, {
        ...conditions, shift: counters(), substitution: counters(),
        tasks: new Map(), mismatchedAssignment: 0
      });
    }
    const group = groups.get(key);
    if (shown !== variant) group.mismatchedAssignment++;
    const task = add(group[variant], path.slice(explanation));
    if (task) group.tasks.set(JSON.stringify(task.params), task.params);
  }

  const consented = train.length + test.length;
  return {
    unit: 'consenting_browser_profile',
    split: { train: train.length, test: test.length },
    visits: { consented, entry: consented - late - incomplete, returnedOnLaterUtcDay: returned, full, late, incomplete },
    firstLesson: rates(funnel),
    randomizedExplanations: [...groups.values()].map(({ tasks, shift, substitution, ...conditions }) => ({
      ...conditions, transferTasks: [...tasks.values()],
      sameTaskInBothArms: tasks.size === 1 && shift.offered > 0 && substitution.offered > 0,
      shift: rates(shift), substitution: rates(substitution)
    }))
  };
}

function main(args) {
  const split = args[0] === '--split';
  const files = split ? args.slice(2) : args;
  if (!files.length || args.includes('--help')) {
    console.error('node tools/lesson-tutor/study/report.mjs [--split НОВАЯ_ПАПКА] ФАЙЛ.json …');
    if (!args.includes('--help')) process.exitCode = 1;
    return;
  }
  const inputs = files.flatMap(file => {
    try { return JSON.parse(readFileSync(file, 'utf8')); }
    catch { throw new Error('Не удалось прочитать файл JSON.'); }
  });
  const result = summarize(inputs);
  if (split) {
    const dir = args[1];
    const parts = splitByLearner(inputs);
    try {
      mkdirSync(dir, { mode: 0o700 });
      for (const [part, data] of Object.entries(parts)) {
        writeFileSync(join(dir, part + '.json'), JSON.stringify(data), { flag: 'wx', mode: 0o600 });
      }
    } catch { throw new Error('Нужна новая доступная папка для локальных данных.'); }
  }
  console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(process.argv.slice(2)); }
  catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
