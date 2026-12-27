// Добровольное локальное исследование. Прогресс занятия хранится отдельно.
import { validParams } from '../math.mjs';

const KEY = 'mathframe.lesson.study.v1';
const SCHEMA = 'mathframe.quadratic.v1';
export const EVENT_LIMIT = 500;
const ID = /^[0-9a-f]{32}$/;
const DAY = 86400000;
// Словарь выгрузки v1 не расширяется автоматически при добавлении новых заданий.
const variants = ['shift', 'substitution'];
const modes = ['lesson', 'error', 'scene'];
const diagnoses = ['axis', 'sign', 'confident', 'slip', 'unknown'];
const errors = {
  vertex: ['mirror', 'height', 'horizontal', 'swap', 'other'],
  axis: ['axisSide', 'axisScale', 'offAxis', 'other'],
  zero: ['zeroSign', 'other']
};
const tasks = { initial: 'vertex', axis: 'axis', zero: 'zero', transfer: 'vertex', extra: 'vertex' };
const knownStage = stage => typeof stage === 'string' && Object.hasOwn(tasks, stage);
const validId = id => typeof id === 'string' && ID.test(id);
const validDay = day => Number.isInteger(day) && day >= 0 && day <= 100_000_000; // Диапазон Date в днях.

// Создаём новый объект по белому списку и на входе, и при чтении хранилища.
// В частности, не сохраняем answer, point, произвольный текст, URL и снимок доски.
function fields(type, source) {
  if (!source || typeof source !== 'object') return null;
  const { stage, kind, params, correct, assisted, attempt, error, diagnosis, variant } = source;
  switch (type) {
    case 'visit':
    case 'extra':
      return {};
    case 'start': {
      const mode = source.mode ?? 'lesson';
      return modes.includes(mode) ? { mode } : null;
    }
    case 'hint':
      return knownStage(stage) ? { stage } : null;
    case 'explain':
      return diagnoses.includes(diagnosis) && (variant === null || variants.includes(variant))
        ? { diagnosis, variant } : null;
    case 'attempt':
    case 'offer': {
      const { a, h, k } = params ?? {};
      const task = { kind, params: { a, h, k } };
      if (a === 0 || !validParams(task.params)) return null;
      if (type === 'offer') return kind === tasks.transfer ? task : null;
      if (!knownStage(stage) || tasks[stage] !== kind || typeof assisted !== 'boolean'
          || !Number.isSafeInteger(attempt) || attempt < 1 || typeof correct !== 'boolean'
          || !(correct ? error === 'none' : errors[kind].includes(error))) return null;
      return { stage, ...task, correct, assisted, attempt, error };
    }
    default:
      return null;
  }
}

// Вкладки одного профиля и шесть независимых снимков доски пишут один
// журнал. Для старых выгрузок без языка сохраняем исходный набор полей.
function eventFields(type, source) {
  const data = fields(type, source);
  if (!data || type === 'visit' || source.lang === undefined) return data;
  if (!['ru', 'en'].includes(source.lang) || !modes.includes(source.mode)) return null;
  return { ...data, mode: source.mode, lang: source.lang };
}

// Общая граница браузера и офлайн-анализа. Никаких доверенных полей из JSON.
export function readStudy(value) {
  if (value?.schema !== SCHEMA || !validId(value.learner) || !variants.includes(value.variant)
      || typeof value.inProgress !== 'boolean' || !Array.isArray(value.events)
      || value.events.length > EVENT_LIMIT || value.events[0]?.type !== 'visit'
      || value.events[0].day !== 0) return null;
  const events = [];
  for (const raw of value.events) {
    if (!validDay(raw?.day) || raw.day < (events.at(-1)?.day ?? 0)) return null;
    const data = eventFields(raw.type, raw);
    if (!data) return null;
    events.push({ type: raw.type, day: raw.day, ...data });
  }
  return { schema: SCHEMA, learner: value.learner, variant: value.variant, inProgress: value.inProgress, events };
}

function browserStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function createStudy({ storage = browserStorage(), crypto = globalThis.crypto, now = Date.now } = {}) {
  const today = () => Math.floor(now() / DAY);
  const logKey = learner => KEY + '.' + learner;
  // Только явное согласие создаёт ключ. Запись событий никогда не ставит его обратно.
  let active;
  let deleting = false;
  let writeFailed = false;
  try {
    active = storage?.getItem(KEY);
  } catch {
    active = null;
  }

  function current() {
    try {
      const id = storage.getItem(KEY);
      if (id && id !== active) return { available: false, stale: true };
      if (deleting) return { available: false, canErase: true };
      if (!id) return { available: !!crypto?.getRandomValues };
      if (!validId(id)) return { available: false, canErase: true };
      const raw = JSON.parse(storage.getItem(logKey(id)));
      const report = readStudy(raw);
      if (report?.learner !== id || !validDay(raw.origin)) return { available: false, canErase: true };
      return { available: true, canErase: true, origin: raw.origin, report };
    } catch {
      return { available: false, canErase: !!active || deleting };
    }
  }

  function status() {
    const { available, canErase, report, stale } = current();
    const count = report?.events.length ?? 0;
    return {
      available, canErase: !!canErase, consented: !!report, stale: !!stale,
      writeFailed: !!report && writeFailed,
      variant: report?.variant ?? null, count, full: count >= EVENT_LIMIT
    };
  }

  function consent({ inProgress = false } = {}) {
    const { report, available } = current();
    if (report) return true;
    if (!available || typeof inProgress !== 'boolean') return false;
    let key;
    try {
      const bytes = crypto.getRandomValues(new Uint8Array(17));
      // Вариант не зависит от байтов, по которым делим учеников на обучение и проверку.
      const learner = Array.from(bytes.subarray(0, 16), b => b.toString(16).padStart(2, '0')).join('');
      const variant = variants[bytes[16] % variants.length];
      const origin = today();
      if (!validDay(origin) || storage.getItem(KEY)) return false;
      key = logKey(learner);
      const initial = JSON.stringify({
        origin, schema: SCHEMA, learner, variant, inProgress, events: [{ type: 'visit', day: 0 }]
      });
      storage.setItem(key, initial);
      if (storage.getItem(key) !== initial || storage.getItem(KEY)) {
        storage.removeItem(key);
        return false;
      }
      storage.setItem(KEY, learner);
      if (storage.getItem(KEY) !== learner) {
        storage.removeItem(key);
        return false;
      }
      active = learner;
      writeFailed = false;
      return true;
    } catch {
      if (key) {
        try { storage.removeItem(key); } catch { /* хранилище недоступно */ }
      }
      return false;
    }
  }

  function record(type, source = {}) {
    const { report, origin } = current();
    if (!report || report.events.length >= EVENT_LIMIT) return false;
    try {
      const data = eventFields(type, source);
      const day = Math.max(report.events.at(-1).day, today() - origin);
      if (!data || !validDay(day)) return false;
      if (type === 'visit' && report.events.some(e => e.type === 'visit' && e.day === day)) return true;
      report.events.push({ type, day, ...data });
      const { learner } = report;
      if (storage.getItem(KEY) !== learner) return false;
      const update = JSON.stringify({ origin, ...report });
      storage.setItem(logKey(learner), update);
      if (storage.getItem(KEY) !== learner) {
        // Отзыв из другой вкладки, пока дописывали событие.
        storage.removeItem(logKey(learner));
        return false;
      }
      writeFailed = storage.getItem(logKey(learner)) !== update;
      return !writeFailed;
    } catch {
      writeFailed = true;
      return false;
    }
  }

  function erase() {
    try {
      const id = storage.getItem(KEY);
      // Старая вкладка не вправе отозвать согласие уже сменившегося участника.
      if (id && id !== active) return false;
      deleting = true;
      const key = validId(active) ? logKey(active) : null;
      if (key) storage.removeItem(key);
      if (id && storage.getItem(KEY) === id) storage.removeItem(KEY);
      // Соседняя вкладка могла дописать журнал до удаления ключа согласия.
      if (key) storage.removeItem(key);
      if ((key && storage.getItem(key)) || (id && storage.getItem(KEY) === id)) return false;
      active = null;
      deleting = false;
      writeFailed = false;
      return true;
    } catch {
      deleting = true;
      return false;
    }
  }

  return { status, consent, record, erase, exportData: () => current().report ?? null };
}
