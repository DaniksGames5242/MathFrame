// assets/js/geo/geo-ai.js
// Клиент автоматических функций нейросети (сервер — api/ai-task.js):
//   aiParseGeometry(text, draft) → IR задачи, которую не понял локальный разбор;
//   recognizePhoto(file, mode)   → текст примера/задачи с фотографии.
// Модели выбирает сервер; ключ сайта в браузер не попадает.

async function requireAuth() {
  let header;
  try {
    const auth=window.Auth;
    if (!auth) throw new Error('Launched without Auth');
    if (typeof auth.authHeader==='function') header=await auth.authHeader();
    else {
      const user=auth.getCurrentUser && auth.getCurrentUser();
      if(user)header={authorization:'Bearer '+await user.getIdToken()};
    }
  } catch (e) {
    throw new Error('Не удалось проверить вход. Перезагрузите страницу и попробуйте снова.');
  }
  if(!header || !(header.Authorization||header.authorization)){
    throw new Error('Войдите в аккаунт MathFrame, чтобы пользоваться функциями нейросети.');
  }
  return header;
}

async function post(body, checkedAuth) {
  const headers=checkedAuth || await requireAuth();
  const r=await fetch('/api/ai-task/', {
    method:'POST',
    headers:Object.assign({'content-type':'application/json'},headers),
    body:JSON.stringify(body),
  });
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new Error((d && d.error) || ('ошибка сервера (' + r.status + ')'));
  return d || {};
}

export async function aiParseGeometry(text, draft) {
  const d = await post({ task: 'geometry', text, draft });
  if (!d.ir) throw new Error('нейросеть не вернула условие');
  return d.ir;
}

// Уменьшаем фото до 1600 px по большей стороне и перекодируем в JPEG — так
// запрос укладывается в лимиты и быстрее доходит с телефона.
export function fileToDataUrl(file, maxSide) {
  maxSide = maxSide || 1600;
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) { reject(new Error('это не картинка')); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const k=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
        const w=Math.max(1,Math.round(img.naturalWidth*k)),h=Math.max(1,Math.round(img.naturalHeight*k));
        const canvas=document.createElement('canvas');
        canvas.width=w;canvas.height=h;
        const ctx=canvas.getContext('2d');
        if(!ctx)throw new Error('не удалось подготовить картинку');
        ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
        ctx.drawImage(img,0,0,w,h);
        resolve(canvas.toDataURL('image/jpeg',.86));
      } catch (e) {
        reject(new Error('не удалось подготовить картинку'));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('не удалось открыть картинку')); };
    img.src = url;
  });
}

export async function recognizePhoto(file, mode) {
  const headers=await requireAuth();
  const image=await fileToDataUrl(file,2000);
  const d=await post({task:'ocr',mode:mode==='geometry'?'geometry':'algebra',image},headers);
  const text = String(d.text || '').trim();
  if (!text) throw new Error('на фото не нашлось ' + (mode === 'geometry' ? 'условия задачи' : 'примера'));
  return text;
}
// Распознанный текст → список задач (разделитель «---»).
export function splitProblems(text) {
  return String(text || '').split(/\n?\s*-{3,}\s*\n?/).map(t => t.trim().replace(/^(?:№\s*\d+[.)]?|\d+[.)]|[а-я]\))\s*/i, '')).filter(Boolean);
}
// Одна распознанная задача → { text, formula }: formula — запись для калькулятора
// (LaTeX между $…$ переводится MFMath.fromLatex), null — текстовая задача.
export function problemFormula(item) {
  const M = window.MFMath;
  const segs = [];
  const words = String(item).replace(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g, (m, a, b, c, d) => { segs.push(a || b || c || d); return ' § '; });
  const rest = words.replace(/§/g, '').replace(/[.,:;!?\s]+/g, ' ').trim();
  const isTask = /^(?:(?:пожалуйста\s*)?(?:реши(?:те)?|решить|найди(?:те)?|найти|вычисли(?:те)?|вычислить|упрости(?:те)?|упростить|посчитай(?:те)?|разложи(?:те)?(?: на множители)?|раскрой(?:те)?(?: скобки)?|сократи(?:те)?(?: дробь)?|докажи(?:те)?(?: тождество)?|выполни(?:те)?(?: действия)?)\s*(?:уравнени[ея]|неравенств[оа]|систему(?: уравнений| неравенств)?|выражени[ея]|значение(?: выражения)?|пример|корни(?: уравнения)?|дробь)?\s*(?:и|;)?\s*)?$/i.test(rest);
  if (segs.length && M && M.fromLatex && (isTask || !rest)) {
    const f = segs.map(x => M.fromLatex(x)).filter(Boolean).join(';');
    if (f) return { text: item, formula: f };
  }
  if (!segs.length) {
    const f = extractFormula(item);
    if (f && M) return { text: item, formula: M.normalizeLinear(f) };
  }
  return { text: item, formula: null };
}

