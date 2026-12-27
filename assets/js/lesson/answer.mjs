import { formatNumber } from './math.mjs';
import { readNumber, validPoint } from './scene.mjs';

const byId = id => document.getElementById(id);
const isCoordinate = kind => kind === 'vertex' || kind === 'axis';

export function setupAnswer(board, lang, practice, next) {
  const t = (ru, en) => lang === 'en' ? en : ru;
  const form = byId('lesson-answer');
  const box = byId('lesson-task'), hint = byId('lesson-hint'), more = byId('more-task');
  const x = byId('answer-x'), y = byId('answer-y'), signX = byId('sign-x'), signY = byId('sign-y');
  const error = byId('answer-error'), result = byId('lesson-result');
  const format = n => n == null ? '' : formatNumber(n, lang).replace('−', '-');
  let typing = false;

  function message(text, control) {
    error.hidden = !text;
    error.textContent = text || '';
    for (const input of form.elements) input.removeAttribute('aria-invalid');
    if (control) {
      control.setAttribute('aria-invalid', 'true');
      control.focus();
    }
  }

  function point(kind) {
    return { x: readNumber(x.value), y: kind === 'axis' ? 0 : readNumber(y.value) };
  }

  // Ставим черновик, не засчитывая попытку. Не форматируем обратно
  // незаконченные числа (минус, запятую, ноль в конце) во время набора.
  form.addEventListener('input', () => {
    message();
    result.hidden = true;
    const { task, point: prev } = board.getState();
    if (!isCoordinate(task?.kind)) return;
    const draft = point(task.kind);
    const value = validPoint(draft) ? draft : null;
    if (prev?.x === value?.x && prev?.y === value?.y) return;
    typing = true;
    try { board.run({ type: 'point', point: value }); }
    finally { typing = false; }
  });

  // В iOS и на некоторых клавиатурах Android в режиме decimal нет минуса.
  byId('sign-inspect').setAttribute('aria-label', t('Сменить знак x', 'Change sign of x'));
  for (const [button, input] of [[signX, x], [signY, y], [byId('sign-inspect'), byId('inspect-x')]]) {
    // В WebKit отмена pointerdown подавляет click после касания.
    button.addEventListener('mousedown', event => event.preventDefault());
    button.addEventListener('click', () => {
      const raw = input.value.trim();
      input.value = /^[-−]/.test(raw) ? raw.slice(1) : '-' + raw.replace(/^\+/, '');
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  x.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing && !y.disabled) {
      e.preventDefault();
      y.focus();
      y.select();
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const { task, lastAnswer } = board.getState();
    if (!task || lastAnswer?.result.correct) return;
    const { kind } = task;
    let answer;
    if (kind === 'direction') {
      answer = form.elements.direction.value;
      if (!answer) return message(t('Выбери направление ветвей.', 'Choose an opening direction.'), form.elements.direction[0]);
    } else {
      const draft = point(kind);
      const invalid = t('Введи число. Дробную часть можно отделить запятой или точкой.',
        'Enter a number. You can use a decimal point or comma.');
      if (draft.x === null) return message(invalid, x);
      if (kind === 'vertex' && draft.y === null) return message(invalid, y);
      if (isCoordinate(kind) && !validPoint(draft)) {
        return message(t('Координаты от −50 до 50, не более трёх знаков после запятой.',
          'Use coordinates from −50 to 50 with up to three decimal places.'),
        validPoint({ x: draft.x, y: 0 }) ? y : x);
      }
      answer = kind === 'vertex' ? draft : draft.x;
    }
    const checked = board.run({ type: 'answer', answer });
    if (!checked.ok) return message(checked.error);
    // При мгновенной смене вопроса блок с результатом предыдущей попытки
    // уже скрыт. Оставляем его оценку до первого действия в новом вопросе.
    const current = board.getState().task;
    if (current && current.id !== task.id) {
      byId('task-type').textContent = checked.correct ? t('Верно · Следующий шаг', 'Correct · Next step')
        : t('Пока неверно · Проверим подробнее', 'Not quite · Let’s take a closer look');
    }
  });
  hint.addEventListener('click', () => {
    const reply = board.run({ type: 'hint' });
    if (!reply.ok) message(reply.error);
  });
  more.addEventListener('click', next);

  function feedback(state) {
    const { task, lastAnswer, attempts } = state;
    result.hidden = !lastAnswer;
    result.replaceChildren();
    if (!lastAnswer) return;
    const { correct, text } = lastAnswer.result;
    result.dataset.correct = String(correct);
    const headline = document.createElement('strong');
    const note = document.createElement('p');
    if (correct) {
      if (lastAnswer.assisted) headline.textContent = t('Получилось с помощью', 'Solved with help');
      else if (attempts > 1) headline.textContent = t('Получилось после исправления', 'Solved after a correction');
      else headline.textContent = task.independent
        ? t('Самостоятельно с первой попытки', 'Solved independently on the first try')
        : t('С первой попытки', 'Right on the first try');
      note.textContent = text;
    } else {
      headline.textContent = text;
      note.textContent = isCoordinate(task.kind)
        ? t('Проверь знак и деления на осях. Можно передвинуть точку и попробовать ещё раз.',
          'Check the signs and axis markings. Move the point and try again.')
        : t('Попробуй ещё раз или открой объяснение.', 'Try again or follow the steps.');
    }
    result.append(headline, note);
  }

  function render({ type, state }) {
    const { task, point, lastAnswer, player } = state;
    box.hidden = !task;
    if (!task) return;
    const { kind } = task;
    const solved = !!lastAnswer?.result.correct;
    const fresh = type === 'init' || type === 'ask';
    if (fresh) {
      form.reset();
      message();
      box.dataset.kind = kind;
      byId('task-prompt').textContent = task.prompt;
      byId('answer-fields').hidden = x.disabled = kind === 'direction';
      byId('answer-second').hidden = y.disabled = kind !== 'vertex';
      byId('direction').hidden = kind !== 'direction';
      for (const radio of form.elements.direction) radio.disabled = kind !== 'direction';
      const name = kind === 'value' || kind === 'extremum' ? 'y' : kind === 'symmetry' ? 'c' : 'x';
      byId('answer-label').textContent = name;
      signX.setAttribute('aria-label', t('Сменить знак ', 'Change sign of ') + name);
      signY.setAttribute('aria-label', t('Сменить знак y', 'Change sign of y'));
      x.enterKeyHint = kind === 'vertex' ? 'next' : 'done';
    }
    if (fresh || type === 'answer' || (type === 'point' && !typing && isCoordinate(kind))) {
      message();
      if (isCoordinate(kind)) {
        x.value = format(point?.x);
        y.value = format(point?.y);
        if (type === 'point') result.hidden = true;
      } else if (lastAnswer) {
        if (kind === 'direction') form.elements.direction.value = lastAnswer.answer;
        else x.value = format(lastAnswer.answer);
      }
    }
    if (fresh || type === 'answer') feedback(state);
    const challenge = state.mode === 'error' && !task.independent && kind === 'vertex';
    const title = state.assisted ? t('С помощью', 'With help') : task.independent
      ? t('Самостоятельная практика', 'Independent practice')
      : challenge ? t('Где здесь ошибка?', 'Where is the mistake?') : t('Задание', 'Task');
    const kicker = byId('task-type');
    if (kicker.textContent !== title) kicker.textContent = title;
    form.hidden = solved;
    hint.hidden = solved || player.total > 0;
    more.hidden = !solved || !practice(task);
  }
  return render;
}
