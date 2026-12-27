import { createPlayer } from './player.mjs';
import { parseEntry, sharePath, HOME } from './scene.mjs';
import { mountPlot } from './plot.mjs';
import { setupModel } from './model.mjs';
import { setupAnswer } from './answer.mjs';
import { setupControls, inLesson } from './controls.mjs';
import { inPractice, practiceTask, practiceHint } from './practice.mjs';
import { progress } from './progress.mjs';

const byId = id => document.getElementById(id);
const lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
const t = (ru, en) => lang === 'en' ? en : ru;
const entry = parseEntry(location.search);
const storage = progress(entry, lang);
const board = createPlayer({ entry, saved: storage.saved, lang });
const notice = byId('lesson-notice');
function announce(text = '') {
  notice.hidden = !text;
  notice.textContent = text;
}

function mount(module, id, api) {
  if (typeof module?.mount !== 'function') return null;
  const host = byId(id);
  try {
    const cleanup = module.mount(host, api);
    return typeof cleanup === 'function' ? cleanup : () => {};
  } catch (error) {
    host.replaceChildren();
    console.warn('MathFrame', id, error);
    return null;
  }
}

let tutor = null, dialog = null, unbind = null;
let ready = false, disposed = false;
const practice = task => !tutor || inPractice(task);
function nextTask() {
  const state = board.getState();
  if (state.params.a === 0 && !state.task) {
    announce(t('Для задания на вершину выбери a, отличное от нуля.',
      'Choose a nonzero value of a to try a vertex task.'));
    byId('param-a').focus();
    return;
  }
  const reply = board.run(practiceTask(state, lang));
  if (!reply.ok) announce(reply.error);
}

const plot = mountPlot(byId('lesson-plot'), board.run);
const controls = setupControls(board, entry, lang);
const answer = setupAnswer(board, lang, practice, nextTask);
const detachModel = setupModel(board, lang);
let lastParams = board.getState().params;

function showBoard(focus) {
  if (document.hidden || document.querySelector('dialog[open]')) return;
  if (focus) focus.focus({ preventScroll: true });
  const graph = byId('lesson-plot').parentElement;
  const bounds = graph.getBoundingClientRect();
  const sheet = document.querySelector('.ls-sheet');
  if (matchMedia('(min-width: 801px)').matches && sheet.getBoundingClientRect().top < 0) {
    sheet.scrollIntoView({ block: 'start' });
  } else if (bounds.top < 0 || bounds.bottom > innerHeight || matchMedia('(max-width: 800px)').matches) {
    graph.scrollIntoView({ block: 'start' });
  }
}

function render(event) {
  const { type, state } = event;
  if (type === 'ask' && ['a', 'h', 'k'].some(k => state.params[k] !== lastParams[k])) {
    // У следующей задачи может быть совсем другая вершина вне старого окна.
    // Во время вопросов, паузы и при возврате к тому же заданию ракурс не меняем.
    board.run({ type: 'camera', camera: HOME });
  }
  lastParams = state.params;
  plot.render(state);
  controls(event);
  if (type !== 'camera') answer(event);
  if (['ask', 'reset', 'point', 'set', 'return', 'explore', 'answer', 'hint', 'fact'].includes(type)) announce();
  if (type === 'hint' && practice(state.task)) board.run(practiceHint(state, lang));
  // Восстановленный разбор можно досмотреть и без преподавателя.
  if (type === 'ended' && !tutor && !state.task && !state.exploring && state.params.a) nextTask();
  if (type === 'frame' && document.hidden) board.run({ type: 'pause' });
  if (!ready) return;
  if (type === 'ask') showBoard(byId('task-prompt'));
  if (type === 'return') showBoard(state.task ? byId('task-prompt') : byId('play-toggle'));
  if (type === 'fact' || (type === 'frame' && state.player.index === 0)) {
    const active = document.activeElement;
    const focus = active.closest('#lesson-answer, #lesson-hint, #lesson-dialog, .ls-inspector') || active === document.body;
    showBoard(focus ? byId('play-toggle') : null);
  }
}
board.on(render);

