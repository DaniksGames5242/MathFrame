// Используем настоящий проигрыватель. Под контролем теста только Web Speech
// и его таймеры, без запроса доступа к микрофону и без внешних служб.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer } from '../assets/js/lesson/player.mjs';
import voiceModule from '../assets/js/lesson/dialog/voice.js';

const local = { lang: 'ru-RU', localService: true };
const remote = { lang: 'ru-RU', localService: false };
const story = {
  type: 'explain', id: 'zero', frames: [
    { text: 'При x = 3 скобка равна нулю.', objects: ['h', 'axisX'] },
    { text: 'Квадрат неотрицателен. Минимум равен 1.', objects: ['vertex'] }
  ]
};
const ask = { type: 'ask', task: { id: 'first', kind: 'vertex', prompt: 'Где вершина?', independent: true } };

function setup(t, { lang = 'ru', configure } = {}) {
  const commands = [];
  const utterances = [];
  const recognizers = [];
  const transcripts = [];
  const changes = [];
  const timers = new Map();
  let clock = 0;

  const browser = Object.assign(new EventTarget(), {
    navigator: { onLine: true },
    document: new EventTarget(),
    setTimeout(fn) { timers.set(++clock, fn); return clock; },
    clearTimeout(id) { timers.delete(id); },
    SpeechSynthesisUtterance: class {
      constructor(text) { this.text = text; }
    },
    speechSynthesis: {
      getVoices: () => [remote, local],
      speak(utterance) { utterances.push(utterance); },
      cancel() { utterances.at(-1)?.onerror({ error: 'canceled' }); }
    },
    webkitSpeechRecognition: class {
      start() { recognizers.push(this); this.onstart(); }
      abort() { this.aborted = true; this.onerror({ error: 'aborted' }); this.onend(); }
      stop() { this.stopped = true; }
      result(text, final = true) {
        this.onresult({ resultIndex: 0, results: [{ isFinal: final, 0: { transcript: text } }] });
      }
    }
  });
  configure?.(browser);
  const board = createPlayer({ lang });
  const api = {
    ...board.dialog,
    run(command) {
      commands.push(command);
      return board.dialog.run(command);
    }
  };
  const voice = voiceModule.create({
    api, lang, onChange: status => changes.push(status),
    onTranscript: value => transcripts.push(value)
  }, browser);
  const off = api.on(voice.handle);
  t.after(() => { off(); voice.destroy(); board.destroy(); });

  function expire() {
    for (const fn of [...timers.values()]) fn();
  }

  return { voice, board, browser, expire, timers, commands, utterances, recognizers, transcripts, changes };
}

test('Включение в середине реплики, синхронные подсветки и одно подтверждение конкретного кадра', t => {
  const { voice, board, commands, utterances } = setup(t);
  board.tutor.run(story);
  assert.equal(utterances.length, 0);
  assert.deepEqual(commands, []);

  voice.toggleNarration();
  assert.equal(utterances.length, 1);
  assert.equal(utterances[0].text, story.frames[0].text);
  assert.equal(utterances[0].lang, 'ru-RU');
  assert.equal(utterances[0].voice, local);
  assert.deepEqual(commands, [{ type: 'narration', enabled: true }]);
  assert.deepEqual(board.getState().highlights, story.frames[0].objects);
  board.run({ type: 'camera', camera: { x: 2, y: 1, zoom: 2 } });
  board.run({ type: 'resume' });
  assert.equal(voice.getState().speaking, true);
  utterances[0].onstart();
  utterances[0].onend();
  utterances[0].onend();
  assert.deepEqual(commands.slice(1), [{ type: 'spoken', id: story.id, index: 0 }]);
  assert.equal(utterances[1].text, story.frames[1].text);
  assert.deepEqual(board.getState().highlights, story.frames[1].objects);
  utterances[1].onend();
  assert.equal(voice.getState().speaking, false);
  assert.equal(board.getState().player.status, 'ended');
});

test('Перебивание, уточнение с подсветкой и возврат к тому же кадру без старых onend', t => {
  const { voice, board, commands, utterances } = setup(t);
  voice.toggleNarration();
  board.tutor.run(story);
  voice.interrupt();
  voice.interrupt();
  assert.equal(board.getState().player.status, 'paused');
  assert.equal(voice.getState().speaking, false);
  assert.equal(voice.getState().narration, true);
  assert.deepEqual(commands.slice(1), [{ type: 'pause' }]);

  board.run({ type: 'select', object: 'curve' });
  const fact = board.dialog.run({ type: 'inspect', object: 'point', x: -1.25 });
  assert.equal(utterances[1].text, fact.text);
  assert.deepEqual(board.getState().highlights, fact.objects);
  utterances[1].onend();
  board.dialog.run({ type: 'resume' });
  utterances[0].onend();
  utterances[0].onerror();
  assert.equal(voice.getState().speaking, true);
  assert.equal(utterances[2].text, story.frames[0].text);
  assert.equal(commands.length, 2);
  utterances[2].onend();
  assert.deepEqual(commands[2], { type: 'spoken', id: story.id, index: 0 });
});

