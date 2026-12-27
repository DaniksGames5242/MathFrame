// Для задания по ссылке и обычного урока — отдельные снимки. Ученик может
// открыть пример из переписки, не потеряв самостоятельную попытку.
const preference = 'mf-lesson-autosave';
const keyFor = (lang, mode) => 'mf-lesson-board-v1:' + lang + ':' + mode;

export function progress(entry, lang) {
  const key = keyFor(lang, entry.mode);
  const t = (ru, en) => lang === 'en' ? en : ru;
  const toggle = document.getElementById('auto-save');
  const status = document.getElementById('storage-status');
  let saved, enabled = false, timer;
  function show(message) {
    toggle.checked = enabled;
    if (status.textContent !== message) status.textContent = message;
  }
  function failed() {
    enabled = false;
    show(t('Не удалось сохранить занятие. Можно продолжать в этой вкладке.',
      'Unable to save. You can continue in this tab.'));
  }
  function off() {
    enabled = false;
    clearTimeout(timer);
    show(t('Сохранение на этом устройстве выключено.', 'Saving on this device is off.'));
  }
  try {
    enabled = localStorage.getItem(preference) !== 'off';
    if (enabled) {
      // F5 продолжает задачу. Новый переход по ссылке учителя всегда
      // показывает заданные числа, даже если этот график недавно меняли.
      const freshLink = entry.mode !== 'lesson' && performance.getEntriesByType('navigation')[0]?.type === 'navigate';
      const raw = freshLink ? null : localStorage.getItem(key);
      if (raw && raw.length < 100000) {
        try { saved = JSON.parse(raw); } catch { /* Повреждённый снимок пропускаем. */ }
      }
    } else off();
  } catch {
    failed();
    toggle.disabled = true;
  }

  function bind(board) {
    let written = null;
    const savedMessage = t('Прогресс сохранён в этом браузере.', 'Progress saved in this browser.');
    function save() {
      clearTimeout(timer);
      if (!enabled) return;
      try {
        // Учитываем отключение в другой вкладке даже до события storage.
        if (localStorage.getItem(preference) === 'off') return off();
        // Повторная пауза при закрытии старой вкладки не должна перезаписать
        // более свежий прогресс из соседней вкладки тем же старым снимком.
        const snapshot = JSON.stringify(board.save());
        if (snapshot !== written) localStorage.setItem(key, snapshot);
        written = snapshot;
        show(savedMessage);
      } catch { failed(); }
    }
    function change() {
      enabled = toggle.checked;
      try {
        if (enabled) {
          localStorage.removeItem(preference);
          written = null;
          save();
        } else {
          off();
          for (const language of ['ru', 'en']) {
            for (const mode of ['lesson', 'error', 'scene']) localStorage.removeItem(keyFor(language, mode));
          }
          localStorage.setItem(preference, 'off');
        }
      } catch {
        enabled = false;
        show(t('Браузер не разрешил изменить настройки хранения.', 'The browser blocked changes to storage.'));
      }
    }
    function sync(event) {
      if (event.key === preference && event.newValue === 'off') off();
    }
    toggle.addEventListener('change', change);
    window.addEventListener('storage', sync);
    const stop = board.on(({ type }) => {
      if (!enabled) return;
      clearTimeout(timer);
      if (type === 'camera' || type === 'set') timer = setTimeout(save, 180);
      else save();
    });
    if (enabled) save();
    return () => {
      clearTimeout(timer);
      stop();
      window.removeEventListener('storage', sync);
      toggle.removeEventListener('change', change);
    };
  }
  return { saved, bind };
}
