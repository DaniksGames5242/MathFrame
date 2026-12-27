// api/relay.js
// Одна функция (лимит тарифа Hobby — 12 функций). Для редактора иерархии, только админы:
//   /api/gemini → ?op=gemini  (_relay_gemini.js)
//   /api/llm    → ?op=llm     (_relay_llm.js)
// Адреса остаются прежними — их переписывает vercel.json.
//   /api/relay/?op=lesson → только команды урока, доступно гостям.

const HANDLERS = {
  gemini: () => require('./_relay_gemini'),
  llm: () => require('./_relay_llm'),
  lesson: () => require('./_relay_lesson'),
};

module.exports = async function handler(req, res) {
  const op = req.query && req.query.op;
  if (typeof op !== 'string' || !Object.hasOwn(HANDLERS, op)) { res.status(404).json({ error: 'Не найдено' }); return; }
  return HANDLERS[op]()(req, res);
};
