// Одна граница разрешённых операций для клиента и api/_relay_lesson.js.
// Разбор языка не меняет доску. Даже найденная команда проходит validate и api.run.
(function () {
  'use strict';

  const objects = ['curve', 'vertex', 'axisX', 'axisY', 'symmetry', 'a', 'h', 'k', 'formula', 'point'];
  const claims = ['alwaysUp', 'alwaysPositive', 'alwaysHasRoots', 'alwaysParabola'];
  const reasons = ['object', 'x', 'claim', 'parameter'];
  const limits = { a: 2, h: 5, k: 5 };

  // На входе ожидаем только записи JSON без скрытых полей или аксессоров.
  function fields(value, names, partial = false) {
    if (!value || typeof value !== 'object') return false;
    const proto = Object.getPrototypeOf(value);
    if (proto !== null && proto !== Object.prototype) return false;
    const keys = Reflect.ownKeys(value);
    return keys.length > 0 && (partial || keys.length === names.length) &&
      keys.every(key => {
        if (!names.includes(key)) return false;
        const field = Object.getOwnPropertyDescriptor(value, key);
        return field.enumerable && 'value' in field;
      });
  }

  function inRange(value, bound, scale) {
    return Number.isFinite(value) && Math.abs(value) <= bound && Math.round(value * scale) / scale === value;
  }

  function validParams(params, partial = false) {
    return fields(params, Object.keys(limits), partial) &&
      Object.keys(params).every(key => inRange(params[key], limits[key], 10));
  }

  function validObject(object, params) {
    return objects.includes(object) && validParams(params) &&
      (params.a !== 0 || (object !== 'vertex' && object !== 'symmetry'));
  }

  function validate(command, state) {
    if (!state || !validParams(state.params) || !fields(command, ['type', 'params', 'object', 'x', 'claim', 'reason'], true)) return null;
    const { type, object, x, params, claim, reason } = command;
    const status = state.player && state.player.status;
    const matches = (...keys) => fields(command, ['type', ...keys]);
    switch (type) {
      case 'inspect':
        // Для a = 0 движок объяснит, почему объекта нет (kind: 'unknown').
        if (!objects.includes(object)) return null;
        if (object === 'point') {
          return matches('object', 'x') && inRange(x, 50, 1000) ? { type, object, x } : null;
        }
        return matches('object') ? { type, object } : null;
      case 'select':
        return matches('object') && (object === null || validObject(object, state.params)) ? { type, object } : null;
      case 'counterexample':
        return matches('claim') && claims.includes(claim) ? { type, claim } : null;
      case 'set':
        return matches('params') && state.task === null && validParams(params, true)
          ? { type, params: { ...params } } : null;
      case 'hint':
        return matches() && state.task && !state.lastAnswer?.result?.correct ? { type } : null;
      case 'pause':
      case 'next':
        return matches() && (status === 'playing' || status === 'paused') ? { type } : null;
      case 'replay':
        return matches() && ['playing', 'paused', 'ended'].includes(status) ? { type } : null;
      case 'resume': // Может закрывать временный ответ даже вне рассказа.
      case 'unsupported':
        return matches() ? { type } : null;
      case 'clarify':
        return matches('reason') && reasons.includes(reason) ? { type, reason } : null;
      default:
        return null;
    }
  }

  // Локально распознаются целые фразы. По одному слову внутри произвольного
  // вопроса нельзя ни менять параметры, ни приписывать ученику утверждение.
  function match(rules, text) {
    for (const [result, ru, en] of rules) {
      if (ru.test(text) || en.test(text)) return result;
    }
    return null;
  }

  const controls = [
    // Эти действия (как и start) исполняет только местный интерфейс.
    ['mute',
      /^(?:(?:отключи|выключи|останови|убери) (?:звук|озвучку|озвучивание)|без звука|без озвучки|не читай вслух)$/,
      /^(?:mute|stop speaking|stop narration|turn off narration|stop reading)$/],
    ['speak',
      /^(?:озвучь(?: ответ| это)?|включи (?:звук|озвучку)|прочитай(?: это| ответ)? вслух)$/,
      /^(?:read(?: this| it)? aloud|turn on narration|unmute)$/],
    ['pause',
      /^(?:стоп|стой|пауза|на паузу|подожди|приостанови|поставь на паузу|останови(?:сь| рассказ| урок| объяснение)?)$/,
      /^(?:(?:stop|pause)(?: the lesson)?|wait)$/],
    ['resume',
      /^(?:дальше|давай дальше|(?:возобнови|продолж(?:и|ить|ай|им))(?: рассказ| урок| объяснение| дальше)?|вернись к объяснению|вернемся к уроку)$/,
      /^(?:(?:continue|resume)(?: the lesson)?|go on|keep going)$/],
    ['next', /^(?:следующий (?:кадр|шаг)|вперед|покажи следующий кадр|перейди к следующему шагу)$/, /^next(?: step| frame)?$/],
    ['replay',
      /^(?:повтор(?:и|ить)(?: рассказ| объяснение| с начала)?|сначала|с начала|объясни (?:снова|еще раз)|еще раз)$/,
      /^(?:replay|repeat|again|explain again|start over)$/],
    ['hint', /^(?:(?:дай|покажи|хочу|можно|нужна) подсказк[ау]|подсказк[ау]|подскажи(?: мне)?)$/, /^(?:(?:give|show) me a )?hint$/],
    ['start',
      /^(?:старт|начать|начни|начнем|давай начнем|начать урок|начни урок|параболы|хочу разобраться в параболах|не могу понять параболы)$/,
      /^(?:start(?: the lesson)?|let's (?:begin|start)|parabolas)$/],
    ['start',
      /^(?:(?:у меня )?(?:завтра )?контрольная по параболам(?:[,.]? (?:я )?запутал(?:ся|ась))?|(?:я )?(?:запутал(?:ся|ась)|ничего не пон(?:ял|яла|имаю)))$/,
      /^(?:i(?:'m| am) (?:lost|confused)|i don't understand|i have a test on parabolas tomorrow)$/],
  ];

  const names = [
    ['curve', /^(?:график|графике|кривая|кривую|парабол[ауеы]|ветви|направление ветвей)$/, /^(?:graph|curve|parabola|branches)$/],
    ['vertex', /^(?:вершин[ауые]|координаты вершины|точка экстремума)$/, /^vertex(?: coordinates)?$/],
    ['axisX', /^(?:ось (?:абсцисс|[oо]? ?(?:икс|[xх]))|горизонтальн(?:ая|ую) ось|[oо][xх])$/, /^(?:x[- ]axis|horizontal axis)$/],
    ['axisY', /^(?:ось (?:ординат|[oо]? ?(?:игрек|[yу]))|вертикальн(?:ая|ую) ось|[oо][yу])$/, /^(?:y[- ]axis|vertical axis)$/],
    ['symmetry', /^(?:ось симметрии|симметрия|лини[яю] симметрии)$/, /^(?:(?:axis|line) of symmetry|symmetry(?: axis)?)$/],
    ['formula', /^(?:формул[ауе]|уравнение|выражение)$/, /^(?:formula|equation|expression)$/],
    ['point', /^(?:точк[ауе]|значение функции|значение [yу])$/, /^(?:point|function value|value of (?:the function|y))$/],
    ['a', /^(?:(?:коэффициент|параметр) )?[aа]$/, /^(?:coefficient|parameter) a$/],
    ['h', /^(?:(?:коэффициент|параметр) )?(?:h|аш|эйч|горизонтальный сдвиг|сдвиг по [xх])$/, /^(?:parameter h|horizontal shift)$/],
    ['k', /^(?:(?:коэффициент|параметр) )?(?:[kк]|ка|вертикальный сдвиг|сдвиг по [yу])$/, /^(?:parameter k|vertical shift)$/],
  ];

  function objectName(phrase) {
    const noun = phrase.replace(/^оси /, 'ось ').replace(/^(?:the|this|a(?= [a-z]{2})) /, '')
      .replace(/^буква ([aаhkк])$/, '$1');
    return match(names, noun) || match(names, noun
      .replace(/ (?:на (?:доске|графике)|(?:у )?(?:этой )?(?:параболы|функции)|графика|здесь)$/, '')
      .replace(/ (?:on the (?:graph|board)|of (?:the|a|this) (?:parabola|function|curve|graph)|here)$/, ''));
  }

  const explanations = [
    ['curve', /^куда (?:направлены|смотрят) ветви(?: параболы)?$/, /^which way does (?:it|the parabola) open$/],
    ['a',
      /^почему (?:ветви(?: параболы)?(?: направлены| смотрят)?|парабола направлена) (?:вверх|вниз)$/,
      /^why does (?:it|the parabola) open (?:up|down)(?:wards?)?$/],
    ['h',
      /^(?:почему в скобках (?:минус|плюс)|что (?:значит|означает) (?:минус в скобках|знак перед h))$/,
      /^why (?:is there )?a minus sign (?:before h|in parentheses)$/],
  ];

  const statements = [
    ['alwaysUp',
      /^(?:ветви(?: параболы)?(?: направлены| идут| смотрят)? вверх|парабола (?:открыта|направлена) вверх|вверх)$/,
      /^(?:(?:it|(?:the |a )?(?:parabola|graph)) )?(?:opens?|points?|go(?:es)?) up(?:wards?)?$/],
    ['alwaysPositive', /^выше нуля$/, /^positive$/],
    ['alwaysPositive',
      /^(?:(?:[yу]|игрек|функция|значени[ея] функции) положител(?:ен|ьна|ьно|ьны|ьный|ьное)|[yу] *> *0|[yу] больше нуля|(?:график|парабола) выше оси (?:[xх]|икс|абсцисс))$/,
      /^(?:y|the function) (?:is )?(?:positive|greater than zero)$/],
    ['alwaysHasRoots',
      /^(?:(?:у (?:параболы|функции) )?(?:есть )?(?:(?:действительные )?корни|нули(?: функции)?|хотя бы один корень)|(?:парабола|функция) имеет корни)$/,
      /^(?:(?:it|(?:the |a )?(?:parabola|function|graph)|there) )?(?:has |have )?(?:real roots|roots|zeros)$/],
    ['alwaysParabola', /^(?:(?:это|график|график функции) )?парабола$/, /^(?:(?:it|the graph) )?(?:is )?(?:a )?parabola$/],
  ];

  function universalClaim(q, reason) {
    if (/^(?:(?:приведи|найди|покажи|дай) )?контрпример$|^(?:это )?всегда(?: ли)?(?: так)?$/.test(q) ||
        /^(?:(?:give|show) me a )?counterexample$|^(?:is (?:that|this) )?always(?: true)?$/.test(q)) {
      return { type: 'clarify', reason: 'claim' };
    }
    const source = q.replace(/^а (?=всегда)/, '').replace(/^(?:(?:верно ли|правда ли),? что|is it true that|is|are|does|do) /, '');
    const claimText = source.replace(/(^| )(?:всегда(?: ли)?|always)(?= |$)/, '').trim();
    if (source === claimText && reason !== 'claim') return null;
    const claim = match(statements, claimText);
    return claim ? { type: 'counterexample', claim } : null;
  }

  const numberWords = new Map([
    ['ноль', 0], ['нуль', 0], ['один', 1], ['одна', 1], ['полтора', 1.5], ['два', 2], ['две', 2],
    ['три', 3], ['четыре', 4], ['пять', 5], ['шесть', 6], ['семь', 7], ['восемь', 8], ['девять', 9], ['десять', 10],
    ['нулю', 0], ['нуля', 0], ['одному', 1], ['одного', 1], ['единице', 1], ['двум', 2], ['двух', 2],
    ['трем', 3], ['трех', 3], ['четырем', 4], ['четырех', 4], ['пяти', 5],
    ['шести', 6], ['семи', 7], ['восьми', 8], ['девяти', 9], ['десяти', 10],
    ['zero', 0], ['one', 1], ['two', 2], ['three', 3], ['four', 4], ['five', 5],
    ['six', 6], ['seven', 7], ['eight', 8], ['nine', 9], ['ten', 10],
  ]);

  function number(text) {
    const unsigned = text.replace(/^(?:минус |плюс |minus |negative |plus |[+-] ?)/, '');
    const base = unsigned.replace(/ (?:с половиной|and a half)$/, '');
    const value = /^(?:\d+(?:[.,]\d{1,3})?|[.,]\d{1,3})$/.test(base)
      ? Number(base.replace(',', '.')) : numberWords.get(base);
    const half = base !== unsigned;
    if (!Number.isFinite(value) || (half && !Number.isInteger(value))) return null;
    return (/^(?:минус |minus |negative |-)/.test(text) ? -1 : 1) * (value + (half ? 0.5 : 0));
  }

  // Внешнее предложение проверяем и по исходному вопросу. Одного попадания
  // в диапазон мало — модель может заменить минус или сама выбрать абсциссу.
  function proposal(command, state, question) {
    const safe = validate(command, state);
    if (!safe || typeof question !== 'string' || question.length > 500) return null;
    const q = question.toLowerCase().replace(/ё/g, 'е').replace(/−/g, '-').replace(/\s+/g, ' ');
    if (safe.type === 'counterexample') {
      // Контрпример движка относится ко всему семейству. Не переносим его
      // на частный случай с условием или на другое число корней.
      const restriction = /(?:^|[^\p{L}])(?:при|если|когда|только|кроме|два|двух|if|when|unless|given|only|two)(?!\p{L})/u;
      const claim = safe.claim === 'alwaysPositive' ? q.replace(/[yу]\s*>\s*0(?![.,]\d)/, '') : q;
      if (restriction.test(claim) || /[=<>≤≥≠\d]/.test(claim)) return { type: 'unsupported' };
    }
    const set = safe.type === 'set';
    if (set || (safe.type === 'inspect' && safe.object === 'point')) {
      const parts = q.match(/(?:[+-] ?|(?:минус|плюс|minus|negative|plus) )?(?:\d+(?:[.,]\d+)?|[.,]\d+|\p{L}+)(?: с половиной| and a half)?/gu) || [];
      const numbers = parts.map(number);
      const requested = set ? Object.values(safe.params) : [safe.x];
      if (!requested.every(value => numbers.includes(value))) return { type: 'clarify', reason: set ? 'parameter' : 'x' };
    }
    return safe;
  }

  function assignment(q, reason) {
    const source = q.replace(/^(?:задай|поставь|поменяй|измени|установи|пусть|сделай|set|change|make) /, '');
    const imperative = source !== q;
    if (imperative && /^(?:параметр|параметры|коэффициент|[aаhkк]|аш|эйч|ка|(?:the )?parameters?)$/.test(source)) {
      return { type: 'clarify', reason: 'parameter' };
    }
    const params = {};
    for (const part of source.split(/ *[,;] *(?!\d)| и | and (?!a half)| (?=[ahk] *=)/)) {
      const field = /^(?:(?:параметр|коэффициент|parameter) )?([aаhkк]|аш|эйч|ка)( *= *| рав(?:но|ным|на|ен) | на | to | equals | )(.+)$/.exec(part);
      if (!field || (!imperative && reason !== 'parameter' && [' ', ' на ', ' to '].includes(field[2]))) return null;
      const key = objectName(field[1]);
      const value = number(field[3]);
      if (value === null || !Object.hasOwn(limits, key) || key in params) return null;
      params[key] = value;
    }
    return { type: 'set', params };
  }

  function atPoint(q, reason) {
    const source = q.replace(/^(?:вычисли|покажи|найди|посчитай|чему равно|чему равен|какое будет|что будет|сколько будет|what is|what's|find|calculate|evaluate|show) /, '');
    // Без явного «при» или присваивания x − 3 является выражением, а не x = −3.
    const value = /^(?:[xх]|икс)(?: *= *| рав(?:но|ном|ен) | equals | is )(.+)$/.exec(source) ||
      /^(?:(?:значение функции|значение|[yу]|игрек) в точке |(?:эф|игрек|f) от )(.+)$/.exec(source) ||
      /^(?:(?:значение функции|значение|точк[ау]|[yу]|игрек|график),? )?(?:при|если|в точке) (?:[xх]|икс)(?: *= *| рав(?:но|ном|ен) | )(.+)$/.exec(source) ||
      /^(?:(?:the value of y|the point|y|f\(x\)),? )?(?:at|for|when|if) x(?: *= *| equals | is | )(.+)$/.exec(source) ||
      /^(?:f|y)\( *(.+?) *\)$/.exec(source);
    if (!value && reason !== 'x') return null;
    const x = number(value ? value[1] : source);
    return x === null ? null : { type: 'inspect', object: 'point', x };
  }

  function inspect(object) {
    if (!objects.includes(object)) return { type: 'clarify', reason: 'object' };
    // Отмеченная учеником точка может не лежать на графике.
    if (object === 'point') return { type: 'clarify', reason: 'x' };
    return { type: 'inspect', object };
  }

  function parse(question, state, reason) {
    if (typeof question !== 'string' || question.length > 500) return null;
    const q = question.toLowerCase().replace(/ё/g, 'е').replace(/−/g, '-').replace(/’/g, "'").replace(/\s+/g, ' ')
      .trim().replace(/[.!?…]+$/, '').replace(/^(?:пожалуйста|please),? |,? (?:пожалуйста|please)$/g, '').trim();
    if (!q) return null;
    const control = match(controls, q);
    if (control) return { type: control };
    const explanation = match(explanations, q);
    if (explanation) return inspect(explanation);
    const specific = universalClaim(q, reason) || atPoint(q, reason) || assignment(q, reason);
    if (specific) return specific;
    if (/^(?:сними выделение|убери выделение|отмени выделение|clear selection|deselect)$/.test(q)) return { type: 'select', object: null };

    const selection = /^(?:выбери|выдели|укажи на|отметь|select|highlight|point to) /;
    const target = q.replace(selection, '')
      .replace(/^(?:покажи|скажи),? где /, 'где ')
      .replace(/^(?:а )?(?:где(?: здесь| находится)?|что (?:такое|значит|означает|за)|за что отвечает|на что влияет|как найти|как определить|покажи(?: мне)?|объясни(?: мне)?|расскажи (?:об|о|про)) /, '')
      .replace(/^(?:(?:where|what)(?: is|'s)|show(?: me)?|explain|tell me about|how (?:to|do i) find) /, '')
      .replace(/^what does ([ahk]) (?:do|mean|control)$/, '$1');
    const object = objectName(target);
    if (object) return selection.test(q) ? { type: 'select', object } : inspect(object);
    if (/^(?:а )?(?:почему(?: (?:вот )?(?:здесь|тут|это))?(?: так)?|(?:здесь|тут) почему|что (?:это|здесь|тут|выделено)(?: такое| значит)?|объясни(?: это| выделенное)?|покажи это)$/.test(q) ||
        /^(?:why(?: here| is that)?|what(?: is|'s) (?:this|that|here|selected)|explain (?:this|that))$/.test(q)) {
      // Временный ответ может подсвечивать другие объекты, даже если API
      // помнит старое выделение. Уточним, к чему относится новый вопрос.
      return inspect(!state?.fact && state?.selection);
    }
    const parts = target.split(/ или | и |, | or | and /);
    if (/^(?:ось|оси|объект|(?:the )?(?:axis|object))$/.test(target) || (parts.length > 1 && parts.every(objectName))) {
      return { type: 'clarify', reason: 'object' };
    }
    return null;
  }

  const commands = Object.freeze({ parse, validate, proposal, validParams, validObject });
  if (typeof module !== 'undefined' && module.exports) module.exports = commands;
  else window.MathFrameLessonCommands = commands;
}());
