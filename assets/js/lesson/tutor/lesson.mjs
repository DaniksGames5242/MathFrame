// Координатор главы. Математические ответы принимает только общий плеер.
// После разбора ждём ended, в том числе при озвучке и паузах.
import { advanceCheck, ask, frames, nextParams, observe, tasks } from './curriculum.mjs';

const stages = Object.keys(tasks);
const hintTopics = { vertex: 'hintVertex', axis: 'hintAxis', zero: 'hintZero' };
const reviewId = 'tutor-review';
const reviewing = state => !state.task && state.player.id === reviewId;
const stepKey = 'mathframe.lesson.tutor.step.v1';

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
  let original = null, taskMode = null, error = '';

  // Вкладке достаточно одного текущего шага. Не переносим в состояние
  // доски причину ошибки, код ученика или журнал. Вне вкладки и при
  // несовпадении снимков продолжим с доски без догадок о пропущенных шагах.
  function remember(state) {
    try {
      const stage = taskStage(state.task);
      if (!started || !stage) return tab?.removeItem(stepKey);
      const step = { for: signature(state) };
      if (stage === 'axis' || stage === 'zero') step.cue = cue;
      if (stage === 'transfer') step.original = original;
      if (stage === 'extra') step.firstResult = firstResult;
      tab?.setItem(stepKey, JSON.stringify(step));
    } catch { /* Урок не зависит от хранилища. */ }
  }

  function restore(state, stage) {
    if (!stage) return;
    try {
      const step = JSON.parse(tab?.getItem(stepKey) ?? 'null');
      if (step?.for !== signature(state)) return;
      started = true;
      if (stage === 'axis' || stage === 'zero') {
        const choices = stage === 'axis'
          ? ['opposite', 'offset', 'position', 'repeat', 'axis']
          : ['confirm', 'checkClick', 'checkSign', 'axis'];
        if (choices.includes(step.cue)) cue = step.cue;
      }
      if (stage === 'transfer') {
        const check = nextParams(step.original);
        if (check && ['a', 'h', 'k'].every(key => check[key] === state.params[key])) original = step.original;
      }
      if (stage === 'extra' && ['independent', 'guided', 'miss', 'retry'].includes(step.firstResult)) {
        firstResult = step.firstResult;
      }
    } catch { /* Повреждённый или закрытый sessionStorage. */ }
  }

  function draw(state = api.getState()) {
    const stage = taskStage(state.task);
    const phase = state.exploring ? 'exploring' : stage || (reviewing(state) ? 'review' :
      state.task || state.player.id ? 'external' : !state.params.a ? 'line' : finished ? 'finished' : 'ready');
    render({
      phase, topic: reviewing(state) ? cue : null, error, firstResult,
      verified: stage === 'zero' && cue === 'confirm',
      outcome: stage && outcome(state),
      assisted: state.assisted,
      retry: stage === 'axis' && state.attempts > 0,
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

  function begin(state) {
    cue = 'unknown';
    taskMode = original = firstResult = null;
    started = finished = false;
    error = '';
    remember(state);
    if (state.exploring || !state.params.a) return draw(state);
    run(ask('initial', state.params, lang, state.mode === 'error'));
  }

  function start(mode) {
    if (started || !mode) return;
    started = true;
    study.record('start', { mode });
    remember(api.getState());
  }

  function transfer(state) {
    cue = 'unknown';
    original = state.params;
    const params = nextParams(original, 1);
    if (run(ask('transfer', params, lang))) study.record('offer', { kind: 'vertex', params });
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
    if (!run({ type: 'clearTask' })) return;
    if (run({ type: 'explain', id: reviewId, frames: story })) {
      study.record('explain', { diagnosis, variant });
    }
  }

  function answered(event, stage) {
    const { state } = event;
    const observation = observe(event, stage);
    if (!observation) return;
    study.record('attempt', observation);
    if (stage === 'transfer' || stage === 'extra') {
      if (stage === 'transfer') firstResult = outcome(state);
      remember(state);
      return draw(state);
    }
    cue = advanceCheck(cue, observation);
    if (stage === 'initial') {
      return run(ask(observation.correct ? 'zero' : 'axis', state.params, lang));
    }
    if (stage === 'axis') {
      if (!observation.correct && event.attempts === 1) {
        // Не сбрасываем задание. Повтор после показа уже учитывает помощь.
        remember(state);
        return run({ type: 'explain', id: 'tutor-axis-guide', frames: frames('axis', state.params, lang) });
      }
      return run(ask('zero', state.params, lang));
    }
    explain(state);
  }

  function handle(event) {
    const { type, state } = event;
    if (type === 'reset') return begin(state);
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
      study.record('hint', { stage });
      const topic = hintTopics[state.task.kind];
      return run({ type: 'explain', id: 'tutor-hint-' + stage, frames: frames(topic, state.params, lang) });
    }
    if (type === 'ended' && reviewing(state)) return transfer(state);
    if (type !== 'camera' && type !== 'point') draw(state);
  }

  function open(state) {
    study.record('visit');
    const stage = taskStage(state.task);
    taskMode = stage ? state.mode : null;
    // Восстановленный снимок уже содержит задание, ракурс, отметку, последнюю
    // проверку и помощь. Не посылаем повторный ask и не считаем ответ ещё раз.
    const hasDraft = state.selection || (state.point && state.mode !== 'error');
    started = Boolean((stage && (stage !== 'initial' || state.attempts || state.assisted || hasDraft)) || reviewing(state));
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
    if (name === 'start' && !stage && !reviewing(state)) {
      begin(state);
      return start(taskMode);
    }
    if (!['transfer', 'extra'].includes(stage) || !state.lastAnswer) return;
    if (name === 'extra' && stage === 'transfer') {
      if (run(ask('extra', nextParams(original ?? state.params, 2), lang))) study.record('extra');
    } else if (name === 'finish') {
      finished = true;
      run({ type: 'clearTask' });
    }
  }

  return { open, handle, action, inProgress: () => started };
}
