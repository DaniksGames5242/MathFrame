// node --test tests/lesson-dialog-server.test.mjs
// Внешние fetch подменены. Тесты не обращаются к поставщикам ИИ.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import relay from '../api/relay.js';
import chat from '../api/chat.js';
import fs from '../api/_fs.js';
import { createPlayer } from '../assets/js/lesson/player.mjs';

const { resetAiSettingsCache } = chat._internal;
const env = process.env;
const originalFetch = global.fetch;
const context = { params: { a: 1, h: 3, k: 1 }, selection: 'vertex', task: null, player: { status: 'paused' } };
const example = { provider: 'ngrok', route: 'openai', context, question: 'Откуда взялась эта точка?' };
const inspect = { type: 'inspect', object: 'vertex' };
const completion = (data, reason = 'stop') => Response.json({
  choices: [{ finish_reason: reason, message: { content: typeof data === 'string' ? data : JSON.stringify(data) } }],
});
let counter = 0, ip, calls, fields, upstream;

beforeEach(() => {
  process.env = {
    ...env, NGROK_AI_KEY: 'test-key', NGROK_AI_KEYS: '', NGROK_MODEL_SMALL: '',
    AI_AGENT_PROVIDER: 'mistral', AI_AGENT_MODEL: '', AI_AGENT_API_KEYS: '', AI_AGENT_API_KEY: '',
    FIREBASE_SERVICE_ACCOUNT: '', AI_AGENT_RATE_LIMIT: '36', LESSON_RATE_LIMIT: '12',
  };
  resetAiSettingsCache();
  ip = '192.0.2.' + ++counter;
  calls = [];
  fields = {};
  upstream = () => completion(inspect);
  global.fetch = async (url, init) => {
    if (url.startsWith('https://firestore.googleapis.com/')) return Response.json({ fields });
    calls.push({ url, init });
    return upstream(url, init);
  };
});

afterEach(() => {
  process.env = env;
  global.fetch = originalFetch;
  resetAiSettingsCache();
});

async function request(body = example, { method = 'POST', op = 'lesson', headers, onOpen } = {}) {
  const req = { body, method, query: { op }, headers: {
    'content-type': 'application/json; charset=utf-8', 'x-vercel-forwarded-for': ip, ...headers,
  } };
  const res = Object.assign(new EventEmitter(), {
    headers: {},
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.data = data; },
  });
  onOpen?.(res);
  await relay(req, res);
  if (op === 'lesson') assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(res.listenerCount('close'), 0);
  return res;
}
const status = async () => (await request(null, { method: 'GET' })).data;

test('GET сообщает настройки. Выключенный чат и отсутствие ключей блокируют отправку', async () => {
  process.env.NGROK_AI_KEY = '';
  assert.deepEqual(await status(), { configured: false, provider: null, route: null, enabled: false });
  assert.equal((await request()).data.code, 'config');
  process.env.NGROK_AI_KEY = 'test-key';
  fields.chatEnabled = { booleanValue: false };
  assert.deepEqual(await status(), { configured: true, provider: 'ngrok', route: 'openai', enabled: false });
  assert.equal((await request()).data.code, 'disabled');
  assert.equal(calls.length, 0);
});

test('Передаётся один вопрос гостя без истории, cookies и клиентских ключей', async () => {
  assert.deepEqual(await status(), { configured: true, provider: 'ngrok', route: 'openai', enabled: true });
  assert.equal(calls.length, 0);
  const out = await request(JSON.stringify(example), {
    headers: { authorization: 'Bearer session', 'x-llm-key': 'from-browser', cookie: 'account=1' },
  });
  assert.equal(out.statusCode, 200);
  assert.deepEqual(out.data, { command: inspect });
  assert.equal(calls.length, 1);
  const { url, init } = calls[0];
  assert.equal(url, 'https://gateway.ngrok.ai/v1/chat/completions');
  assert.equal(init.redirect, 'error');
  assert.deepEqual(init.headers, { 'content-type': 'application/json', authorization: 'Bearer test-key' });
  const payload = JSON.parse(init.body);
  assert.deepEqual(payload.messages.map(m => m.role), ['system', 'user']);
  assert.deepEqual(JSON.parse(payload.messages[1].content), { question: example.question, context });
  assert.equal(payload.tools, undefined);
  assert.ok(payload.max_tokens <= 256);
  await request({ ...example, question: 'Второй вопрос' });
  assert.equal(calls.length, 2);
  assert.ok(!calls[1].init.body.includes(example.question));
});

