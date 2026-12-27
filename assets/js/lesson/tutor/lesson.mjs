// Координатор главы. Математические ответы принимает только общий плеер.
// После разбора ждём ended, в том числе при озвучке и паузах.
import { advanceCheck, ask, frames, nextParams, observe, tasks } from './curriculum.mjs';
import { HOME } from '../scene.mjs';

const stages = Object.keys(tasks);
const hintTopics = { vertex: 'hintVertex', axis: 'hintAxis', zero: 'hintZero' };
const reviewId = 'tutor-review';
const reviewing = state => !state.task && state.player.id === reviewId;
const stepKey = 'mathframe.lesson.tutor.step.v1';
const keyFor = (lang, mode) => stepKey + ':' + lang + ':' + mode;
const solvedInPractice = (stage, state) =>
  ['initial', 'axis', 'zero'].includes(stage) && state.lastAnswer?.result.correct;

// В любом соотношении сторон график показывает хотя бы 12 единиц при
// zoom=1. Оставляем по делению у края. Зум при паузе и возврате не трогаем.
function needsHome({ camera, params }, axisOnly = false) {
  if (!camera) return false;
  const { x, y, zoom } = camera;
  return Math.max(Math.abs(x), Math.abs(y), Math.abs(params.h - x),
    axisOnly ? 0 : Math.abs(params.k - y)) * zoom > 5;
}

function taskStage(task) {
  return stages.find(stage => task?.id === 'tutor-' + stage &&
    task.kind === tasks[stage].kind && task.independent === tasks[stage].independent);
}

// Успех на первом ответе и правильная доработка — разные результаты.
export function outcome(state) {
  if (!state.lastAnswer) return null;
  if (!state.lastAnswer.result.correct) return 'miss';
  if (!state.task.independent || state.assisted || state.lastAnswer.assisted) return 'guided';
  return state.attempts === 1 ? 'independent' : 'retry';
}

function tabStorage() {
  try { return globalThis.sessionStorage; } catch { return null; }
}

function signature({ mode, task, params: { a, h, k }, attempts }) {
  return [mode, task?.id, a, h, k, attempts].join('/');
}

