// /lesson/ — вопросы к общей доске. Храним только текущее состояние панели в DOM.
(function (window, document) {
  'use strict';

  const base = '/assets/js/lesson/dialog/';
  const endpoint = '/api/relay/?op=lesson';
  const limit = 500;
  const mounts = new WeakMap();
  const t = (ru, en) => document.documentElement.lang === 'en' ? en : ru;
  const objects = {
    curve: t('График', 'Graph'), vertex: t('Вершина', 'Vertex'), axisX: t('Ось x', 'x-axis'), axisY: t('Ось y', 'y-axis'),
    symmetry: t('Ось симметрии', 'Axis of symmetry'), a: 'a', h: 'h', k: 'k', formula: t('Формула', 'Formula'), point: t('Точка', 'Point'),
  };
  const claims = {
    alwaysUp: t('Ветви всегда вверх?', 'Always opens upward?'), alwaysPositive: t('Всегда выше нуля?', 'Always positive?'),
    alwaysHasRoots: t('Всегда есть корни?', 'Always has roots?'), alwaysParabola: t('Всегда парабола?', 'Always a parabola?'),
  };
  const verdicts = {
    calculation: t('Вычисление', 'Calculation'), proof: t('Доказательство', 'Proof'), observation: t('Наблюдение', 'Observation'),
    counterexample: t('Контрпример', 'Counterexample'), unknown: t('Граница вывода', 'Unknown'),
  };
  const providers = {
    ngrok: 'ngrok AI Gateway', openrouter: 'OpenRouter', gemini: 'Google Gemini',
    groq: 'Groq', mistral: 'Mistral',
  };
  const routes = {
    openai: 'OpenAI', anthropic: 'Anthropic', google: 'Google', mistral: 'Mistral',
    'meta-llama': 'Meta Llama', deepseek: 'DeepSeek', other: '',
  };

  function load(name, file) {
    if (window[name]) return Promise.resolve(window[name]);
    return new Promise(resolve => {
      const script = document.createElement('script');
      script.src = base + file;
      script.onload = () => resolve(window[name]);
      script.onerror = () => resolve(null);
      document.head.append(script);
    });
  }

  // Загружаем сразу, чтобы после загрузки страницы команды работали без сети.
  const commandsReady = load('MathFrameLessonCommands', 'commands.js');
  const voiceReady = load('MathFrameLessonVoice', 'voice.js');
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = base + 'dialog.css';
  document.head.append(css);

  function has(map, key) {
    return typeof key === 'string' && Object.prototype.hasOwnProperty.call(map, key);
  }

  // Не передаём решение, координаты ответа, id задания, историю и тексты плеера.
  function contextFor(state) {
    const { a, h, k } = state.params;
    return {
      params: { a, h, k }, selection: state.fact ? null : state.selection,
      task: state.task ? { kind: state.task.kind } : null,
      player: { status: state.player.status },
    };
  }

  function recipient(config) {
    if (!config || !has(providers, config.provider)) return '';
    const { provider, route } = config;
    if (provider === 'ngrok' || provider === 'openrouter') {
      if (!has(routes, route)) return '';
      return providers[provider] + (routes[route] ? t(' (модель ', ' (model ') + routes[route] + ')' : '');
    }
    return route === null ? providers[provider] : '';
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = 'mfd-' + className;
    if (text) node.textContent = text;
    return node;
  }

  function button(label, className, action) {
    const node = element('button', className, label);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  const paths = {
    mic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1 M12 18v4 M9 22h6',
    send: 'M12 20V4m-7 7 7-7 7 7',
    sound: 'M3 9h4l5-4v14l-5-4H3z M16 9a4 4 0 0 1 0 6 M19 6a8 8 0 0 1 0 12',
    stop: 'M5 5h14v14H5z',
  };

  function icon(node, name, label, withText) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', paths[name]);
    svg.append(path);
    node.replaceChildren(svg);
    if (withText) node.append(label);
    node.setAttribute('aria-label', label);
    node.title = label;
  }

  function mount(host, api) {
    if (mounts.has(host)) mounts.get(host)();
    let closed = false, commands, voice, reason, config, pending, preview, cooldown = 0;
    let state, checking = false, replyType = '', exampleMode, cooldownTimer, viewFrame;
    const root = element('section', 'dialog');
    root.setAttribute('aria-label', t('Вопрос о параболе', 'Ask about the parabola'));
    root.setAttribute('translate', 'no');
    root.lang = t('ru', 'en');
    root.classList.add('ym-hide-content');

    const header = element('div', 'header');
    const sound = button('', 'sound', () => voice.toggleNarration());
    sound.disabled = true;
    icon(sound, 'sound', t('Озвучить', 'Listen'), true);
    header.append(element('h2', 'title', t('Спроси о графике', 'Ask about the graph')), sound);
    const selection = button('', 'selection', () => ask(t('Почему здесь так?', 'Why here?'), true));
    const output = element('div', 'reply');
    output.tabIndex = -1;
    output.setAttribute('aria-live', 'polite');
    output.setAttribute('aria-atomic', 'true');
    const choices = element('div', 'choices');
    const resume = button(t('Продолжить', 'Continue'), 'resume', () => ask(t('Продолжить', 'Continue'), true));
    const form = element('form', 'form');
    form.autocomplete = 'off';
    const input = element('textarea', 'input');
    input.classList.add('ym-disable-keys');
    input.rows = 2;
    input.maxLength = limit;
    input.setAttribute('aria-label', t('Спроси о графике', 'Ask about the graph'));
    input.placeholder = t('Почему здесь так?', 'Why here?');
    input.setAttribute('enterkeyhint', 'send');
    input.autocomplete = 'off';
    input.spellcheck = false;
    const mic = button('', 'mic', () => {
      cancelRequest();
      voice.listen();
    });
    mic.disabled = true;
    icon(mic, 'mic', t('Продиктовать вопрос', 'Dictate a question'));
    const send = element('button', 'send');
    send.type = 'submit';
    send.disabled = true;
    icon(send, 'send', t('Задать вопрос', 'Ask question'));
    const tools = element('div', 'tools');
    tools.append(mic, send);
    form.append(input, tools);

    const speech = element('p', 'speech');
    speech.setAttribute('role', 'status');
    const status = element('p', 'status');
    status.setAttribute('role', 'status');
    const retry = button(t('Проверить связь', 'Check connection'), 'retry', check);
    const privacy = element('details', 'disclosure');
    const destination = element('p');
    privacy.append(
      element('summary', '', t('Какие данные уходят', 'What leaves my device?')),
      element('p', '', t(
        'Микрофон включается только по нажатию. При диктовке браузер может передать звук службе распознавания, при озвучке — текст реплики службе синтеза. Диктовку можно исправить до отправки.',
        'The microphone starts only on request. The browser may send audio to its recognition service and lesson text to its speech service. You can edit the transcript before sending.'
      )),
      element('p', '', t(
        'Команды работают в браузере. Для проверки настроек ИИ сайт обращается к серверу MathFrame без текста вопроса.',
        'Commands run in the browser. The site checks AI settings with MathFrame without sending your question.'
      )),
      element('p', '', t(
        'Только с твоего согласия сервер и сервис ИИ получают один вопрос, значения a, h, k, выбранный объект, тип задания и режим проигрывателя. Предыдущие вопросы, попытки и ответы не передаются. Не вводи личные данные.',
        'With your approval, MathFrame and the AI service receive one question, the values of a, h and k, the selected object, task type and player status. This excludes previous messages, attempts and answers. Avoid personal details.'
      )),
      destination,
      element('p', '', t(
        'Для ограничения запросов сервер использует хеш сетевого адреса и время обращений. MathFrame не сохраняет переписку и звук. У внешних сервисов свои правила обработки данных.',
        'To limit requests, the server uses a hash of the network address and request times. MathFrame saves no conversation or audio. External services have their own data policies.'
      )),
      retry,
    );
    const examples = element('details', 'examples');
    const examplesList = element('div', 'choices');
    const examplesNote = element('p');
    examples.append(element('summary', '', t('Примеры команд', 'Local examples')), examplesNote, examplesList);
    const info = element('div', 'info');
    info.append(examples, privacy);
    root.append(header, selection, output, choices, resume, form, speech, status, info);
    host.replaceChildren(root);

    // Экранная клавиатура может уменьшить только видимую часть страницы.
    // После уточнения варианты появляются над полем. Показываем их вместе
    // с вопросом, не забирая прокрутку у проигрывателя и графика.
    function reveal(reply) {
      window.cancelAnimationFrame(viewFrame);
      viewFrame = window.requestAnimationFrame(() => {
        if (closed || document.hidden || !root.isConnected) return;
        const active = document.activeElement;
        if (!root.contains(active) && active !== document.body) return;
        if (reply ? output.hidden : active !== input) return;
        const viewport = window.visualViewport;
        const top = (viewport?.offsetTop || 0) + 8;
        const space = (viewport?.height || window.innerHeight) - 16;
        const first = (reply ? output : form).getBoundingClientRect().top;
        const last = form.getBoundingClientRect().bottom;
        if (first < top || last > top + space) {
          window.scrollBy(0, first - top - Math.max(0, (space - (last - first)) / 2));
        }
      });
    }

    function fitInput() {
      if (document.activeElement === input) reveal(false);
    }

    function say(text, kind = '', options = false) {
      replyType = kind;
      output.replaceChildren();
      output.hidden = !text;
      if (has(verdicts, kind)) output.append(element('strong', 'kind', verdicts[kind]));
      if (text) output.append(element('p', '', text));
      choices.replaceChildren();
      reason = preview = null;
      if (options && (root.contains(document.activeElement) || document.activeElement === document.body)) {
        // Tab откроет варианты. Повторный Enter не подтвердит отправку в ИИ.
        output.focus({ preventScroll: true });
      }
      if (text) reveal(true);
    }

    function choice(label, action, list = choices) {
      list.append(button(label, 'choice', action));
    }

    function showFact(fact) {
      if (!fact) return;
      // Общая страница выводит факт в своей aria-live области. В автономном
      // варианте (например, на встраиваемой доске) покажем тот же текст сами.
      if (inPlayer(fact)) say('');
      else say(fact.text, fact.kind);
    }

    function inPlayer(fact) {
      return !!fact && document.getElementById('player-caption')?.textContent === fact.text;
    }

    function updateBoard() {
      const selected = state.selection;
      selection.hidden = !!state.fact || !has(objects, selected);
      selection.textContent = selection.hidden ? '' : objects[selected] + t(' · Объяснить выделение', ' · Explain selection');
      resume.hidden = (!state.fact && state.player.status !== 'paused') || inPlayer(state.fact);
      resume.textContent = state.player.status === 'paused' ? t('Продолжить', 'Continue') : t('Вернуться к доске', 'Back to the board');
      const mode = !state.task ? 'free' : state.lastAnswer?.result?.correct ? 'solved' : 'task';
      if (exampleMode === mode) return;
      exampleMode = mode;
      examplesNote.textContent = mode === 'task'
        ? t('Нажми для запуска. До проверки задания объяснение засчитается как помощь.',
          'Tap to run. Explanations count as help before you solve the task.')
        : t('Нажми, чтобы выполнить команду на доске.', 'Tap a command to run it on the board.');
      examplesList.replaceChildren();
      const labels = [t('Где вершина?', 'Where is the vertex?'), t('Всегда ли ветви вверх?', 'Does it always open upward?'), t('Покажи ось симметрии', 'Show the axis of symmetry')];
      if (mode === 'task') labels.push(t('Подсказка', 'Hint'));
      if (mode === 'free') labels.push('h = −2');
      labels.forEach(label => choice(label, () => {
        examples.open = false;
        ask(label, true);
      }, examplesList));
    }

    function interrupt() {
      if (voice) voice.interrupt();
      else if (api.getState().player.status === 'playing') api.run({ type: 'pause' });
    }

    function clarify(why) {
      const prompts = {
        object: t('Что разобрать? Укажи на графике или выбери объект.', 'What should we look at? Point on the graph or choose an object.'),
        x: t('При каком x найти точку на графике? Введи число.', 'At what x should we find a point on the graph? Enter a number.'),
        claim: t('Какое утверждение проверить?', 'Which claim should we check?'),
        parameter: t('Укажи параметр и значение, например h = −2.', 'Give the parameter and its value, such as h = −2.'),
      };
      say(prompts[why], 'clarify', why === 'object' || why === 'claim');
      reason = why;
      if (why === 'object') {
        Object.entries(objects).forEach(([object, label]) => {
          if (!state.params.a && (object === 'vertex' || object === 'symmetry')) return;
          choice(label, () => object === 'point' ? clarify('x') : act({ type: 'inspect', object }));
        });
      } else if (why === 'x' && state.point) {
        const x = state.point.x;
        choice(t('На графике при x = ', 'On the graph at x = ') + x, () => act({ type: 'inspect', object: 'point', x }));
      } else if (why === 'claim') {
        Object.entries(claims).forEach(([claim, label]) => {
          choice(label, () => act({ type: 'counterexample', claim }));
        });
      }
      choice(t('Другой вопрос', 'New question'), () => { say(''); input.focus(); });
    }

    function refusal(command) {
      if (command.type === 'set') {
        return state.task
          ? t('В задании параметры закреплены. Чтобы изменить их, открой «Исследовать».', 'Task parameters are locked. You can change them in Explore mode.')
          : t('Допустимы a от −2 до 2, h и k от −5 до 5. Шаг 0,1.', 'Use a from −2 to 2, h and k from −5 to 5 in steps of 0.1.');
      }
      if (!state.params.a && ['vertex', 'symmetry'].includes(command.object)) {
        return t('При a = 0 этот объект недоступен. Выбери график или формулу.', 'This object is unavailable when a = 0. Choose the graph or formula.');
      }
      if (command.type === 'hint') return t('Подсказку можно запросить во время задания.', 'Hints are available for an open task.');
      if (command.object === 'point') return t('Введи x от −50 до 50 с точностью до тысячных.', 'Use x between −50 and 50 with up to three decimal places.');
      return t('Эта команда сейчас недоступна. Выбери объект или задай другой вопрос.', 'That command is unavailable now. Choose an object or ask another question.');
    }

    function act(command) {
      const safe = commands.validate(command, api.getState());
      if (!safe) {
        say(refusal(command));
        if (command.type === 'inspect' && command.object === 'point') reason = 'x';
        if (command.type === 'set' && !state.task) reason = 'parameter';
        return;
      }
      if (safe.type === 'unsupported') return say(t('Такой разбор пока недоступен. Попробуй команду из списка.', 'This question is outside the lesson. Try a command from the list.'));
      input.value = '';
      send.disabled = true;
      if (safe.type === 'clarify') return clarify(safe.reason);
      say('');
      const result = api.run(safe);
      if (!result.ok) return say(result.error || t('Не удалось выполнить команду.', 'Could not run that command.'));
      if ((safe.type === 'inspect' || safe.type === 'counterexample') && !state.fact) showFact(result);
      if (safe.type === 'set') say(api.getState().formula);
      if (safe.type === 'pause') say(t('Пауза. Можно указать на объект и задать вопрос.', 'Paused. You can point to an object and ask about it.'));
    }

    function ask(question, fresh = false) {
      if (!commands || !question.trim()) return;
      cancelRequest();
      interrupt();
      if (question.length > limit) return say(t('Задай вопрос до 500 символов.', 'Use up to 500 characters.'));
      state = api.getState();
      const local = commands.parse(question.trim(), state, fresh ? null : reason);
      if (local && ['speak', 'mute'].includes(local.type)) {
        input.value = '';
        send.disabled = true;
        if (!voice?.getState().canSpeak) return say(t('Озвучка недоступна.', 'Narration unavailable.'));
        if (voice.getState().narration) voice.toggleNarration();
        if (local.type === 'speak') voice.toggleNarration();
      } else if (local?.type === 'pause' && ['idle', 'ended'].includes(state.player.status)) {
        input.value = '';
        send.disabled = true;
        say(t('Звук остановлен.', 'Speech stopped.'));
      } else if (local?.type === 'start') {
        input.value = '';
        send.disabled = true;
        say(state.task ? state.task.prompt : t('Начни с графика. Укажи на объект или спроси, где вершина.', 'Start with the graph. Point to an object or ask about the vertex.'));
      } else if (local) {
        act(local);
      } else {
        if (fresh) return say(t('Команда недоступна.', 'Command unavailable.'));
        // Попытка в поле вопроса не должна проверяться или уходить во внешний сервис.
        if (state.task && /^[()\d.,;−+\s-]+$/.test(question)) {
          return say(t('Ответ введи под заданием и нажми «Проверить».', 'Enter your answer under the task and choose Check.'));
        }
        offer();
      }
    }

    function service(message, ready = false) {
      status.textContent = message;
      status.classList.toggle('mfd-ready', ready);
      retry.disabled = !!checking || !!pending || window.navigator.onLine === false;
      destination.hidden = !config;
      if (!config) return;
      destination.textContent = t('Получатель — ', 'Destination — ') + recipient(config) + '.';
      if (config.provider === 'groq') {
        destination.textContent += t(
          ' Если Groq отклонит формат ответа, сервер может один раз повторить тот же вопрос у той же модели.',
          ' If Groq rejects the response format, the server may repeat the question once with the same model.'
        );
      } else if (['ngrok', 'openrouter'].includes(config.provider)) {
        destination.textContent += t(
          ' Шлюз может выбирать поставщика модели.',
          ' The gateway can choose the service that runs the model.'
        );
      }
    }

    async function request(controller, body) {
      const timer = window.setTimeout(() => controller.abort(), body ? 18000 : 6000);
      try {
        const response = await window.fetch(endpoint, {
          method: body ? 'POST' : 'GET', cache: 'no-store', credentials: 'omit',
          redirect: 'error', referrerPolicy: 'no-referrer', signal: controller.signal,
          ...(body ? { body, headers: { 'Content-Type': 'application/json' } } : {}),
        });
        const data = await response.json().catch(() => null);
        if (controller.signal.aborted) return { error: 'timeout' };
        if (response.status === 429) {
          const seconds = Number(response.headers.get('Retry-After') || data?.retryAfterSec);
          return { error: data?.code === 'busy' ? 'busy' : 'rate', seconds: seconds > 0 ? Math.min(seconds, 86400) : 60 };
        }
        return response.ok && data ? { data } : { error: data && data.code || 'network' };
      } catch {
        return { error: controller.signal.aborted ? 'timeout' : 'network' };
      } finally {
        window.clearTimeout(timer);
      }
    }

    function unavailable(result) {
      config = null;
      if (result.error === 'rate' || result.error === 'busy') {
        const ms = (result.seconds || 60) * 1000;
        cooldown = Date.now() + ms;
        window.clearTimeout(cooldownTimer);
        cooldownTimer = window.setTimeout(() => {
          cooldown = 0;
          if (!closed && window.navigator.onLine !== false) {
            service(t('Можно снова проверить доступность свободного диалога.', 'You can check free chat again.'));
          }
        }, ms);
      }
      const wait = t(' Повтори через ', ' Try again in ') + Math.ceil((cooldown - Date.now()) / 60000) + t(' мин.', ' min.');
      const reasons = {
        network: t('Свободный диалог недоступен.', 'Free chat unavailable.'),
        config: t('Свободный диалог не настроен.', 'Free chat is not configured.'),
        disabled: t('Свободный диалог отключён.', 'Free chat is turned off.'),
        timeout: t('Свободный диалог не ответил вовремя.', 'Free chat timed out.'),
        busy: t('Сервис ИИ занят.', 'The AI service is busy.') + wait,
        rejected: t('Сервис ИИ отклонил запрос.', 'The AI service declined the request.'),
        denied: t('У сайта нет доступа к сервису ИИ.', 'MathFrame cannot access the AI service.'),
        model: t('Модель свободного диалога недоступна.', 'The free chat model is unavailable.'),
        invalid: t('Не удалось проверить команду ИИ.', 'Could not verify the AI command.'),
        rate: t('Лимит запросов.', 'Rate limit reached.') + wait,
      };
      const message = window.navigator.onLine === false ? t('Нет сети. Свободный диалог недоступен.', 'Offline. Free chat unavailable.')
        : has(reasons, result.error) ? reasons[result.error] : reasons.network;
      service(message + t(' Команды работают без сети.', ' Local commands still work.'));
    }

    async function check() {
      if (checking || pending || closed || !commands) return;
      if (replyType === 'offer' || replyType === 'confirm') cancelRequest();
      if (window.navigator.onLine === false || !window.fetch || !window.AbortController) {
        return unavailable({ error: 'network' });
      }
      if (cooldown > Date.now()) return unavailable({ error: 'rate', seconds: (cooldown - Date.now()) / 1000 });
      const controller = checking = new AbortController();
      config = null;
      service(t('Проверяю настройки свободного диалога…', 'Checking free chat settings…'));
      const result = await request(controller);
      if (checking !== controller || closed) return;
      checking = false;
      const data = result.data;
      if (result.error) unavailable(result);
      else if (data.configured === false) unavailable({ error: 'config' });
      else if (data.enabled === false) unavailable({ error: 'disabled' });
      else if (data.configured === true && data.enabled === true && recipient(data)) {
        config = { provider: data.provider, route: data.route };
        service(t('Свободный диалог настроен. Отправка только с твоего согласия.', 'Free chat configured. You choose when to send.'));
      } else unavailable({ error: 'network' });
      if (replyType === 'unknown') offer();
    }

    function cancelRequest() {
      if (pending) {
        pending.abort();
        pending = null;
        service(t('Ожидание отменено. Вопрос мог уже уйти в ИИ.', 'Stopped waiting. The question may already have reached the AI service.'));
      }
      if (['unknown', 'offer', 'pending', 'confirm'].includes(replyType)) say('');
    }

    function editDraft() {
      cancelRequest();
      if (replyType === 'clarify') say('');
      input.focus();
    }

    function offer() {
      if (!config) {
        say(t('Не узнал команду. Выбери пример или укажи объект на графике.', 'Command not recognised. Pick an example or point to an object on the graph.'), 'unknown');
        if (!checking && window.navigator.onLine !== false) choice(t('Проверить связь', 'Check connection'), check);
        return;
      }
      const question = input.value.trim();
      if (!question) return;
      say(t('Передать этот вопрос через MathFrame в ', 'Send this question via MathFrame to ') + recipient(config) + '?', 'offer', true);
      const context = contextFor(api.getState());
      preview = JSON.stringify({ ...config, question, context });
      const packet = element('details', 'packet');
      packet.append(element('summary', '', t('Показать точный запрос', 'Show exact request')), element('pre', '', preview));
      output.append(packet);
      choice(t('Отправить в ИИ', 'Send to AI'), submitRemote);
      choice(t('Отмена', 'Cancel'), editDraft);
    }

    function confirmModel(command) {
      // Даже проверенную операцию модель может подобрать не к тому условию.
      // Сначала показываем точный выбор, особенно перед помощью в задании.
      const actions = {
        counterexample: claims[command.claim],
        inspect: t('Объяснить', 'Explain') + ' · ' + (objects[command.object] || ''),
        set: t('Изменить параметры', 'Change parameters'), select: t('Выделить объект', 'Select object'), pause: t('Пауза', 'Pause'), resume: t('Продолжить', 'Continue'),
        next: t('Следующая реплика', 'Next frame'), replay: t('С начала', 'Replay'), hint: t('Запросить подсказку', 'Ask for a hint'),
      };
      if (!has(actions, command.type)) return act(command);
      let label = actions[command.type];
      if (command.type === 'select') label = command.object ? label + ' · ' + objects[command.object] : t('Снять выделение', 'Clear selection');
      if (command.type === 'inspect' && command.object === 'point') label += ' (x = ' + command.x + ')';
      if (command.type === 'set') label = Object.entries(command.params).map(([k, v]) => k + ' = ' + v).join(', ');
      const help = state.task && !state.assisted && !state.lastAnswer?.result?.correct &&
        (['inspect', 'hint', 'counterexample'].includes(command.type) ||
          command.type === 'select' && ['vertex', 'symmetry', 'h', 'k'].includes(command.object));
      say(help ? t('Это действие засчитается как помощь. Продолжить?', 'This will count as help. Continue?')
        : t('Правильно понял вопрос?', 'Is this the action you meant?'), 'confirm', true);
      choice(label, () => act(command));
      choice(t('Отмена', 'Cancel'), editDraft);
    }

    async function submitRemote() {
      if (pending || !preview || !config || closed) return;
      const question = input.value.trim();
      const body = JSON.stringify({ ...config, question, context: contextFor(api.getState()) });
      if (body !== preview) return offer();
      const controller = pending = new AbortController();
      say(t('Разбираю вопрос…', 'Reading your question…'), 'pending');
      choice(t('Отменить запрос', 'Cancel request'), editDraft);
      service(t('Запрос отправлен через MathFrame.', 'Request sent via MathFrame.'));
      const result = await request(controller, body);
      if (pending !== controller || closed) return;
      pending = null;
      const data = result.data;
      const safe = data && Object.keys(data).length === 1 && commands.proposal(data.command, api.getState(), question);
      if (!safe) {
        unavailable(result.error ? result : { error: 'invalid' });
        say(t('Команда не выполнена. Вопрос остался в поле.', 'No command executed. Your question is still in the field.'), 'unknown');
        choice(t('Проверить связь', 'Check connection'), check);
        return;
      }
      service(t('Свободный диалог отвечает. Вопрос отправляется только с твоего согласия.', 'Free chat responded. You choose when to send.'), true);
      confirmModel(safe);
    }

    function updateVoice(v) {
      if (closed) return;
      mic.disabled = !v.canListen;
      sound.disabled = !v.canSpeak;
      sound.setAttribute('aria-pressed', String(!!v.narration));
      mic.setAttribute('aria-pressed', String(!!v.listening));
      icon(mic, v.listening ? 'stop' : 'mic', v.listening ? t('Закончить диктовку', 'Finish dictation') : t('Продиктовать вопрос', 'Dictate a question'));
      const activeLabel = v.speaking ? t('Стоп', 'Stop') : t('Звук вкл.', 'Sound on');
      icon(sound, v.speaking ? 'stop' : 'sound', v.narration ? activeLabel : t('Озвучить', 'Listen'), true);
      if (v.narration) sound.setAttribute('aria-label', activeLabel + t(' · Остановить озвучку', ' · Stop narration'));
      const info = [];
      if (v.message) info.push(v.message);
      if (!v.canListen) info.push(t('Диктовка недоступна.', 'Dictation unavailable.'));
      if (!v.canSpeak) info.push(t('Озвучка недоступна.', 'Narration unavailable.'));
      if (!v.message && v.narration && !v.speaking) info.push(t('Буду читать объяснения и ответы доски.', 'Narration is on for explanations and answers.'));
      else if (!v.message && (v.canListen || v.canSpeak)) info.push(t('Речь и текст могут обрабатываться сервисами браузера.', 'Your browser may send audio and text to its speech services.'));
      speech.textContent = info.join(' ');
    }

    function onTranscript(text) {
      if (closed) return;
      cancelRequest();
      const draft = input.value.trim();
      const next = draft ? draft + ' ' + text : text;
      if (next.length > limit) return say(t('Диктовка не поместилась. Вопрос может содержать до 500 символов.', 'Dictation is too long. Use up to 500 characters.'));
      input.value = next;
      send.disabled = !commands || !next.trim();
      input.focus();
    }

    function onEvent(event) {
      if (closed) return;
      state = event.state;
      if (event.type !== 'camera') {
        cancelRequest();
        if (['ask', 'clearTask', 'reset', 'frame', 'resume', 'set', 'answer', 'hint', 'explore', 'return'].includes(event.type)) say('');
        if (event.type === 'reset') {
          input.value = '';
          send.disabled = true;
        }
        if (event.type === 'fact' || event.type === 'return') showFact(state.fact);
        if (event.type === 'point' && reason === 'x') clarify('x');
        if (!state.fact && has(verdicts, replyType)) say('');
        updateBoard();
      }
      if (voice) voice.handle(event);
    }

    function offline() {
      if (checking) checking.abort();
      checking = false;
      cancelRequest();
      unavailable({ error: 'network' });
    }

    function leave() {
      cancelRequest();
      interrupt();
      input.value = '';
      send.disabled = true;
      say('');
    }

    function destroy() {
      if (closed) return;
      closed = true;
      unsubscribe();
      if (checking) checking.abort();
      if (pending) pending.abort();
      window.clearTimeout(cooldownTimer);
      window.cancelAnimationFrame(viewFrame);
      window.removeEventListener('resize', fitInput);
      window.visualViewport?.removeEventListener('resize', fitInput);
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', check);
      window.removeEventListener('pagehide', leave);
      if (voice) voice.destroy();
      mounts.delete(host);
      root.remove();
    }

    input.addEventListener('focus', fitInput);
    input.addEventListener('input', () => {
      cancelRequest();
      interrupt();
      send.disabled = !commands || !input.value.trim();
      fitInput();
    });
    input.addEventListener('paste', event => {
      const length = event.clipboardData?.getData('text/plain').length || 0;
      if (input.value.length + length - (input.selectionEnd - input.selectionStart) > limit) {
        event.preventDefault();
        cancelRequest();
        interrupt();
        say(t('Текст не вставлен. Вопрос может содержать до 500 символов.', 'Text was not pasted. Use up to 500 characters.'));
      }
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        if (!send.disabled) ask(input.value);
      }
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      ask(input.value);
    });
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        if (['clarify', 'unknown', 'offer', 'pending', 'confirm'].includes(replyType)) editDraft();
        interrupt();
      }
    });

    const unsubscribe = api.on(onEvent);
    state = api.getState();
    mounts.set(host, destroy);
    updateBoard();
    say('');
    showFact(state.fact);
    window.addEventListener('resize', fitInput);
    window.visualViewport?.addEventListener('resize', fitInput);
    window.addEventListener('offline', offline);
    window.addEventListener('online', check);
    window.addEventListener('pagehide', leave);
    commandsReady.then(module => {
      if (closed) return;
      if (!module) return service(t('Команды не загрузились. Управляй графиком на доске.', 'Commands did not load. Use the controls on the board.'));
      commands = module;
      send.disabled = !input.value.trim();
      check();
    });
    voiceReady.then(module => {
      if (closed) return;
      if (!module) return updateVoice({});
      voice = module.create({ api, onChange: updateVoice, onTranscript, lang: document.documentElement.lang || 'ru-RU' });
      updateVoice(voice.getState());
    });
    return destroy;
  }

  window.MathFrameDialog = { mount };
})(window, document);
