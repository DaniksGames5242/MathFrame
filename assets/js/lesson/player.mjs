// Сердце занятия. DOM, речь и выбор следующего задания живут по другую сторону
// этого интерфейса. Все изменения доски проходят через одни и те же проверки.
import { validParams, validObject, validTask, record, formula, inspect, counterexample, checkAnswer } from './math.mjs';
import { HOME, validPoint, validCamera, parseEntry, makeScript } from './scene.mjs';

const idle = () => ({ status: 'idle', index: 0, total: 0, text: '', id: null });
const sameParams = (p, q) => p.a === q.a && p.h === q.h && p.k === q.k;
const revealsAnswer = object => ['vertex', 'symmetry', 'h', 'k'].includes(object);
const fields = {
  set: ['params'], camera: ['camera'], point: ['point'], select: ['object'], inspect: ['object', 'x?'],
  counterexample: ['claim'], answer: ['answer'], pause: [], resume: [], next: [], replay: [], hint: [],
  ask: ['task', 'params?', 'point?'], clearTask: [], explain: ['id', 'frames'],
  narration: ['enabled'], spoken: ['id', 'index'], reset: [], explore: [], return: []
};
const allKeys = [...new Set(Object.values(fields).flat().map(k => k.replace('?', '')))];
const teacherOnly = ['ask', 'clearTask', 'explain'];
const boardOnly = ['reset', 'explore', 'return'];

function allowed(c, role) {
  if (!record(c, ['type'], allKeys)) return false;
  if (typeof c.type !== 'string' || !Object.hasOwn(fields, c.type)) return false;
  if (role !== 'board' && boardOnly.includes(c.type)) return false;
  if (role === 'dialog' && teacherOnly.includes(c.type)) return false;
  const keys = fields[c.type];
  return record(c, ['type', ...keys.filter(k => !k.endsWith('?'))],
    keys.filter(k => k.endsWith('?')).map(k => k.slice(0, -1))) && Object.values(c).every(v => v !== undefined);
}

function initial(entry) {
  return {
    version: 1, mode: entry.mode, restored: false, params: { ...entry.params }, camera: { ...HOME },
    point: entry.point && { ...entry.point }, selection: null, task: null, assisted: false,
    attempts: 0, lastAnswer: null, player: idle(), fact: null
  };
}

function frameInfo(script, index, status) {
  return { status, index, total: script.steps.length, text: script.steps[index].text, id: script.id };
}

// Не записываем наружу результаты вычислений, историю диалога или события.
// При возвращении ещё раз проверяем числа и пересчитываем последнюю попытку.
function checkpoint(state, script, remaining, entryParams) {
  const { version, mode, params, camera, point, selection, task, assisted, attempts, lastAnswer, player } = state;
  return structuredClone({
    version, mode, params, camera, point, selection, task, assisted, attempts,
    ...(mode === 'scene' ? { entryParams } : {}),
    answer: lastAnswer?.answer ?? null,
    answerAssisted: lastAnswer?.assisted ?? null,
    story: script && {
      id: script.id, frames: script.frames, base: script.base, index: player.index,
      ended: player.status === 'ended', remaining
    }
  });
}

function restore(saved, entry, lang) {
  const keys = ['version', 'mode', 'params', 'camera', 'point', 'selection', 'task', 'assisted', 'attempts', 'answer', 'story'];
  if (entry.mode === 'scene') keys.push('entryParams');
  if (!record(saved, keys, ['answerAssisted']) || saved.version !== 1 || saved.mode !== entry.mode) return null;
  // Сопоставляем исходную ссылку, даже если ученик уже изменил все три ползунка.
  if (entry.mode === 'scene' && (!validParams(saved.entryParams) || !sameParams(saved.entryParams, entry.params))) return null;
  const { params, camera, point, selection, task, assisted, attempts, answer, story } = saved;
  // Помощь могли запросить уже после попытки. В старых снимках признак был общим.
  const { answerAssisted = answer === null ? null : assisted } = saved;
  if (!validParams(params) || !validCamera(camera) || (point !== null && !validPoint(point)) ||
      (selection !== null && !validObject(params, selection)) || (task !== null && !validTask(params, task)) ||
      typeof assisted !== 'boolean' || !Number.isSafeInteger(attempts) || attempts < 0 ||
      (attempts === 0) !== (answer === null) || (!task && (assisted || attempts)) ||
      (answer === null) !== (answerAssisted === null)) return null;
  const state = { ...initial(entry), restored: true, params, camera, point, selection, task, assisted, attempts };
  if (answer !== null) {
    if (typeof answerAssisted !== 'boolean' || (answerAssisted && !assisted)) return null;
    const result = checkAnswer(params, task, answer, lang);
    if (!result.ok || (result.correct && answerAssisted !== assisted)) return null;
    state.lastAnswer = { answer, result, assisted: answerAssisted };
  }
  let script = null;
  let remaining = 0;
  // Открытая подсказка и самостоятельная незавершённая попытка несовместимы.
  if (task && !state.lastAnswer?.result.correct && !assisted && (story || revealsAnswer(selection))) return null;
  if (story !== null) {
    if (!record(story, ['id', 'frames', 'base', 'index', 'ended', 'remaining'])) return null;
    const { id, frames, base, index, ended } = story;
    script = makeScript(id, frames, base, !!task);
    if (!script || !Number.isInteger(index) || index < 0 || index >= script.steps.length || typeof ended !== 'boolean' ||
        !Number.isFinite(story.remaining) || story.remaining < 0 || story.remaining > script.steps[index].duration ||
        (ended && (index !== script.steps.length - 1 || story.remaining !== 0 || !sameParams(params, script.steps[index].params))) ||
        (task && !sameParams(params, base))) return null;
    remaining = story.remaining;
    state.player = frameInfo(script, index, ended ? 'ended' : 'paused');
  }
  return structuredClone({ state, script, remaining });
}

