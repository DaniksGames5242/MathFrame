// Единицы остаются только длинами/площадями; внутренние численные решатели
// получают все измерения в одной линейной единице и её квадрате.
import { normalizeMarkup } from './geo-markup.js';

const SCALE = { мм: 1, см: 10, дм: 100, м: 1000, км: 1e6 };
const WORD = '(миллиметр|сантиметр|дециметр|километр|метр)[а-яё]*';
const WORD_UNIT = { миллиметр: 'мм', сантиметр: 'см', дециметр: 'дм', километр: 'км', метр: 'м' };
const VULGAR = { '½': [1, 2], '⅓': [1, 3], '⅔': [2, 3], '¼': [1, 4], '¾': [3, 4], '⅕': [1, 5], '⅖': [2, 5], '⅗': [3, 5], '⅘': [4, 5], '⅙': [1, 6], '⅚': [5, 6], '⅛': [1, 8], '⅜': [3, 8], '⅝': [5, 8], '⅞': [7, 8] };

export const NUMBER = String.raw`-?(?:(?:\d+(?:[.,]\d+)?\s*)?√\s*\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?(?:\s*[/⁄]\s*\d+(?:[.,]\d+)?)?)`;
export function quantityValue(s) {
  const t = String(s).replace(/\s/g, '').replace(/,/g, '.').replace('⁄', '/');
  const m = t.match(/^(-?)(?:(\d+(?:\.\d+)?)?)√(\d+(?:\.\d+)?)$/);
  if (m) return (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1) * Math.sqrt(+m[3]);
  if (t.includes('/')) { const [a, b] = t.split('/').map(Number); return a / b; }
  return Number(t);
}

export function prepareGeometryInput(text, options) {
  const raw = normalizeMarkup(text);
  const noTrig = options?.noTrig || /без\s+(?:использования\s+)?(?:тригонометри|синус|косинус|тангенс)|(?:[5-7]|пят|шест|седьм)[- а-я]*(?:класс|кл\.)/i.test(raw);
  const normalized = raw
    .replace(/\(\s*(\d+(?:[.,]\d+)?)\s*\)\s*\/\s*\(\s*(\d+(?:[.,]\d+)?)\s*\)/g, '$1/$2')
    .replace(/(\d*)[ \u00a0]*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g, (_, a, f) => { const [n, d] = VULGAR[f]; return `${(+a || 0) * d + n}/${d}`; })
    .replace(/(?<![\p{L}\d.,])(\d+)\s+(\d+)\s*[/⁄]\s*(\d+)/gu, (_, a, n, d) => `${+a * +d + +n}/${d}`)
    .replace(new RegExp('(' + NUMBER + ')\\s*(квадратн[а-яё]+\\s+)?' + WORD + '(?![а-яё])', 'gi'), (_, n, area, u) =>
      n + ' ' + WORD_UNIT[u.toLowerCase()] + (area ? '^2' : ''));
  const measure = new RegExp(`(?<![\\p{L}\\d.,√])(${NUMBER})\\s*(кв\\.\\s*)?(мм|см|дм|км|м)(?![а-яё])(?:\\s*(\\^2|²|2)(?!\\d))?`, 'giu');
  const req = normalized.match(new RegExp(`(?<![а-яё])в\\s+(?:квадратн[а-яё]+\\s+)?${WORD}`, 'i')) ||
    normalized.match(/(?<![а-яё])в\s+(?:квадратн[а-яё]+\s+|кв\.\s*)?(мм|см|дм|км|м)(?:\^2|²|2)?(?![а-яё\d])/i);
  const requested = req && (WORD_UNIT[req[1].toLowerCase()] || req[1].toLowerCase());
  const first = [...normalized.matchAll(measure)][0];
  const unit = requested || (first && first[3].toLowerCase()) || '';
  let invalidMeasurement = false;
  const input = unit ? normalized.replace(measure, (whole, expr, sq, u, power) => {
    const v = quantityValue(expr);
    if (!(v > 0) || !Number.isFinite(v)) { invalidMeasurement = true; return whole; }
    const area = !!(sq || power);
    const ratio = SCALE[u.toLowerCase()] / SCALE[unit];
    if (ratio === 1) return `${expr} ${unit}${area ? '^2' : ''}`;
    const out = v * ratio ** (area ? 2 : 1);
    if (!Number.isFinite(out) || out < 1e-14 || out >= 1e21) { invalidMeasurement = true; return whole; }
    return `${+out.toPrecision(14) < 1e-6 ? out.toFixed(20).replace(/0+$/, '') : +out.toPrecision(14)} ${unit}${area ? '^2' : ''}`;
  }) : normalized;
  return { input, unit, noTrig: !!noTrig, invalidMeasurement };
}
