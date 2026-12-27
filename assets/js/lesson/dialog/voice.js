// Озвучивание реплик плеера и однократная диктовка в черновик вопроса.
(function (root) {
  'use strict';

  function labels(english) {
    const t = (ru, en) => english ? en : ru;
    return {
      noSpeech: t('Озвучка недоступна. Продолжай по тексту.', 'Speech output is unavailable. Follow the text instead.'),
      offlineSpeech: t('Без сети нет доступного голоса. Продолжай по тексту.', 'No offline voice is available. You can still read the text.'),
      selected: t('Звук включён. Можно объяснить выделение или продолжить рассказ.', 'Sound is on. Explain the selection or continue the lesson.'),
      remoteSpeech: t('Для озвучки браузер может отправить текст в свою службу.', 'Your browser may send the text to its speech service.'),
      finishing: t('Завершаю распознавание…', 'Finishing dictation…'),
      noMic: t('Микрофон недоступен. Напиши вопрос.', 'No microphone is available. Type your question.'),
      offlineMic: t('Без сети напиши вопрос текстом.', 'You’re offline. Type your question.'),
      timeout: t('Время ожидания истекло. Попробуй ещё раз или напиши вопрос.', 'Time is up. Try again or type your question.'),
      listening: t('Слушаю…', 'Listening…'),
      transcribed: t('Проверь текст перед отправкой.', 'Check the text before sending.'),
      failed: t('Не удалось распознать речь. Напиши вопрос.', 'Speech recognition failed. Type your question.'),
      pending: t('Запрашиваю доступ к микрофону…', 'Requesting microphone access…'),
      micErrors: {
        'not-allowed': t('Браузер не разрешил доступ к микрофону.', 'Microphone access was denied by the browser.'),
        'service-not-allowed': t('Браузер запретил распознавание речи.', 'Speech recognition is blocked by the browser.'),
        'audio-capture': t('Микрофон не найден или занят.', 'The microphone is missing or in use.'),
        'no-speech': t('Речь не распознана. Попробуй ещё раз.', 'No speech detected. Try again.'),
        'network': t('Сервис распознавания речи недоступен.', 'The speech recognition service is unavailable.'),
        'language-not-supported': t('Распознавание на этом языке недоступно.', 'Speech recognition is unavailable in this language.'),
        'aborted': t('Голосовой ввод остановлен.', 'Dictation stopped.')
      }
    };
  }

  function create({ api, onChange, onTranscript, lang }, browser = root) {
    const locale = lang === 'en' ? 'en-US' : (!lang || lang === 'ru') ? 'ru-RU' : lang;
    const strings = labels(locale.startsWith('en'));
    const { micErrors } = strings;
    const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition;
    const synth = browser.speechSynthesis;
    const canSpeak = typeof browser.SpeechSynthesisUtterance === 'function'
      && typeof synth?.speak === 'function' && typeof synth.cancel === 'function';
    const canListen = browser.isSecureContext !== false && typeof Recognition === 'function';
    const offline = () => browser.navigator?.onLine === false;

    let speech = null;
    let mic = null;
    let narration = false;
    let message = '';
    let destroyed = false;

    function getState() {
      return {
        canSpeak, canListen, narration, speaking: !!speech,
        listening: !!mic && !mic.stopping, message
      };
    }

    function notify(text = '') {
      message = text;
      if (!destroyed) onChange(getState());
    }

    // cancel/abort могут синхронно вызвать onerror или прислать запоздалый
    // onend. Сначала отвязываем именно этот экземпляр, даже при повторе кадра.
    function stopSpeech(cancel = true) {
      if (!speech) return;
      browser.clearTimeout(speech.timer);
      speech = null;
      if (cancel) {
        try { synth.cancel(); } catch (_) { /* Движок уже остановлен. */ }
      }
    }

    function stopMic(abort = true) {
      if (!mic) return;
      const { recognizer, timer } = mic;
      mic = null;
      browser.clearTimeout(timer);
      if (abort) {
        try { recognizer.abort(); } catch (_) { /* Микрофон уже закрыт. */ }
      }
    }

    function disableNarration(reason) {
      stopSpeech();
      if (narration) {
        narration = false;
        api.run({ type: 'narration', enabled: false });
      }
      notify(reason);
    }

    function interrupt() {
      if (destroyed) return;
      const changed = mic || speech || message;
      stopMic();
      stopSpeech();
      if (api.getState().player.status === 'playing') api.run({ type: 'pause' });
      if (changed) notify();
    }

    function chooseVoice() {
      const voices = synth.getVoices?.() || [];
      const language = locale.split('-')[0].toLowerCase();
      const matches = voices.filter(v => v.lang.toLowerCase().split(/[-_]/)[0] === language);
      return matches.find(v => v.localService) || matches[0];
    }

    // Только исходный текст проверенного ответа, кадра или задания.
    // Команда spoken нужна исключительно для активного кадра объяснения.
    function speak(text, frame) {
      if (!narration || !text || destroyed) return;
      const fail = () => disableNarration(strings.noSpeech);
      try {
        const voice = chooseVoice();
        if (offline() && !voice?.localService) {
          disableNarration(strings.offlineSpeech);
          return;
        }

        const utterance = new browser.SpeechSynthesisUtterance(text);
        utterance.lang = locale;
        if (voice) utterance.voice = voice;
        const current = { utterance, local: !!voice?.localService };
        speech = current;

        // В некоторых браузерах нет ни звука, ни события об ошибке.
        function watch(ms) {
          browser.clearTimeout(current.timer);
          current.timer = browser.setTimeout(() => {
            if (speech === current) fail();
          }, ms);
        }
        watch(8000);
        utterance.onstart = () => {
          if (speech === current) watch(8000 + text.length * 180);
        };
        utterance.onerror = () => {
          if (speech === current) fail();
        };
        utterance.onend = () => {
          if (speech !== current) return;
          stopSpeech(false);
          notify();
          if (!frame) return;
          const { id, index } = frame;
          const live = api.getState().player;
          if (live.status !== 'playing' || id !== live.id || index !== live.index) return;
          if (!api.run({ type: 'spoken', id, index }).ok) fail();
        };
        notify(current.local ? '' : strings.remoteSpeech);
        synth.speak(utterance);
      } catch (_) { fail(); }
    }

    function toggleNarration() {
      if (destroyed) return;
      stopMic();
      if (narration) {
        // «Стоп» посреди реплики оставляет ученику этот кадр и подсветку.
        if (speech) interrupt();
        return disableNarration();
      }
      if (!canSpeak || !api.run({ type: 'narration', enabled: true }).ok) {
        notify(strings.noSpeech);
        return;
      }
      narration = true;
      notify();
      const { player, fact, selection, lastAnswer, task } = api.getState();
      if (fact) speak(fact.text);
      // Пока выделение заменяет подсветку кадра, предыдущая фраза неактуальна.
      else if (selection && player.text) notify(strings.selected);
      else if (player.text) speak(player.text, player.status === 'playing' ? player : null);
      else if (!selection && lastAnswer) speak(lastAnswer.result.text);
      else speak(task?.prompt);
    }

    function listen() {
      if (destroyed) return;
      if (mic && !mic.stopping) {
        // stop даёт движку вернуть последнюю фразу. При вводе с клавиатуры
        // interrupt отменит и ожидающий результат, чтобы не затереть текст.
        const current = mic;
        current.stopping = true;
        browser.clearTimeout(current.timer);
        current.timer = browser.setTimeout(current.timeout, 2500);
        notify(strings.finishing);
        try { current.recognizer.stop(); } catch (_) { current.timeout(); }
        return;
      }
      interrupt();
      if (!canListen) return notify(strings.noMic);
      try {
        const recognizer = new Recognition();
        recognizer.lang = locale;
        recognizer.continuous = false;
        recognizer.interimResults = false;
        recognizer.maxAlternatives = 1;
        if (offline()) {
          if (!('processLocally' in recognizer)) return notify(strings.offlineMic);
          recognizer.processLocally = true;
        }
        const current = { recognizer };
        mic = current;
        function finish(status, transcript) {
          if (mic !== current) return;
          stopMic();
          notify(status);
          if (transcript) onTranscript(transcript);
        }
        current.timeout = () => finish(strings.timeout);
        current.timer = browser.setTimeout(current.timeout, 30000);
        recognizer.onstart = () => {
          if (mic === current && !current.stopping) notify(strings.listening);
        };
        recognizer.onresult = event => {
          const result = event.results[event.resultIndex];
          if (!result?.isFinal) return;
          const text = result[0].transcript.trim();
          if (text) finish(strings.transcribed, text);
        };
        recognizer.onerror = event => finish(micErrors[event.error] || strings.failed);
        recognizer.onend = () => {
          if (mic !== current) return;
          stopMic(false);
          notify(micErrors['no-speech']);
        };
        notify(strings.pending);
        recognizer.start();
      } catch (error) {
        stopMic();
        notify(error.name === 'NotAllowedError' ? micErrors['not-allowed'] : strings.noMic);
      }
    }

    function handle({ type, state, result }) {
      if (destroyed) return;
      if (type === 'reset') {
        stopMic();
        disableNarration();
        return;
      }
      // Повторное resume при идущем рассказе не открывает новый кадр.
      if (type === 'resume' && state.player.status === 'playing') return;
      if (!['ask', 'clearTask', 'frame', 'fact', 'answer', 'resume', 'pause', 'explore', 'return',
        'ended', 'select', 'hint', 'set', 'point'].includes(type)) return;

      if (mic && ['ask', 'clearTask', 'frame', 'fact', 'answer', 'resume', 'pause', 'explore', 'return'].includes(type)) {
        stopMic();
        notify();
      }
      if (speech) {
        stopSpeech();
        notify();
      }
      if (type === 'frame') speak(state.player.text, state.player);
      if (type === 'fact') speak(state.fact?.text);
      if (type === 'ask') speak(state.task?.prompt);
      if (type === 'answer') speak(result?.text);
    }

    function onLeave() {
      if (mic || speech) interrupt();
    }

    function onHidden() {
      if (browser.document.hidden) onLeave();
    }

    function onOffline() {
      if (mic && !mic.recognizer.processLocally) {
        stopMic();
        notify(strings.offlineMic);
      }
      if (speech && !speech.local) disableNarration(strings.offlineSpeech);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      browser.removeEventListener?.('offline', onOffline);
      browser.removeEventListener?.('pagehide', onLeave);
      browser.document?.removeEventListener?.('visibilitychange', onHidden);
      stopMic();
      disableNarration();
    }

    browser.addEventListener?.('offline', onOffline);
    browser.addEventListener?.('pagehide', onLeave);
    browser.document?.addEventListener?.('visibilitychange', onHidden);
    return { getState, handle, toggleNarration, listen, interrupt, destroy };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { create };
  else root.MathFrameLessonVoice = { create };
})(typeof window !== 'undefined' ? window : globalThis);