// Полное решение нейросетью (для задач вне модели локального решателя).
export async function aiSolveGeometry(text) {
  const d = await post({ task: 'solve', text });
  if (!Array.isArray(d.steps) || !d.steps.length) throw new Error('нейросеть не вернула решения');
  return d;
}

// Алгебра: формулировка, которую не понял калькулятор (текстовая задача и т. п.).
// Нематематический текст отсекается и здесь, и на сервере.
const MATH_WORDS = /уравнен|неравенств|систем|выражен|упрост|вычисл|реш|найд|корн|производн|интеграл|предел|функци|график|дроб|процент|скорост|сумм|разност|произведен|частн|степен|логарифм|синус|косинус|тангенс|числ|множител|многочлен|прогресс|модул/;
export function checkMathText(text) {
  const t = String(text || '').toLowerCase().trim();
  if (t.replace(/\s/g, '').length < 2) return 'Слишком короткий запрос.';
  const formula = /\d|[=<>^√∫∑π]|\b[a-z]\b|\b(sin|cos|tg|tan|log|ln|sqrt|lim)\b/.test(t);
  if (!formula && !MATH_WORDS.test(t)) return 'Некорректный запрос: калькулятор решает только математические выражения, уравнения и задачи.';
  return null;
}
export async function aiSolveAlgebra(text) {
  const bad = checkMathText(text);
  if (bad) throw new Error(bad);
  const d = await post({ task: 'algebra', text });
  if (!Array.isArray(d.steps) || !d.steps.length) throw new Error('нейросеть не вернула решения');
  return d;
}

// Команда со формулой («Решите уравнение x² − 5x + 6 = 0», «Упростите $\\frac{x^2-1}{x-1}$»,
// «Вычислите 2^10») → формула для калькулятора. null — если это не «команда + формула».
import { normalizeMarkup } from './geo-markup.js';
export function extractFormula(text) {
  let t = normalizeMarkup(String(text || '')).trim();
  const cmd = /^(?:пожалуйста\s*,?\s*)?(?:реши(?:те)?|решить|найди(?:те)?|найти|вычисли(?:те)?|вычислить|упрости(?:те)?|упростить|посчитай(?:те)?|сколько\s+будет|чему\s+равно|разложи(?:те)?\s+на\s+множители|раскрой(?:те)?\s+скобки)\s*(?:уравнение|неравенство|систему(?:\s+уравнений)?|выражение|значение(?:\s+выражения)?|пример|корни(?:\s+уравнения)?)?\s*:?\s*/i;
  const m = t.match(cmd);
  if (m) t = t.slice(m[0].length);
  t = t.replace(/[.?!]+$/, '').trim();
  // в формуле не должно остаться русских слов (кроме разделителя систем)
  if (!t || /[а-яё]{2,}/i.test(t.replace(/\s+и\s+/g, ';'))) return null;
  t = t.replace(/\s+и\s+/g, ';').replace(/\s*;\s*/g, ';');
  return t;
}