export function createLesson(api, { lang = 'ru', study, render, tab = tabStorage() }) {
  let cue = 'unknown', started = false, firstResult = null, finished = false;
  let extraResult = null, taskMode = null, error = '', mode, saving = true;
  const record = (type, data) => study.record(type, { ...data, mode, lang });

  // Вкладке достаточно одного текущего шага. Не переносим в состояние
  // доски причину ошибки, код ученика или журнал. Вне вкладки и при
  // несовпадении снимков продолжим с доски без догадок о пропущенных шагах.
  function remember(state) {
    if (!saving || state.exploring) return;
    try {
      const stage = taskStage(state.task);
      const key = keyFor(lang, state.mode);
      if (!started || !stage || stage === 'transfer') return tab?.removeItem(key);
      const step = { for: signature(state) };
      if (stage === 'axis' || stage === 'zero') step.cue = cue;
      if (stage === 'extra') step.firstResult = firstResult;
      tab?.setItem(key, JSON.stringify(step));
    } catch { /* Урок не зависит от хранилища. */ }
  }

  function forgetProgress(language, entry) {
    try {
      for (const locale of language ? [language] : ['ru', 'en']) {
        for (const source of entry ? [entry] : ['lesson', 'error', 'scene']) tab?.removeItem(keyFor(locale, source));
      }
    } catch { /* Хранилище закрыто. */ }
  }

  function setSaving(enabled) {
    if (saving === enabled) return;
    saving = enabled;
    if (saving) remember(api.getState());
    else forgetProgress();
  }

  function restore(state, stage) {
    if (!saving || !state.restored || !stage) return;
    try {
      const step = JSON.parse(tab?.getItem(keyFor(lang, state.mode)) ?? 'null');
      if (step?.for !== signature(state)) return;
      started = true;
      if (stage === 'axis' || stage === 'zero') {
        const choices = stage === 'axis'
          ? ['opposite', 'offset', 'position', 'repeat', 'axis']
          : ['confirm', 'checkClick', 'checkSign', 'axis'];
        if (choices.includes(step.cue)) cue = step.cue;
      }
      if (stage === 'extra' && ['independent', 'guided', 'miss', 'retry'].includes(step.firstResult)) {
        firstResult = step.firstResult;
      }
    } catch { /* Повреждённый или закрытый sessionStorage. */ }
  }

  function draw(state = api.getState()) {
    const stage = taskStage(state.task);
    const phase = state.exploring ? 'exploring' : solvedInPractice(stage, state) ? 'checked' :
      stage || (reviewing(state) ? 'review' :
      state.task || state.player.id ? 'external' : !state.params.a ? 'line' : finished ? 'finished' : 'ready');
    render({
      phase, topic: reviewing(state) ? cue : null, error, firstResult, extraResult,
      verified: stage === 'zero' && cue === 'confirm',
      outcome: stage && outcome(state),
      assisted: state.assisted,
      retry: stage === 'axis' && state.attempts > 0,
      guiding: stage === 'axis' && state.player.id === 'tutor-axis-guide' && state.player.status !== 'ended',
      paused: state.player.status === 'paused'
    });
  }

  function run(command) {
    const result = command && api.run(command);
    if (!result?.ok) {
      error = result?.error || (lang === 'en' ? 'Cannot start this step.' : 'Не удалось начать этот шаг.');
      draw();
      return false;
    }
    return true;
  }

  function begin(state, reset = false) {
    cue = 'unknown';
    taskMode = extraResult = firstResult = null;
    started = finished = false;
    error = '';
    remember(state);
    if (state.exploring || !state.params.a || (reset && state.mode === 'scene')) return draw(state);
    run(ask('initial', state.params, lang, state.mode === 'error'));
  }

  function start(active) {
    if (started || !active) return;
    started = true;
    record('start');
    remember(api.getState());
  }

  function transfer(state) {
    cue = 'unknown';
    const params = nextParams(state.params);
    if (run(ask('transfer', params, lang))) record('offer', { kind: 'vertex', params });
  }

  function explain(state) {
    const diagnosis = cue;
    // В остальных группах — общий короткий разбор. Без согласия вариант
    // определён правилом, без случайного назначения и без записи событий.
    const variant = diagnosis === 'sign' || diagnosis === 'unknown'
      ? study.status().variant || (diagnosis === 'sign' ? 'substitution' : 'shift')
      : null;
    const topic = diagnosis === 'axis' ? 'axisBridge' : diagnosis;
    const story = frames(topic, state.params, lang, variant || 'substitution');
    const first = story[0];
    if (needsHome(state) || (first.params && needsHome({ camera: state.camera, params: first.params }))) {
      first.camera = HOME;
    }
    if (!run({ type: 'clearTask' })) return;
    if (run({ type: 'explain', id: reviewId, frames: story })) {
      record('explain', { diagnosis, variant });
    }
  }

  function answered(event, stage, restored = false) {
    const { state } = event;
    const observation = observe(event, stage);
    if (!observation) return;
    if (!restored) record('attempt', observation);
    if (stage === 'transfer' || stage === 'extra') {
      if (stage === 'transfer') firstResult = outcome(state);
      remember(state);
      return draw(state);
    }
    cue = advanceCheck(cue, observation);
    if (stage === 'initial') {
      if (!observation.correct && needsHome(state, true)) run({ type: 'camera', camera: HOME });
      return run(ask(observation.correct ? 'zero' : 'axis', state.params, lang));
    }
    if (stage === 'axis') {
      if (!observation.correct && event.attempts === 1) {
        // Не сбрасываем задание. Повтор после показа уже учитывает помощь.
        remember(state);
        const story = frames('axis', state.params, lang);
        if (needsHome(state, true)) story[0].camera = HOME;
        return run({ type: 'explain', id: 'tutor-axis-guide', frames: story });
      }
      return run(ask('zero', state.params, lang));
    }
    explain(state);
  }

  function handle(event) {
    const { type, state } = event;
    if (type === 'reset') return begin(state, true);
    if (state.exploring) {
      if (type === 'explore') {
        start(taskMode);
        draw(state);
      }
      return;
    }
    const stage = taskStage(state.task);
    taskMode = stage ? state.mode : null;
    if (type === 'ask' || type === 'clearTask') remember(state);
    if (['point', 'select', 'fact', 'answer', 'hint'].includes(type)) start(taskMode);
    if (stage && type === 'answer') return answered(event, stage);
    if (stage && type === 'hint') {
      record('hint', { stage });
      const topic = hintTopics[state.task.kind];
      const story = frames(topic, state.params, lang);
      if (stage !== 'zero' && needsHome(state, stage === 'axis')) story[0].camera = HOME;
      return run({ type: 'explain', id: 'tutor-hint-' + stage, frames: story });
    }
    if (type === 'ended' && reviewing(state)) return transfer(state);
    if (type !== 'camera' && type !== 'point') draw(state);
  }

  function open(state) {
    mode = state.mode;
    // У старого ключа не было привязки к языку и входу. Не переносим
    // неоднозначное наблюдение в одну из шести независимых досок.
    try { tab?.removeItem(stepKey); } catch { /* Хранилище закрыто. */ }
    study.record('visit');
    const stage = taskStage(state.task);
    taskMode = stage ? state.mode : null;
    // Восстановленный снимок уже содержит задание, ракурс, отметку, последнюю
    // проверку и помощь. Не посылаем повторный ask и не считаем ответ ещё раз.
    const hasDraft = state.selection || (state.point && state.mode !== 'error');
    // Задание поверх графика по ссылке появляется только по кнопке ученика.
    const enteredScene = state.restored && state.mode === 'scene';
    started = Boolean((stage && (stage !== 'initial' || enteredScene || state.attempts || state.assisted || hasDraft)) || reviewing(state));
    restore(state, stage);
    if (reviewing(state)) cue = null;
    if (stage === 'transfer') firstResult = outcome(state);
    if (!state.exploring && reviewing(state) && state.player.status === 'ended') return transfer(state);
    if (!state.task && !state.player.id && !state.restored && state.mode !== 'scene') return begin(state);
    draw(state);
  }

  function action(name) {
    const state = api.getState();
    if (state.exploring) return;
    const stage = taskStage(state.task);
    if (name === 'continue' && solvedInPractice(stage, state)) {
      // Задание успели проверить без преподавателя. Решение уже подтверждено
      // плеером. Не отправляем его заново и не добавляем в журнал задним числом.
      const { task, attempts, lastAnswer } = state;
      return answered({ state, task, attempts, ...lastAnswer }, stage, true);
    }
    if (name === 'start' && !stage && !reviewing(state)) {
      begin(state);
      return start(taskMode);
    }
    if (!['transfer', 'extra'].includes(stage) || !state.lastAnswer) return;
    if (name === 'extra' && stage === 'transfer') {
      if (run(ask('extra', nextParams(state.params), lang))) record('extra');
    } else if (name === 'finish') {
      if (stage === 'extra') extraResult = outcome(state);
      finished = true;
      run({ type: 'clearTask' });
    }
  }

  return { open, handle, action, setSaving, forgetProgress, inProgress: () => started };
}
