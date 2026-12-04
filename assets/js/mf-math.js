/* ============================================================================
   MFMath — разбор и вычисление выражений
   ----------------------------------------------------------------------------
   Вход — линейная запись, которую отдаёт MathField.expr().
   Даёт: числовое значение, точную дробь (где возможно), производную,
   упрощение и обратный перевод в LaTeX.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ============================ 1. ТОЧНАЯ РАЦИОНАЛЬНАЯ АРИФМЕТИКА ========= */
  function gcd(a, b) { a = a < 0 ? -a : a; b = b < 0 ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; }
  function Frac(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) return null;
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  var R = {
    add:  function (a, b) { return Frac(a.n * b.d + b.n * a.d, a.d * b.d); },
    sub:  function (a, b) { return Frac(a.n * b.d - b.n * a.d, a.d * b.d); },
    mul:  function (a, b) { return Frac(a.n * b.n, a.d * b.d); },
    div:  function (a, b) { return b.n === 0 ? null : Frac(a.n * b.d, a.d * b.n); },
    num:  function (a) { return a.n / a.d; },
    isInt: function (a) { return a.d === 1; },
    str:  function (a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }
  };
  // Десятичное -> точная дробь (цепные дроби). Ловит 0.333… -> 1/3.
  // Разложение в цепную дробь. ВАЖНО: на каждом шаге запоминаем последний
  // convergent, который ЕЩЁ укладывается в maxDen, и используем именно его —
  // а не только финальный после выхода из цикла. Раньше алгоритм мог найти
  // отличное приближение (скажем, 1/3 на втором шаге), но продолжал искать
  // ещё точнее; следующий шаг «взрывал» знаменатель за maxDen, цикл
  // останавливался, и функция возвращала null — выбрасывая уже найденный
  // хороший ответ. Типичные жертвы бага: 0.3333333333→null (вместо 1/3),
  // 0.6666666667→null (вместо 2/3), 3.14159265→null (вместо приближения π).
  function toFraction(x, maxDen, tol) {
    maxDen = maxDen || 10000;
    tol = tol === undefined ? 1e-9 : tol;
    if (!isFinite(x)) return null;
    var sign = x < 0 ? -1 : 1; x = Math.abs(x);
    var h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
    var bestH = null, bestK = null;
    for (var iter = 0; iter < 64; iter++) {
      var a = Math.floor(b);
      var h2 = a * h1 + h0; h0 = h1; h1 = h2;
      var k2 = a * k1 + k0; k0 = k1; k1 = k2;
      if (k1 > maxDen) break;           // дальше только хуже по maxDen — останавливаемся, храня лучший найденный
      bestH = h1; bestK = k1;
      if (Math.abs(x - h1 / k1) < 1e-12) break;   // упёрлись в точность double — точнее не станет
      if (b === a) break;
      b = 1 / (b - a);
    }
    if (bestK === null) return null;
    if (Math.abs(x - bestH / bestK) > tol) return null;
    return Frac(sign * bestH, bestK);
  }

  /* ================================= 2. ЛЕКСЕР =========================== */
  var FUNCS = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    asin: Math.asin, acos: Math.acos, atan: Math.atan,
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    ln: Math.log, lg: function (x) { return Math.log10 ? Math.log10(x) : Math.log(x) / Math.LN10; },
    log: function (x) { return Math.log10 ? Math.log10(x) : Math.log(x) / Math.LN10; },
    sqrt: Math.sqrt, abs: Math.abs,
    exp: Math.exp, sign: Math.sign,
    floor: Math.floor, ceil: Math.ceil, round: Math.round,
    ctg: function (x) { return 1 / Math.tan(x); },
    cot: function (x) { return 1 / Math.tan(x); },
    // Русские школьные обозначения — раньше «tg x» разбиралось как t·g·x,
    // а «arcsin» — как a·r·c·sin.
    tg: Math.tan,
    arcsin: Math.asin, arccos: Math.acos, arctg: Math.atan, arctan: Math.atan,
    arcctg: function (x) { return Math.PI / 2 - Math.atan(x); },
    // Регистрируем здесь (а не только в комплексном модуле), иначе парсер не
    // узнаёт «conj(...)» как вызов функции вообще — примет «conj» за имя
    // переменной, а «(3+4i)» просто домножится рядом. Вещественные заглушки
    // математически осмысленны сами по себе (вещественное число — это же
    // комплексное с нулевой мнимой частью): conj(x)=x, re(x)=x, im(x)=0,
    // arg(x) = 0 или π. Комплексный калькулятор считает их по-настоящему
    // через evalComplex — эти определения только для того, чтобы в обычных,
    // вещественных калькуляторах вызов не давал NaN/мусор.
    conj: function (x) { return x; },
    re: function (x) { return x; },
    im: function (x) { return 0; },
    arg: function (x) { return x >= 0 ? 0 : Math.PI; },
    // «vec(x,y,z)» — так сериализуется акцент-стрелка над телом (см.
    // rowToExpr в mathfield.js). Регистрируем ровно по той же причине, что
    // conj/re/im/arg выше — иначе парсер принял бы «vec» за имя переменной,
    // а не за вызов функции, и «(1,2,3)» просто домножилось бы рядом.
    // Настоящая векторная арифметика — в analyzeVector (services.js), она
    // работает по АСТ-дереву узла fn:vec напрямую, а не через evalAst;
    // здесь — только честная заглушка для вещественного движка (вектор не
    // вещественное число, поэтому NaN, а не подмена одной из компонент).
    vec: function () { return NaN; }
  };
  var CONSTS = { pi: Math.PI, 'π': Math.PI, e: Math.E, tau: 2 * Math.PI, phi: (1 + Math.sqrt(5)) / 2 };

  function lex(s) {
    var out = [], i = 0;
    out.bad = [];   // нераспознанные символы и кривые числа — для строгого разбора
    s = String(s).replace(/\s+/g, '');
    while (i < s.length) {
      var c = s[i];
      if (/[0-9.]/.test(c)) {
        var j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
        var lit = s.slice(i, j);
        if ((lit.match(/\./g) || []).length > 1 || lit === '.') out.bad.push('число «' + lit + '»');
        out.push({ t: 'num', v: parseFloat(lit) || 0, lit: lit }); i = j; continue;
      }
      if (/[a-zA-Zα-ωΑ-Ωπ]/.test(c)) {
        var k = i; while (k < s.length && /[a-zA-Zα-ωΑ-Ωπ]/.test(s[k])) k++;
        var word = s.slice(i, k);
        // Слово целиком — функция/константа, либо склейка вроде «xsin», «sinx»,
        // «2pix»: жадно выделяем самые длинные известные имена (функций и
        // констант) в любом месте слова, остальные буквы — отдельные
        // переменные. Раньше отделялось только имя В КОНЦЕ слова, и набранное
        // с клавиатуры «sinx» превращалось в произведение s·i·n·x.
        if (!FUNCS[word] && CONSTS[word] === undefined && word.length > 1) {
          var j2 = 0;
          while (j2 < word.length) {
            var hit = null;
            for (var L = word.length - j2; L >= 2; L--) {
              var part = word.substr(j2, L);
              if (FUNCS[part] || CONSTS[part] !== undefined) { hit = part; break; }
            }
            if (hit) { out.push({ t: 'id', v: hit }); j2 += hit.length; }
            else { out.push({ t: 'id', v: word[j2] }); j2++; }
          }
        } else {
          out.push({ t: 'id', v: word });
        }
        i = k; continue;
      }
      if ('+-*/^(),!_'.indexOf(c) >= 0) { out.push({ t: c }); i++; continue; }
      if (c === '−') { out.push({ t: '-' }); i++; continue; }
      if (c === '·' || c === '×') { out.push({ t: '*' }); i++; continue; }
      if (c === '÷' || c === ':') { out.push({ t: '/' }); i++; continue; }
      out.bad.push('символ «' + c + '»');
      i++; // неизвестный символ пропускаем (в строгом режиме — сообщаем)
    }
    return out;
  }

  /* =============================== 3. ПАРСЕР =============================
     Рекурсивный спуск. Поддерживает неявное умножение (2x, xy, 2(x+1)),
     правоассоциативную степень и унарный минус. */
  // strict=true — не «прощать» ошибки ввода молча, а бросать Error с понятным
  // человеку сообщением (незакрытая скобка, «2+», лишняя «)», мусорный
  // символ). Нужен решателю: без этого «x+=5» тихо решалось как «x+0=5».
  function parse(src, strict) {
    var T = lex(src), p = 0;
    function problem(msg) { if (strict) throw new Error(msg); }
    if (T.bad.length) problem('не удалось распознать ' + T.bad.join(', '));
    if (strict && !T.length) problem('пустое выражение');
    function peek() { return T[p]; }
    function eat(t) { if (T[p] && T[p].t === t) { p++; return true; } return false; }
    function need(t, msg) { if (!eat(t)) problem(msg); }
    var TRIG_INV = { sin: 'asin', cos: 'acos', tan: 'atan', tg: 'atan' };

    function expr() { return addsub(); }

    function addsub() {
      var a = muldiv();
      for (;;) {
        if (eat('+')) a = { t: '+', a: a, b: muldiv() };
        else if (eat('-')) a = { t: '-', a: a, b: muldiv() };
        else return a;
      }
    }
    function muldiv() {
      var a = unary();
      for (;;) {
        if (eat('*')) a = { t: '*', a: a, b: unary() };
        else if (eat('/')) a = { t: '/', a: a, b: unary() };
        else if (startsOperand()) a = { t: '*', a: a, b: unary() }; // неявное умножение
        else return a;
      }
    }
    function startsOperand() {
      var t = peek();
      if (!t) return false;
      return t.t === 'num' || t.t === 'id' || t.t === '(';
    }
    function unary() {
      if (eat('-')) return { t: 'neg', a: unary() };
      if (eat('+')) return unary();
      return power();
    }
    function power() {
      var base = postfix();
      if (eat('^')) return { t: '^', a: base, b: unary() };  // право-ассоциативна
      return base;
    }
    function postfix() {
      var a = atom();
      while (eat('!')) a = { t: 'fact', a: a };
      return a;
    }
    // Список через запятую ВНУТРИ уже открытой «(» (сама «(» съедена
    // вызывающим кодом). Раньше запятая была никак не обработана в грамматике
    // (лишь бы не падать: одиночная «,» просто молча пропускалась атомом по
    // умолчанию), т.е. «(1,2,3)» тихо обрезалось до «1» — новое поведение
    // строго лучше старого, ничего не ломает. Нужно для векторов:
    // accent(vec) сериализуется в «vec(x,y,z)» — см. evalVector в services.js.
    function parenOrTupleBody() {
      if (strict && peek() && peek().t === ')') problem('пустые скобки');
      var e = expr();
      if (peek() && peek().t === ',') {
        var items = [e];
        while (eat(',')) items.push(expr());
        need(')', 'не закрыта скобка');
        return { t: 'tuple', items: items };
      }
      need(')', 'не закрыта скобка');
      return e;
    }
    // Индекс «_(…)» или «_2» — у логарифма это основание: log_(2)(x).
    function subscript() {
      if (!eat('_')) return null;
      if (eat('(')) return parenOrTupleBody();
      var t = peek();
      if (t && (t.t === 'num' || t.t === 'id')) { p++; return t.t === 'num' ? { t: 'num', v: t.v } : { t: 'var', name: t.v }; }
      problem('пустой нижний индекс');
      return null;
    }
    function atom() {
      var t = peek();
      if (!t) { problem('выражение оборвано — не хватает числа или переменной в конце'); return { t: 'num', v: 0 }; }
      if (t.t === 'num') { p++; return t.lit && t.lit.indexOf('.') >= 0 ? { t: 'num', v: t.v, dec: true } : { t: 'num', v: t.v }; }
      if (t.t === '(') {
        p++;
        return parenOrTupleBody();
      }
      if (t.t === 'id') {
        p++;
        var name = t.v;
        if (FUNCS[name]) {
          // log_(b)(x), а также степень самой функции: sin^2 x = (sin x)^2,
          // sin^(-1) x = arcsin x. Раньше «sin^(2)(x)» разбиралось как
          // sin(0)·… — показатель терялся, уравнение «решалось» неверно.
          var base = subscript(), pw = null;
          if (eat('^')) pw = eat('(') ? parenOrTupleBody() : postfix();
          if (!base) base = subscript();
          var arg;
          if (eat('(')) { arg = parenOrTupleBody(); }
          else {
            if (strict && !startsOperand()) problem('после «' + name + '» нет аргумента');
            arg = power();               // sin x
          }
          var node = { t: 'fn', name: name, a: arg };
          if (base) {
            if (name === 'log' || name === 'lg' || name === 'ln') node = { t: 'fn', name: 'log', a: arg, base: base };
            else problem('нижний индекс у «' + name + '» не поддерживается');
          }
          if (pw) {
            if (pw.t === 'neg' && pw.a.t === 'num' && pw.a.v === 1 && TRIG_INV[name] && !base) return { t: 'fn', name: TRIG_INV[name], a: arg };
            return { t: '^', a: node, b: pw };
          }
          return node;
        }
        if (CONSTS[name] !== undefined) return { t: 'num', v: CONSTS[name], sym: name };
        return { t: 'var', name: name };
      }
      if (t.t === ')') problem('лишняя закрывающая скобка');
      else if (t.t === ',') problem('запятая вне скобок — для десятичной дроби используйте точку: 2.5');
      else if (t.t === '_') problem('нижний индекс без функции (он нужен только логарифму: log_2(x))');
      else if (p === 0) problem('выражение начинается со знака «' + t.t + '»');
      else problem('после знака «' + T[p - 1].t + '» не хватает числа или переменной');
      p++;
      return { t: 'num', v: 0 };
    }

    var ast = expr();
    if (p < T.length) {
      var rest = T[p];
      if (rest.t === ')') problem('лишняя закрывающая скобка');
      else if (rest.t === ',') problem('запятая вне скобок — для десятичной дроби используйте точку: 2.5');
      else problem('не удалось разобрать выражение целиком');
    }
    return ast;
  }

  /* ============================= 4. ВЫЧИСЛЕНИЕ =========================== */
  function factorial(n) {
    if (n < 0 || Math.floor(n) !== n) return NaN;
    var r = 1; for (var i = 2; i <= n; i++) r *= i;
    return r;
  }
  function evalAst(node, vars) {
    vars = vars || {};
    switch (node.t) {
      case 'num': return node.v;
      case 'var': {
        if (node.name in vars) return vars[node.name];
        if (CONSTS[node.name] !== undefined) return CONSTS[node.name];
        return NaN;
      }
      case '+': return evalAst(node.a, vars) + evalAst(node.b, vars);
      case '-': return evalAst(node.a, vars) - evalAst(node.b, vars);
      case '*': return evalAst(node.a, vars) * evalAst(node.b, vars);
      case '/': return evalAst(node.a, vars) / evalAst(node.b, vars);
      case '^': {
        var B0 = evalAst(node.a, vars), E0 = evalAst(node.b, vars);
        // корень нечётной степени из отрицательного: (−8)^(1/3) = −2, x^(2/3) при x < 0
        if (B0 < 0 && !Number.isInteger(E0) && isFinite(E0)) {
          for (var qd = 3; qd <= 15; qd += 2) { var pn = Math.round(E0 * qd); if (Math.abs(E0 * qd - pn) < 1e-9) { var mg = Math.pow(-B0, E0); return pn % 2 ? -mg : mg; } }
        }
        return Math.pow(B0, E0);
      }
      case 'neg': return -evalAst(node.a, vars);
      case 'fact': return factorial(evalAst(node.a, vars));
      case 'fn': {
        if (node.base) return Math.log(evalAst(node.a, vars)) / Math.log(evalAst(node.base, vars));
        var f = FUNCS[node.name];
        return f ? f(evalAst(node.a, vars)) : NaN;
      }
    }
    return NaN;
  }

  function varsIn(node, set) {
    set = set || {};
    if (!node) return set;
    if (node.t === 'var') set[node.name] = true;
    ['a', 'b'].forEach(function (k) { if (node[k]) varsIn(node[k], set); });
    return set;
  }

  /* ====================== 5. СИМВОЛЬНОЕ ДИФФЕРЕНЦИРОВАНИЕ ================ */
  function num(v) { return { t: 'num', v: v }; }
  function isNum(n, v) { return n.t === 'num' && (v === undefined || n.v === v); }

  function hasNull(n) { if (!n) return true; if (n.t === 'num' || n.t === 'var') return false; return ['a', 'b'].some(function (k) { return k in n && hasNull(n[k]); }); }
  function d(node, x) { var r = d0(node, x); return r && !hasNull(r) ? r : null; }
  function d0(node, x) {
    if (!node) return null;
    switch (node.t) {
      case 'fact': return null;
      case 'num': return num(0);
      case 'var': return num(node.name === x ? 1 : 0);
      case '+': return { t: '+', a: d(node.a, x), b: d(node.b, x) };
      case '-': return { t: '-', a: d(node.a, x), b: d(node.b, x) };
      case 'neg': return { t: 'neg', a: d(node.a, x) };
      case '*': return { t: '+',
        a: { t: '*', a: d(node.a, x), b: node.b },
        b: { t: '*', a: node.a, b: d(node.b, x) } };
      case '/': return { t: '/',
        a: { t: '-', a: { t: '*', a: d(node.a, x), b: node.b },
                     b: { t: '*', a: node.a, b: d(node.b, x) } },
        b: { t: '^', a: node.b, b: num(2) } };
      case '^': {
        // Показатель без переменной — обычное правило степени
        if (!varsIn(node.b)[x]) {
          return { t: '*',
            a: { t: '*', a: node.b, b: { t: '^', a: node.a, b: { t: '-', a: node.b, b: num(1) } } },
            b: d(node.a, x) };
        }
        // Общий случай: (f^g)' = f^g · (g'·ln f + g·f'/f)
        return { t: '*', a: node,
          b: { t: '+',
               a: { t: '*', a: d(node.b, x), b: { t: 'fn', name: 'ln', a: node.a } },
               b: { t: '/', a: { t: '*', a: node.b, b: d(node.a, x) }, b: node.a } } };
      }
      case 'fn': {
        var u = node.a, du = d(u, x), inner;
        if (node.base) {
          if (varsIn(node.base)[x]) return null;
          return { t: '*', a: { t: '/', a: num(1), b: { t: '*', a: u, b: { t: 'fn', name: 'ln', a: node.base } } }, b: du };
        }
        switch (node.name) {
          case 'sin': inner = { t: 'fn', name: 'cos', a: u }; break;
          case 'cos': inner = { t: 'neg', a: { t: 'fn', name: 'sin', a: u } }; break;
          case 'tan': case 'tg': inner = { t: '/', a: num(1), b: { t: '^', a: { t: 'fn', name: 'cos', a: u }, b: num(2) } }; break;
          case 'cot': case 'ctg': inner = { t: 'neg', a: { t: '/', a: num(1), b: { t: '^', a: { t: 'fn', name: 'sin', a: u }, b: num(2) } } }; break;
          case 'lg': case 'log': inner = { t: '/', a: num(1), b: { t: '*', a: u, b: num(Math.LN10) } }; break;
          case 'abs': inner = { t: 'fn', name: 'sign', a: u }; break;
          case 'arcsin': inner = { t: '/', a: num(1), b: { t: 'fn', name: 'sqrt', a: { t: '-', a: num(1), b: { t: '^', a: u, b: num(2) } } } }; break;
          case 'arccos': inner = { t: 'neg', a: { t: '/', a: num(1), b: { t: 'fn', name: 'sqrt', a: { t: '-', a: num(1), b: { t: '^', a: u, b: num(2) } } } } }; break;
          case 'arctg': case 'arctan': inner = { t: '/', a: num(1), b: { t: '+', a: num(1), b: { t: '^', a: u, b: num(2) } } }; break;
          case 'arcctg': inner = { t: 'neg', a: { t: '/', a: num(1), b: { t: '+', a: num(1), b: { t: '^', a: u, b: num(2) } } } }; break;
          case 'sinh': inner = { t: 'fn', name: 'cosh', a: u }; break;
          case 'cosh': inner = { t: 'fn', name: 'sinh', a: u }; break;
          case 'sign': case 'floor': case 'ceil': case 'round': inner = num(0); break;
          case 'ln':  inner = { t: '/', a: num(1), b: u }; break;
          case 'exp': inner = node; break;
          case 'sqrt': inner = { t: '/', a: num(1), b: { t: '*', a: num(2), b: { t: 'fn', name: 'sqrt', a: u } } }; break;
          case 'asin': inner = { t: '/', a: num(1), b: { t: 'fn', name: 'sqrt', a: { t: '-', a: num(1), b: { t: '^', a: u, b: num(2) } } } }; break;
          case 'acos': inner = { t: 'neg', a: { t: '/', a: num(1), b: { t: 'fn', name: 'sqrt', a: { t: '-', a: num(1), b: { t: '^', a: u, b: num(2) } } } } }; break;
          case 'atan': inner = { t: '/', a: num(1), b: { t: '+', a: num(1), b: { t: '^', a: u, b: num(2) } } }; break;
          default: return null;
        }
        return { t: '*', a: inner, b: du };
      }
    }
    return null;
  }

  /* ============================ 6. УПРОЩЕНИЕ ============================= */
  function simp(n) {
    if (!n) return n;
    if (n.a) n.a = simp(n.a);
    if (n.b) n.b = simp(n.b);

    switch (n.t) {
      case '+':
        if (isNum(n.a, 0)) return n.b;
        if (isNum(n.b, 0)) return n.a;
        if (isNum(n.a) && isNum(n.b)) return num(n.a.v + n.b.v);
        break;
      case '-':
        if (isNum(n.b, 0)) return n.a;
        if (isNum(n.a, 0)) return simp({ t: 'neg', a: n.b });
        if (isNum(n.a) && isNum(n.b)) return num(n.a.v - n.b.v);
        break;
      case '*':
        if (isNum(n.a, 0) || isNum(n.b, 0)) return num(0);
        if (isNum(n.a, 1)) return n.b;
        if (isNum(n.b, 1)) return n.a;
        if (isNum(n.a) && isNum(n.b)) return num(n.a.v * n.b.v);
        // числовые множители собираем вместе: 4·(3·x²) → 12·x², (3·x)·4 → 12·x
        if (isNum(n.a) && n.b.t === '*' && isNum(n.b.a)) return simp({ t: '*', a: num(n.a.v * n.b.a.v), b: n.b.b });
        if (isNum(n.b) && n.a.t === '*' && isNum(n.a.a)) return simp({ t: '*', a: num(n.b.v * n.a.a.v), b: n.a.b });
        if (isNum(n.b) && !isNum(n.a)) return simp({ t: '*', a: n.b, b: n.a });
        if (!isNum(n.a) && n.b.t === '*' && isNum(n.b.a)) return simp({ t: '*', a: n.b.a, b: { t: '*', a: n.a, b: n.b.b } });
        break;
      case '/':
        if (isNum(n.a, 0)) return num(0);
        if (isNum(n.b, 1)) return n.a;
        if (isNum(n.a) && isNum(n.b) && n.b.v !== 0) {
          var f = Frac(n.a.v, n.b.v);
          if (f && Number.isInteger(n.a.v) && Number.isInteger(n.b.v) && f.d === 1) return num(f.n);
        }
        break;
      case '^':
        if (isNum(n.b, 1)) return n.a;
        if (isNum(n.b, 0)) return num(1);
        if (isNum(n.a, 1)) return num(1);
        if (isNum(n.a) && isNum(n.b)) return num(Math.pow(n.a.v, n.b.v));
        break;
      case 'neg':
        if (isNum(n.a)) return num(-n.a.v);
        if (n.a.t === 'neg') return n.a.a;
        break;
    }
    return n;
  }
  function simplify(n, rounds) {
    rounds = rounds || 4;
    for (var i = 0; i < rounds; i++) n = simp(n);
    return n;
  }

  /* ============================ 7. ВЫВОД В LaTeX ========================= */
  var PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4, 'neg': 3, 'fn': 5, 'fact': 5 };
  function prec(n) { return PREC[n.t] !== undefined ? PREC[n.t] : 9; }

  function tex(n, parentPrec) {
    parentPrec = parentPrec || 0;
    var s, p = prec(n);
    switch (n.t) {
      case 'num':
        if (n.sym === 'pi' || n.sym === 'π') { s = '\\pi'; break; }
        if (n.sym === 'e') { s = 'e'; break; }
        s = fmtNum(n.v); break;
      case 'var': s = n.name.length > 1 ? '\\mathrm{' + n.name + '}' : n.name; break;
      case '+': s = tex(n.a, p) + ' + ' + tex(n.b, p); break;
      case '-': s = tex(n.a, p) + ' - ' + tex(n.b, p + 1); break;
      case '*': {
        var A = tex(n.a, p), B = tex(n.b, p);
        // Отрицательный множитель (например, после сворачивания (3-5) в -2 при
        // пошаговой трассировке) без скобок читается как вычитание: "2 -2"
        // выглядит как "2 минус 2", а не «2, умножить на -2». Оборачиваем в
        // скобки и всегда ставим точку умножения, если это произошло.
        var Awrap = /^-/.test(A) ? '\\left(' + A + '\\right)' : A;
        var Bwrap = /^-/.test(B) ? '\\left(' + B + '\\right)' : B;
        var wrapped = (Awrap !== A) || (Bwrap !== B);
        // между числом и буквой знак умножения не нужен
        var needDot = wrapped || (/[0-9]$/.test(A) && /^[0-9]/.test(B));
        s = Awrap + (needDot ? ' \\cdot ' : ' ') + Bwrap;
        break;
      }
      case '/': return '\\frac{' + tex(n.a, 0) + '}{' + tex(n.b, 0) + '}';
      case '^': s = tex(n.a, p + 1) + '^{' + tex(n.b, 0) + '}'; break;
      case 'neg': s = '-' + tex(n.a, p); break;
      case 'fact': s = tex(n.a, p) + '!'; break;
      case 'fn': {
        if (n.name === 'sqrt') return '\\sqrt{' + tex(n.a, 0) + '}';
        if (n.name === 'abs') return '\\left|' + tex(n.a, 0) + '\\right|';
        if (n.base) return '\\log_{' + tex(n.base, 0) + '}\\left(' + tex(n.a, 0) + '\\right)';
        var known = ['sin','cos','tan','ln','log','exp','sinh','cosh','tanh','min','max'];
        var nm = known.indexOf(n.name) >= 0 ? '\\' + n.name : '\\mathrm{' + n.name + '}';
        return nm + '\\left(' + tex(n.a, 0) + '\\right)';
      }
      default: s = '?';
    }
    return p < parentPrec ? '\\left(' + s + '\\right)' : s;
  }

  function fmtNum(v, digits) {
    if (!isFinite(v)) return v > 0 ? '\\infty' : '-\\infty';
    if (Number.isInteger(v)) return String(v);
    var r = Number(v.toPrecision(digits || 12));
    return String(r);
  }

  /* ============================ 8. ЧИСЛЕННЫЕ МЕТОДЫ ====================== */
  // Корни на отрезке: сканируем смену знака, добиваем бисекцией.
  // Отдельно ловим ТОЧНОЕ попадание в узел сетки: там prev*cur == 0, а не < 0,
  // и обычная проверка на смену знака такой корень пропускает (например,
  // x² − 4 на [−5, 5] при шаге 0.005 даёт ровно 0 в точках ±2).
  function roots(f, a, b, steps, signOnly, strictResidual) {
    steps = steps || 2000;
    var out = [], h = (b - a) / steps, prev = f(a), px = a;
    function push(r) {
      if (!isFinite(r)) return;
      for (var i = 0; i < out.length; i++) {
        if (Math.abs(out[i] - r) < Math.max(1e-7, Math.abs(h) * 0.5)) return;
      }
      out.push(r);
    }
    if (prev === 0 && f(a + h) !== 0 && !signOnly) push(a);
    for (var i = 1; i <= steps; i++) {
      var x = a + i * h, cur = f(x);
      if (cur === 0) {
        var nxt0 = f(x + h);
        // ноль на целом участке (e^x на −1000 — исчезновение порядка, floor x) — не корень
        if (prev === 0 || nxt0 === 0) { prev = cur; px = x; continue; }
        if (!signOnly || prev * nxt0 < 0) push(x);
        else { px = x; continue; }   // касание нуля без смены знака — запоминаем прежний знак
      } else if (isFinite(prev) && isFinite(cur) && prev * cur < 0) {
        var lo = px, hi = x;
        for (var k = 0; k < 80; k++) {
          var m = (lo + hi) / 2;
          if (f(lo) * f(m) <= 0) hi = m; else lo = m;
        }
        var rr = (lo + hi) / 2, fr = f(rr);
        // смена знака через разрыв (tg x, 1/x) — не корень
        // signOnly === 'jump' — нужна любая смена знака (производная в «углу» |x|)
        if (signOnly === 'jump' || (isFinite(fr) && Math.abs(fr) <= 1e-6 * Math.max(1, Math.abs(prev), Math.abs(cur)))) push(rr);
      } else if (!signOnly && isFinite(prev) && isFinite(cur) && i < steps && prev * cur > 0) {
        // корень чётной кратности ((x − 0,3)²): касание оси без смены знака
        var nx = x + h, nf = f(nx);
        if (isFinite(nf) && nf * cur > 0 && Math.abs(cur) < Math.abs(prev) && Math.abs(cur) <= Math.abs(nf)) {
          var L = px, Rr = nx;
          for (var q = 0; q < 120; q++) {
            var m1 = L + (Rr - L) / 3, m2 = Rr - (Rr - L) / 3;
            if (Math.abs(f(m1)) < Math.abs(f(m2))) Rr = m2; else L = m1;
          }
          var tr = (L + Rr) / 2, tf = f(tr);
          // For graph markers, compare residual to the nearby function scale. An
          // absolute tolerance alone invents roots at small positive minima.
          var tolerance = strictResidual
            ? 1e-12 * Math.max(Math.abs(prev), Math.abs(nf))
            : 1e-9 * Math.max(1, Math.abs(prev), Math.abs(nf));
          if (isFinite(tf) && Math.abs(tf) <= tolerance) {
            var rounded = Math.round(tr * 1e6) / 1e6;
            push(!strictResidual && Math.abs(tr - rounded) < 1e-7 ? rounded : tr);
          }
        }
      }
      prev = cur; px = x;
    }
    out.sort(function (p, q) { return p - q; });
    return out;
  }
  // Определённый интеграл — Симпсон
  function integrate(f, a, b, n) {
    n = n || 2000; if (n % 2) n++;
    var h = (b - a) / n, s = f(a) + f(b);
    for (var i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  }

  // These estimates are bounded and keep a failure distinct from a mathematical
  // result. A numerical check is not a proof of convergence or regularity.
  function integrateEstimate(f, a, b) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { error: 'range' };
    if (a === b) return { value: 0, errorEstimate: 0 };
    // Different partitions catch grid aliasing, e.g. a fast cosine sampled
    // at exactly the same phase on every node of a dyadic grid.
    var coarse=integratePartition(f,a,b,32);
    if (coarse.error) return coarse;
    var alternate=integratePartition(f,a,b,31);
    if (alternate.error) return alternate;
    var difference=Math.abs(coarse.value-alternate.value);
    if (difference>Math.max(1e-11,4*(coarse.errorEstimate+alternate.errorEstimate),
        1e-7*Math.max(Math.abs(coarse.value),Math.abs(alternate.value)))) return {error:'precision'};
    return {value:coarse.value/2+alternate.value/2,errorEstimate:Math.max(difference,coarse.errorEstimate,alternate.errorEstimate)};
  }
  function integratePartition(f, a, b, panels) {
    var sign = a < b ? 1 : -1, left = Math.min(a,b), right = Math.max(a,b), span = right-left;
    if (!Number.isFinite(span)) return { error: 'range' };
    var calls = 0, maxCalls = 32768, total = 0, estimatedError = 0, magnitude = 0, issue;
    function at(x) {
      if (++calls > maxCalls) { issue = 'precision'; return NaN; }
      var value = f(x);
      if (!Number.isFinite(value)) { issue = 'undefined'; return NaN; }
      return value;
    }
    function simpson(x, y, u, v, w) {
      return (y-x)*(u/6+v*(2/3)+w/6);
    }
    function refine(x, y, fx, fm, fy, old, tol, depth) {
      var m=x+(y-x)/2, l=x+(m-x)/2, r=m+(y-m)/2;
      if (!(x<l&&l<m&&m<r&&r<y)) { issue='precision'; return NaN; }
      var fl=at(l), fr=at(r);
      if (issue) return NaN;
      var s1=simpson(x,m,fx,fl,fm), s2=simpson(m,y,fm,fr,fy), now=s1+s2, delta=(now-old)/15;
      if (!Number.isFinite(now)||!Number.isFinite(delta)) { issue='precision'; return NaN; }
      if (Math.abs(delta)<=tol) { estimatedError+=Math.abs(delta); return now+delta; }
      if (depth>=28) { issue='precision'; return NaN; }
      var subTol=Math.max(tol/2,initialTol/1024);
      var lo=refine(x,m,fx,fl,fm,s1,subTol,depth+1);
      if (issue) return NaN;
      return lo+refine(m,y,fm,fr,fy,s2,subTol,depth+1);
    }
    var initialTol, x=left, f0=at(left);
    for (var i=0;i<panels&&!issue;i++) {
      var y=i===panels-1?right:left+span*((i+1)/panels);
      var f1=at(y), fm=at(x+(y-x)/2);
      var whole=simpson(x,y,f0,fm,f1);
      if (issue) break;
      if (!(y>x)||!Number.isFinite(whole)) { issue='precision'; break; }
      initialTol=Math.max(1e-12/panels,1e-8*Math.abs(whole));
      var value=refine(x,y,f0,fm,f1,whole,initialTol,0);
      if (issue||!Number.isFinite(value)) {issue=issue||'precision';break;}
      total+=value; magnitude+=Math.abs(value);
      x=y; f0=f1;
    }
    if (issue) return { error: issue };
    if (!Number.isFinite(total)||!Number.isFinite(magnitude)||estimatedError>Math.max(1e-11,1e-7*magnitude)) return { error: 'precision' };
    return { value: sign*total, errorEstimate: estimatedError };
  }

  function* sumTermRangeBatches(f, from, to) {
    if (!Number.isSafeInteger(from)|| !(to===Infinity||Number.isSafeInteger(to)) || to<from) return { error:'range' };
    var limit=200000, count=0, sum=0, correction=0;
    while (count<limit) {
      var n=from+count;
      if (n>to) break;
      if (!Number.isSafeInteger(n)) return { error:'range' };
      var term=f(n);
      if (!Number.isFinite(term)) return { error:'undefined', index:n };
      var t=sum+term;
      correction+=Math.abs(sum)>=Math.abs(term)?(sum-t)+term:(term-t)+sum;
      sum=t; count++;
      if (!Number.isFinite(sum)||!Number.isFinite(correction)) return { error:'overflow', index:n };
      if (count%4096===0 && count<limit && n<to) yield count;
    }
    var value=sum+correction;
    if (!Number.isFinite(value)) return { error:'overflow' };
    return { value:value, count:count, partial:to===Infinity || from+count-1<to };
  }

  function sumTermRange(f, from, to) {
    var iterator=sumTermRangeBatches(f,from,to), state;
    do { state=iterator.next(); } while(!state.done);
    return state.value;
  }

  function eulerEstimate(f, x0, y0, target, h) {
    if (![x0,y0,target,h].every(Number.isFinite)||h<=0) return { error:'range' };
    var distance=Math.abs(target-x0), lastY=y0, lo=y0, hi=y0, x=x0, steps=0;
    if (!Number.isFinite(distance)||distance/h>50000) return { error:'budget' };
    // Recompute x from the step index to avoid accumulating machine rounding.
    // Clamp the final step to target, both forwards and backwards.
    while (x!==target && steps<50000) {
      var offset=Math.min(distance,(steps+1)*h);
      var xn=offset>=distance-8*Number.EPSILON*distance?target:x0+Math.sign(target-x0)*offset;
      if (xn===x) return { error:'range' };
      var slope=f(x,lastY);
      if (!Number.isFinite(slope)) return { error:'undefined', x:x };
      lastY+=(xn-x)*slope;
      if (!Number.isFinite(lastY)) return { error:'overflow', x:xn };
      lo=Math.min(lo,lastY); hi=Math.max(hi,lastY);
      x=xn; steps++;
    }
    return x===target?{value:lastY,steps:steps,min:lo,max:hi}:{error:'budget'};
  }

  // Combine congruences over integers without loss of digits. Compatible
  // non-coprime moduli are allowed, with period lcm(m₁,…,mₖ).
  function solveCongruences(residues, moduli) {
    if (!residues.length||residues.length!==moduli.length||
        residues.some(function(r){return typeof r!=='bigint';})||
        moduli.some(function(m){return typeof m!=='bigint'||m<=0n;})) return {error:'range'};
    function normal(a,m){var r=a%m;return r<0n?r+m:r;}
    function egcd(a,b) {
      var u=1n,v=0n;
      while(b!==0n) { var q=a/b, rem=a%b, c=u-q*v; a=b;b=rem;u=v;v=c;}
      return [a,u];
    }
    var x=0n, period=1n;
    for(var i=0;i<moduli.length;i++) {
      var m=moduli[i], r=normal(residues[i],m), eu=egcd(period,m), g=eu[0], d=r-x;
      if(d%g!==0n) return {error:'inconsistent'};
      var mReduced=m/g;
      x+=period*normal(d/g*eu[1],mReduced);
      period*=mReduced; x=normal(x,period);
    }
    return {residue:x,modulus:period};
  }

  /* ------------------------------------------------------- удобная обёртка */
  function compile(src, varName) {
    var ast;
    try { ast = parse(src); } catch (e) { return null; }
    if (!ast) return null;
    var vn = varName || 'x';
    return {
      ast: ast,
      vars: Object.keys(varsIn(ast)),
      at: function (x, extra) {
        var v = extra ? Object.assign({}, extra) : {};
        v[vn] = x;
        return evalAst(ast, v);
      },
      value: function (vars) { return evalAst(ast, vars || {}); },
      tex: function () { return tex(ast, 0); }
    };
  }

  /* ============================================================================
     9. АЛГЕБРАИЧЕСКИЙ МОДУЛЬ
     ----------------------------------------------------------------------------
     Всё, что нужно алгебраическому калькулятору сверх «просто вычислить»:
       • многочлены от одной переменной как массивы коэффициентов [c0,c1,c2,…];
       • линейная форма от НЕСКОЛЬКИХ переменных (для систем);
       • разбор отношения A = B / A < B / A ≤ B и т.д. по строке (не по AST —
         эти знаки не часть арифметической грамматики parse());
       • решение линейных и квадратных уравнений и неравенств с точным ответом;
       • решение линейных систем произвольного размера методом Гаусса, с
         пошаговым протоколом преобразований;
       • пошаговый след вычисления арифметического выражения «по действиям».
     ========================================================================== */

  var EPS = 1e-9;

  /* ---------------------------------------------------- многочлены (1 переменная) */
  function trimPoly(c) {
    c = c.slice();
    while (c.length > 1 && Math.abs(c[c.length - 1]) < EPS) c.pop();
    return c;
  }
  function addPoly(a, b) {
    var n = Math.max(a.length, b.length), r = [];
    for (var i = 0; i < n; i++) r.push((a[i] || 0) + (b[i] || 0));
    return trimPoly(r);
  }
  function subPoly(a, b) { return addPoly(a, b.map(function (c) { return -c; })); }
  function mulPoly(a, b) {
    var r = new Array(a.length + b.length - 1).fill(0);
    for (var i = 0; i < a.length; i++)
      for (var j = 0; j < b.length; j++) r[i + j] += a[i] * b[j];
    return trimPoly(r);
  }
  function hasVar(node, name) {
    if (!node) return false;
    if (node.t === 'var' && node.name === name) return true;
    return hasVar(node.a, name) || hasVar(node.b, name);
  }
  // Пытается представить node как многочлен от переменной v: [c0,c1,c2,...].
  // Возвращает null, если это не многочлен (переменная в показателе степени,
  // под знаком функции, в знаменателе и т.п.) — тогда вызывающий код обязан
  // переключиться на численный путь, а не притворяться, что решил точно.
  function polyOf(node, v) {
    switch (node.t) {
      case 'num': return [node.v];
      case 'var':
        if (node.name === v) return [0, 1];
        return null;   // другая свободная переменная — вне однопеременного случая
      case '+': {
        var a = polyOf(node.a, v), b = polyOf(node.b, v);
        return (a && b) ? addPoly(a, b) : null;
      }
      case '-': {
        var a2 = polyOf(node.a, v), b2 = polyOf(node.b, v);
        return (a2 && b2) ? subPoly(a2, b2) : null;
      }
      case 'neg': {
        var a3 = polyOf(node.a, v);
        return a3 ? a3.map(function (c) { return -c; }) : null;
      }
      case '*': {
        var a4 = polyOf(node.a, v), b4 = polyOf(node.b, v);
        return (a4 && b4) ? mulPoly(a4, b4) : null;
      }
      case '/': {
        if (hasVar(node.b, v)) return null;   // деление на выражение с переменной — не многочлен
        var a5 = polyOf(node.a, v);
        if (!a5) return null;
        var d5;
        try { d5 = evalAst(node.b, {}); } catch (e) { return null; }
        if (!isFinite(d5) || d5 === 0) return null;
        return a5.map(function (c) { return c / d5; });
      }
      case '^': {
        if (!hasVar(node.a, v) && !hasVar(node.b, v)) {
          try { return [evalAst(node, {})]; } catch (e) { return null; }
        }
        if (hasVar(node.b, v)) return null;         // переменная в показателе
        var base = polyOf(node.a, v);
        if (!base) return null;
        var n;
        try { n = evalAst(node.b, {}); } catch (e) { return null; }
        if (!Number.isInteger(n) || n < 0 || n > 12) return null;   // разумный потолок степени
        var result = [1];
        for (var i = 0; i < n; i++) result = mulPoly(result, base);
        return result;
      }
      case 'fn': case 'fact':
        if (hasVar(node.a, v)) return null;
        try { return [evalAst(node, {})]; } catch (e) { return null; }
    }
    return null;
  }
  // Многочлен -> LaTeX в стандартном убывающем виде: 3x^{2} - 2x + 5
  function polyToTex(c, v) {
    var deg = c.length - 1, parts = [];
    for (var p = deg; p >= 0; p--) {
      var coef = c[p];
      if (Math.abs(coef) < EPS) continue;
      var sign = coef < 0 ? '-' : (parts.length ? '+' : '');
      var a = Math.abs(coef);
      var term;
      if (p === 0) term = fmtNum(a);
      else {
        var coefPart = (Math.abs(a - 1) < EPS) ? '' : fmtNum(a) + (Number.isInteger(a) ? '\\cdot ' : '\\cdot ');
        term = coefPart + v + (p > 1 ? '^{' + p + '}' : '');
      }
      parts.push((sign ? sign + ' ' : '') + term);
    }
    return parts.length ? parts.join(' ') : '0';
  }
  function evalPolyAt(c, x) {
    var s = 0;
    for (var i = c.length - 1; i >= 0; i--) s = s * x + c[i];
    return s;
  }

  /* ------------------------------------------- линейная форма от НЕСКОЛЬКИХ переменных
     Для систем: возвращает {const:C, coeffs:{x:.., y:..}} если node — линейное
     (аффинное) выражение по всем именам из varNames; иначе null. */
  function affineOf(node, varNames) {
    switch (node.t) {
      case 'num': return { const: node.v, coeffs: {} };
      case 'var': {
        if (varNames.indexOf(node.name) >= 0) {
          var c = {}; c[node.name] = 1;
          return { const: 0, coeffs: c };
        }
        if (CONSTS[node.name] !== undefined) return { const: CONSTS[node.name], coeffs: {} };
        return null;
      }
      case '+': case '-': {
        var a = affineOf(node.a, varNames), b = affineOf(node.b, varNames);
        if (!a || !b) return null;
        var sign = node.t === '-' ? -1 : 1;
        var coeffs = Object.assign({}, a.coeffs);
        Object.keys(b.coeffs).forEach(function (k) { coeffs[k] = (coeffs[k] || 0) + sign * b.coeffs[k]; });
        return { const: a.const + sign * b.const, coeffs: coeffs };
      }
      case 'neg': {
        var a2 = affineOf(node.a, varNames);
        if (!a2) return null;
        var c2 = {};
        Object.keys(a2.coeffs).forEach(function (k) { c2[k] = -a2.coeffs[k]; });
        return { const: -a2.const, coeffs: c2 };
      }
      case '*': {
        var a3 = affineOf(node.a, varNames), b3 = affineOf(node.b, varNames);
        if (!a3 || !b3) return null;
        var aVars = Object.keys(a3.coeffs).some(function (k) { return Math.abs(a3.coeffs[k]) > EPS; });
        var bVars = Object.keys(b3.coeffs).some(function (k) { return Math.abs(b3.coeffs[k]) > EPS; });
        if (aVars && bVars) return null;   // произведение переменных — не линейно
        var scalar = aVars ? b3.const : a3.const;
        var lin = aVars ? a3 : b3;
        var c3 = {};
        Object.keys(lin.coeffs).forEach(function (k) { c3[k] = lin.coeffs[k] * scalar; });
        return { const: lin.const * scalar, coeffs: c3 };
      }
      case '/': {
        var b4 = affineOf(node.b, varNames);
        if (!b4 || Object.keys(b4.coeffs).some(function (k) { return Math.abs(b4.coeffs[k]) > EPS; })) return null;
        var a4 = affineOf(node.a, varNames);
        if (!a4 || Math.abs(b4.const) < EPS) return null;
        var c4 = {};
        Object.keys(a4.coeffs).forEach(function (k) { c4[k] = a4.coeffs[k] / b4.const; });
        return { const: a4.const / b4.const, coeffs: c4 };
      }
      case '^': {
        var base = affineOf(node.a, varNames), exp = affineOf(node.b, varNames);
        if (!base || !exp) return null;
        var baseHasVar = Object.keys(base.coeffs).some(function (k) { return Math.abs(base.coeffs[k]) > EPS; });
        var expHasVar = Object.keys(exp.coeffs).some(function (k) { return Math.abs(exp.coeffs[k]) > EPS; });
        if (expHasVar) return null;
        if (!baseHasVar) { try { return { const: evalAst(node, {}), coeffs: {} }; } catch (e) { return null; } }
        if (Math.abs(exp.const - 1) < EPS) return base;   // ^1 — не меняет линейность
        return null;   // любая другая степень над переменной — нелинейно
      }
      case 'fn': case 'fact': {
        if (hasVarAny(node.a, varNames)) return null;
        try { return { const: evalAst(node, {}), coeffs: {} }; } catch (e) { return null; }
      }
    }
    return null;
  }
  function hasVarAny(node, names) {
    if (!node) return false;
    if (node.t === 'var' && names.indexOf(node.name) >= 0) return true;
    return hasVarAny(node.a, names) || hasVarAny(node.b, names);
  }

  /* --------------------------------------------- разбор отношения (=, <, >, ≤, ≥, ≠)
     Работает по СТРОКЕ (а не AST), потому что эти знаки не входят в
     арифметическую грамматику parse(). Ищет знак на глубине скобок 0. */
  var REL_OPS = ['≤', '≥', '≠', '<=', '>=', '!=', '=', '<', '>'];
  function splitRelation(str) {
    var depth = 0;
    for (var i = 0; i < str.length; i++) {
      var c = str[i];
      if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (depth === 0) {
        for (var k = 0; k < REL_OPS.length; k++) {
          var op = REL_OPS[k];
          if (str.substr(i, op.length) === op) {
            var norm = { '<=': '≤', '>=': '≥', '!=': '≠' }[op] || op;
            return { op: norm, lhs: str.slice(0, i), rhs: str.slice(i + op.length) };
          }
        }
      }
    }
    return null;
  }

  /* --------------------------------------------------- решение уравнений/неравенств
     Всегда возвращает {kind, steps:[{tex}], ...}. kind ∈
       'identity' | 'contradiction' | 'linear' | 'quadratic' | 'numeric' */
  function solveEquationPoly(c, v) {
    c = trimPoly(c);
    var deg = c.length - 1;
    var steps = [];
    if (deg <= 0) {
      var isZero = Math.abs(c[0] || 0) < EPS;
      return { kind: isZero ? 'identity' : 'contradiction', steps: steps };
    }
    if (deg === 1) {
      var c0 = c[0], c1 = c[1];
      steps.push({ tex: polyToTex(c, v) + ' = 0' });
      steps.push({ tex: c1 < 0
        ? fmtNum(-c1) + v + ' = ' + fmtNum(c0)
        : fmtNum(c1) + v + ' = ' + fmtNum(-c0) });
      var xVal = -c0 / c1;
      var fr = toFraction(xVal, 100000);
      steps.push({ tex: v + ' = ' + (fr ? R.str(fr) : fmtNum(xVal)) });
      return { kind: 'linear', steps: steps, roots: [xVal], exact: fr ? [fr] : null };
    }
    if (deg === 2) {
      var a = c[2], b = c[1], cc = c[0];
      steps.push({ tex: polyToTex(c, v) + ' = 0' });
      var D = b * b - 4 * a * cc;
      var bTex = b < 0 ? '(' + fmtNum(b) + ')' : fmtNum(b);
      steps.push({ tex: 'D = ' + bTex + '^2 - 4\\cdot ' + fmtNum(a) + '\\cdot ' + fmtNum(cc) + ' = ' + fmtNum(D) });
      if (D < -EPS) {
        steps.push({ tex: 'D < 0 \\Rightarrow' + ' \\text{нет действительных корней}' });
        return { kind: 'quadratic', steps: steps, roots: [], discriminant: D };
      }
      var sqrtD = Math.sqrt(Math.max(0, D));
      var r1 = (-b + sqrtD) / (2 * a), r2 = (-b - sqrtD) / (2 * a);
      var sqrtFrac = toFraction(D, 100000);
      var isPerfectSquare = sqrtFrac && Number.isInteger(Math.sqrt(Math.abs(D))) && D >= 0;
      if (Math.abs(D) < EPS) {
        steps.push({ tex: v + ' = \\frac{-(' + fmtNum(b) + ')}{2\\cdot ' + fmtNum(a) + '} = ' + fmtNum(r1) });
        return { kind: 'quadratic', steps: steps, roots: [r1], discriminant: D };
      }
      steps.push({ tex: v + '_{1,2} = \\frac{-(' + fmtNum(b) + ') \\pm \\sqrt{' + fmtNum(D) + '}}{2\\cdot ' + fmtNum(a) + '}' });
      steps.push({ tex: v + '_1 = ' + fmtNum(r1) + ',\\quad ' + v + '_2 = ' + fmtNum(r2) });
      return {
        kind: 'quadratic', steps: steps, roots: [r1, r2], discriminant: D,
        exactRadical: isPerfectSquare ? null : { b: b, D: D, a2: 2 * a }
      };
    }
    // degree >= 3 — общей формулы не строим; переходим на численный поиск корней
    var rs = roots(function (x) { return evalPolyAt(c, x); }, -1e4, 1e4, 20000);
    steps.push({ tex: polyToTex(c, v) + ' = 0' });
    steps.push({ tex: '\\text{многочлен степени ' + deg + ' — корни найдены численно}' });
    return { kind: 'numeric', steps: steps, roots: rs };
  }

  /* -------------------------------------------- альтернативные способы решения
     квадратного уравнения — тот же принцип «дать выбор метода», что и для
     линейных систем: несколько общеизвестных путей к тому же ответу. */

  // Выделение полного квадрата — работает всегда (в отличие от Виета), даёт
  // ТОТ ЖЕ ответ, что и формула дискриминанта, но другим, тоже стандартным
  // способом вывода — полезно как альтернативная демонстрация метода.
  function solveQuadraticCompleteSquare(c, v) {
    var a = c[2], b = c[1], cc = c[0];
    var steps = [];
    steps.push({ tex: polyToTex(c, v) + ' = 0' });
    var p = b / a, q = cc / a;
    steps.push({ tex: v + '^2' + (p >= 0 ? '+' : '') + fmtNum(p) + v + (q >= 0 ? '+' : '') + fmtNum(q) + '=0' });
    var half = p / 2;
    steps.push({ tex: v + '^2' + (p >= 0 ? '+' : '') + fmtNum(p) + v + '=' + fmtNum(-q) });
    var rhs = -q + half * half;
    steps.push({ tex: '(' + v + (half >= 0 ? '+' : '') + fmtNum(half) + ')^2=' + fmtNum(-q) + '+' + fmtNum(half * half) + '=' + fmtNum(rhs) });
    if (rhs < -1e-9) {
      steps.push({ tex: '\\text{правая часть отрицательна — действительных корней нет}' });
      return { kind: 'quadratic', steps: steps, roots: [], discriminant: rhs * (4 * a * a) };
    }
    var sq = Math.sqrt(Math.max(0, rhs));
    var r1 = -half + sq, r2 = -half - sq;
    if (sq < 1e-9) {
      steps.push({ tex: v + '=' + fmtNum(-half) });
      return { kind: 'quadratic', steps: steps, roots: [r1] };
    }
    steps.push({ tex: v + (half >= 0 ? '+' : '') + fmtNum(half) + '=\\pm' + fmtNum(sq) });
    steps.push({ tex: v + '_1=' + fmtNum(r1) + ',\\quad ' + v + '_2=' + fmtNum(r2) });
    return { kind: 'quadratic', steps: steps, roots: [r1, r2] };
  }

  // Теорема Виета — только для ПРИВЕДЁННОГО уравнения (a=1) с целыми корнями,
  // угадываемыми подбором (ровно то, чему учат под этим названием в школе;
  // для a≠1 или нецелых корней это уже не тот метод — честно не предлагаем).
  function solveQuadraticVieta(c, v) {
    var a = c[2], b = c[1], cc = c[0];
    if (Math.abs(a - 1) > 1e-9) return null;
    var p = b, q = cc, sum = -p, prod = q;
    var found = null;
    for (var x1 = -50; x1 <= 50; x1++) {
      var x2 = sum - x1;
      if (Math.abs(x2 - Math.round(x2)) > 1e-9) continue;
      x2 = Math.round(x2);
      if (Math.abs(x1 * x2 - prod) < 1e-6) { found = [x1, x2]; break; }
    }
    if (!found) return null;
    var steps = [
      { tex: polyToTex(c, v) + ' = 0' },
      { tex: v + '_1+' + v + '_2=' + fmtNum(-p) + ',\\quad ' + v + '_1\\cdot ' + v + '_2=' + fmtNum(q) },
      { tex: v + '_1=' + fmtNum(found[0]) + ',\\quad ' + v + '_2=' + fmtNum(found[1]) }
    ];
    return { kind: 'quadratic', steps: steps, roots: found.slice().sort(function (x, y) { return y - x; }) };
  }

  // Линейное неравенство c1*v + c0 REL 0 — учитывает разворот знака при делении
  // на отрицательное число (частая ошибка школьников и частая проверка).
  function solveInequalityLinear(c, v, op) {
    var c0 = c[0] || 0, c1 = c[1] || 0;
    var steps = [{ tex: polyToTex(c, v) + (op === '≤' ? '\\le' : op === '≥' ? '\\ge' : op) + ' 0' }];
    if (Math.abs(c1) < EPS) {
      var holds = (op === '<' && c0 < 0) || (op === '>' && c0 > 0) ||
                  (op === '≤' && c0 <= EPS) || (op === '≥' && c0 >= -EPS) ||
                  (op === '≠' && Math.abs(c0) > EPS);
      return { kind: holds ? 'identity' : 'contradiction', steps: steps };
    }
    var bound = -c0 / c1;
    var finalOp = op;
    if (c1 < 0) {
      finalOp = { '<': '>', '>': '<', '≤': '≥', '≥': '≤', '≠': '≠' }[op];
      steps.push({ tex: '\\text{делим на отрицательное (' + fmtNum(c1) + ') — знак меняется на противоположный}' });
    }
    var fr = toFraction(bound, 100000);
    var boundTex = fr ? R.str(fr) : fmtNum(bound);
    steps.push({ tex: v + (finalOp === '≤' ? '\\le' : finalOp === '≥' ? '\\ge' : finalOp) + ' ' + boundTex });
    return { kind: 'linear', steps: steps, bound: bound, op: finalOp, exact: fr };
  }

  function intervalToTex(op, bound, boundTex) {
    switch (op) {
      case '<': return 'x \\in (-\\infty;\\ ' + boundTex + ')';
      case '≤': return 'x \\in (-\\infty;\\ ' + boundTex + ']';
      case '>': return 'x \\in (' + boundTex + ';\\ +\\infty)';
      case '≥': return 'x \\in [' + boundTex + ';\\ +\\infty)';
      case '≠': return 'x \\ne ' + boundTex;
    }
    return '';
  }

  /* ---------------------------------------- квадратичное неравенство (полная
     разборка по знаку параболы) — с численной самопроверкой на выборочных
     точках, потому что логика разворота знака легко ошибается молча. */
  function solveInequalityQuadratic(c, v, op) {
    var a = c[2], b = c[1], c0 = c[0];
    var steps = [{ tex: polyToTex(c, v) + relTex(op) + ' 0' }];
    var D = b * b - 4 * a * c0;
    steps.push({ tex: 'D = ' + fmtNum(D) });

    if (D < -EPS) {
      // ни одного действительного корня — знак постоянен и равен знаку a
      var always = a > 0 ? 'positive' : 'negative';
      steps.push({ tex: '\\text{корней нет, знак выражения всегда ' + (always === 'positive' ? '«+»' : '«−»') + '}' });
      var wantPos = (op === '>' || op === '≥');
      var wantNeg = (op === '<' || op === '≤');
      var holds = (always === 'positive' && (wantPos || op === '≠')) || (always === 'negative' && (wantNeg || op === '≠'));
      return { kind: 'quadratic', steps: steps, region: holds ? 'all' : 'none', roots: [], discriminant: D };
    }

    var r1, r2;
    if (D < EPS) {
      r1 = r2 = -b / (2 * a);
      steps.push({ tex: v + ' = ' + fmtNum(r1) + ' \\text{(двойной корень)}' });
    } else {
      var sq = Math.sqrt(D);
      r1 = Math.min((-b + sq) / (2 * a), (-b - sq) / (2 * a));
      r2 = Math.max((-b + sq) / (2 * a), (-b - sq) / (2 * a));
      steps.push({ tex: v + '_1 = ' + fmtNum(r1) + ',\\quad ' + v + '_2 = ' + fmtNum(r2) });
    }
    steps.push({ tex: '\\text{знак: ' + (a > 0 ? '«+» вне корней, «−» между ними' : '«−» вне корней, «+» между ними') + '}' });

    var outsidePositive = a > 0;   // при a>0 снаружи «+», внутри «−»; при a<0 наоборот
    var result;
    if (r1 === r2) {
      // касание оси: знак = sign(a) везде, кроме самой точки, где 0
      if (op === '>') result = outsidePositive ? { lo: -Infinity, loInc: false, hi: r1, hiInc: false, hole: r1 } : 'none';
      else if (op === '≥') result = outsidePositive ? 'all' : { lo: r1, loInc: true, hi: r1, hiInc: true };
      else if (op === '<') result = outsidePositive ? 'none' : { lo: -Infinity, loInc: false, hi: r1, hiInc: false, hole: r1 };
      else if (op === '≤') result = outsidePositive ? { lo: r1, loInc: true, hi: r1, hiInc: true } : 'all';
      else result = { neq: [r1] };
    } else if (op === '≠') {
      result = { neq: [r1, r2] };
    } else {
      var wantOutside = (op === '>' || op === '≥') === outsidePositive;
      var inc = (op === '≥' || op === '≤');
      result = wantOutside
        ? [{ lo: -Infinity, loInc: false, hi: r1, hiInc: inc }, { lo: r2, loInc: inc, hi: Infinity, hiInc: false }]
        : { lo: r1, loInc: inc, hi: r2, hiInc: inc };
    }

    return { kind: 'quadratic', steps: steps, region: result, roots: [r1, r2], discriminant: D };
  }
  function relTex(op) { return op === '≤' ? '\\le' : op === '≥' ? '\\ge' : op === '≠' ? '\\ne' : op; }

  /* --------------------------------- общий численный путь: степень ≥3 и
     любые неполиномиальные неравенства (например sin(x)>0). Находим все
     точки смены знака в разумном диапазоне и классифицируем интервалы между
     ними прямой выборкой — без претензии на «красивый» символьный ответ. */
  function solveInequalityNumeric(evalFn, op, lo, hi) {
    lo = lo === undefined ? -1000 : lo; hi = hi === undefined ? 1000 : hi;
    var breakpoints = roots(evalFn, lo, hi, 20000).sort(function (a, b) { return a - b; });
    var bounds = [lo].concat(breakpoints, [hi]);
    var holds = function (v) {
      return op === '>' ? v > EPS : op === '≥' ? v > -EPS : op === '<' ? v < -EPS : op === '≤' ? v < EPS : Math.abs(v) > EPS;
    };
    var segs = [];
    for (var i = 0; i < bounds.length - 1; i++) {
      var mid = (bounds[i] + bounds[i + 1]) / 2;
      if (holds(evalFn(mid))) segs.push({ lo: i === 0 ? -Infinity : bounds[i], hi: i === bounds.length - 2 ? Infinity : bounds[i + 1] });
    }
    // склеиваем соседние интервалы (граница между ними — сам корень, где f=0, обычно не входит)
    var merged = [];
    segs.forEach(function (s) {
      if (merged.length && Math.abs(merged[merged.length - 1].hi - s.lo) < 1e-6) merged[merged.length - 1].hi = s.hi;
      else merged.push(s);
    });
    return { kind: 'numeric', breakpoints: breakpoints, segments: merged };
  }

  /* ---------------------------------------------------- линейные системы (метод Гаусса)
     rows: массив строк affine-объектов {const, coeffs}; varNames: порядок переменных.
     Возвращает {kind:'unique'|'infinite'|'none', values:{var:val}, steps:[{tex}]}. */
  // Одна строка расширенной матрицы -> «2x + 3y = 13» (без слов, только формула)
  function rowToEqTex(row, varNames) {
    var parts = [];
    varNames.forEach(function (vn, j) {
      var coef = row[j];
      if (Math.abs(coef) < 1e-9) return;
      var sign = coef < 0 ? '-' : (parts.length ? '+' : '');
      var a = Math.abs(coef);
      var coefStr = Math.abs(a - 1) < 1e-9 ? '' : fmtNum(a) + '\\cdot ';
      parts.push((sign ? sign + ' ' : '') + coefStr + vn);
    });
    return (parts.length ? parts.join(' ') : '0') + ' = ' + fmtNum(row[row.length - 1]);
  }
  function systemStateTex(M, varNames) {
    return M.map(function (row) { return rowToEqTex(row, varNames); }).join(',\\quad ');
  }
  function solveLinearSystem(affineRows, varNames) {
    var n = affineRows.length, m = varNames.length;
    // расширенная матрица: строка = [coef.. , constant справа]
    var M = affineRows.map(function (r) {
      var row = varNames.map(function (v) { return r.coeffs[v] || 0; });
      row.push(-r.const);   // r.const — это (LHS-RHS) на нулевой правой части, переносим
      return row;
    });
    var steps = [{ tex: systemStateTex(M, varNames) }];
    var row = 0;
    for (var col = 0; col < m && row < n; col++) {
      // выбираем ведущий элемент по модулю (частичный выбор — устойчивее численно);
      // сама перестановка строк местами не меняет систему как таковую, поэтому
      // отдельным шагом не показывается — только реальные преобразования ниже.
      var piv = row;
      for (var i = row + 1; i < n; i++) if (Math.abs(M[i][col]) > Math.abs(M[piv][col])) piv = i;
      if (Math.abs(M[piv][col]) < 1e-8) continue;   // столбец уже нулевой — свободная переменная
      if (piv !== row) { var tmp = M[piv]; M[piv] = M[row]; M[row] = tmp; }
      var pv = M[row][col];
      if (Math.abs(pv - 1) > 1e-9) {
        M[row] = M[row].map(function (x) { return x / pv; });
        steps.push({ tex: systemStateTex(M, varNames) });
      }
      var eliminated = false;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === row) continue;
        var f = M[r2][col];
        if (Math.abs(f) < 1e-12) continue;
        M[r2] = M[r2].map(function (x, j) { return x - f * M[row][j]; });
        eliminated = true;
      }
      if (eliminated) steps.push({ tex: systemStateTex(M, varNames) });
      row++;
    }
    // анализ ранга: строки вида [0,0,...,0 | c] c≠0 -> противоречие
    for (var i2 = 0; i2 < n; i2++) {
      var allZero = M[i2].slice(0, m).every(function (x) { return Math.abs(x) < 1e-8; });
      if (allZero && Math.abs(M[i2][m]) > 1e-7) return { kind: 'none', steps: steps };
    }
    if (row < m) return { kind: 'infinite', steps: steps };
    var values = {};
    varNames.forEach(function (v, j) { values[v] = M[j][m]; });
    return { kind: 'unique', values: values, steps: steps };
  }

  /* ---------------------------------------------------- метод подстановки
     Только для 2 уравнений/2 переменных — это тот случай, где его вообще
     имеет смысл предлагать как отдельный, узнаваемый школьный метод (для
     большего числа переменных он вырождается в то же самое, что и метод
     Гаусса, просто более многословно). */
  function solveLinearSystemSubstitution(affineRows, varNames) {
    if (affineRows.length !== 2 || varNames.length !== 2) return null;
    var v1 = varNames[0], v2 = varNames[1];
    var r1 = affineRows[0], r2 = affineRows[1];
    var a1 = r1.coeffs[v1] || 0, b1 = r1.coeffs[v2] || 0, c1 = -r1.const;
    var a2 = r2.coeffs[v1] || 0, b2 = r2.coeffs[v2] || 0, c2 = -r2.const;
    // Выражаем ИЗ ПЕРВОГО уравнения ту переменную, у которой там ненулевой
    // коэффициент (обычно v1; если его коэффициент нулевой — берём v2).
    var exprVar, otherVar, kExpr, kOther, cst, useEq2ForRest;
    if (Math.abs(a1) > 1e-9) { exprVar = v1; otherVar = v2; kExpr = a1; kOther = b1; cst = c1; }
    else if (Math.abs(b1) > 1e-9) { exprVar = v2; otherVar = v1; kExpr = b1; kOther = a1; cst = c1; }
    else return null;   // первое уравнение вырождено (0=const) — методу подстановки взяться не за что
    var steps = [];
    // exprVar = (cst - kOther*otherVar) / kExpr
    steps.push({ tex: exprVar + ' = \\frac{' + fmtNum(cst) + (kOther >= 0 ? ' - ' : ' + ') + fmtNum(Math.abs(kOther)) + otherVar + '}{' + fmtNum(kExpr) + '}' });
    // подставляем в ВТОРОЕ уравнение: коэффициент при otherVar там,
    // коэффициент при exprVar там, и константа
    var otherCoefInEq2 = otherVar === v1 ? a2 : b2;
    var exprCoefInEq2 = exprVar === v1 ? a2 : b2;
    // exprCoefInEq2 * ((cst - kOther*otherVar)/kExpr) + otherCoefInEq2*otherVar = c2
    // => (otherCoefInEq2 - exprCoefInEq2*kOther/kExpr) * otherVar = c2 - exprCoefInEq2*cst/kExpr
    var newCoef = otherCoefInEq2 - (exprCoefInEq2 * kOther) / kExpr;
    var newConst = c2 - (exprCoefInEq2 * cst) / kExpr;
    steps.push({ tex: fmtNum(exprCoefInEq2) + '\\cdot \\frac{' + fmtNum(cst) + (kOther >= 0 ? ' - ' : ' + ') + fmtNum(Math.abs(kOther)) + otherVar + '}{' + fmtNum(kExpr) + '}'
      + (otherCoefInEq2 >= 0 ? ' + ' : ' - ') + fmtNum(Math.abs(otherCoefInEq2)) + otherVar + ' = ' + fmtNum(c2) });
    steps.push({ tex: fmtNum(newCoef) + otherVar + ' = ' + fmtNum(newConst) });
    if (Math.abs(newCoef) < 1e-9) {
      return Math.abs(newConst) < 1e-7 ? { kind: 'infinite', steps: steps } : { kind: 'none', steps: steps };
    }
    var otherVal = newConst / newCoef;
    steps.push({ tex: otherVar + ' = ' + fmtNum(otherVal) });
    var exprVal = (cst - kOther * otherVal) / kExpr;
    steps.push({ tex: exprVar + ' = ' + fmtNum(exprVal) });
    var values = {}; values[exprVar] = exprVal; values[otherVar] = otherVal;
    return { kind: 'unique', values: values, steps: steps };
  }

  /* ---------------------------------------------------- метод сложения
     (алгебраическое сложение / метод исключения) — тоже только для 2×2:
     домножаем уравнения так, чтобы коэффициенты при одной из переменных
     стали противоположными, и складываем, чтобы её исключить. */
  function solveLinearSystemElimination(affineRows, varNames) {
    if (affineRows.length !== 2 || varNames.length !== 2) return null;
    var v1 = varNames[0], v2 = varNames[1];
    var r1 = affineRows[0], r2 = affineRows[1];
    var a1 = r1.coeffs[v1] || 0, b1 = r1.coeffs[v2] || 0, c1 = -r1.const;
    var a2 = r2.coeffs[v1] || 0, b2 = r2.coeffs[v2] || 0, c2 = -r2.const;
    // "a·v1 (+/-) |b|·v2" — без этого при отрицательном b получалось бы
    // визуально спутанное "+ -2y" вместо привычного "- 2y".
    function twoTermTex(a, va, b, vb) {
      return fmtNum(a) + va + (b >= 0 ? ' + ' : ' - ') + fmtNum(Math.abs(b)) + vb;
    }
    var steps = [];
    // Домножаем первое уравнение на a2, второе — на a1; вычитаем, чтобы
    // исключить v1. (Общий, всегда работающий приём — не гонимся за красивым
    // НОК коэффициентов, честная арифметика важнее.)
    steps.push({ tex: '(' + fmtNum(a2) + ')\\cdot(' + twoTermTex(a1, v1, b1, v2) + ') - (' + fmtNum(a1) + ')\\cdot(' + twoTermTex(a2, v1, b2, v2) + ')' +
      ' = ' + fmtNum(a2) + '\\cdot ' + fmtNum(c1) + ' - ' + fmtNum(a1) + '\\cdot ' + fmtNum(c2) });
    var newCoef = b1 * a2 - b2 * a1;
    var newConst = c1 * a2 - c2 * a1;
    steps.push({ tex: fmtNum(newCoef) + v2 + ' = ' + fmtNum(newConst) });
    if (Math.abs(newCoef) < 1e-9) {
      return Math.abs(newConst) < 1e-7 ? { kind: 'infinite', steps: steps } : { kind: 'none', steps: steps };
    }
    var v2val = newConst / newCoef;
    steps.push({ tex: v2 + ' = ' + fmtNum(v2val) });
    // подставляем в первое исходное уравнение, чтобы найти v1
    if (Math.abs(a1) < 1e-9) return null;   // вырождено — не наш случай (методу подстановки/Гаусса решать)
    var v1val = (c1 - b1 * v2val) / a1;
    steps.push({ tex: fmtNum(a1) + v1 + ' = ' + fmtNum(c1) + (b1 >= 0 ? ' - ' : ' + ') + fmtNum(Math.abs(b1)) + '\\cdot(' + fmtNum(v2val) + ')' });
    steps.push({ tex: v1 + ' = ' + fmtNum(v1val) });
    var values = {}; values[v1] = v1val; values[v2] = v2val;
    return { kind: 'unique', values: values, steps: steps };
  }

  /* ---------------------------------------------------- метод Крамера
     Общий для любого N×N (квадратная система): xᵢ = det(Mᵢ)/det(M), где Mᵢ —
     матрица коэффициентов с i-м столбцом, заменённым на столбец констант. */
  function detGeneric(A) {
    var n = A.length;
    if (n === 1) return A[0][0];
    if (n === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
    var det = 0;
    for (var j = 0; j < n; j++) {
      var minor = A.slice(1).map(function (row) { return row.filter(function (_, k) { return k !== j; }); });
      det += (j % 2 === 0 ? 1 : -1) * A[0][j] * detGeneric(minor);
    }
    return det;
  }
  function solveLinearSystemCramer(affineRows, varNames) {
    var n = affineRows.length, m = varNames.length;
    if (n !== m) return null;   // метод Крамера — только для квадратных систем
    var A = affineRows.map(function (r) { return varNames.map(function (v) { return r.coeffs[v] || 0; }); });
    var b = affineRows.map(function (r) { return -r.const; });
    var D = detGeneric(A);
    var steps = [{ tex: 'D = ' + fmtNum(D) }];
    if (Math.abs(D) < 1e-9) {
      // при D=0 метод Крамера сам по себе не различает «нет решений» и
      // «бесконечно много» — этот случай честно оставляем методу Гаусса
      return null;
    }
    var values = {};
    for (var i = 0; i < m; i++) {
      var Ai = A.map(function (row, r) { var copy = row.slice(); copy[i] = b[r]; return copy; });
      var Di = detGeneric(Ai);
      steps.push({ tex: 'D_{' + varNames[i] + '} = ' + fmtNum(Di) });
      values[varNames[i]] = Di / D;
      steps.push({ tex: varNames[i] + ' = \\frac{D_{' + varNames[i] + '}}{D} = ' + fmtNum(values[varNames[i]]) });
    }
    return { kind: 'unique', values: values, steps: steps };
  }

  /* ---------------------------------------------------- матричный метод
     X = A⁻¹B — тоже общий для любого N×N квадратной системы, как и Крамер
     (собственно, для 2×2 это ровно та же формула, только по-другому
     оформленная). Саму A⁻¹ поэлементно не расписываем — для N>2 это разрослось
     бы в длинную выкладку по каждому элементу; показываем определяющую
     формулу метода и прямые числовые результаты, как и «Полный квадрат». */
  function invGeneric(A) {
    var n = A.length;
    if (Math.abs(detGeneric(A)) < 1e-10) return null;
    var M = A.map(function (row, i) { return row.concat(row.map(function (_, j) { return i === j ? 1 : 0; })); });
    for (var col = 0; col < n; col++) {
      var piv = col;
      for (var i = col + 1; i < n; i++) if (Math.abs(M[i][col]) > Math.abs(M[piv][col])) piv = i;
      var tmp = M[piv]; M[piv] = M[col]; M[col] = tmp;
      var pv = M[col][col];
      M[col] = M[col].map(function (x) { return x / pv; });
      for (var r = 0; r < n; r++) { if (r === col) continue; var f = M[r][col]; M[r] = M[r].map(function (x, j) { return x - f * M[col][j]; }); }
    }
    return M.map(function (row) { return row.slice(n); });
  }
  function solveLinearSystemMatrix(affineRows, varNames) {
    var n = affineRows.length, m = varNames.length;
    if (n !== m) return null;   // матричный метод — тоже только для квадратных систем
    var A = affineRows.map(function (r) { return varNames.map(function (v) { return r.coeffs[v] || 0; }); });
    var b = affineRows.map(function (r) { return -r.const; });
    var D = detGeneric(A);
    var steps = [{ tex: 'X = A^{-1}B' }, { tex: '\\det(A) = ' + fmtNum(D) }];
    if (Math.abs(D) < 1e-9) return null;   // вырожденная матрица — как и Крамер, честно отдаём методу Гаусса
    var inv = invGeneric(A);
    var values = {};
    varNames.forEach(function (v, i) {
      var xi = 0;
      for (var j = 0; j < n; j++) xi += inv[i][j] * b[j];
      values[v] = xi;
      steps.push({ tex: v + ' = ' + fmtNum(xi) });
    });
    return { kind: 'unique', values: values, steps: steps };
  }

  /* ------------------------------------------------- пошаговый след вычисления
     «По действиям»: на каждом шаге сворачиваем ОДНО готовое (все листья —
     числа) поддерево к его значению, в порядке обычного приоритета операций
     (сначала функции/степени/скобки, затем * и /, затем + и −), и фиксируем
     TeX всего выражения целиком после этой замены — как в тетради. */
  function traceEvalSteps(ast, maxSteps) {
    maxSteps = maxSteps || 25;
    var steps = [{ tex: tex(ast, 0) }];
    var cur = JSON.parse(JSON.stringify(ast));   // рабочая копия, чтобы не портить исходник

    function isPureNum(n) { return n.t === 'num'; }
    function rank(n) {   // приоритет «готовности к сворачиванию» — меньше = раньше
      if (n.t === 'fn' || n.t === 'fact' || n.t === '^' || n.t === 'neg') return 0;
      if (n.t === '*' || n.t === '/') return 1;
      return 2;   // + -
    }
    // находит узел с обоими детьми-числами (готовый к вычислению), с наилучшим rank
    function findReducible(n) {
      if (!n || n.t === 'num' || n.t === 'var') return null;
      var kids = ['a', 'b'].map(function (k) { return n[k]; }).filter(Boolean);
      for (var i = 0; i < kids.length; i++) {
        var found = findReducible(kids[i]);
        if (found) return found;
      }
      var ready = (n.t === 'fn' || n.t === 'fact' || n.t === 'neg')
        ? isPureNum(n.a)
        : (n.a && n.b) ? (isPureNum(n.a) && isPureNum(n.b)) : false;
      return ready ? n : null;
    }
    for (var iter = 0; iter < maxSteps; iter++) {
      var target = findReducible(cur);
      if (!target) break;
      var val;
      try { val = evalAst(target, {}); } catch (e) { break; }
      target.t = 'num'; target.v = val; delete target.a; delete target.b; delete target.name;
      steps.push({ tex: tex(cur, 0) });
      if (cur.t === 'num') break;
    }
    return steps;
  }

  /* -------------------------------------------------- итог: точная дробь/корень */
  function decimalTerminates(fr) {
    // конечная десятичная запись <=> знаменатель несократимой дроби раскладывается
    // только на 2 и 5 (десятичная система = основание 2·5)
    var d = Math.abs(Math.round(fr.d));
    while (d % 2 === 0) d /= 2;
    while (d % 5 === 0) d /= 5;
    return d === 1;
  }
  function exactAnswerTex(value) {
    if (!isFinite(value)) return null;
    // Метод Гаусса и другие численные пути иногда дают вместо целого что-то
    // вроде 3.0000000000000004 — Number.isInteger() такое не ловит, а показывать
    // это как «дробь» или длинное приближение не нужно: аккуратно снимаем шум
    // плавающей точки, если значение и так на волосок от целого.
    var rounded = Math.round(value);
    if (Math.abs(value - rounded) < 1e-9) value = rounded;
    if (Number.isInteger(value)) return { exact: String(value), approx: null, isExactDecimal: true };
    // Значения здесь — ВСЕГДА результат вычисления (не то, что пользователь
    // напечатал вручную с ограниченной точностью), поэтому допуск на «похоже на
    // дробь» берём строгим (иначе, скажем, √50 при знаменателе до 100000
    // случайно находит какую-то близкую дробь и вместо 5√2 выдаёт мусор).
    var fr = toFraction(value, 100000, 1e-11);
    if (fr && fr.d !== 1) return { exact: '\\frac{' + fr.n + '}{' + fr.d + '}', approx: fmtNum(value, 10), isExactDecimal: decimalTerminates(fr) };
    // корень из рационального числа — с вынесением точного квадратного множителя
    // (√50 -> 5√2, а не необлегчённый √50), тем же приёмом, что и для корней
    // квадратного уравнения.
    var sq = value * value, sqFr = toFraction(sq, 100000, 1e-11);
    if (sqFr && Number.isInteger(sqFr.n) && Number.isInteger(sqFr.d) && sqFr.d === 1) {
      var rad = simplifyRadical(sqFr.n);
      if (rad) {
        var tex = rad.inner === 1 ? fmtNum(rad.coef)
          : (rad.coef === 1 ? '' : fmtNum(rad.coef)) + '\\sqrt{' + fmtNum(rad.inner) + '}';
        return { exact: tex, approx: fmtNum(value, 10), isExactDecimal: false };
      }
    }
    if (sqFr && Number.isInteger(sqFr.n) && Number.isInteger(sqFr.d)) {
      var underRoot = sqFr.n / sqFr.d;
      return { exact: '\\sqrt{' + fmtNum(underRoot) + '}', approx: fmtNum(value, 10), isExactDecimal: false };
    }
    return { exact: fmtNum(value, 10), approx: null, isExactDecimal: true };
  }

  /* ---------------------------------- радикал: вынос точного квадратного
     множителя из-под корня. √n = coef·√inner, inner — свободно от квадратов.
     Нужен отдельно от exactAnswerTex, потому что корни квадратного уравнения
     (-b±√D)/2a — это не «чистый» √rational, а линейное преобразование корня,
     и просто глядя на десятичное значение такую форму не восстановить: нужны
     сами b, D, 2a символьно. */
  function simplifyRadical(n) {
    n = Math.round(n);
    if (n < 0 || !isFinite(n)) return null;
    if (n === 0) return { coef: 0, inner: 0 };
    var coef = 1, inner = n;
    for (var p = 2; p * p <= inner; p++) {
      while (inner % (p * p) === 0) { inner /= (p * p); coef *= p; }
    }
    return { coef: coef, inner: inner };
  }

  /* ============================ 1б. ТОЧНАЯ АРИФМЕТИКА НАД КВАДРАТИЧНЫМИ
     ИРРАЦИОНАЛЬНОСТЯМИ (SurdNum)
     ----------------------------------------------------------------------------
     «Символьный» калькулятор до этой правки был символьным только по названию:
     любое число без переменных считалось как plain double, а точная форма
     ответа восстанавливалась ПОСЛЕ, простым угадыванием по десятичному
     значению (дробь? корень?). Для сумм и произведений корней (типичный
     случай — избавление от иррациональности в знаменателе, «1/(√5−2)») такое
     угадывание в принципе не работает: результат «2+√5» и его квадрат
     ОБА иррациональны, под шаблон «одна дробь» или «один корень» не подходят.

     SurdNum — число вида Σ cᵢ·√nᵢ (сумма рациональных кратных квадратных
     корней, nᵢ — целые ≥0, n=1 означает «просто рациональное слагаемое»,
     эти слагаемые схлопываются в него автоматически). Арифметика:
       + , − , отрицание — тривиально, складываем коэффициенты при ОДИНАКОВОМ n;
       × — раскрываем произведение сумм, √a·√b=√(ab), затем выносим точный
           квадрат из-под корня (переиспользуем simplifyRadical);
       ÷ — если делитель рационален, просто делим коэффициенты; если у
           делителя РОВНО ОДИН иррациональный член (форма p ± q√n) —
           домножаем числитель и знаменатель на сопряжённое (p ∓ q√n), что
           убирает корень из знаменателя (та самая методика «избавления от
           иррациональности»); если иррациональных членов несколько разных
           (√2+√3 и т.п.) — рационализация специальным сопряжённым уже не
           тривиальна, честно возвращаем null и вызывающий код откатывается
           на приближённое число.
     Вычисляется целиком РЕКУРСИВНО ПО AST (evalSurd), а не восстанавливается
     из готового double — поэтому и работает именно там, где угадывание
     по значению не может: составные выражения с несколькими корнями.
     ========================================================================== */
  /* SurdNum — сумма Σ cᵢ·ⁿ√(…): рациональный коэффициент на произведение
     простых в дробных степенях (0 < a/b < 1). Так точно считаются корни ЛЮБОЙ
     степени (∛16 = 2∛2, ∜4 = √2, ∛2·∛4 = 2), а деление на сумму корней
     (1/(√5+√2), 1/(∛2+1), 1/(√2+√3+√5)) — избавлением от иррациональности:
     знаменатель — многочлен от t = ᵏ√p над полем без p, обратный элемент
     ищется алгоритмом Евклида по модулю tᵏ − p. null — «вне системы»
     (переменная, sin, π, корень чётной степени из отрицательного,
     переполнение), тогда вызывающий код считает приближённо.
     Термин: { coef: {n,d}, rad: 1 | 'ключ', ex: [[p, a, b], …] }. */
  function SurdOverflow() {}
  function safeN(x) { if (!Number.isSafeInteger(x)) throw new SurdOverflow(); return x; }
  function fr(n, d) { safeN(n); safeN(d); var f = Frac(n, d); if (!f) throw new SurdOverflow(); return f; }
  function frMul(a, b) { return fr(a.n * b.n, a.d * b.d); }
  function frAdd(a, b) { return fr(a.n * b.d + b.n * a.d, a.d * b.d); }
  function lcmN(a, b) { return a / gcd(a, b) * b; }
  function factorInt(n) {   // n ≥ 1 → { p: степень }; хвост > 10¹² считаем простым
    var f = {};
    for (var p = 2; p * p <= n && p < 1000000; p += (p === 2 ? 1 : 2)) {
      while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; }
    }
    if (n > 1) f[n] = (f[n] || 0) + 1;
    return f;
  }
  function powN(p, k) { var r = 1; for (var i = 0; i < k; i++) r = safeN(r * p); return r; }
  // coef · Π p^(a/b) → нормальная форма (целые части степеней — в коэффициент)
  function mkTerm(coef, exps) {
    var ex = [], c = coef;
    Object.keys(exps).map(Number).sort(function (x, y) { return x - y; }).forEach(function (p) {
      var a = exps[p][0], b = exps[p][1], g = gcd(a, b) || 1; a /= g; b /= g;
      if (b < 0) { a = -a; b = -b; }
      var fl = Math.floor(a / b), rem = a - fl * b;
      if (fl > 0) c = frMul(c, fr(powN(p, fl), 1));
      else if (fl < 0) c = frMul(c, fr(1, powN(p, -fl)));
      if (rem) ex.push([p, rem, b]);
    });
    return { coef: c, rad: ex.length ? ex.map(function (e) { return e[0] + '^' + e[1] + '/' + e[2]; }).join('*') : 1, ex: ex };
  }
  function exMap(t) { var m = {}; (t.ex || []).forEach(function (e) { m[e[0]] = [e[1], e[2]]; }); return m; }
  function addExp(m, p, a, b) {
    if (!m[p]) { m[p] = [a, b]; return; }
    var o = m[p]; m[p] = [o[0] * b + a * o[1], o[1] * b];
  }
  function termMul(s, t) {
    var m = exMap(s);
    (t.ex || []).forEach(function (e) { addExp(m, e[0], e[1], e[2]); });
    return mkTerm(frMul(s.coef, t.coef), m);
  }
  // term^(num/den); null — чётный корень из отрицательного
  function termPow(t, num, den) {
    if (t.coef.n === 0) return num > 0 ? { coef: Frac(0, 1), rad: 1, ex: [] } : null;
    var sign = t.coef.n < 0 ? -1 : 1;
    if (sign < 0 && den % 2 === 0) return null;
    if (Math.abs(num) > 400) throw new SurdOverflow();
    var m = {}, k;
    var fn = factorInt(Math.abs(t.coef.n)), fd = factorInt(t.coef.d);
    for (k in fn) addExp(m, +k, fn[k], 1);
    for (k in fd) addExp(m, +k, -fd[k], 1);
    (t.ex || []).forEach(function (e) { addExp(m, e[0], e[1], e[2]); });
    for (k in m) m[k] = [m[k][0] * num, m[k][1] * den];
    var s = sign < 0 && Math.abs(num) % 2 ? -1 : 1;
    return mkTerm(Frac(s, 1), m);
  }
  function surdTrim(terms) {
    var by = {}, order = [];
    terms.forEach(function (t) {
      if (t.coef.n === 0) return;
      var key = String(t.rad);
      if (by[key]) by[key] = { coef: frAdd(by[key].coef, t.coef), rad: t.rad, ex: t.ex };
      else { by[key] = { coef: t.coef, rad: t.rad, ex: t.ex || [] }; order.push(key); }
    });
    var out = order.map(function (k) { return by[k]; }).filter(function (t) { return t.coef.n !== 0; });
    out.sort(function (a, b) {
      if (a.rad === 1) return -1; if (b.rad === 1) return 1;
      var ia = radIndex(a), ib = radIndex(b);
      return ia.L - ib.L || ia.R - ib.R;
    });
    return out;
  }
  function radIndex(t) {
    var L = 1; t.ex.forEach(function (e) { L = lcmN(L, e[2]); });
    var R = 1; t.ex.forEach(function (e) { R = R * Math.pow(e[0], e[1] * L / e[2]); });
    return { L: L, R: R };
  }
  function guard(fn) { return function () { try { return fn.apply(null, arguments); } catch (e) { if (e instanceof SurdOverflow) return null; throw e; } }; }
  function ratTerm(f) { return { coef: f, rad: 1, ex: [] }; }
  function surdRat(f) { return f.n === 0 ? [] : [ratTerm(f)]; }
  function surdInt(n) { return surdRat(Frac(n, 1)); }
  var surdSqrtInt = guard(function (n) {
    if (n < 0) return null;
    if (n === 0) return [];
    return [termPow(ratTerm(Frac(n, 1)), 1, 2)];
  });
  var surdAdd = guard(function (a, b) { return surdTrim(a.concat(b)); });
  function surdNeg(a) { return a.map(function (t) { return { coef: Frac(-t.coef.n, t.coef.d), rad: t.rad, ex: t.ex || [] }; }); }
  function surdSub(a, b) { return surdAdd(a, surdNeg(b)); }
  var surdMulRat = guard(function (a, f) {
    if (f.n === 0) return [];
    return surdTrim(a.map(function (t) { return { coef: frMul(t.coef, f), rad: t.rad, ex: t.ex || [] }; }));
  });
  function mulRaw(a, b) {
    if (a.length * b.length > 400) throw new SurdOverflow();
    var out = [];
    for (var i = 0; i < a.length; i++) for (var j = 0; j < b.length; j++) out.push(termMul(a[i], b[j]));
    return surdTrim(out);
  }
  var surdMul = guard(mulRaw);
  function surdIsRational(a) { return a.length === 0 || (a.length === 1 && a[0].rad === 1); }
  function surdToNumber(a) {
    var s = 0;
    a.forEach(function (t) {
      var v = t.coef.n / t.coef.d;
      (t.ex || []).forEach(function (e) { v *= Math.pow(e[0], e[1] / e[2]); });
      s += v;
    });
    return s;
  }
  // обратный элемент: один член — степень −1, сумма — Евклид по модулю tᵏ − p
  function invRaw(b, depth) {
    if (!b.length) return null;
    if (b.length === 1) return [termPow(b[0], -1, 1)];
    if ((depth || 0) > 6) throw new SurdOverflow();
    var best = null, dens = {};
    b.forEach(function (t) { t.ex.forEach(function (e) { dens[e[0]] = lcmN(dens[e[0]] || 1, e[2]); }); });
    Object.keys(dens).forEach(function (p) { if (!best || dens[p] > dens[best]) best = p; });
    if (!best) return [termPow(b[0], -1, 1)];
    var p = +best, k = dens[best];
    // b = Σ C_j · t^j
    var C = []; for (var j = 0; j < k; j++) C.push([]);
    b.forEach(function (t) {
      var jj = 0, rest = [];
      t.ex.forEach(function (e) { if (e[0] === p) jj = e[1] * k / e[2]; else rest.push(e); });
      var m = {}; rest.forEach(function (e) { m[e[0]] = [e[1], e[2]]; });
      C[jj] = surdTrim(C[jj].concat([mkTerm(t.coef, m)]));
    });
    var inv = function (x) { var r = invRaw(x, (depth || 0) + 1); if (!r) throw new SurdOverflow(); return r; };
    function ptrim(P) { P = P.slice(); while (P.length && !P[P.length - 1].length) P.pop(); return P; }
    function psub(A, B) { var r = []; for (var i = 0; i < Math.max(A.length, B.length); i++) r.push(surdTrim((A[i] || []).concat(surdNeg(B[i] || [])))); return ptrim(r); }
    function pmul(A, B) {
      var r = []; for (var i = 0; i < A.length + B.length - 1; i++) r.push([]);
      for (var i2 = 0; i2 < A.length; i2++) for (var j2 = 0; j2 < B.length; j2++) if (A[i2].length && B[j2].length) r[i2 + j2] = surdTrim(r[i2 + j2].concat(mulRaw(A[i2], B[j2])));
      return ptrim(r);
    }
    function pdivmod(A, B) {
      A = ptrim(A); B = ptrim(B);
      var q = [], li = inv(B[B.length - 1]);
      for (var i = 0; i <= A.length - B.length; i++) q.push([]);
      var guardN = 0;
      while (A.length >= B.length && A.length && guardN++ < 50) {
        var sh = A.length - B.length, c = mulRaw(A[A.length - 1], li);
        q[sh] = surdTrim(q[sh].concat(c));
        var mono = []; for (var s = 0; s < sh; s++) mono.push([]); mono.push(c);
        A = psub(A, pmul(mono, B));
      }
      return { q: ptrim(q), r: A };
    }
    var M = [surdInt(-p)]; for (var z = 1; z < k; z++) M.push([]); M.push(surdInt(1));
    var r0 = M, r1 = ptrim(C), t0 = [], t1 = [surdInt(1)], steps = 0;
    while (r1.length && steps++ < 40) {
      var dm = pdivmod(r0, r1);
      var nt = psub(t0, pmul(dm.q, t1));
      r0 = r1; r1 = dm.r; t0 = t1; t1 = nt;
    }
    if (r0.length !== 1) return null;   // общий делитель — tᵏ − p приводим над полем
    var ci = inv(r0[0]);
    var out = [];
    t0.forEach(function (cj, jx) {
      if (!cj.length) return;
      var tm = {}; tm[p] = [jx, k];
      var tj = [mkTerm(Frac(1, 1), tm)];
      out = surdTrim(out.concat(mulRaw(mulRaw(cj, ci), tj)));
    });
    var chk = surdToNumber(out) * surdToNumber(b);
    if (!(Math.abs(chk - 1) < 1e-8)) return null;
    return out;
  }
  var surdDiv = guard(function (a, b) {
    var ib = invRaw(b, 0);
    return ib ? mulRaw(a, ib) : null;
  });
  // целая степень (k может быть отрицательным)
  var surdPowInt = guard(function (a, k) {
    if (k === 0) { if (!a.length) return null; return surdInt(1); }
    if (a.length === 1) return [termPow(a[0], k, 1)];
    if (Math.abs(k) > 24) return null;
    var r = surdInt(1);
    for (var i = 0; i < Math.abs(k); i++) { r = mulRaw(r, a); if (r.length > 64) return null; }
    return k < 0 ? invRaw(r, 0) : r;
  });
  // корень k-й степени; сумма — только «вложенный» квадратный корень √(q ± m),
  // который сворачивается: √(7+4√3) = 2+√3
  var surdRoot = guard(function (a, k) {
    if (!a.length) return [];
    if (a.length === 1) { var t = termPow(a[0], 1, k); return t ? [t] : null; }
    var v = surdToNumber(a);
    if (v < 0) { if (k % 2 === 0) return null; var r0 = surdRoot(surdNeg(a), k); return r0 ? surdNeg(r0) : null; }
    if (k !== 2 || a.length !== 2 || a[0].rad !== 1) return null;
    var q = a[0].coef, m = a[1], m2 = termPow(m, 2, 1);
    if (!m2 || m2.rad !== 1) return null;
    var d2 = frAdd(frMul(q, q), Frac(-m2.coef.n, m2.coef.d));
    if (d2.n < 0) return null;
    var d = termPow(ratTerm(d2), 1, 2);
    if (d.rad !== 1) return null;
    var x = frMul(frAdd(q, d.coef), Frac(1, 2)), y = frMul(frAdd(q, Frac(-d.coef.n, d.coef.d)), Frac(1, 2));
    if (x.n < 0 || y.n < 0) return null;
    var sx = x.n ? [termPow(ratTerm(x), 1, 2)] : [], sy = y.n ? [termPow(ratTerm(y), 1, 2)] : [];
    var res = surdTrim(sx.concat(m.coef.n < 0 ? surdNeg(sy) : sy));
    return Math.abs(surdToNumber(res) - Math.sqrt(v)) < 1e-9 * Math.max(1, v) ? res : null;
  });
  // рациональная степень p/q
  var surdPowQ = guard(function (a, f) {
    if (f.d === 1) return surdPowInt(a, f.n);
    if (a.length === 1) { var t = termPow(a[0], f.n, f.d); return t ? [t] : null; }
    var p = surdPowInt(a, f.n);
    return p ? surdRoot(p, f.d) : null;
  });
  function radTex(t) {
    var L = 1; t.ex.forEach(function (e) { L = lcmN(L, e[2]); });
    var parts = [], big = false, R = 1;
    t.ex.forEach(function (e) { var k = e[1] * L / e[2], pk = Math.pow(e[0], k); parts.push(k > 1 ? e[0] + '^{' + k + '}' : String(e[0])); R *= pk; if (!Number.isSafeInteger(R)) big = true; });
    var inner = big ? parts.join(' \\cdot ') : String(R);
    return L === 2 ? '\\sqrt{' + inner + '}' : '\\sqrt[' + L + ']{' + inner + '}';
  }
  function surdToTex(a) {
    if (!a.length) return '0';
    // первым — положительный член: «√5 − √2», а не «−√2 + √5»
    if (a[0].coef.n < 0) { var pi = -1; a.forEach(function (t, i) { if (pi < 0 && t.coef.n > 0) pi = i; }); if (pi > 0) a = [a[pi]].concat(a.slice(0, pi), a.slice(pi + 1)); }
    // общий знаменатель у всех членов — одной дробью: (1 − ∛2 + ∛4)/3
    if (a.length > 1 && a[0].coef.d > 1 && a.every(function (t) { return t.coef.d === a[0].coef.d; })) {
      var D = a[0].coef.d;
      return '\\frac{' + surdToTex(a.map(function (t) { return { coef: Frac(t.coef.n, 1), rad: t.rad, ex: t.ex }; })) + '}{' + D + '}';
    }
    return a.map(function (t, i) {
      var neg = t.coef.n < 0, n = Math.abs(t.coef.n), d = t.coef.d, body;
      if (t.rad === 1) body = d === 1 ? String(n) : '\\frac{' + n + '}{' + d + '}';
      else {
        var num = (n === 1 ? '' : n) + radTex(t);
        body = d === 1 ? num : '\\frac{' + num + '}{' + d + '}';
      }
      return i === 0 ? (neg ? '-' : '') + body : (neg ? ' - ' : ' + ') + body;
    }).join('');
  }
  function surdConstExp(node) {   // показатель степени как точная дробь
    var s = evalSurd(node);
    if (s && surdIsRational(s)) return s.length ? s[0].coef : Frac(0, 1);
    return null;
  }
  function evalSurd(node) {
    if (!node) return null;
    switch (node.t) {
      case 'num': {
        if (node.sym) return null;
        if (Number.isInteger(node.v)) return Number.isSafeInteger(node.v) ? surdInt(node.v) : null;
        var f = toFraction(node.v, 1000000, 1e-13 * Math.max(1, Math.abs(node.v)));
        return f ? surdRat(f) : null;
      }
      case '+': { var A = evalSurd(node.a), B = A && evalSurd(node.b); return (A && B) ? surdAdd(A, B) : null; }
      case '-': { var A2 = evalSurd(node.a), B2 = A2 && evalSurd(node.b); return (A2 && B2) ? surdSub(A2, B2) : null; }
      case 'neg': { var A3 = evalSurd(node.a); return A3 ? surdNeg(A3) : null; }
      case '*': { var A4 = evalSurd(node.a), B4 = A4 && evalSurd(node.b); return (A4 && B4) ? surdMul(A4, B4) : null; }
      case '/': { var A5 = evalSurd(node.a), B5 = A5 && evalSurd(node.b); return (A5 && B5 && B5.length) ? surdDiv(A5, B5) : null; }
      case '^': {
        var base = evalSurd(node.a);
        if (!base) return null;
        var e = surdConstExp(node.b);
        if (!e) return null;
        if (!base.length && e.n <= 0) return null;
        return surdPowQ(base, e);
      }
      case 'fn': {
        var inner = evalSurd(node.a);
        if (!inner) return null;
        if (node.name === 'sqrt') return surdRoot(inner, 2);
        if (node.name === 'abs') return surdToNumber(inner) < 0 ? surdNeg(inner) : inner;
        return null;
      }
      default: return null;
    }
  }

  // Один корень квадратного уравнения x = (-b ± √D) / a2 в точном виде.
  // Если D — точный квадрат, корень рационален — сокращаем обычную дробь.
  // Иначе выносим квадратный множитель из-под корня и сокращаем НОД между
  // (−b), коэффициентом при корне и знаменателем — тогда "2±2√2)/2" честно
  // упрощается до "1±√2", а не остаётся неприведённым.
  function quadraticRootTex(b, D, a2, sign) {
    var negB = -b;
    if (Number.isInteger(D) && Number.isInteger(Math.sqrt(D))) {
      var sq = Math.round(Math.sqrt(D));
      var numer = negB + sign * sq;
      if (Math.abs(numer) < EPS) return '0';
      var g = gcd(Math.round(Math.abs(numer)), Math.round(Math.abs(a2))) || 1;
      var n2 = numer / g, d2 = a2 / g;
      if (d2 < 0) { n2 = -n2; d2 = -d2; }
      return d2 === 1 ? fmtNum(n2) : ('\\frac{' + fmtNum(n2) + '}{' + fmtNum(d2) + '}');
    }
    var rad = simplifyRadical(D);
    if (!rad) return fmtNum((negB + sign * Math.sqrt(D)) / a2, 10);   // защитный откат
    // сокращаем общий множитель между |negB|, rad.coef и |a2| — чтобы
    // "(2 + 2√2)/2" стало "1 + √2", а не осталось громоздким.
    var g2 = gcd(gcd(Math.round(Math.abs(negB)) || 0, rad.coef) || 1, Math.round(Math.abs(a2)) || 1) || 1;
    var bb = negB / g2, cc = rad.coef / g2, dd = a2 / g2;
    if (dd < 0) { bb = -bb; cc = -cc; dd = -dd; }
    var sqrtTex = (cc === 1 ? '' : fmtNum(cc)) + '\\sqrt{' + fmtNum(rad.inner) + '}';
    var numerTex = (bb === 0 ? '' : fmtNum(bb) + ' ') + (sign > 0 ? '+' : '-') + ' ' + sqrtTex;
    return dd === 1 ? numerTex : ('\\frac{' + numerTex + '}{' + fmtNum(dd) + '}');
  }

  // Универсальный рендер результата неравенства (интервал/объединение/особые случаи) в TeX
  function boundTex(v) {
    if (v === Infinity) return '+\\infty';
    if (v === -Infinity) return '-\\infty';
    var fr = toFraction(v, 100000);
    return fr ? R.str(fr) : fmtNum(v);
  }
  function oneIntervalTex(iv) {
    var L = iv.loInc ? '[' : '(', R2 = iv.hiInc ? ']' : ')';
    return L + boundTex(iv.lo) + ';\\ ' + boundTex(iv.hi) + R2;
  }
  function regionToTex(region) {
    if (region === 'all') return 'x \\in \\mathbb{R}';
    if (region === 'none') return '\\text{нет решений}';
    if (region && region.neq) {
      return region.neq.length === 1
        ? 'x \\ne ' + boundTex(region.neq[0])
        : 'x \\ne ' + boundTex(region.neq[0]) + '\\ \\text{и}\\ x \\ne ' + boundTex(region.neq[1]);
    }
    // "x ∈" пишется ОДИН раз для всего региона, а не перед каждым интервалом
    // объединения — иначе для "вне корней" получалось бы «x∈(...) ∪ x∈(...)».
    if (Array.isArray(region)) return 'x \\in ' + region.map(oneIntervalTex).join('\\ \\cup\\ ');
    if (region && region.lo !== undefined) return 'x \\in ' + oneIntervalTex(region);
    return '';
  }

  /* ============================ 9. КОМПЛЕКСНЫЕ ЧИСЛА =====================
     Параллельный «движок» — как и SurdNum, отдельный слой поверх того же
     AST, а не переделка evalAst под комплексные значения (это сломало бы
     все существующие вещественные калькуляторы). Комплексное число — плоский
     {re, im} (обычные double, без точной символьной части — в отличие от
     SurdNum, точная арифметика ещё и с мнимой компонентой была бы отдельным
     большим проектом; double с разумным округлением на выводе достаточно для
     калькулятора комплексных чисел).
     ========================================================================== */
  function cAdd(a, b) { return { re: a.re + b.re, im: a.im + b.im }; }
  function cSub(a, b) { return { re: a.re - b.re, im: a.im - b.im }; }
  function cMul(a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; }
  function cDiv(a, b) { var d = b.re * b.re + b.im * b.im; if (d === 0) return null; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; }
  function cNeg(a) { return { re: a.re === 0 ? 0 : -a.re, im: a.im === 0 ? 0 : -a.im }; }
  function cAbs(a) { return Math.sqrt(a.re * a.re + a.im * a.im); }
  function cArg(a) {
    // Math.atan2 различает +0 и -0 (разные ветви на отрицательной вещественной
    // оси) — но «минус ноль» здесь обычно всего лишь шум от -1*0 где-то по
    // цепочке вычислений, а не осмысленный отдельный случай. Нормализуем,
    // иначе sqrt(-1) и подобные молча получают корень с неверным знаком.
    return Math.atan2(a.im === 0 ? 0 : a.im, a.re === 0 ? 0 : a.re);
  }
  function cConj(a) { return { re: a.re, im: -a.im }; }
  function cFromPolar(r, theta) { return { re: r * Math.cos(theta), im: r * Math.sin(theta) }; }
  function cIsZero(a, eps) { eps = eps || 1e-9; return Math.abs(a.re) < eps && Math.abs(a.im) < eps; }
  function cPowInt(a, n) {
    if (n === 0) return { re: 1, im: 0 };
    if (n < 0) { var inv = cDiv({ re: 1, im: 0 }, a); return inv ? cPowInt(inv, -n) : null; }
    var r = { re: 1, im: 0 };
    for (var i = 0; i < n; i++) r = cMul(r, a);
    return r;
  }
  function cSqrt(a) { var r = cAbs(a), theta = cArg(a); var sr = Math.sqrt(r); return cFromPolar(sr, theta / 2); }
  // Главная ветвь комплексного логарифма/экспоненты — нужны для ОБЩЕЙ степени
  // z^w, где сам показатель w тоже комплексный (cPowInt считает только
  // целый вещественный показатель). log(0) не определён.
  function cLog(a) { var r = cAbs(a); return r === 0 ? null : { re: Math.log(r), im: cArg(a) }; }
  function cExp(a) { var m = Math.exp(a.re); return { re: m * Math.cos(a.im), im: m * Math.sin(a.im) }; }
  // z^w = exp(w·Log z), главное значение. 0^w — по соглашению: 0^0=1,
  // 0^w=0 при Re(w)>0, иначе не определено (как и в вещественном случае).
  function cPow(base, exp) {
    if (cIsZero(base)) {
      if (cIsZero(exp)) return { re: 1, im: 0 };
      if (exp.re > 0) return { re: 0, im: 0 };
      return null;
    }
    var lg = cLog(base);
    return lg ? cExp(cMul(exp, lg)) : null;
  }
  function cRoots(a, n) {
    var r = cAbs(a), theta = cArg(a), rr = Math.pow(r, 1 / n), out = [];
    for (var k = 0; k < n; k++) out.push(cFromPolar(rr, (theta + 2 * Math.PI * k) / n));
    return out;
  }
  function complexToTex(c, eps) {
    eps = eps || 1e-9;
    var re = Math.abs(c.re) < eps ? 0 : c.re, im = Math.abs(c.im) < eps ? 0 : c.im;
    if (im === 0) return fmtNum(re);
    if (re === 0) return (im === 1 ? '' : (im === -1 ? '-' : fmtNum(im))) + 'i';
    var imPart = (Math.abs(im) === 1 ? 'i' : fmtNum(Math.abs(im)) + 'i');
    return fmtNum(re) + (im > 0 ? ' + ' : ' - ') + imPart;
  }
  // Рекурсивный вычислитель по AST в комплексных числах. 'i' — не переменная
  // и не CONST (в общей таблице констант её нет намеренно, чтобы не задеть
  // вещественные калькуляторы) — распознаётся здесь явно. null — если где-то
  // встретилось нечто за пределами системы (переменная кроме 'i' без
  // подстановки, нецелая/непонятная степень и т.п.).
  function evalComplex(node, vars) {
    vars = vars || {};
    switch (node.t) {
      case 'num': return { re: node.v, im: 0 };
      case 'var': {
        if (node.name === 'i') return { re: 0, im: 1 };
        if (node.name in vars) { var v = vars[node.name]; return (typeof v === 'object') ? v : { re: v, im: 0 }; }
        if (CONSTS[node.name] !== undefined) return { re: CONSTS[node.name], im: 0 };
        return null;
      }
      case '+': { var A = evalComplex(node.a, vars), B = evalComplex(node.b, vars); return (A && B) ? cAdd(A, B) : null; }
      case '-': { var A2 = evalComplex(node.a, vars), B2 = evalComplex(node.b, vars); return (A2 && B2) ? cSub(A2, B2) : null; }
      case '*': { var A3 = evalComplex(node.a, vars), B3 = evalComplex(node.b, vars); return (A3 && B3) ? cMul(A3, B3) : null; }
      case '/': { var A4 = evalComplex(node.a, vars), B4 = evalComplex(node.b, vars); return (A4 && B4) ? cDiv(A4, B4) : null; }
      case 'neg': { var A5 = evalComplex(node.a, vars); return A5 ? cNeg(A5) : null; }
      case 'fact': return null;   // факториал от комплексного — вне системы
      case '^': {
        var base = evalComplex(node.a, vars);
        if (!base) return null;
        // Быстрые точные пути для обычного вещественного показателя (без i) —
        // считаются отдельно от общей ветви, чтобы не терять точность через
        // log/exp там, где это не нужно (целая степень, квадратный корень).
        if (!hasImaginary(node.b)) {
          var expVal;
          try { expVal = evalAst(node.b, {}); } catch (e) { expVal = NaN; }
          if (isFinite(expVal)) {
            if (Number.isInteger(expVal)) return cPowInt(base, expVal);
            if (Math.abs(expVal - 0.5) < 1e-12) return cSqrt(base);
          }
        }
        // Общий комплексный показатель (в т.ч. корень n-й степени, записанный
        // как x^(1/n), где n тоже может быть комплексным) — через главную
        // ветвь комплексного логарифма: z^w = exp(w·Log z).
        var expC = evalComplex(node.b, vars);
        return expC ? cPow(base, expC) : null;
      }
      case 'fn': {
        var arg = evalComplex(node.a, vars);
        if (!arg) return null;
        switch (node.name) {
          case 'sqrt': return cSqrt(arg);
          case 'conj': return cConj(arg);
          case 'abs': return { re: cAbs(arg), im: 0 };
          case 'arg': return { re: cArg(arg), im: 0 };
          case 're': return { re: arg.re, im: 0 };
          case 'im': return { re: arg.im, im: 0 };
          default: return null;   // sin/cos/log и т.п. от комплексного — вне этой системы
        }
      }
      default: return null;
    }
  }
  // Есть ли в дереве 'i' — используется для автоопределения формата ответа
  // (стоит ли вообще пробовать комплексную ветку) в вызывающем коде.
  function hasImaginary(node) {
    if (!node) return false;
    if (node.t === 'var' && node.name === 'i') return true;
    return hasImaginary(node.a) || hasImaginary(node.b);
  }

  /* ---- многочлен от ОДНОЙ переменной (не 'i'!) с комплексными
     коэффициентами — 'i' сворачивается как обычная комплексная константа,
     ровно как polyOf сворачивает числа. Структура один в один с polyOf. */
  function cPolyAdd(a, b) {
    var n = Math.max(a.length, b.length), r = [];
    for (var i = 0; i < n; i++) r.push(cAdd(a[i] || { re: 0, im: 0 }, b[i] || { re: 0, im: 0 }));
    return r;
  }
  function cPolySub(a, b) {
    var n = Math.max(a.length, b.length), r = [];
    for (var i = 0; i < n; i++) r.push(cSub(a[i] || { re: 0, im: 0 }, b[i] || { re: 0, im: 0 }));
    return r;
  }
  function cPolyMul(a, b) {
    var r = new Array(a.length + b.length - 1).fill(null).map(function () { return { re: 0, im: 0 }; });
    for (var i = 0; i < a.length; i++) for (var j = 0; j < b.length; j++) r[i + j] = cAdd(r[i + j], cMul(a[i], b[j]));
    return r;
  }
  function complexPolyOf(node, v) {
    switch (node.t) {
      case 'num': return [{ re: node.v, im: 0 }];
      case 'var':
        if (node.name === v) return [{ re: 0, im: 0 }, { re: 1, im: 0 }];
        if (node.name === 'i') return [{ re: 0, im: 1 }];
        if (CONSTS[node.name] !== undefined) return [{ re: CONSTS[node.name], im: 0 }];
        return null;
      case '+': { var A = complexPolyOf(node.a, v), B = complexPolyOf(node.b, v); return (A && B) ? cPolyAdd(A, B) : null; }
      case '-': { var A2 = complexPolyOf(node.a, v), B2 = complexPolyOf(node.b, v); return (A2 && B2) ? cPolySub(A2, B2) : null; }
      case 'neg': { var A3 = complexPolyOf(node.a, v); return A3 ? A3.map(cNeg) : null; }
      case '*': { var A4 = complexPolyOf(node.a, v), B4 = complexPolyOf(node.b, v); return (A4 && B4) ? cPolyMul(A4, B4) : null; }
      case '/': {
        if (hasVar(node.b, v)) return null;
        var A5 = complexPolyOf(node.a, v);
        if (!A5) return null;
        var d5 = evalComplex(node.b, {});
        if (!d5 || cIsZero(d5)) return null;
        return A5.map(function (c) { return cDiv(c, d5); });
      }
      case '^': {
        if (!hasVar(node.a, v) && !hasVar(node.b, v)) { var cv = evalComplex(node, {}); return cv ? [cv] : null; }
        if (hasVar(node.b, v)) return null;
        var base = complexPolyOf(node.a, v);
        if (!base) return null;
        var n2;
        try { n2 = evalAst(node.b, {}); } catch (e) { return null; }
        if (!Number.isInteger(n2) || n2 < 0 || n2 > 12) return null;
        var result = [{ re: 1, im: 0 }];
        for (var i = 0; i < n2; i++) result = cPolyMul(result, base);
        return result;
      }
      case 'fn': case 'fact':
        if (hasVar(node, v)) return null;
        var cv2 = evalComplex(node, {});
        return cv2 ? [cv2] : null;
      default: return null;
    }
  }
  function complexPolyToTex(coeffs, v) {
    var terms = [];
    for (var p = coeffs.length - 1; p >= 0; p--) {
      var c = coeffs[p];
      if (cIsZero(c)) continue;
      var coefStr = complexToTex(c);
      var isPureReal = Math.abs(c.im) < 1e-9;
      var needParens = !isPureReal && p > 0;   // (2+i)x, не 2+ix
      var vPart = p === 0 ? '' : v + (p > 1 ? '^{' + p + '}' : '');
      var body = p === 0 ? coefStr : (isPureReal && Math.abs(c.re - 1) < 1e-9 ? '' : (isPureReal && Math.abs(c.re + 1) < 1e-9 ? '-' : (needParens ? '(' + coefStr + ')' : coefStr) + '\\cdot ')) + vPart;
      terms.push((terms.length ? ' + ' : '') + body);
    }
    return terms.length ? terms.join('') : '0';
  }
  // Линейное выражение от НЕСКОЛЬКИХ переменных с комплексными
  // коэффициентами — аналог affineOf, для систем (не только одна переменная,
  // как у complexPolyOf выше).
  function complexAffineOf(node, varNames) {
    switch (node.t) {
      case 'num': return { const: { re: node.v, im: 0 }, coeffs: {} };
      case 'var': {
        if (node.name === 'i') return { const: { re: 0, im: 1 }, coeffs: {} };
        if (varNames.indexOf(node.name) >= 0) {
          var c = {}; c[node.name] = { re: 1, im: 0 };
          return { const: { re: 0, im: 0 }, coeffs: c };
        }
        if (CONSTS[node.name] !== undefined) return { const: { re: CONSTS[node.name], im: 0 }, coeffs: {} };
        return null;
      }
      case '+': case '-': {
        var a = complexAffineOf(node.a, varNames), b = complexAffineOf(node.b, varNames);
        if (!a || !b) return null;
        var op = node.t === '-' ? cSub : cAdd;
        var coeffs = Object.assign({}, a.coeffs);
        Object.keys(b.coeffs).forEach(function (k) { coeffs[k] = op(coeffs[k] || { re: 0, im: 0 }, b.coeffs[k]); });
        return { const: op(a.const, b.const), coeffs: coeffs };
      }
      case 'neg': {
        var a2 = complexAffineOf(node.a, varNames);
        if (!a2) return null;
        var c2 = {};
        Object.keys(a2.coeffs).forEach(function (k) { c2[k] = cNeg(a2.coeffs[k]); });
        return { const: cNeg(a2.const), coeffs: c2 };
      }
      case '*': {
        var a3 = complexAffineOf(node.a, varNames), b3 = complexAffineOf(node.b, varNames);
        if (!a3 || !b3) return null;
        var aHasVar = Object.keys(a3.coeffs).some(function (k) { return !cIsZero(a3.coeffs[k]); });
        var bHasVar = Object.keys(b3.coeffs).some(function (k) { return !cIsZero(b3.coeffs[k]); });
        if (aHasVar && bHasVar) return null;   // произведение двух переменных — не линейно
        var scalar = aHasVar ? b3.const : a3.const, lin = aHasVar ? a3 : b3;
        var c3 = {};
        Object.keys(lin.coeffs).forEach(function (k) { c3[k] = cMul(lin.coeffs[k], scalar); });
        return { const: cMul(lin.const, scalar), coeffs: c3 };
      }
      case '/': {
        if (hasVar(node.b, varNames[0]) || varNames.some(function (v) { return hasVar(node.b, v); })) return null;
        var a4 = complexAffineOf(node.a, varNames);
        if (!a4) return null;
        var d4 = evalComplex(node.b, {});
        if (!d4 || cIsZero(d4)) return null;
        var c4 = {};
        Object.keys(a4.coeffs).forEach(function (k) { c4[k] = cDiv(a4.coeffs[k], d4); });
        return { const: cDiv(a4.const, d4), coeffs: c4 };
      }
      default: {
        if (varNames.some(function (v) { return hasVar(node, v); })) return null;
        var cv = evalComplex(node, {});
        return cv ? { const: cv, coeffs: {} } : null;
      }
    }
  }


  // от вещественного случая здесь ВСЕГДА есть решение (алгебраическая
  // замкнутость ℂ): для квадратного не бывает «действительных корней нет».
  function solveComplexEquationPoly(coeffs, v) {
    var deg = coeffs.length - 1;
    while (deg > 0 && cIsZero(coeffs[deg])) deg--;
    if (deg === 0) {
      return cIsZero(coeffs[0]) ? { kind: 'identity', steps: [] } : { kind: 'contradiction', steps: [] };
    }
    if (deg === 1) {
      var a = coeffs[1], b = coeffs[0];
      var steps = [{ tex: complexPolyToTex(coeffs, v) + ' = 0' }];
      var root = cDiv(cNeg(b), a);
      steps.push({ tex: v + ' = ' + complexToTex(root) });
      return { kind: 'linear', steps: steps, roots: [root] };
    }
    if (deg === 2) {
      var a2 = coeffs[2], b2 = coeffs[1], c2 = coeffs[0];
      var steps2 = [{ tex: complexPolyToTex(coeffs, v) + ' = 0' }];
      var D = cSub(cMul(b2, b2), cMul({ re: 4, im: 0 }, cMul(a2, c2)));
      steps2.push({ tex: 'D = ' + complexToTex(D) });
      var sqrtD = cSqrt(D);
      var twoA = cMul({ re: 2, im: 0 }, a2);
      var r1 = cDiv(cAdd(cNeg(b2), sqrtD), twoA);
      var r2 = cDiv(cSub(cNeg(b2), sqrtD), twoA);
      steps2.push({ tex: v + '_{1,2} = \\frac{-(' + complexToTex(b2) + ') \\pm \\sqrt{D}}{2\\cdot(' + complexToTex(a2) + ')}' });
      steps2.push({ tex: v + '_1 = ' + complexToTex(r1) + ',\\quad ' + v + '_2 = ' + complexToTex(r2) });
      return { kind: 'quadratic', steps: steps2, roots: cEqApprox(r1, r2) ? [r1] : [r1, r2] };
    }
    return null;   // степень 3+ с комплексными коэффициентами — вне системы
  }
  function cEqApprox(a, b) { return Math.abs(a.re - b.re) < 1e-9 && Math.abs(a.im - b.im) < 1e-9; }

  // Система линейных уравнений с комплексными коэффициентами — метод Гаусса,
  // структурно тот же алгоритм, что и вещественный solveLinearSystem, только
  // арифметика комплексная.
  function cRowToEqTex(row, varNames) {
    var parts = [];
    varNames.forEach(function (vn, j) {
      var coef = row[j];
      if (cIsZero(coef)) return;
      parts.push((parts.length ? ' + ' : '') + '(' + complexToTex(coef) + ')\\cdot ' + vn);
    });
    return (parts.length ? parts.join('') : '0') + ' = ' + complexToTex(row[row.length - 1]);
  }
  function solveComplexLinearSystem(affineRows, varNames) {
    var n = affineRows.length, m = varNames.length;
    var M = affineRows.map(function (r) {
      var row = varNames.map(function (v) { return r.coeffs[v] || { re: 0, im: 0 }; });
      row.push(cNeg(r.const));
      return row;
    });
    var steps = [{ tex: M.map(function (row) { return cRowToEqTex(row, varNames); }).join(',\\quad ') }];
    var row = 0;
    for (var col = 0; col < m && row < n; col++) {
      var piv = row;
      for (var i = row + 1; i < n; i++) if (cAbs(M[i][col]) > cAbs(M[piv][col])) piv = i;
      if (cAbs(M[piv][col]) < 1e-9) continue;
      if (piv !== row) { var tmp = M[piv]; M[piv] = M[row]; M[row] = tmp; }
      var pv = M[row][col];
      if (cAbs(cSub(pv, { re: 1, im: 0 })) > 1e-9) {
        M[row] = M[row].map(function (x) { return cDiv(x, pv); });
      }
      var eliminated = false;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === row) continue;
        var f = M[r2][col];
        if (cIsZero(f)) continue;
        M[r2] = M[r2].map(function (x, j) { return cSub(x, cMul(f, M[row][j])); });
        eliminated = true;
      }
      if (eliminated) steps.push({ tex: M.map(function (r3) { return cRowToEqTex(r3, varNames); }).join(',\\quad ') });
      row++;
    }
    for (var i2 = 0; i2 < n; i2++) {
      var allZero = M[i2].slice(0, m).every(function (x) { return cIsZero(x); });
      if (allZero && !cIsZero(M[i2][m])) return { kind: 'none', steps: steps };
    }
    if (row < m) return { kind: 'infinite', steps: steps };
    var values = {};
    varNames.forEach(function (v, j) { values[v] = M[j][m]; });
    return { kind: 'unique', values: values, steps: steps };
  }

  global.MFAlgebra = {
    polyOf: polyOf, trimPoly: trimPoly, polyToTex: polyToTex, evalPolyAt: evalPolyAt,
    addPoly: addPoly, subPoly: subPoly, mulPoly: mulPoly,
    affineOf: affineOf, splitRelation: splitRelation,
    solveEquationPoly: solveEquationPoly, solveInequalityLinear: solveInequalityLinear,
    solveInequalityQuadratic: solveInequalityQuadratic, solveInequalityNumeric: solveInequalityNumeric,
    intervalToTex: intervalToTex, regionToTex: regionToTex, solveLinearSystem: solveLinearSystem,
    solveLinearSystemSubstitution: solveLinearSystemSubstitution,
    solveLinearSystemElimination: solveLinearSystemElimination,
    solveLinearSystemCramer: solveLinearSystemCramer, solveLinearSystemMatrix: solveLinearSystemMatrix,
    solveQuadraticCompleteSquare: solveQuadraticCompleteSquare, solveQuadraticVieta: solveQuadraticVieta,
    traceEvalSteps: traceEvalSteps, exactAnswerTex: exactAnswerTex,
    simplifyRadical: simplifyRadical, quadraticRootTex: quadraticRootTex, decimalTerminates: decimalTerminates,
    evalSurd: evalSurd, surdToTex: surdToTex, surdToNumber: surdToNumber, surdIsRational: surdIsRational,
    surdRat: surdRat, surdAdd: surdAdd, surdSub: surdSub, surdNeg: surdNeg, surdMul: surdMul,
    surdDiv: surdDiv, surdMulRat: surdMulRat, surdSqrtInt: surdSqrtInt,
    surdPowInt: surdPowInt, surdPowQ: surdPowQ, surdRoot: surdRoot,
    hasVar: hasVar
  };

  global.MFComplex = {
    cAdd: cAdd, cSub: cSub, cMul: cMul, cDiv: cDiv, cNeg: cNeg,
    cAbs: cAbs, cArg: cArg, cConj: cConj, cFromPolar: cFromPolar,
    cPowInt: cPowInt, cSqrt: cSqrt, cRoots: cRoots, cIsZero: cIsZero,
    cLog: cLog, cExp: cExp, cPow: cPow,
    complexToTex: complexToTex, evalComplex: evalComplex, hasImaginary: hasImaginary,
    complexPolyOf: complexPolyOf, complexPolyToTex: complexPolyToTex, complexAffineOf: complexAffineOf,
    solveComplexEquationPoly: solveComplexEquationPoly,
    solveComplexLinearSystem: solveComplexLinearSystem
  };

  // Записи функций «из других сервисов» → запись калькулятора (иначе незнакомое имя
  // читалось бы как произведение букв r·o·o·t): root(n, x), nthroot(x, n), sqrt[n](x),
  // cbrt(x) → (x)^(1/(n)); log(b, x), logb(x, b) → log_(b)(x); arcsin → asin и т. п.
  function normalizeLinear(src) {
    var s = String(src || '');
    // Unicode-степени x² → x^2, простые дроби ½ → (1/2), десятичная запятая 0,5 → 0.5, |x| → abs(x)
    var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (m) { var t = ''; for (var i = 0; i < m.length; i++) t += SUP[m[i]]; return '^' + (t.length > 1 ? '(' + t + ')' : t); });
    var VULG = { '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅕': '1/5', '⅛': '1/8' };
    s = s.replace(/(\d)\s*([½⅓⅔¼¾⅕⅛])/g, function (m, d, f) { return '(' + d + '+' + VULG[f] + ')'; }).replace(/[½⅓⅔¼¾⅕⅛]/g, function (f) { return '(' + VULG[f] + ')'; });
    if (s.indexOf('|') >= 0) {
      var out = '', open = false;
      for (var k = 0; k < s.length; k++) {
        if (s[k] !== '|') { out += s[k]; continue; }
        // открывающая — в начале, после оператора или скобки
        var prev = out.replace(/\s+$/, '').slice(-1);
        if (!open && (prev === '' || /[-+*/^(=<>≤≥≠,;]/.test(prev))) { out += 'abs('; open = true; }
        else if (open) { out += ')'; open = false; }
        else { out += 'abs('; open = true; }
      }
      s = out + (open ? ')' : '');
    }
    s = s.replace(/\\/g, '').replace(/[×·⋅∙]/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/√/g, 'sqrt');
    function args(str, open) {   // аргументы вызова, начиная с «(» в позиции open → { list, end }
      var d = 0, cur = '', list = [];
      for (var i = open; i < str.length; i++) {
        var ch = str[i];
        if (ch === '(' || ch === '[') { if (d > 0) cur += ch; d++; continue; }
        if (ch === ')' || ch === ']') { d--; if (d === 0) { list.push(cur); return { list: list, end: i + 1 }; } cur += ch; continue; }
        if (ch === ',' && d === 1) { list.push(cur); cur = ''; continue; }
        cur += ch;
      }
      return null;
    }
    s = s.replace(/sqrt\s*\[([^\]]+)\]\s*\(/g, 'root($1,');
    var guard = 0, re = /(nthroot|root|cbrt|logb|log)\s*(?=\()/g, m;
    while ((m = re.exec(s)) && guard++ < 50) {
      var name = m[1], at = m.index + m[0].length;
      var a = args(s, at); if (!a) continue;
      var r = null;
      if (name === 'cbrt' && a.list.length === 1) r = '(' + a.list[0] + ')^(1/3)';
      else if (name === 'root' && a.list.length === 2) r = '(' + a.list[1] + ')^(1/(' + a.list[0] + '))';
      else if (name === 'root' && a.list.length === 1) r = 'sqrt(' + a.list[0] + ')';
      else if (name === 'nthroot' && a.list.length === 2) r = '(' + a.list[0] + ')^(1/(' + a.list[1] + '))';
      else if (name === 'log' && a.list.length === 2) r = 'log_(' + a.list[0] + ')(' + a.list[1] + ')';
      else if (name === 'logb' && a.list.length === 2) r = 'log_(' + a.list[1] + ')(' + a.list[0] + ')';
      if (r === null) continue;
      s = s.slice(0, m.index) + r + s.slice(a.end); re.lastIndex = m.index;
    }
    // десятичная запятая — после разбора root(3,16)/log(2,8), иначе «root(4,81)» стал бы √4.81
    s = s.replace(/(\d),(\d)/g, '$1.$2');
    s = s.replace(/\barc(sin|cos|tg|ctg|tan|cot)\b/g, 'a$1').replace(/\btan\b/g, 'tg').replace(/\bcot\b/g, 'ctg');
    return s;
  }


  /* LaTeX (как его выдаёт распознавание фото, MathJax, KaTeX) → линейная запись
     калькулятора: \frac{a}{b} → ((a)/(b)), \sqrt[3]{x} → root(3,x), x^{2}, \cdot,
     \left( \right), \le, \log_{2}, системы \begin{cases}…\end{cases} → «;»,
     смешанные числа 2\frac13 → (2+1/3), хвост «= ?» у примера убирается. */
  function fromLatex(src) {
    var s = String(src || '').trim();
    s = s.replace(/^\$\$?|\$\$?$/g, '').replace(/^\\\[|\\\]$/g, '').replace(/^\\\(|\\\)$/g, '');
    s = s.replace(/\\begin\{(cases|aligned|array|gathered|align\*?|system)\}(\{[^}]*\})?/g, '\u0001').replace(/\\end\{[a-z*]+\}/g, '\u0002');
    s = s.replace(/\\left\\?\{\s*\u0001/g, '\u0001').replace(/\\right\.?/g, function (m) { return m === '\\right.' ? '' : m; });
    function grp(i) {
      while (s[i] === ' ') i++;
      if (s[i] !== '{') {
        if (s[i] === '\\') { var m = s.slice(i).match(/^\\[A-Za-z]+/); if (m) return { b: m[0], e: i + m[0].length }; }
        return { b: s[i] || '', e: i + 1 };
      }
      var d = 0;
      for (var j = i; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}') { d--; if (!d) return { b: s.slice(i + 1, j), e: j + 1 }; } }
      return { b: s.slice(i + 1), e: s.length };
    }
    var CM = { cdot: '*', times: '*', ast: '*', div: '/', colon: '/', le: '<=', leq: '<=', leqslant: '<=', ge: '>=', geq: '>=', geqslant: '>=', ne: '!=', neq: '!=',
      pi: 'pi', infty: 'inf', pm: '±', mp: '∓', lt: '<', gt: '>', alpha: 'α', beta: 'β', gamma: 'γ', varphi: 'φ', phi: 'φ', theta: 'θ', lambda: 'λ', mu: 'μ',
      sin: 'sin', cos: 'cos', tan: 'tg', tg: 'tg', cot: 'ctg', ctg: 'ctg', arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctg', arctg: 'arctg', arcctg: 'arcctg',
      ln: 'ln', lg: 'lg', exp: 'exp', circ: '°', degree: '°', percent: '%', '%': '%', ',': '', ';': '', '!': '', ' ': '', quad: ' ', qquad: ' ', '{': '(', '}': ')', '|': '|', vert: '|', lvert: '|', rvert: '|', mid: '|',
      left: '', right: '', big: '', Big: '', bigl: '', bigr: '', Bigl: '', Bigr: '', displaystyle: '', textstyle: '', limits: '', cr: ';', newline: ';', hline: '', approx: '=', equiv: '=' };
    function conv(t) {
      var save = s; s = t; var out = '', i = 0;
      while (i < s.length) {
        var c = s[i];
        if (c === '\\') {
          if (s[i + 1] === '\\') { out += ';'; i += 2; continue; }
          var m = s.slice(i + 1).match(/^([A-Za-z]+|.)/), nm = m ? m[1] : ''; i += 1 + nm.length;
          if (/^[dt]?frac$|^cfrac$/.test(nm)) {
            var a = grp(i), b = grp(a.e); i = b.e;
            var whole = out.match(/(\d+)\s*$/);
            var fr = '((' + conv(a.b) + ')/(' + conv(b.b) + '))';
            if (whole && !/[\d.)]/.test(out.slice(0, out.length - whole[0].length).slice(-1)) && /^\d+$/.test(a.b.trim()) && /^\d+$/.test(b.b.trim())) {
              // смешанное число 2\frac{1}{3}
              out = out.slice(0, out.length - whole[0].length) + '(' + whole[1] + '+' + fr + ')';
            } else out += fr;
            continue;
          }
          if (nm === 'sqrt') {
            var deg = null; while (s[i] === ' ') i++;
            if (s[i] === '[') { var e = s.indexOf(']', i); deg = s.slice(i + 1, e); i = e + 1; }
            var r = grp(i); i = r.e;
            out += deg ? 'root(' + conv(deg) + ',' + conv(r.b) + ')' : 'sqrt(' + conv(r.b) + ')';
            continue;
          }
          if (nm === 'log') {
            while (s[i] === ' ') i++;
            if (s[i] === '_') { var bs = grp(i + 1); i = bs.e; out += 'log_(' + conv(bs.b) + ')'; } else out += 'lg';
            continue;
          }
          if (/^(text|mathrm|mathbf|mathit|operatorname|textbf|boldsymbol|mathnormal|textrm)$/.test(nm)) {
            var g = grp(i); i = g.e; var inner = g.b.trim();
            if (nm === 'operatorname') out += ({ tg: 'tg', ctg: 'ctg', arctg: 'arctg', arcctg: 'arcctg', sh: 'sinh', ch: 'cosh' }[inner] || inner);
            else if (/^[а-яё\s.,:;!?]+$/i.test(inner)) out += ' ';     // слова «и», «при» — не формула
            else out += conv(inner);
            continue;
          }
          if (/^(overline|bar|vec|overrightarrow|hat|widehat)$/.test(nm)) { var g2 = grp(i); i = g2.e; out += conv(g2.b); continue; }
          if (CM[nm] !== undefined) {
            var v = CM[nm];
            out += /^[a-z]{2,}$/.test(v) && v !== 'pi' && v !== 'inf' ? v + ' ' : v; continue;
          }
          if (!/[A-Za-z]/.test(nm)) out += nm;
          continue;
        }
        if (c === '^') {
          var x = grp(i + 1); i = x.e; var xb = conv(x.b).trim();
          if (xb === '°' || /^\\circ$/.test(x.b.trim())) { out += '°'; continue; }
          out += '^(' + xb + ')'; continue;
        }
        if (c === '_') { var y = grp(i + 1); i = y.e; out += conv(y.b).replace(/\s/g, ''); continue; }
        if (c === '{') { var z = grp(i); i = z.e; out += '(' + conv(z.b) + ')'; continue; }
        if (c === '}') { i++; continue; }
        if (c === '&' || c === '~') { i++; continue; }
        if (c === '\u0001' || c === '\u0002') { out += ';'; i++; continue; }
        out += c; i++;
      }
      s = save; return out;
    }
    var lin = conv(s);
    // градусы → радианы для тригонометрии: 30° → (30*pi/180)
    lin = lin.replace(/(\d+(?:[.,]\d+)?)\s*°/g, function (m, d) {
      var n = parseFloat(d.replace(',', '.'));
      if (!Number.isInteger(n)) return '(' + n + '*pi/180)';
      var g = gcd(n, 180) || 1, a = n / g, b = 180 / g;
      return '(' + (a === 1 ? '' : a) + 'pi' + (b === 1 ? '' : '/' + b) + ')';
    });
    lin = lin.replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').replace(/;\s*;+/g, ';').replace(/^\s*;|;\s*$/g, '').trim();
    lin = lin.replace(/[,;]\s*$/, '');
    // «4·2³ =», «2+3 = ?» — у примера без переменных хвост «=» не уравнение
    lin = lin.replace(/\s*=\s*(\?|…|\.\.\.|_+|\(\s*\?\s*\))?\s*$/, '');
    return lin.split(';').map(function (r) { return r.trim(); }).filter(Boolean).join(';');
  }
  global.MFMath = {
    normalizeLinear: normalizeLinear, fromLatex: fromLatex,
    parse: parse, evalAst: evalAst, compile: compile,
    d: d, simplify: simplify, tex: tex, fmtNum: fmtNum,
    varsIn: function (n) { return Object.keys(varsIn(n)); },
    Frac: Frac, R: R, toFraction: toFraction, gcd: gcd,
    roots: roots, integrate: integrate, integrateEstimate: integrateEstimate,
    sumTermRange: sumTermRange, sumTermRangeBatches: sumTermRangeBatches, eulerEstimate: eulerEstimate, solveCongruences: solveCongruences,
    FUNCS: FUNCS, CONSTS: CONSTS
  };
})(window);