test('При смене провайдера или маршрута требуется указать нового получателя', async () => {
  process.env.NGROK_MODEL_SMALL = 'anthropic:variant';
  assert.equal((await status()).route, 'anthropic');
  assert.equal((await request()).data.code, 'config');
  process.env.NGROK_AI_KEY = '';
  process.env.AI_AGENT_API_KEYS = 'test-mistral';
  assert.deepEqual(await status(), { configured: true, provider: 'mistral', route: null, enabled: true });
  assert.equal((await request()).data.code, 'config');
  assert.equal(calls.length, 0);
  const answer = await request({ ...example, provider: 'mistral', route: null });
  assert.deepEqual(answer.data, { command: inspect });
  assert.equal(calls[0].url, 'https://api.mistral.ai/v1/chat/completions');
});

test('Макет Gemini получает тот же минимальный контекст и возвращает уточнение', async () => {
  process.env.NGROK_AI_KEY = '';
  process.env.AI_AGENT_PROVIDER = 'gemini';
  process.env.AI_AGENT_API_KEYS = 'test-gemini';
  const clarify = { type: 'clarify', reason: 'object' };
  upstream = () => Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(clarify) }] } }] });
  const out = await request({ ...example, provider: 'gemini', route: null });
  assert.deepEqual(out.data, { command: clarify });
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/[^?]+:generateContent$/);
  assert.equal(calls[0].init.headers['x-goog-api-key'], 'test-gemini');
  const contents = JSON.parse(calls[0].init.body).contents;
  assert.equal(contents.length, 1);
  assert.deepEqual(JSON.parse(contents[0].parts[0].text), { question: example.question, context });
});

test('Для GPT-OSS на Groq используется закрытая схема и повторная проверка операции', async () => {
  process.env.NGROK_AI_KEY = '';
  process.env.AI_AGENT_PROVIDER = 'groq';
  process.env.AI_AGENT_API_KEYS = 'test-groq';
  const input = { ...example, provider: 'groq', route: null };
  upstream = () => completion({ command: inspect });
  assert.deepEqual((await request(input)).data, { command: inspect });
  const body = JSON.parse(calls[0].init.body);
  assert.equal(body.reasoning_effort, 'low');
  assert.equal(body.include_reasoning, false);
  assert.equal(body.max_completion_tokens, 512);
  assert.equal(body.response_format.type, 'json_schema');
  const { strict, schema } = body.response_format.json_schema;
  assert.equal(strict, true);
  assert.deepEqual(schema.required, ['command']);
  function checkClosed(value) {
    if (value.type === 'object') {
      assert.equal(value.additionalProperties, false);
      assert.deepEqual(value.required, Object.keys(value.properties));
      Object.values(value.properties).forEach(checkClosed);
    }
    value.anyOf?.forEach(checkClosed);
  }
  checkClosed(schema);
  for (const invalid of [inspect, { command: inspect, answer: 'extra' }, { command: { type: 'ask' } },
    { command: { type: 'set', params: { h: 6 } } }]) {
    upstream = () => completion(invalid);
    assert.deepEqual((await request(input)).data, { code: 'invalid' });
  }
});

test('Отказ в доступе, формат и отсутствие модели различаются без передачи тела ошибки', async () => {
  for (const [status, code] of [[401, 'denied'], [403, 'denied'], [400, 'rejected'], [422, 'rejected'], [404, 'model']]) {
    upstream = () => new Response('private failure', { status });
    const result = await request();
    assert.deepEqual(result.data, { code });
  }
});

test('Отказ Groq от формата допускает один повтор у той же модели, без ослабления проверки', async () => {
  process.env.NGROK_AI_KEY = '';
  process.env.AI_AGENT_PROVIDER = 'groq';
  process.env.AI_AGENT_API_KEYS = 'test-groq';
  const input = { ...example, provider: 'groq', route: null };
  upstream = () => calls.length % 2 ? Response.json({ error: { code: 'json_validate_failed' } }, { status: 400 })
    : completion(calls.length === 2 ? inspect : { ...inspect, text: 'extra' });
  assert.deepEqual((await request(input)).data, { command: inspect });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, calls[1].url);
  assert.equal(calls[0].init.signal, calls[1].init.signal);
  assert.deepEqual(calls[0].init.headers, calls[1].init.headers);
  const [first, second] = calls.map(call => JSON.parse(call.init.body));
  assert.equal(first.model, second.model);
  assert.deepEqual(first.messages[1], second.messages[1]);
  assert.equal(second.response_format, undefined);
  assert.deepEqual((await request(input)).data, { code: 'invalid' });
  assert.equal(calls.length, 4);
  upstream = () => Response.json({ error: { code: 'model_permission_blocked_org' } }, { status: 400 });
  assert.deepEqual((await request(input)).data, { code: 'denied' });
  assert.equal(calls.length, 5);
  upstream = () => new Response(null, { status: 429 });
  assert.equal((await request(input)).data.code, 'busy');
  assert.equal(calls.length, 6);
});