export function createPlayer({ entry = parseEntry(''), saved, lang = 'ru', clock = globalThis } = {}) {
  const start = restore(saved, entry, lang);
  let state = start?.state ?? initial(entry);
  let script = start?.script ?? null;
  let remaining = start?.remaining ?? 0;
  let suspended = null;
  let timer = null, deadline = 0, narration = false, disposed = false;
  const now = () => clock.performance.now();
  const fail = (code, ru, en) => ({ ok: false, code, error: lang === 'en' ? en : ru });
  const invalid = () => fail('command', 'Команда недоступна или её параметры неверны.', 'Unavailable command or invalid arguments.');
  const locked = () => fail('locked', 'Параметры задания закреплены. Откройте исследование.', 'Task parameters are fixed. Open Explore.');
  const solved = () => !!state.lastAnswer?.result.correct;
  const help = () => { if (state.task && !solved()) state.assisted = true; };
  const timeLeft = () => timer === null || narration ? remaining : Math.min(remaining, Math.max(0, deadline - now()));

  function getState() {
    const step = script?.steps[state.player.index];
    // Во время пробы с другими параметрами реплика и подсветка исходного кадра устаревают.
    const frame = step && sameParams(step.params, state.params) ? step : null;
    const player = step && !frame ? { ...state.player, text: '' } : state.player;
    const objects = state.fact?.objects ?? (state.selection ? [state.selection] :
      frame?.objects ?? (solved() ? state.lastAnswer.result.objects : []));
    return structuredClone({ ...state, player, formula: formula(state.params, lang), highlights: objects, exploring: !!suspended });
  }

  // Слушатель ответа может синхронно запросить следующий шаг. Остальные слушатели
  // должны сначала увидеть тот же ответ со старым заданием и только затем новое.
  const listeners = new Set(), queue = [];
  let dispatching = false;
  function on(fn) {
    if (typeof fn !== 'function') throw new TypeError('Expected an event listener');
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  function emit(type, payload = {}) {
    queue.push({ type, state: getState(), ...payload });
  }
  function flush() {
    if (dispatching) return;
    dispatching = true;
    try {
      while (queue.length) {
        const event = queue.shift();
        for (const fn of [...listeners]) {
          try { fn(structuredClone(event)); }
          catch (error) { console.error('MathFrame lesson listener', error); }
        }
      }
    } finally { dispatching = false; }
  }

  function cancel() {
    if (timer !== null) clock.clearTimeout(timer);
    timer = null;
  }
  function schedule() {
    cancel();
    // Если голосовой движок не вызвал onend, урок всё равно продолжится.
    const ms = narration ? Math.max(30000, script.steps[state.player.index].duration * 3) : remaining;
    deadline = now() + ms;
    timer = clock.setTimeout(() => { advance(); flush(); }, ms);
  }
  function pause(explicit = false) {
    if (state.player.status === 'playing') {
      remaining = timeLeft();
      cancel();
      state.player.status = 'paused';
    } else if (!explicit) return;
    // Явная пауза (например, при скрытии вкладки) нужна также модели GMS
    // и озвучке ответа на вопрос, даже если сам рассказ сейчас не идёт.
    emit('pause');
  }
  function clearStory() {
    pause();
    cancel();
    script = null;
    remaining = 0;
    state.player = idle();
    state.fact = null;
    state.selection = null;
  }
  function play(index, continuing = false) {
    const step = script.steps[index];
    state.player = frameInfo(script, index, 'playing');
    state.fact = null;
    state.selection = null;
    state.params = step.params;
    if (!continuing) {
      remaining = step.duration;
      if (step.camera) state.camera = step.camera;
    }
    schedule();
    emit('frame');
  }
  function advance() {
    if (state.player.index + 1 < script.steps.length) return play(state.player.index + 1);
    cancel();
    remaining = 0;
    state.player.status = 'ended';
    state.params = script.steps[state.player.index].params;
    state.fact = null;
    state.selection = null;
    emit('ended');
  }
  function runCommand(c, role) {
    if (disposed || !allowed(c, role) || (suspended && teacherOnly.includes(c.type))) return invalid();
    const p = state.player;
    switch (c.type) {
      case 'set': {
        if (state.task) return locked();
        if (!record(c.params, [], ['a', 'h', 'k']) || !Object.keys(c.params).length) return invalid();
        const params = { ...state.params, ...c.params };
        if (!validParams(params)) return fail('params', 'Проверьте диапазон и шаг 0,1.', 'Check the range and the step of 0.1.');
        pause();
        if (p.status === 'ended') clearStory();
        state.params = params;
        state.fact = state.selection = null;
        break;
      }
      case 'camera':
        if (!validCamera(c.camera)) return invalid();
        state.camera = { ...c.camera };
        break;
      case 'point':
        if (c.point !== null && !validPoint(c.point)) return invalid();
        pause();
        state.point = c.point && { ...c.point };
        state.fact = null;
        state.selection = state.point ? 'point' : null;
        break;
      case 'select':
        if (c.object !== null && !validObject(state.params, c.object)) return invalid();
        pause();
        if (revealsAnswer(c.object)) help();
        state.selection = c.object;
        state.fact = null;
        break;
      case 'inspect':
      case 'counterexample': {
        const result = c.type === 'inspect'
          ? inspect(state.params, c.object, c.x, lang)
          : counterexample(state.params, c.claim, lang);
        if (!result.ok) return result;
        pause();
        help();
        state.fact = result;
        emit('fact');
        return structuredClone(result);
      }
      case 'ask': {
        const params = c.params ?? state.params;
        if ((Object.hasOwn(c, 'params') && !validParams(c.params)) || !validTask(params, c.task) ||
            (Object.hasOwn(c, 'point') && !validPoint(c.point))) return invalid();
        clearStory();
        Object.assign(state, { params: { ...params }, task: { ...c.task }, point: c.point ? { ...c.point } : null,
          assisted: false, attempts: 0, lastAnswer: null });
        break;
      }
      case 'clearTask':
        clearStory();
        Object.assign(state, { task: null, assisted: false, attempts: 0, lastAnswer: null, point: null });
        break;
      case 'answer': {
        if (!state.task || solved()) return fail('task', 'Нет открытого задания.', 'No open task.');
        const result = checkAnswer(state.params, state.task, c.answer, lang);
        if (!result.ok) return result;
        clearStory();
        const { task, assisted } = state;
        const answer = structuredClone(c.answer);
        if (task.kind === 'vertex' || task.kind === 'axis') {
          const point = typeof answer === 'number' ? { x: answer, y: 0 } : answer;
          state.point = validPoint(point) ? point : null;
        }
        state.attempts++;
        state.lastAnswer = { answer, result, assisted };
        emit('answer', { task, answer, result, assisted, attempts: state.attempts });
        return structuredClone(result);
      }
      case 'hint':
        if (!state.task || solved()) return invalid();
        pause();
        help();
        emit('hint', { task: state.task });
        return { ok: true };
      case 'explain': {
        const next = makeScript(c.id, c.frames, state.params, !!state.task);
        if (!next) return invalid();
        help();
        script = next;
        play(0);
        return { ok: true };
      }
      case 'pause':
        pause(true);
        return { ok: true };
      case 'resume':
        state.fact = state.selection = null;
        emit('resume');
        if (p.status === 'paused') play(p.index, true);
        return { ok: true };
      case 'next':
        if (!script || p.status === 'ended') return invalid();
        advance();
        return { ok: true };
      case 'replay':
        if (!script) return invalid();
        play(0);
        return { ok: true };
      case 'narration':
        if (typeof c.enabled !== 'boolean') return invalid();
        if (narration !== c.enabled) {
          remaining = timeLeft();
          narration = c.enabled;
          if (p.status === 'playing') {
            schedule();
            if (narration) emit('frame');
          }
        }
        return { ok: true };
      case 'spoken':
        if (!narration || p.status !== 'playing' || c.id !== p.id || c.index !== p.index) return invalid();
        advance();
        return { ok: true };
      case 'explore':
        if (suspended) return invalid();
        pause();
        help();
        suspended = { state, script, remaining };
        state = initial({ mode: 'scene', params: state.params, point: null });
        state.camera = suspended.state.camera;
        script = null;
        remaining = 0;
        break;
      case 'return': {
        if (!suspended) return invalid();
        cancel();
        const { camera } = state;
        ({ state, script, remaining } = suspended);
        suspended = null;
        state.camera = camera;
        break;
      }
      case 'reset':
        clearStory();
        suspended = null;
        state = initial(entry);
        break;
    }
    emit(c.type);
    return { ok: true };
  }

  function apiFor(role) {
    return Object.freeze({ getState, on, run(command) {
      const result = runCommand(command, role);
      flush();
      return result;
    } });
  }
  return {
    ...apiFor('board'), dialog: apiFor('dialog'), tutor: apiFor('tutor'),
    save: () => suspended ? checkpoint(suspended.state, suspended.script, suspended.remaining, entry.params) :
      checkpoint(state, script, timeLeft(), entry.params),
    destroy() { disposed = true; cancel(); listeners.clear(); queue.length = 0; }
  };
}