test('Переходы между кадрами, выделение и отключение отменяют старый голос', t => {
  const { voice, board, commands, utterances } = setup(t);
  voice.toggleNarration();
  board.tutor.run(story);
  board.run({ type: 'next' });
  utterances[0].onend();
  board.run({ type: 'select', object: 'vertex' });
  utterances[1].onend();
  assert.equal(voice.getState().speaking, false);
  board.run({ type: 'resume' });
  voice.toggleNarration();
  utterances[2].onend();
  assert.equal(board.getState().player.status, 'paused');
  assert.deepEqual(commands, [{ type: 'narration', enabled: true }, { type: 'pause' }, { type: 'narration', enabled: false }]);
});

test('Озвучка после выбора объекта не читает прежний кадр поверх другой подсветки', t => {
  const { voice, board, utterances } = setup(t);
  board.tutor.run(story);
  board.run({ type: 'select', object: 'axisY' });
  voice.toggleNarration();
  assert.deepEqual(board.getState().highlights, ['axisY']);
  assert.equal(utterances.length, 0);
  assert.match(voice.getState().message, /выделение/);
  const fact = board.dialog.run({ type: 'inspect', object: 'axisY' });
  assert.equal(utterances[0].text, fact.text);
  board.dialog.run({ type: 'resume' });
  assert.equal(utterances[1].text, story.frames[0].text);
  assert.deepEqual(board.getState().highlights, story.frames[0].objects);
});

test('Явная пауза завершает диктовку, повторная озвучка читает открытую проверку', t => {
  const { voice, board, utterances, recognizers, transcripts } = setup(t);
  board.tutor.run(ask);
  voice.listen();
  board.run({ type: 'pause' });
  assert.equal(recognizers[0].aborted, true);
  recognizers[0].result('устаревшая фраза');
  assert.deepEqual(transcripts, []);
  const result = board.run({ type: 'answer', answer: { x: 3, y: 1 } });
  voice.toggleNarration();
  assert.equal(utterances[0].text, result.text);
});

test('Озвучиваются только открытые строки задания, ответа и факта, без expected', t => {
  const { voice, board, commands, utterances } = setup(t);
  board.tutor.run(ask);
  voice.toggleNarration();
  const result = board.run({ type: 'answer', answer: { x: -3, y: 1 } });
  assert.equal(result.correct, false);
  board.tutor.run({ ...ask, task: { ...ask.task, id: 'second', prompt: 'Где новая вершина?' } });
  const fact = board.dialog.run({ type: 'counterexample', claim: 'alwaysUp' });
  assert.deepEqual(utterances.map(u => u.text), [ask.task.prompt, result.text, 'Где новая вершина?', fact.text]);
  board.run({ type: 'reset' });
  for (const u of utterances) u.onend();
  assert.equal(voice.getState().narration, false);
  assert.equal(commands.some(c => c.type === 'spoken'), false);
});

test('Переход в исследование и возврат отменяют речь и диктовку', t => {
  const { voice, board, utterances, recognizers, transcripts } = setup(t);
  voice.toggleNarration();
  board.tutor.run(ask);
  board.run({ type: 'explore' });
  assert.equal(voice.getState().speaking, false);
  board.run({ type: 'set', params: { a: 0 } });
  const fact = board.dialog.run({ type: 'inspect', object: 'vertex' });
  assert.equal(fact.kind, 'unknown');
  assert.equal(utterances.at(-1).text, fact.text);
  voice.listen();
  board.run({ type: 'return' });
  assert.equal(recognizers[0].aborted, true);
  recognizers[0].result('устаревшая фраза');
  assert.deepEqual(transcripts, []);
});

test('Ошибка, исключение и тайм-аут озвучки освобождают плеер без ложного spoken', t => {
  for (const failure of ['error', 'throw', 'timeout']) {
    const { voice, board, browser, commands, utterances, expire, timers } = setup(t);
    if (failure === 'throw') browser.speechSynthesis.speak = () => { throw Error('unavailable'); };
    voice.toggleNarration();
    board.tutor.run(story);
    if (failure === 'error') utterances[0].onerror();
    if (failure === 'timeout') expire();
    assert.equal(timers.size, 0);
    assert.equal(voice.getState().narration, false);
    assert.match(voice.getState().message, /текст/);
    assert.deepEqual(commands.slice(1), [{ type: 'narration', enabled: false }]);
  }
});

test('Без сети остаётся локальный голос, для удалённого есть предупреждение и остановка', t => {
  const { voice, board, browser, utterances } = setup(t);
  browser.speechSynthesis.getVoices = () => [remote];
  voice.toggleNarration();
  board.tutor.run(story);
  assert.match(voice.getState().message, /отправить текст/);
  browser.navigator.onLine = false;
  browser.dispatchEvent(new Event('offline'));
  assert.equal(voice.getState().speaking, false);
  voice.toggleNarration();
  assert.equal(utterances.length, 1);
  browser.speechSynthesis.getVoices = () => [local];
  voice.toggleNarration();
  assert.equal(utterances[1].voice, local);
  voice.listen();
  assert.match(voice.getState().message, /Без сети/);
});