test('Разрешены короткий вопрос и точный набор полей контекста', async () => {
  for (const body of [null, [], '{', {}, { ...example, history: [] }, { ...example, audio: 'blob' },
    { ...example, question: ' ' }, { ...example, question: ['one'] }, { ...example, question: 'я'.repeat(501) },
    ...[{ task: { kind: 'axis', id: 'private' } }, { task: { kind: 'any' } }, { player: { status: 'unknown' } },
      { selection: 'board' }, { params: { a: 1, h: -6, k: 1 } }, { params: { a: '1', h: 3, k: 1 } },
      { params: { ...context.params, extra: 1 } }, { point: { x: 3, y: 1 } }, { fact: 'private' }]
      .map(extra => ({ ...example, context: { ...context, ...extra } })),
  ]) {
    assert.equal((await request(body)).statusCode, 400);
  }
  assert.equal((await request(example, { method: 'PUT' })).statusCode, 405);
  assert.equal((await request(example, { headers: { 'content-type': 'text/plain' } })).statusCode, 415);
  assert.equal((await request(example, { headers: { 'sec-fetch-site': 'cross-site' } })).statusCode, 403);
  assert.equal((await request(example, { headers: { 'content-length': '4097' } })).statusCode, 413);
  assert.equal((await request(Buffer.alloc(4097))).statusCode, 413);
  assert.equal(calls.length, 0);
  assert.equal((await request({ ...example, question: 'я'.repeat(500) })).statusCode, 200);
});

test('Модель в тесте отдаёт команды. Настоящий проигрыватель возвращает факты и подсветку', async t => {
  const board = createPlayer();
  t.after(() => board.destroy());
  for (const [command, kind, question = example.question] of [
    [inspect, 'proof'], [{ type: 'inspect', object: 'point', x: -49.999 }, 'calculation', 'А что при x = −49,999?'],
    [{ type: 'inspect', object: 'curve' }, 'observation'],
    [{ type: 'counterexample', claim: 'alwaysPositive' }, 'counterexample', 'Значение всегда строго положительное?'],
    [{ type: 'set', params: { a: 0 } }, null, 'Пусть a станет нулём, то есть 0'], [inspect, 'unknown'],
  ]) {
    upstream = () => completion(command);
    const { params, selection } = board.getState();
    const out = await request({ ...example, question, context: { ...context, params, selection } });
    assert.deepEqual(out.data, { command });
    const result = board.dialog.run(out.data.command);
    assert.ok(result.ok);
    if (kind) {
      assert.equal(result.kind, kind);
      assert.equal(result.text, board.getState().fact.text);
      assert.deepEqual(result.objects, board.getState().highlights);
    }
  }
});

test('Сервер отклоняет потерю условия и уточняет не названные учеником числа', async () => {
  for (const [question, answer, expected] of [
    ['Верно ли, что при a > 0 ветви всегда вверх?', { type: 'counterexample', claim: 'alwaysUp' }, { type: 'unsupported' }],
    ['У параболы всегда два корня?', { type: 'counterexample', claim: 'alwaysHasRoots' }, { type: 'unsupported' }],
    ['Чему равно значение в точке −2,125?', { type: 'inspect', object: 'point', x: 2.125 }, { type: 'clarify', reason: 'x' }],
    ['Поменяй сдвиг', { type: 'set', params: { h: 2 } }, { type: 'clarify', reason: 'parameter' }],
  ]) {
    upstream = () => completion(answer);
    assert.deepEqual((await request({ ...example, question })).data, { command: expected });
  }
});

test('Провайдеру запрещены текст, команды преподавателя, несколько действий и неверные аргументы', async () => {
  process.env.LESSON_RATE_LIMIT = '36';
  for (const answer of [
    'Текст', 'prefix {"type":"resume"}', [inspect], { ...inspect, text: 'ответ' },
    { type: 'answer', answer: { x: 3, y: 1 } }, { type: 'ask' }, { type: 'explain' }, { type: 'clearTask' },
    { type: 'spoken', id: 'abc', index: 0 }, { type: 'narration', enabled: true }, { type: 'inspect', object: 'point' },
    { type: 'set', params: { a: 2.1 } }, { type: 'counterexample', claim: 'notChecked' }, { type: 'hint' },
    { type: 'clarify', reason: 'custom' }, { type: 'set', params: { h: 0.1 } },
  ]) {
    upstream = () => completion(answer);
    const input = answer.type === 'set' ? { ...example, context: { ...context, task: { kind: 'vertex' } } } : example;
    const out = await request(input);
    assert.deepEqual(out.data, { code: 'invalid' });
    assert.equal(out.statusCode, 502);
  }
  upstream = () => completion(inspect, 'length');
  assert.equal((await request()).data.code, 'invalid');
});