// Преподаватель подписывается первым. Пока он загружает главу, не записываем
// пустую сцену поверх прогресса и не открываем второе задание.
tutor = mount(window.MathFrameTutor, 'lesson-tutor', board.tutor);
function start() {
  const state = board.getState();
  if (!tutor && !state.task && state.params.a &&
      ((!state.player.id && state.mode !== 'scene') || state.player.status === 'ended')) nextTask();
  render({ type: 'init', state: board.getState() });
}
const loading = byId('loading-lesson');
const shortcut = byId('dialog-open');
function pending(wait) {
  loading.hidden = !wait;
  document.querySelector('.ls-graph').inert = wait;
  document.querySelector('.ls-modes').inert = wait;
  byId('reset-open').disabled = wait;
}
function connect(loaded) {
  if (ready || disposed) return;
  if (!loaded) {
    tutor?.();
    tutor = null;
  }
  pending(false);
  start();
  dialog = mount(window.MathFrameDialog, 'lesson-dialog', board.dialog);
  byId('dialog-status').hidden = !!dialog;
  shortcut.hidden = !dialog;
  shortcut.querySelector('span').textContent = t('Спросить', 'Ask');
  unbind = storage.bind(board);
  ready = true;
  if (entry.invalid) announce(t('Проверь ссылку. Открыто обычное занятие.',
    'Check the link. The standard lesson is open.'));
  else if (!loaded) announce(t('Открыта автономная практика. Ответы проверяются на устройстве.',
    'Local practice is open. Answers are checked on this device.'));
  else if (board.getState().restored) announce(t('Продолжаем с сохранённого места.', 'Resuming from your saved progress.'));
}
if (tutor?.ready) {
  pending(true);
  plot.render(board.getState());
  byId('lesson-formula').textContent = board.getState().formula;
  loading.querySelector('p').textContent = t('Загружаем задание…', 'Loading task…');
  byId('start-practice').textContent = t('Перейти к автономной практике', 'Use local practice');
  byId('start-practice').onclick = () => connect(false);
  tutor.ready.then(connect, () => connect(false));
} else connect(true);

shortcut.onclick = () => {
  board.run({ type: 'pause' });
  const host = byId('lesson-dialog');
  host.querySelector('textarea, input')?.focus({ preventScroll: true });
  host.scrollIntoView({ block: 'center' });
};

byId('mode-explore').onclick = () => {
  if (ready && inLesson(board.getState())) board.run({ type: 'explore' });
};
byId('mode-task').onclick = byId('back-to-task').onclick = () => {
  const state = board.getState();
  if (state.exploring) board.run({ type: 'return' });
  else if (ready && !inLesson(state)) {
    if (!tutor || !state.params.a) nextTask();
    else if (tutor.start) tutor.start();
    else byId('lesson-tutor').scrollIntoView({ block: 'nearest' });
  }
};

const themeIcon = byId('theme').querySelector('use');
function updateTheme() {
  const light = document.documentElement.classList.contains('light');
  themeIcon.setAttribute('href', light ? '#i-moon' : '#i-sun');
  byId('theme').setAttribute('aria-pressed', String(light));
}
updateTheme();
byId('theme').onclick = () => {
  const light = document.documentElement.classList.toggle('light');
  updateTheme();
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch { /* Только в этой вкладке. */ }
};

for (const button of document.querySelectorAll('dialog [data-close]')) {
  button.onclick = () => button.closest('dialog').close();
}
function openPanel(name, opener) {
  board.run({ type: 'pause' });
  if (name === 'share') updateShare();
  // WebKit не фокусирует кнопку по щелчку. Даём showModal точку возврата.
  opener.focus({ preventScroll: true });
  byId(name + '-panel').showModal();
}
for (const name of ['help', 'reset', 'share']) {
  const opener = byId(name + '-open');
  opener.setAttribute('aria-haspopup', 'dialog');
  opener.onclick = () => openPanel(name, opener);
}
byId('storage-status').onclick = () => {
  openPanel('help', byId('storage-status'));
  byId('auto-save').focus();
};
byId('reset-confirm').onclick = () => {
  byId('reset-panel').close();
  byId('claims').open = false;
  board.run({ type: 'reset' });
  start();
  showBoard(board.getState().task ? byId('task-prompt') : byId('param-a'));
};

const link = byId('share-link'), copyStatus = byId('copy-status');
function updateShare() {
  const error = byId('share-panel').querySelector('[value="error"]').checked;
  const path = error ? '/lesson/?mode=error' : sharePath(board.getState().params);
  link.value = new URL(path, location.origin).href;
  copyStatus.textContent = '';
}
byId('share-panel').addEventListener('change', updateShare);
link.onclick = () => link.select();
byId('copy-link').onclick = async () => {
  const href = link.value;
  try {
    await navigator.clipboard.writeText(href);
    if (link.value === href) copyStatus.textContent = t('Ссылка скопирована.', 'Link copied.');
  } catch {
    link.focus();
    link.select();
    copyStatus.textContent = t('Скопируй выделенную ссылку вручную.', 'Copy the selected link manually.');
  }
};

function pause() { board.run({ type: 'pause' }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('pagehide', event => {
  pause();
  if (event.persisted) return;
  disposed = true;
  unbind?.();
  dialog?.();
  tutor?.();
  detachModel();
  plot.destroy();
  board.destroy();
});
