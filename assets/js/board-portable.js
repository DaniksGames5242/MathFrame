/* Private, local-only MathFrame board interchange. No URLs, code or remote metadata. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.MFBoardPortable = api;
})(typeof globalThis === 'undefined' ? this : globalThis, () => {
    'use strict';
    const FORMAT = 'mathframe-local-board', VERSION = 1, MAX_BYTES = 8 * 1024 * 1024;
    const MAX_PAGES = 100, MAX_ITEMS = 5000, MAX_POINTS = 100000;
    const backgrounds = new Set('none cells grid lines dots mm iso polar pr'.split(' '));
    const solids = new Set('cube box pyr tpyr prism cyl cone sph'.split(' '));
    const texWords = new Set(('frac dfrac tfrac sqrt text mathrm mathbf mathit operatorname left right cdot times div pm mp neq ne le leq ge geq lt gt approx sim infty pi alpha beta gamma delta epsilon varepsilon theta phi varphi lambda mu sigma rho tau omega Gamma Delta Theta Lambda Sigma Omega sin cos tan cot arcsin arccos arctan ln log exp lim sum prod int iint oint in notin subset subseteq cup cap to rightarrow leftarrow implies iff overline vec hat bar begin end quad qquad cases matrix pmatrix bmatrix vmatrix dots ldots cdots partial nabla forall exists land lor vert Vert'.split(' ')));
    const shapeFields = {
        line: 'x1 y1 x2 y2', arrow: 'x1 y1 x2 y2', rect: 'x1 y1 x2 y2',
        circle: 'x1 y1 x2 y2 nc', ellipse: 'x1 y1 x2 y2', arc: 'x1 y1 x2 y2 sw',
        pen: 'p pr v th tp', poly: 'p cl', angle: 'p arc nl mk',
        point: 'x y', curtain: 'x y w h',
        text: 'x y s text fx', tex: 'x y w h latex expr hEx',
        solid: 'kind sx sy sz cx cy yaw pitch x y w h lw lb exact3 scale3 plane3 plane3text',
    };
    const types = Object.keys(shapeFields);
    const common = 'id pg t z c w label rot lk hid sw dash ls dl fill fc alpha ex1 ex2';
    const numeric = new Set('x y x1 y1 x2 y2 w h s hEx sx sy sz cx cy yaw pitch lw scale3 rot sw arc nl mk nc v th tp z alpha dl'.split(' '));
    const boolOrFlag = new Set('cl lk hid fill ex1 ex2 exact3'.split(' '));
    const colour = /^(?:ink|contrast|#[\da-f]{3}|#[\da-f]{6}|#[\da-f]{8})$/i;
    const id = /^[A-Za-z0-9][A-Za-z0-9-]{0,47}$/;
    const pageId = /^p[A-Za-z0-9]{1,24}$/;
    const fail = s => { throw new Error(s); };
    const obj = (x, fields) => {
        if (!x || Object.getPrototypeOf(x) !== Object.prototype ||
            Object.keys(x).some(k => !fields.includes(k))) fail('Файл содержит неподдерживаемые поля.');
    };
    const str = (x, n) => {
        if (typeof x !== 'string' || x.length > n || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(x)) fail('Некорректный или слишком длинный текст.');
    };
    function num(x, n = 1e7) {
        if (typeof x !== 'number' || !Number.isFinite(x) || Math.abs(x) > n) fail('Число вне допустимого диапазона.');
    }
    function list(x, n, f) {
        if (!Array.isArray(x) || x.length > n) fail('Некорректный или слишком длинный список.');
        for (const v of x) f(v);
    }
    function tex(s) {
        str(s, 1024);
        const env = /\\(?:begin|end)\s*\{([^}]*)\}/g;
        const clean = s.replace(env, (_, name) => {
            if (!/^(?:cases|[pbv]?matrix|aligned|array)$/.test(name)) fail('Эта формула не поддерживается в резервной копии.');
            return '';
        });
        if (/[<>]/.test(clean) && /<\/?[A-Za-z]+[^>]*>/.test(clean)) fail('Разметка в формуле не поддерживается.');
        let depth = 0;
        for (const token of clean.match(/\\[a-zA-Z]+|\\.|[{}]/g) || []) {
            if (token === '{') { if (++depth > 20) fail('Формула слишком глубоко вложена.'); }
            else if (token === '}') { if (--depth < 0) fail('Непарные скобки в формуле.'); }
            else if (!texWords.has(token.slice(1)) && !/^\\[ ,;!{}|%_&#$\\]$/.test(token)) fail('Эта формула не поддерживается в резервной копии.');
            else if (/^\\(?:begin|end)$/.test(token)) fail('Эта формула не поддерживается в резервной копии.');
        }
        if (depth !== 0 || /\\$/.test(clean)) fail('Непарные скобки в формуле.');
    }
    // Safe MathField nodes only; an inline formula remains editable as a structured field.
    function formulaTree(raw) {
        str(raw, 16000);
        if (!raw) return;
        let root;
        try { root = JSON.parse(raw); } catch { fail('Повреждённое поле формулы.'); }
        const rows = { frac: 'num den', sqrt: 'idx rad', sup: 'exp', sub: 'sub', paren: 'body', abs: 'body', norm: 'body', accent: 'body', bigop: 'lo hi body dv', lim: 'to body' };
        let count = 0;
        function visit(n, depth, isRow = false) {
            if (++count > 512 || depth > 20 || !n || typeof n !== 'object' || (isRow && n.t !== 'row')) fail('Повреждённое или слишком сложное поле формулы.');
            if (n.t === 'row' || n.t === 'cases') {
                const k = n.t === 'row' ? 'k' : 'rows';
                obj(n, ['t', k]); list(n[k], 256, x => visit(x, depth + 1, k === 'rows')); return;
            }
            if (n.t === 'ch' || n.t === 'fnname') {
                const k = n.t === 'ch' ? 'v' : 'name';
                obj(n, ['t', k, 'c']); str(n[k], 24);
                if (typeof n.c !== 'string' || !/^(?:num|op|var|fn|fnname|const|rel|punct|func)$/.test(n.c) || /[\\{}<&]/.test(n[k])) fail('Неподдерживаемый символ формулы.');
                return;
            }
            if (!Object.hasOwn(rows, n.t)) fail('Неизвестный вид поля формулы.');
            const f = rows[n.t].split(' ');
            const enums = n.t === 'paren' ? { l: /^[(\[]$/, r: /^[)\]]$/ } : n.t === 'accent' ? { kind: /^(bar|vec|hat)$/ } : n.t === 'bigop' ? { op: /^(int|sum|prod)$/ } : {};
            obj(n, ['t', ...f, ...Object.keys(enums)]);
            for (const [k, re] of Object.entries(enums)) if (!re.test(n[k])) fail('Некорректное поле формулы.');
            for (const k of f) if (n[k] !== null || !['idx','dv'].includes(k)) visit(n[k], depth + 1, true);
        }
        visit(root, 0, true);
    }
    function validate(x) {
        obj(x, ['format','version','name','pages','background','items']);
        if (x.format !== FORMAT || x.version !== VERSION) fail('Неподдерживаемый формат или версия копии MathFrame.');
        str(x.name, 80);
        if (!backgrounds.has(x.background)) fail('Неизвестный фон доски.');
        const pg = new Set(), ids = new Set();
        list(x.pages, MAX_PAGES, p => {
            obj(p, ['id','name']); str(p.name, 80);
            if (typeof p.id !== 'string' || !pageId.test(p.id) || pg.has(p.id)) fail('Некорректный или повторяющийся лист.');
            pg.add(p.id);
        });
        if (!pg.size) fail('В копии нет листов.');
        let points = 0;
        list(x.items, MAX_ITEMS, it => {
            if (!it || !types.includes(it.t)) fail('Эта версия копии не поддерживает один из объектов доски.');
            obj(it, (common + ' ' + shapeFields[it.t]).split(' '));
            if (typeof it.id !== 'string' || !id.test(it.id) || ids.has(it.id) || (Object.hasOwn(it,'pg') && typeof it.pg !== 'string') || !pg.has(it.pg || 'p1')) fail('Некорректный объект или его лист.');
            ids.add(it.id);
            const required = it.t === 'solid' ? 'x y w h cx cy sx sy sz yaw pitch lw' :
                ['line','arrow','rect','circle','ellipse','arc'].includes(it.t) ? 'x1 y1 x2 y2 w' :
                ['pen','poly','angle'].includes(it.t) ? 'w' :
                it.t === 'text' ? 'x y s' : it.t === 'tex' ? 'x y w h hEx' : it.t === 'curtain' ? 'x y w h' : 'x y w';
            for (const k of required.split(' ')) num(it[k]);
            for (const [k,v] of Object.entries(it)) {
                if (numeric.has(k)) { num(v, k === 'z' ? 1e15 : 1e7); if (['w','h','s','hEx','sx','sy','sz','scale3','lw'].includes(k) && v < 0) fail('Отрицательный размер объекта.'); }
                else if (boolOrFlag.has(k)) { if (![true,false,0,1].includes(v)) fail('Некорректный флаг объекта.'); }
                else if (k === 'c' || k === 'fc') { if (typeof v !== 'string' || !colour.test(v)) fail('Некорректный цвет.'); }
                else if (k === 'label') str(v, 120);
                else if (['dash','ls'].includes(k) && !['solid','dash','long','dot','dashdot','double'].includes(v)) fail('Некорректный стиль линии.');
            }
            if (['pen','poly','angle'].includes(it.t)) {
                list(it.p, 16000, v => num(v));
                if (it.p.length < (it.t === 'angle' ? 6 : 2) || it.p.length % 2) fail('Повреждённый список точек.');
                points += it.p.length / 2;
                if (it.pr !== undefined) list(it.pr, 8000, v => { num(v, 4); if (v < 0) fail('Некорректный нажим.'); });
                if (points > MAX_POINTS) fail('Слишком много точек для резервной копии.');
            }
            if (it.t === 'text') {
                str(it.text, 5000);
                const formulas = [...it.text.matchAll(/\$([^$\n]+)\$/g)];
                for (const f of formulas) tex(f[1]);
                if (it.fx !== undefined) {
                    list(it.fx, formulas.length, formulaTree);
                    if (it.fx.length !== formulas.length) fail('Поля формулы не соответствуют тексту.');
                }
            }
            if (it.t === 'tex') { tex(it.latex); str(it.expr, 2048); }
            if (it.t === 'solid') {
                if (!solids.has(it.kind) || [it.w,it.h,it.sx,it.sy,it.sz,it.scale3 ?? 1].some(v => !(v > 0))) fail('Некорректное или неподдерживаемое 3D-тело.');
                if (it.lb !== undefined) list(it.lb, 96, v => str(v, 24));
                if (it.plane3 !== undefined || it.plane3text !== undefined) fail('Сечения 3D-тел пока не поддерживаются в резервной копии.');
            }
        });
        return x;
    }
    function parse(source) {
        if (typeof source !== 'string' || new TextEncoder().encode(source).byteLength > MAX_BYTES) fail('Файл больше 8 МБ.');
        let x;
        try { x = JSON.parse(source); } catch { fail('Не удалось прочитать файл JSON.'); }
        return validate(x);
    }
    function encode(name, data) {
        if (data.items.length > MAX_ITEMS || data.pages.length > MAX_PAGES) fail('В копии может быть не более 100 листов и 5 000 объектов.');
        const raw = JSON.stringify({format:FORMAT, version:VERSION, name, pages:data.pages, background:data.bg,
            items:data.items.map(o => {
                const x = {...o};
                delete x._sz; // rendered/cache state must not be persisted in an interchange file
                return x;
            }),
        });
        parse(raw);
        return raw;
    }
    return Object.freeze({ format:FORMAT, version:VERSION, maxBytes:MAX_BYTES, parse, encode });
});
