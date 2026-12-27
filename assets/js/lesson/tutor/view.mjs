import { createLesson } from './lesson.mjs';
import { hypothesis } from './curriculum.mjs';
import { createStudy } from './study.mjs';

function element(name, className = '', text = '') {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Не просим скринридер заново произносить неизменный статус на каждом кадре.
function update(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

function button(label, action, callback, primary = false) {
  const node = element('button', primary ? 'ls-primary' : 'ls-outline', label);
  node.type = 'button';
  node.dataset.action = action;
  node.addEventListener('click', callback);
  return node;
}

function summary(result, extra, t) {
  const task = extra ? t('Дополнительная задача', 'Extra problem') : t('Самопроверка', 'Self-check');
  const note = {
    independent: t('верно с первой попытки без помощи', 'correct on the first try without help'),
    guided: t('верно с помощью', 'correct with help'),
    retry: t('верно после исправления без подсказок', 'correct after a revision without hints'),
    miss: t('ответ пока неверный', 'not solved yet')
  }[result];
  return note ? task + ' — ' + note + '.' : '';
}

function describe({ phase, topic, outcome, assisted, retry, guiding, paused, verified, firstResult }, t, lang) {
  const step = phase === 'initial' ? 1 : ['axis', 'zero', 'review'].includes(phase) ? 2 : 3;
  const title = {
    initial: t('Вершина', 'Vertex'),
    axis: t('Шкала на оси x', 'Scale on the x-axis'),
    zero: t('Нуль выражения', 'Zero of the expression'),
    review: t('Разбор на доске', 'Walkthrough'),
    transfer: t('Самопроверка', 'Self-check'),
    extra: t('Ещё одна задача', 'One more problem')
  }[phase];
  const result = {
    independent: t('Вершина найдена с первой попытки без подсказок.', 'You found the vertex on your first try without help.'),
    guided: t('Вершина найдена с помощью. Это была тренировка.', 'You found the vertex with help. This was guided practice.'),
    retry: t('Верно после исправления, без подсказок.', 'Correct after a revision, without hints.'),
    miss: t('Пока не получилось. Попробуй исправить точку на этом графике.', 'Not quite yet. Try adjusting the point on this graph.')
  }[outcome];

  if (phase === 'transfer' || phase === 'extra') {
    const message = result || (assisted
      ? t('Теперь это тренировка с помощью. Доведи решение до конца.', 'This is now guided practice. Finish the solution.')
      : t('Здесь важна первая попытка. Если попросишь помощь, сможешь закончить задачу как тренировку.', 'The first try counts. If you ask for help, you can still finish as guided practice.'));
    return { title, step, message };
  }
  if (phase === 'review') {
    const message = topic ? hypothesis(topic, lang) : t('После разбора попробуй решить задачу самостоятельно.', 'After the walkthrough, try a problem on your own.');
    return { title, step, message: paused ? t('Разбор на паузе. Продолжи его с того же шага.', 'Paused. Continue from the same step.') : message };
  }
  if (phase === 'initial') return { title, step, message: t(
    'Сначала проверь точку. После короткого разбора попробуй решить задачу с другими числами.',
    'Check the point first. After a short walkthrough, try a problem with different numbers.') };
  if (phase === 'axis' && guiding) return { title, step, message: t(
    'Посмотри на шкалу. После разбора передвинь отметку или введи число.',
    'Look at the scale. After the walkthrough, move the mark or type the number.') };
  if (phase === 'axis') return { title, step, message: retry
    ? t('Поправь отметку на той же оси и проверь ещё раз.', 'Adjust the mark on the same axis and check again.')
    : t('Точка не совпала с вершиной. Проверим, как ты читаешь шкалу.', 'That point missed the vertex. Let’s check how you read the scale.') };
  if (phase === 'zero') return { title, step, message: verified
    ? t('Вершина найдена верно. Проверь теперь, как связаны её положение и формула.', 'You found the vertex. Now connect its position to the formula.')
    : t('Проверим, как связаны формула и положение вершины.', 'Let’s connect the formula to the position of the vertex.') };
  return {
    title: phase === 'finished' ? t('Итог занятия', 'Lesson results') : t('Занятие', 'Lesson'),
    message: {
      exploring: t('Задание на паузе. Вернись к нему, когда закончишь исследование.', 'Task paused. Return when you finish exploring.'),
      checked: t('Доска уже проверила ответ. Можно перейти к следующему шагу.', 'The board has already checked your answer. You can move on.'),
      ready: t('Разбери вершину на этом графике, затем проверь себя на другом.', 'Study the vertex on this graph, then try another.'),
      line: t('Чтобы поработать с параболой, выбери a, отличное от нуля.', 'Choose a nonzero value of a to work with a parabola.'),
      external: t('Можно закончить текущее задание или перейти к главе о вершине.', 'Finish the current task or switch to the vertex lesson.'),
      finished: summary(firstResult, false, t)
    }[phase]
  };
}

function download(data) {
  const link = element('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  link.download = 'mathframe-lesson.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function studyControls(study, lesson, t) {
  const details = element('details', 'mf-tutor-study');
  const summary = element('summary');
  const label = element('span', '', t('Данные для исследования', 'Research data'));
  const badge = element('span', 'mf-tutor-badge');
  summary.append(label, badge);
  const info = element('div', 'mf-tutor-info');
  const notice = element('p');
  notice.setAttribute('role', 'status');
  const consent = button(t('Разрешаю хранить журнал здесь', 'I agree to store the log here'), 'consent', () => {
    const ok = study.consent({ inProgress: lesson.inProgress() });
    refresh(ok ? t('Запись включена.', 'Recording enabled.') : t('Не удалось включить запись.', 'Could not enable recording.'));
  });
  const save = button(t('Скачать JSON', 'Download JSON'), 'export', () => {
    const data = study.exportData();
    if (data) download(data);
    else refresh(t('Нет доступных данных.', 'No data available.'));
  });
  const erase = button(t('Удалить данные и отозвать согласие', 'Delete data and withdraw consent'), 'erase', () => {
    const ok = study.erase();
    refresh(ok ? t('Запись отключена, данные исследования удалены.', 'Recording off. Research data deleted.') :
      t('Удаление не выполнено. Проверь настройки хранилища.', 'Could not delete the data. Check storage settings.'));
  });
  const detail = element('p');
  info.append(
    element('p', '', t(
      'Участие добровольное. Сравним, после какого разбора легче решить новую задачу. Вариант объяснения может быть выбран случайно.',
      'Participation is optional. We compare which explanation helps with a new problem. You may be randomly assigned a version.')),
    element('p', '', t(
      'В журнал войдут случайный код, дни возвращения, язык и режим доски, числа заданий, виды ошибок, результаты, помощь и шаги занятия. Без имени, точных ответов, голоса и переписки.',
      'The log includes a random code, return days, board language and mode, task parameters, error categories, results, help and lesson steps. No name, raw answers, audio or chat.')),
    element('p', '', t(
      'Журнал хранится только в этом браузере до удаления, максимум 500 событий. Он никуда не отправляется. Перед сменой ученика удали журнал. Скачанный файл и сохранённая доска удаляются отдельно.',
      'This browser stores up to 500 events until deletion. The log is never sent. Delete it before another learner starts. Downloaded files and the saved board are separate.')),
    detail, consent, save, erase, notice);
  details.append(summary, info);

  function refresh(message = '') {
    const status = study.status();
    badge.textContent = status.consented ? t('Вкл.', 'On') : t('Выкл.', 'Off');
    detail.textContent = status.stale ? t('В другой вкладке сменился участник. Обнови страницу.', 'Another tab changed the participant. Reload this page.') :
      status.writeFailed ? t('Часть действий не сохранилась. Проверь свободное место в браузере.', 'Some events could not be saved. Check browser storage.') :
      !status.available ? t('Хранилище недоступно. Занятие работает без записи.', 'Storage unavailable. The lesson works without recording.') :
      status.full ? t('Лимит достигнут. Новые действия не записываются.', 'Limit reached. New actions will not be recorded.') :
      status.consented ? t('Сохранено событий — ', 'Events saved — ') + status.count : '';
    consent.hidden = !status.available || status.consented || status.canErase;
    save.hidden = !status.consented;
    erase.hidden = !status.canErase;
    update(notice, message);
  }

  details.addEventListener('toggle', () => { if (details.open) refresh(); });
  refresh();
  return { details, refresh };
}

export function createTutor(host, api, lang) {
  const t = (ru, en) => lang === 'en' ? en : ru;
  const study = createStudy();
  const lesson = createLesson(api, { lang, study, render });
  const root = element('section', 'mf-tutor ls-surface');
  root.setAttribute('aria-label', t('Шаги занятия', 'Lesson steps'));
  const live = element('div', 'mf-tutor-progress');
  live.setAttribute('role', 'status');
  live.setAttribute('aria-atomic', 'true');
  const row = element('div', 'mf-tutor-row');
  const title = element('strong');
  const count = element('span', 'mf-tutor-count');
  const track = element('div', 'mf-tutor-track');
  track.setAttribute('aria-hidden', 'true');
  track.append(element('span'), element('span'), element('span'));
  const message = element('p');
  const result = element('p', 'mf-tutor-result');
  row.append(title, count);
  live.append(row, track, message, result);

  const actions = element('div', 'mf-tutor-actions');
  const start = button(t('Начать главу', 'Start lesson'), 'start', () => lesson.action('start'), true);
  const resume = button(t('Продолжить занятие', 'Continue lesson'), 'continue', () => lesson.action('continue'), true);
  const extra = button(t('Ещё одна задача', 'One more problem'), 'extra', () => lesson.action('extra'), true);
  const finish = button(t('Завершить занятие', 'Finish lesson'), 'finish', () => lesson.action('finish'));
  actions.append(start, resume, extra, finish);
  const controls = studyControls(study, lesson, t);
  root.append(live, actions, controls.details);
  host.replaceChildren(root);

  function render(view) {
    const { phase, outcome, error, firstResult } = view;
    const copy = describe(view, t, lang);
    const solved = phase === root.dataset.phase && outcome && outcome !== 'miss' && outcome !== root.dataset.outcome;
    const completed = phase === 'finished' && phase !== root.dataset.phase;
    root.dataset.phase = phase;
    root.dataset.outcome = outcome || '';
    update(title, copy.title);
    update(count, copy.step ? t('Шаг ', 'Step ') + copy.step + t(' из 3', ' of 3') : '');
    track.hidden = !copy.step;
    track.dataset.step = copy.step || '';
    update(message, error || copy.message);
    update(result, phase === 'extra' ? summary(firstResult, false, t) :
      phase === 'finished' ? summary(view.extraResult, true, t) : '');
    start.hidden = !['ready', 'external', 'finished'].includes(phase);
    resume.hidden = phase !== 'checked';
    extra.hidden = phase !== 'transfer' || !outcome;
    finish.hidden = !['transfer', 'extra'].includes(phase) || !outcome;
    actions.hidden = start.hidden && resume.hidden && extra.hidden && finish.hidden;
    if (controls.details.open) controls.refresh();
    if (document.hidden) return;
    if (solved && !finish.hidden) (extra.hidden ? finish : extra).scrollIntoView({ block: 'nearest' });
    if (completed) live.scrollIntoView({ block: 'nearest' });
  }

  // Переключатель принадлежит странице. При отключении автосохранения
  // не оставляем в этой вкладке подсказки для уже удалённых снимков доски.
  const autoSave = document.getElementById('auto-save');
  const syncProgress = () => lesson.setSaving(!autoSave || (!autoSave.disabled && autoSave.checked));
  const sync = event => {
    controls.refresh();
    if (event.key === 'mf-lesson-autosave' && event.newValue === 'off') lesson.setSaving(false);
    // У одинакового вопроса о нуле могут быть разные предшествующие ответы.
    // Другая вкладка заменила снимок. Не приписываем ему наблюдения этой
    // вкладки при перезагрузке. Текущее задание в памяти не меняется.
    const board = /^mf-lesson-board-v1:(ru|en):(lesson|error|scene)$/.exec(event.key);
    if (board) lesson.forgetProgress(board[1], board[2]);
    if (event.key === null) lesson.forgetProgress();
  };
  syncProgress();
  autoSave?.addEventListener('change', syncProgress);
  const visit = () => {
    if (document.visibilityState === 'visible') {
      study.record('visit');
      controls.refresh();
    }
  };
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', visit);
  document.addEventListener('visibilitychange', visit);
  return {
    open: lesson.open, handle: lesson.handle, start: () => lesson.action('start'),
    destroy() {
      autoSave?.removeEventListener('change', syncProgress);
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', visit);
      document.removeEventListener('visibilitychange', visit);
    }
  };
}