test('Диктовка прерывает реплику. Финальная фраза попадает только в черновик', t => {
  const { voice, board, recognizers, transcripts, commands, utterances } = setup(t);
  voice.toggleNarration();
  board.tutor.run(story);
  assert.equal(recognizers.length, 0);
  voice.listen();
  assert.equal(voice.getState().speaking, false);
  assert.equal(voice.getState().listening, true);
  const rec = recognizers[0];
  assert.equal(rec.lang, 'ru-RU');
  assert.equal(rec.continuous, false);
  rec.result('черновик', false);
  assert.deepEqual(transcripts, []);
  voice.listen();
  assert.equal(rec.stopped, true);
  rec.result('  почему здесь так?  ');
  rec.result('запоздалый результат');
  utterances[0].onend();
  assert.deepEqual(transcripts, ['почему здесь так?']);
  assert.deepEqual(commands, [{ type: 'narration', enabled: true }, { type: 'pause' }]);
  assert.equal(voice.getState().listening, false);
});

test('Отказ в доступе, ошибка сети, тишина и тайм-аут оставляют черновик нетронутым', t => {
  const { voice, recognizers, transcripts, expire, timers } = setup(t);
  for (const error of ['not-allowed', 'network', 'no-speech', 'audio-capture']) {
    voice.listen();
    recognizers.at(-1).onerror({ error });
    assert.ok(voice.getState().message);
    assert.equal(voice.getState().listening, false);
  }
  voice.listen();
  expire();
  assert.equal(voice.getState().listening, false);
  assert.equal(timers.size, 0);
  assert.deepEqual(transcripts, []);
});

test('Ручной ввод, новая задача, уход со страницы и размонтирование отменяют распознавание', t => {
  const { voice, board, browser, recognizers, transcripts, timers } = setup(t);
  voice.listen();
  voice.listen();
  voice.interrupt();
  voice.listen();
  board.tutor.run(ask);
  voice.listen();
  browser.document.hidden = true;
  browser.document.dispatchEvent(new Event('visibilitychange'));
  browser.document.hidden = false;
  voice.listen();
  voice.destroy();
  voice.listen();
  assert.equal(recognizers.length, 4);
  for (const rec of recognizers) {
    assert.equal(rec.aborted, true);
    rec.result('запоздалый ответ');
  }
  assert.deepEqual(transcripts, []);
  assert.equal(timers.size, 0);
});

test('Без Web Speech API голос недоступен, плеер не ждёт озвучки', t => {
  const { voice, commands } = setup(t, { configure(browser) {
    delete browser.webkitSpeechRecognition;
    delete browser.speechSynthesis;
  } });
  voice.toggleNarration();
  voice.listen();
  assert.equal(voice.getState().canListen, false);
  assert.equal(voice.getState().canSpeak, false);
  assert.deepEqual(commands, []);
});

test('Уход со страницы останавливает речь и ставит на паузу, событие новой реплики выключает микрофон', t => {
  const { voice, board, browser, commands, recognizers, transcripts, utterances } = setup(t);
  voice.toggleNarration();
  voice.listen();
  board.tutor.run(story);
  assert.equal(recognizers[0].aborted, true);
  recognizers[0].result('устаревшая фраза');
  assert.deepEqual(transcripts, []);
  assert.equal(voice.getState().speaking, true);
  browser.dispatchEvent(new Event('pagehide'));
  utterances[0].onend();
  assert.equal(voice.getState().speaking, false);
  assert.deepEqual(commands.slice(1), [{ type: 'pause' }]);
});

test('Обрыв сети при диктовке и отказ при старте микрофона не передают текст', t => {
  const { voice, browser, recognizers, transcripts } = setup(t, { configure(browser) {
    browser.SpeechRecognition = browser.webkitSpeechRecognition;
    delete browser.webkitSpeechRecognition;
  } });
  voice.listen();
  browser.navigator.onLine = false;
  browser.dispatchEvent(new Event('offline'));
  assert.equal(recognizers[0].aborted, true);
  assert.match(voice.getState().message, /Без сети/);
  browser.navigator.onLine = true;
  browser.SpeechRecognition.prototype.start = () => { throw new DOMException('Denied', 'NotAllowedError'); };
  voice.listen();
  assert.equal(voice.getState().listening, false);
  assert.match(voice.getState().message, /не разрешил/);
  assert.deepEqual(transcripts, []);
});

test('Язык страницы применяется и к голосу, и к сообщениям, текст плеера остаётся дословным', t => {
  const { voice, board, recognizers, utterances } = setup(t, { lang: 'en' });
  const fact = board.dialog.run({ type: 'inspect', object: 'axisX' });
  voice.toggleNarration();
  assert.equal(utterances[0].text, fact.text);
  assert.equal(utterances[0].lang, 'en-US');
  voice.listen();
  assert.equal(recognizers[0].lang, 'en-US');
  recognizers[0].onerror({ error: 'not-allowed' });
  assert.match(voice.getState().message, /Microphone access/);
});