test('Гостевой лимит учитывает ошибки и общие настройки администратора', async () => {
  fields.chatRateLimit = { integerValue: '1' };
  upstream = () => new Response('private failure', { status: 500 });
  assert.deepEqual((await request()).data, { code: 'upstream' });
  const out = await request(example, { headers: { 'x-forwarded-for': '192.0.2.200' } });
  assert.equal(out.statusCode, 429);
  assert.equal(out.data.code, 'rate');
  assert.ok(out.data.retryAfterSec > 0);
  assert.equal(out.headers['retry-after'], String(out.data.retryAfterSec));
  assert.equal(calls.length, 1);
});

test('По умолчанию разрешены 12 вызовов в час с IP. Заголовки аккаунта не дают дополнительных попыток', async () => {
  delete process.env.LESSON_RATE_LIMIT;
  for (let i = 0; i < 12; i++) assert.equal((await request()).statusCode, 200);
  assert.equal((await request(example, { headers: { authorization: 'Bearer session' } })).statusCode, 429);
  assert.equal(calls.length, 12);
});

test('Общий счётчик хранит только хеш и метки времени', async t => {
  const writes = [];
  t.mock.method(fs, 'enabled', () => true);
  t.mock.method(fs, 'getDoc', async () => null);
  t.mock.method(fs, 'patchDoc', async (path, data) => writes.push({ path, data }));
  assert.equal((await request()).statusCode, 200);
  assert.equal(writes.length, 1);
  assert.match(writes[0].path, /^rateLimits\/[0-9a-f]+$/);
  assert.deepEqual(Object.keys(writes[0].data).sort(), ['t', 'updatedAt']);
  assert.ok(writes[0].data.t.every(Number.isFinite));
  assert.ok(Number.isFinite(writes[0].data.updatedAt));
  assert.ok(!JSON.stringify(writes).includes(ip));
  assert.ok(!JSON.stringify(writes).includes(example.question));
});

test('Счётчик с другого экземпляра останавливает гостя до обращения к провайдеру', async t => {
  const previous = Date.now() - 30000;
  t.mock.method(fs, 'enabled', () => true);
  t.mock.method(fs, 'getDoc', async () => ({ t: Array(12).fill(previous) }));
  const out = await request();
  assert.equal(out.statusCode, 429);
  assert.equal(out.data.code, 'rate');
  assert.ok(out.data.retryAfterSec > 3500 && out.data.retryAfterSec <= 3570);
  assert.equal(calls.length, 0);
});

test('Ошибки не выдают данные провайдера и не вызывают пересылку запасной модели', async t => {
  const logs = [];
  for (const method of ['log', 'error', 'warn']) t.mock.method(console, method, (...args) => logs.push(args));
  process.env.AI_AGENT_API_KEYS = 'unused-fallback';
  upstream = () => new Response(example.question, { status: 429, headers: { 'retry-after': '32' } });
  const out = await request();
  assert.equal(out.statusCode, 429);
  assert.deepEqual(out.data, { code: 'busy', retryAfterSec: 32 });
  assert.equal(out.headers['retry-after'], '32');
  upstream = () => { throw new Error('test-key'); };
  assert.deepEqual((await request()).data, { code: 'upstream' });
  upstream = () => { throw new DOMException('slow', 'TimeoutError'); };
  assert.deepEqual((await request()).data, { code: 'timeout' });
  assert.equal(calls.length, 3);
  assert.deepEqual(logs, []);
});

test('Таймаут общего счётчика предотвращает отправку, таймаут провайдера прерывает fetch', async t => {
  const start = globalThis.setTimeout;
  t.mock.method(globalThis, 'setTimeout', (fn, delay) => start(fn, [4000, 8000].includes(delay) ? 0 : delay));
  let shared = true;
  t.mock.method(fs, 'enabled', () => shared);
  t.mock.method(fs, 'getDoc', () => new Promise(() => {}));
  assert.deepEqual((await request()).data, { code: 'timeout' });
  assert.equal(calls.length, 0);
  shared = false;
  upstream = (_, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
  });
  const out = await request();
  assert.equal(out.statusCode, 504);
  assert.equal(out.data.code, 'timeout');
  assert.equal(calls[0].init.signal.aborted, true);
});

test('При разрыве соединения запрос к модели отменяется', async () => {
  let res;
  upstream = (_, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
    res.destroyed = true;
    res.emit('close');
  });
  await request(example, { onOpen: r => { res = r; } });
  assert.equal(calls[0].init.signal.aborted, true);
  assert.equal(res.data, undefined);
});

test('Другие операции relay по-прежнему требуют авторизации администратора', async () => {
  upstream = () => new Response(null, { status: 401 });
  for (const op of ['llm', 'gemini']) assert.equal((await request(null, { op })).statusCode, 401);
  assert.ok(calls.every(({ url }) => url.startsWith('https://identitytoolkit.googleapis.com/')));
  assert.equal((await request(null, { op: 'unknown' })).statusCode, 404);
});
