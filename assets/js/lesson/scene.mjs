// Проверяемые границы сцены. Из ссылки принимаются только числа и имя режима.
import { DEFAULT_PARAMS, validParams, validObject, decimal, record } from './math.mjs';

export const HOME = Object.freeze({ x: 0, y: 0, zoom: 1 });
export const validPoint = p => record(p, ['x', 'y']) && decimal(p.x, 50, 1000) && decimal(p.y, 50, 1000);
export const validCamera = c => record(c, ['x', 'y', 'zoom']) &&
  [c.x, c.y, c.zoom].every(Number.isFinite) &&
  Math.abs(c.x) <= 20 && Math.abs(c.y) <= 20 && c.zoom >= 0.5 && c.zoom <= 5;

// Поля ответа допускают десятичную запятую и типографский минус. Не приводим
// пустую строку к нулю, не принимаем шестнадцатеричные числа и выражения.
export function readNumber(raw) {
  if (typeof raw !== 'string' || raw.length > 32) return null;
  const s = raw.trim().replace('−', '-').replace(',', '.');
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s) ? Number(s) : null;
}

export function parseEntry(search) {
  const q = new URLSearchParams(search);
  const base = { mode: 'lesson', params: { ...DEFAULT_PARAMS }, point: null };
  const names = ['a', 'h', 'k'];
  const hasParams = names.some(n => q.has(n));
  if (q.has('mode')) {
    if (q.getAll('mode').length === 1 && q.get('mode') === 'error' && !hasParams) {
      return { ...base, mode: 'error', point: { x: -3, y: 1 } };
    }
    return { ...base, invalid: true };
  }
  if (!hasParams) return base;
  const params = Object.fromEntries(names.map(n => [n, readNumber(q.get(n))]));
  if (names.some(n => q.getAll(n).length !== 1) || !validParams(params)) return { ...base, invalid: true };
  return { ...base, mode: 'scene', params };
}

// Публичная ссылка никогда не содержит ответов ученика или текущего диалога.
export function sharePath(params) {
  if (!validParams(params)) throw new TypeError('Invalid scene');
  const { a, h, k } = params;
  return '/lesson/?' + new URLSearchParams({ a, h, k });
}

const text = (value, limit) => typeof value === 'string' && value.trim() !== '' && value.length <= limit;

// Как и record(), проверяем структуру до чтения значений. У массива из JSON
// есть только length и непрерывная последовательность собственных полей данных.
function list(a, max) {
  if (!Array.isArray(a) || Object.getPrototypeOf(a) !== Array.prototype || a.length > max ||
      Reflect.ownKeys(a).length !== a.length + 1) return false;
  for (let i = 0; i < a.length; i++) {
    const item = Object.getOwnPropertyDescriptor(a, i);
    if (!item?.enumerable || !Object.hasOwn(item, 'value')) return false;
  }
  return true;
}

// Проверяем все кадры заранее. Один неверный объект отклоняет весь рассказ.
// Параметры каждого кадра вычисляются от начала сценария, а не от пробных
// изменений ученика во время паузы.
export function makeScript(id, frames, base, locked) {
  if (!text(id, 80) || !list(frames, 24) || !frames.length || !validParams(base)) return null;
  const steps = [];
  let params = base;
  for (const f of frames) {
    if (!record(f, ['text', 'objects'], ['params', 'camera', 'duration']) || !text(f.text, 500)) return null;
    if (Object.hasOwn(f, 'params')) {
      if (locked || !validParams(f.params)) return null;
      params = f.params;
    }
    if (!list(f.objects, 10) || !f.objects.every(o => validObject(params, o))) return null;
    if (Object.hasOwn(f, 'camera') && !validCamera(f.camera)) return null;
    if (Object.hasOwn(f, 'duration') && (!Number.isInteger(f.duration) || f.duration < 1000 || f.duration > 60000)) return null;
    steps.push({ ...f, params, duration: f.duration ?? Math.max(4000, 1200 + 65 * f.text.length) });
  }
  return structuredClone({ id, frames, base, steps });
}
