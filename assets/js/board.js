// ===== ЭЛЕКТРОННАЯ ДОСКА (pages/board.html, /board/) =====
// Векторная доска на <canvas>: каждый штрих/фигура/картинка — объект с id в мировых
// координатах, поэтому поле бесконечное, масштаб не портит линии, а отмена — это
// обратные операции (добавить/удалить/изменить объекты).
//
// Два режима:
//  • личные доски — список в localStorage, содержимое в IndexedDB этого браузера;
//  • общая доска (/board/?b=<id>) — живёт в Firestore: boards/{id} (фон),
//    boards/{id}/items/{itemId} (объекты), boards/{id}/peers/{peerId} (курсоры
//    и недорисованный штрих участников). Ссылку может открыть и рисовать любой,
//    у кого она есть и кто вошёл в аккаунт. Правила — в админке (Правила Firestore).
(function () {
    'use strict';

    const $ = (id) => document.getElementById(id);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function motionEnabled() {
        const flags = document.documentElement.classList;
        return !reducedMotion.matches && !flags.contains('mf-perf') && !flags.contains('mf-no-motion');
    }
    const STORE = 'mf-board-v1';
    const MAX_HISTORY = 100;
    const IMG_MAX_SIDE = 1600;
    const IMG_MAX_BYTES = 900 * 1024;           // документ Firestore — до 1 МиБ
    const PEER_TTL = 40000;

    const ICONS = {
        select: '<path d="M3 3 21 10l-7.5 2.5 5.5 5.5-2.5 2.5-5.5-5.5-2.5 7z"/>',
        pen: '<path d="M3 21l1.2-5.2L16.5 3.5a2.83 2.83 0 0 1 4 4L8.2 19.8 3 21Z"/><path d="m14 6 4 4"/>',
        marker: '<path d="m15 3-7.5 7.5a1.4 1.4 0 0 0 0 2l4 4a1.4 1.4 0 0 0 2 0L21 9M8.5 13.5l-4 4 2 2 4-4M3 21h7"/>',
        eraser: '<path d="m3.3 13.5 10-10a2 2 0 0 1 2.8 0l4.4 4.4a2 2 0 0 1 0 2.8L10.2 21H8l-4.7-4.7a2 2 0 0 1 0-2.8ZM7 10l7 7M10 21h11"/>',
        line: '<path d="M6.5 17.5 17.5 6.5"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/>',
        arrow: '<path d="M5 19 19 5M9 5h10v10"/>',
        rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
        ellipse: '<ellipse cx="12" cy="12" rx="9" ry="6.5"/>',
        text: '<path d="M4 7V4h16v3M12 4v16M8 20h8"/>',
        formula: '<path d="M3 19.5c2.6 1.3 4.1-.2 4.7-3.1l1.9-9.2C10.2 4.3 12 3 14.5 4M5.5 10h7M13 13l6 7m1-7-8 7"/>',
        point: '<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
        circle: '<circle cx="12" cy="12" r="9"/><path d="m12 12 7-5.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
        poly: '<path d="m5 17 2.4-10M10 5.5l8 3M19.5 11 17 18M15 19.8 6.5 19"/><g fill="currentColor"><circle cx="4.5" cy="18.5" r="1.25"/><circle cx="8" cy="5" r="1.25"/><circle cx="20" cy="9" r="1.25"/><circle cx="16.5" cy="20" r="1.25"/></g>',
        angle: '<path d="M21 19H3L16 4M10 19a7 7 0 0 0-2.4-5.3"/>',
        mark: '<path d="M3 20 21 4M8 11l5 5M11 8l5 5"/>',
        extend: '<path d="M2 19 22 5" stroke-dasharray="3 3"/><path d="M7 15.5 15 10"/><circle cx="7" cy="15.5" r="1.6" fill="currentColor"/><circle cx="15" cy="10" r="1.6" fill="currentColor"/>',
        cons: '<path d="M4 20 12 4l8 16z"/><path d="M12 4v16" stroke-dasharray="2 2"/><circle cx="12" cy="20" r="1.5" fill="currentColor"/>',
        ruler: '<rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M6 7v4M10 7v2.5M14 7v4M18 7v2.5"/>',
        prot: '<path d="M2 17a10 10 0 0 1 20 0ZM7 17a5 5 0 0 1 10 0M12 7v2M5 10l1.5 1.5M19 10l-1.5 1.5M12 15v2"/>',
        sectionBack: '<path d="M9 4 3 10l6 6M3 10h11a6 6 0 0 1 6 6v3"/>',
        sectionDelete: '<path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',
        sectionClose: '<path d="m6 6 12 12M6 18 18 6"/>',
        shapes: '<path d="m12 2 5 8H7z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.6"/>',
        compass: '<circle cx="12" cy="6.5" r="2.5"/><path d="M12 2v2M10.6 8.6 5 22M13.4 8.6 19 22M3 13.5a12 12 0 0 0 18 0"/>',
        curtain: '<rect x="3" y="3" width="18" height="4" rx="1"/><path d="M5 7v10h14V7M12 17v4M10 21h4"/>',
        laser: '<path d="m3 18 9-9 3 3-9 9-3-3ZM10 11l3 3M17 7l4-4M13 5V2M19 11h3"/>',
        pan: '<path d="M6 13V6.5a2 2 0 0 1 4 0V10m0-4V4a2 2 0 0 1 4 0v6m0-3.5a2 2 0 0 1 4 0V11m0-2a1.8 1.8 0 0 1 3.6 0v5.5a7.5 7.5 0 0 1-7.5 7.5H12a8 8 0 0 1-6-2.7l-3.8-4.4a2 2 0 0 1 3-2.6L8 15"/>',
    };
    const TOOLS = [
        ['select', 'Выбор и перемещение (V)', 'v'],
        ['pen', 'Перо (P)', 'p'], ['marker', 'Маркер-выделитель (M)', 'm'], ['eraser', 'Ластик (E)', 'e'],
        ['line', 'Отрезок (L)', 'l'],
        ['point', 'Точка (K)', 'k'],
        ['text', 'Текст и формулы (T): формула — кнопкой ƒx или Ctrl+M', 't'], ['laser', 'Указка (J): след гаснет сам, участники его видят', 'j'], ['pan', 'Рука — сдвиг (H)', 'h'],
    ];
    // инструменты из меню «Фигуры» — со своими горячими клавишами
    const EXTRA_KEYS = { c: 'circle', o: 'ellipse', g: 'poly', u: 'angle', r: 'shape' };
    // 'ink' — цвет «по теме»: светлый на тёмной доске, тёмный на светлой.
    // 'contrast' — чёрный или белый по яркости того, что находится под штрихом.
    const COLORS = ['ink', 'contrast', '#e5484d', '#3e8bff', '#30a46c', '#f2a25c', '#9b6bff'];
    const SIZES = [2, 4, 8, 16];
    const PEER_COLORS = ['#e5484d', '#3e8bff', '#30a46c', '#f2a25c', '#9b6bff', '#d6409f', '#12a594', '#e38d2c'];

    const mobileBoardQuery = matchMedia('(max-width:700px), (max-width:950px) and (max-height:560px) and (pointer:coarse)');
    const mobileBoard = () => mobileBoardQuery.matches;
    // Android Chrome/WebView может представить промежуточный кадр desynchronized
    // (copy, сетка, затем объекты). Сенсорные устройства получают целый кадр
    // из невидимого буфера одной операцией, без очистки видимого холста.
    const stage = $('bdStage'), canvas = $('bdCanvas');
    const bufferedBoard = mobileBoard() || matchMedia('(any-pointer:coarse)').matches;
    const displayCtx = canvas.getContext('2d', bufferedBoard ? {alpha:false,desynchronized:false} : {desynchronized:true}) || canvas.getContext('2d');
    const frameCv = bufferedBoard ? document.createElement('canvas') : canvas;
    const ctx = bufferedBoard ? frameCv.getContext('2d', {alpha:false}) : displayCtx;
    const boardEl = $('board');

    let items = [];                             // отсортированы по z
    let bg = 'cells';
    let view = { x: 0, y: 0, k: 1 };            // экран = (мир − (x,y)) · k
    let vectorMode = false;
    let tool = 'pen', color = 'contrast', size = 4;
    let undo = [], redo = [];
    let sectionDraft = null, solidEditor = null;
    let cur = null;                             // объект, который рисуется сейчас
    let drag = null;                            // перемещение/масштаб в режиме «Выбор»
    let sel = [];                               // id выбранных объектов
    // Листы (страницы) доски: у объекта pg — id листа (нет — первый лист 'p1')
    let pages = [{ id: 'p1', name: '' }], curPage = 'p1';
    const pageViews = {};
    // видимый сейчас объект: на текущем листе и не скрытое решение
    const inView = (it) => !it.hid && (it.pg || 'p1') === curPage;
    // можно ли менять доску (общая доска «только просмотр» — менять может только владелец)
    const canEdit = () => !previewPending && (!shared || shared.owner || shared.mode !== 'view');
    let previewPending = false;
    let spaceDown = false, panDrag = null;
    const pointers = new Map();
    let pinch = null;
    let textEd = null, textSize = null;
    const defaultTextSize = () => textSize ?? 24 / view.k;
    const paragraphLimit = x => Math.max(80, Math.min(440, W - x - 24)) / view.k;
    let geo = null;                             // многоугольник/угол, который строится щелчками
    let dpr = 1, W = 0, H = 0, uiZ = 1;
    let restoredContentView = false, viewTouched = false;
    let viewSet = false;                        // без сохранённого вида начало координат — в центре

    const rid = (n = 20) => {
        const a = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const r = crypto.getRandomValues(new Uint8Array(n));
        return Array.from(r, (b) => a[b % a.length]).join('');
    };
    const clone = (o) => JSON.parse(JSON.stringify(o));
    const byId = (id) => items.find((i) => i.id === id);
    const sortItems = () => items.sort((a, b) => (a.z || 0) - (b.z || 0));
    const newZ = () => Date.now() + Math.random();

    // ================= ХРАНЕНИЕ: личная доска / общая доска =================
    const params = new URLSearchParams(location.search);
    // Настольное приложение (desktop/): один пользователь, без сети — без общих досок и входа
    const DESK = !!window.MF_DESKTOP;
    const deskOffline = () => { if (DESK && navigator.onLine === false) throw new Error('нет подключения к интернету — эта функция работает только онлайн'); };
    let shared = null;   // { id, db, ref, unsub[], peerId, peerRef, peers: Map }

    // Личные доски: список — в localStorage (mf-boards), содержимое — в IndexedDB
    // (без ограничения 5 МБ localStorage, поэтому у личных досок лимитов нет).
    const IDX = 'mf-boards', CUR = 'mf-board-cur', RECENT = 'mf-boards-recent';
    let localId = null;
    const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    let idbP = null, boardDb = null;
    function idb() {
        if (!idbP) idbP = new Promise((ok, fail) => {
            const r = indexedDB.open('mf-board', 1);
            r.onupgradeneeded = () => r.result.createObjectStore('boards');
            r.onsuccess = () => { boardDb = r.result; ok(boardDb); };
            r.onerror = () => fail(r.error);
        });
        return idbP;
    }
    function idbDo(mode, fn) {
        // При pagehide браузер может закрыть вкладку до автозавершения транзакции.
        // Если база уже открыта, передаём запись и commit в том же обработчике.
        if (!boardDb) return idb().then(() => idbDo(mode, fn));
        return new Promise((ok, fail) => {
            const tx = boardDb.transaction('boards', mode), st = tx.objectStore('boards');
            const req = fn(st);
            tx.oncomplete = () => ok(req && req.result);
            tx.onabort = tx.onerror = () => fail(tx.error);
            if (mode === 'readwrite') tx.commit?.();
        });
    }
    const idbGet = (id) => idbDo('readonly', (st) => st.get(id));
    const idbPut = (id, v) => idbDo('readwrite', (st) => st.put(v, id));
    const idbDel = (id) => idbDo('readwrite', (st) => st.delete(id));
    // Кэш привязан к вкладке: не показываем его в другой сессии браузера.
    const cacheSession = (() => { try { let v = sessionStorage.getItem('mf-board-cache-session'); if (!v) { v = rid(20); sessionStorage.setItem('mf-board-cache-session', v); } return v; } catch (e) { return null; } })();
    let cloudCacheTimer = 0;
    function cacheShared() {
        clearTimeout(cloudCacheTimer);
        cloudCacheTimer = setTimeout(() => {
            if (!shared || previewPending || !cacheSession) return;
            idbPut('shared:' + shared.id, { session: cacheSession, items, bg, pages, view, name: shared.name }).catch(() => {});
        }, 200);
    }
    async function previewShared(id) {
        previewPending = true;
        const saved = await idbGet('shared:' + id).catch(() => null);
        if (!saved || saved.session !== cacheSession || !Array.isArray(saved.items)) return;
        items = saved.items; bg = saved.bg || 'cells';
        if (saved.pages && saved.pages.length) pages = saved.pages;
        if (!pages.some(p => p.id === curPage)) curPage = pages[0].id;
        setTitle(saved.name); pageBar(); render();
        setStatus('wait', 'Сохранённая копия · подключение…');
    }
    function clearSharedPreview(id) {
        items = []; previewPending = true; render();
        idbDel('shared:' + id).catch(() => {});
    }
    const localList = () => lsGet(IDX, []);
    function newLocal(name, data) {
        const list = localList(), id = rid(12), now = Date.now();
        list.push({ id, name: name || 'Доска ' + (list.length + 1), created: now, updated: now });
        lsSet(IDX, list);
        return idbPut(id, data || { items: [], bg: 'cells' }).then(() => id);
    }
    async function loadLocal(wanted) {
        // перенос старой единственной доски (mf-board-v1) в список
        let old = null;
        try { old = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) {}
        if (old && Array.isArray(old.items)) {
            await newLocal('Моя доска', old);
            try { localStorage.removeItem(STORE); } catch (e) {}
        }
        let list = localList();
        if (!list.length) { await newLocal('Моя доска'); list = localList(); }
        const cur = list.find((b) => b.id === wanted) || list.find((b) => b.id === lsGet(CUR, '')) || list[0];
        localId = cur.id;
        lsSet(CUR, localId);
        const s = await idbGet(localId).catch(() => null);
        if (s && Array.isArray(s.items)) {
            items = s.items.map((it, i) => Object.assign({ z: i }, it, { id: it.id || rid(12) }));
            bg = s.bg || 'cells';
            if (Array.isArray(s.pages) && s.pages.length) pages = s.pages;
            const last = lsGet('mf-board-page-' + localId, '');
            curPage = pages.find(p => p.id === last)?.id || pages[0].id;
        }
        sortItems();
        setTitle(cur.name);
    }
    let saveT = 0;
    function flushLocal() {
        if (!saveT || shared || !localId) return;
        clearTimeout(saveT);
        saveT = 0;
        idbPut(localId, { items, bg, view, pages }).catch(() => toast('Не удалось сохранить доску в браузере'));
        const list = localList(), b = list.find((x) => x.id === localId);
        if (b) { b.updated = Date.now(); lsSet(IDX, list); }
    }
    function saveLocal() {
        if (shared || !localId) return;
        clearTimeout(saveT);
        saveT = setTimeout(flushLocal, 250);
    }
    window.addEventListener('pagehide', () => {
        if (!localId || shared || !localList().some(b => b.id === localId)) return;
        // При F5 браузер может не передать редактору blur. Запишем и активный абзац.
        try {
            if (textEd) closeText();
            if (lblEd) closeLabel(true);
        } finally { flushLocal(); }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) flushLocal(); });
    // Окна вычислений локальны. Только явная вставка меняет историю доски.
    let calculators;
    const calcAllowed = () => !previewPending && (shared ? shared.owner || !shared.noCalc : !sharedId);
    function calculatorInput() {
        const picked = selItems();
        if (picked.length !== 1) return '';
        const it = picked[0];
        if (it.t === 'text') return textForSolve(it);
        if (it.t === 'tex') return it.expr || latexToLinear(it.latex);
        if (it.t === 'plot') return it.fns.map(f => f.e).join(';');
        return '';
    }
    function calculatorResult(result, win) {
        if (!calcAllowed() || !canEdit()) return;
        if (result.plot) {
            const fns = result.plot.map((e, i) => ({ e, l:'y=' + e, c:FN_COLORS[i] }));
            if (!fns.length || fns.length > FN_COLORS.length || fns.some(f => !compileFn(f.e)))
                return toast('Для доски нужна функция от x, например y = x²');
            const pr = {};
            for (const n of fnParams(fns)) pr[n] = { v:1, lo:-5, hi:5 };
            return placePlot({ t:'plot', c:'ink', xr:[-6,6], yr:[-5,5], fns, pr });
        }
        const it = { id:rid(12), z:newZ(), t:'text', text:result.text.slice(0,5000), w:0, s:20/view.k, c:'ink' };
        const frame = canvas.getBoundingClientRect(), r = win.getBoundingClientRect();
        // По возможности оставляем ответ на открытой части холста.
        const spaces = [
            [0,0,r.left-frame.left,frame.height], [r.right-frame.left,0,frame.right-r.right,frame.height],
            [0,0,frame.width,r.top-frame.top], [0,r.bottom-frame.top,frame.width,frame.bottom-r.bottom]
        ];
        const b = layoutText(it);
        const area = spaces.filter(([, , w,h]) => w > b.w * view.k * uiZ + 32 && h > b.h * view.k * uiZ + 64)
            .sort((a,b) => b[2]*b[3] - a[2]*a[3])[0];
        const [x,y,w,h] = area || [0,0,frame.width,frame.height];
        const c = toWorld((x+w/2)/uiZ, (y+h/2)/uiZ);
        it.x = c.x - b.w/2; it.y = c.y - b.h/2;
        if (commit({ add:[it] }) !== false) { selectMade([it]); return !area; }
    }

    function syncOwnerCfg() {
        const box = $('bdOwnerCfg'); if (!box) return;
        box.hidden = !(shared && shared.owner);
        $('bdNoSolve').checked = !(shared && shared.noSolve);
        $('bdNoSketch').checked = !(shared && shared.noSketch);
        $('bdNoCalc').checked = !shared?.noCalc;
        calculators?.sync();
        if ($('bdMode')) $('bdMode').value = shared && shared.mode === 'view' ? 'view' : 'edit';
    }
    function setTitle(name) {
        const el = $('bdBoardName');
        if (el) el.textContent = name || 'Доска';
        document.title = (name ? name + ' — ' : '') + 'Доска — MathFrame';
    }
    function saveView() {
        if (!shared) return saveLocal();
        try { sessionStorage.setItem('mf-board-view-' + shared.id, JSON.stringify(view)); } catch (e) {}
    }

    // Все изменения объектов идут через эти три функции — они же пишут в Firestore.
    function putItems(list) {
        for (const it of list) {
            const i = items.findIndex((x) => x.id === it.id);
            if (i >= 0) items[i] = it; else items.push(it);
        }
        sortItems();
        if (shared) writeItems(list, (batch, ref, it) => {
            const data = { ...it }; delete data._sz;
            batch.set(ref.doc(it.id), data);
        });
        saveLocal();
    }
    function dropItems(ids) {
        for (const id of ids) imgCache.delete(id);
        items = items.filter((x) => !ids.includes(x.id));
        if (sel.length) sel = sel.filter((id) => !ids.includes(id));
        if (shared) writeItems(ids, (batch, ref, id) => batch.delete(ref.doc(id)));
        saveLocal();
    }
    function setBg(v) {
        if (v !== bg) boardTransition('paper');
        bg = v; $('bdBg').value = v;
        if (shared) shared.ref.set({ bg: v, updatedAt: Date.now() }, { merge: true }).catch(syncError);
        saveLocal(); render();
    }

    // ---------- история: операции и обратные к ним ----------
    // op = { add: [items] } | { del: [items] } | { mod: [[before, after], …] }
    function apply(op, reverse) {
        if (op.add) reverse ? dropItems(op.add.map((i) => i.id)) : putItems(op.add.map(clone));
        if (op.del) reverse ? putItems(op.del.map(clone)) : dropItems(op.del.map((i) => i.id));
        if (op.mod) putItems(op.mod.map((p) => clone(p[reverse ? 0 : 1])));
    }
    // Лимиты общей (серверной) доски; у личных досок и у администраторов их нет.
    const CLOUD_MAX_BOARDS = 10, CLOUD_MAX_ITEMS = 5000, CLOUD_MAX_BYTES = 5 * 1024 * 1024;
    const sizeOf = (it) => JSON.stringify(it).length;
    function overLimit(op) {
        if (!shared || shared.noLimit || !op.add && !op.mod) return false;
        let n = items.length, bytes = 0;
        for (const it of items) bytes += it._sz || (it._sz = sizeOf(it));
        for (const it of op.add || []) { n++; bytes += sizeOf(it); }
        for (const it of op.del || []) { n--; bytes -= sizeOf(it); }
        for (const [a, b] of op.mod || []) bytes += sizeOf(b) - sizeOf(a);
        if (n > CLOUD_MAX_ITEMS) { toast('На общей доске может быть не больше ' + CLOUD_MAX_ITEMS + ' объектов'); return true; }
        if (bytes > CLOUD_MAX_BYTES) { toast('Общая доска заполнена (лимит ' + (CLOUD_MAX_BYTES >> 20) + ' МБ) — удалите лишнее, например большие картинки'); return true; }
        return false;
    }
    function commit(op, interpolate = false) {
        if (!canEdit()) { toast('Владелец доски включил режим «только просмотр»'); render(); return false; }
        if (overLimit(op)) { render(); return false; }
        for (const it of op.add || []) { if (!it.pg && curPage !== 'p1') it.pg = curPage; }
        if (cur?.brush) boardTransition('pixels', [...(op.del || []), ...(op.mod || []).map(([before]) => before)], 0, cur.brush);
        else if (op.del?.length) historyTransition('remove',op);
        apply(op, false);
        // зависимые построения (середина, перпендикуляр, …) пересчитываются вслед за опорными точками
        const dep = depsAfter(op);
        if (dep.length) {
            // Один объект может быть и в операции, и среди пересчитанных зависимостей.
            // Отмена должна возвращать исходное состояние только один раз.
            putItems(dep.map(([, after]) => after));
            for (const [before, after] of dep) {
                const added = op.add?.findIndex(it => it.id === after.id) ?? -1;
                const changed = op.mod?.find(pair => pair[0].id === after.id);
                if (added >= 0) op.add[added] = after;
                else if (changed) changed[1] = after;
                else (op.mod ||= []).push([before, after]);
            }
        }
        record(op);
        if (cur?.brush || op.del?.length) return;
        if (op.add?.length && !cur?.p) boardTransition('reveal', op.add);
        else if (op.mod?.length && !cur) {
            if (interpolate) historyTransition('change', op);
            else boardTransition('change', op.mod.flat());
        }
    }
    function record(op) {
        undo.push(op);
        if (undo.length > MAX_HISTORY) undo.shift();
        redo = [];
        syncHistory();
    }
    function syncHistory() {
        $('bdUndo').disabled = sectionDraft ? !sectionDraft.undo.length && !sectionDraft.points.length : !undo.length;
        $('bdRedo').disabled = !(sectionDraft ? sectionDraft.redo : redo).length;
    }
    function showHistoryPage(op) {
        const it = op.add?.[0] || op.mod?.[0]?.[0] || op.del?.[0];
        const id = op.originPage || (it && (it.pg || 'p1'));
        if (id && id !== curPage) goPage(id);
    }
    function doUndo() {
        if (!canEdit()) return;
        if (sectionDraft) return sectionUndo();
        if (solidEditor?.undoPending()) {
            historyTransition('undo'); render(); return;
        }
        cutArea = null;
        if (textEd) closeText();
        const op = undo.at(-1); if (!op) return;
        if (op.removedPage) {
            const { page, index } = op.removedPage;
            if (pages.some(p => p.id === page.id)) return toast('Этот лист уже восстановлен');
            pages.splice(index, 0, page);
            savePages();
            apply(op, true);
            goPage(page.id);
            redo.push(undo.pop());
            syncHistory();
            return;
        }
        undo.pop();
        showHistoryPage(op);
        historyTransition('undo', op);
        apply(op, true); redo.push(op);
        const dep = depsAfter({ mod: (op.mod || []).map((p) => [p[1], p[0]]), add: op.del });
        if (dep.length) putItems(dep.map((x) => x[1]));
        syncHistory(); render();
    }
    function doRedo() {
        if (!canEdit()) return;
        if (sectionDraft) return sectionUndo(true);
        cutArea = null;
        const op = redo.at(-1); if (!op) return;
        if (op.removedPage) {
            const { page } = op.removedPage;
            const index = pages.findIndex(p => p.id === page.id);
            if (index < 0 || pages.length < 2) return toast('Нельзя удалить этот лист');
            const old = new Set((op.del || []).map(it => it.id));
            const current = items.filter(it => (it.pg || 'p1') === page.id);
            if (current.length !== old.size || current.some(it => !old.has(it.id))) {
                return toast('Содержимое листа изменилось. Удалите его через меню листов');
            }
            redo.pop();
            removePage(index, current, true);
            return;
        }
        redo.pop();
        showHistoryPage(op);
        historyTransition('redo', op);
        apply(op, false); undo.push(op);
        syncHistory(); render();
    }

    // ================= КООРДИНАТЫ =================
    const toWorld = (sx, sy) => ({ x: sx / view.k + view.x, y: sy / view.k + view.y });
    function localPt(e) {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    }
    // Щипок и колесо следуют вводу напрямую. При повторном нажатии кнопки
    // новый масштаб считаем от цели, а движение продолжаем из текущего кадра.
    let zoomMotion = null;
    // Прямые жесты не интерполируем. Для поиска и обзора отдаляемся
    // в середине дальнего перехода, сохраняя исходную и конечную точки.
    function focusBoard(f, result = false, changePage = false) {
        if (!f || !W || !H || cur || drag || pinch || panDrag) return;
        const horizontal = getComputedStyle($('bdDock')).flexDirection === 'row';
        const left = horizontal ? 14 : 70, right = 18;
        const top = result ? 100 : 48, bottom = mobileBoard() ? 168 : horizontal ? 147 : 90;
        const w = Math.max(W*.4,W-left-right), h = Math.max(H*.35,H-top-bottom);
        const scale = Math.min(w/Math.max(1,f.w),h/Math.max(1,f.h));
        const target = Math.min(result ? Math.min(2,Math.max(1,view.k)) : 3,scale);
        if (!Number.isFinite(f.cx+f.cy+target) || target<=0) return;
        userMovedView();
        const from = toWorld(W/2,H/2);
        const to = {x:f.cx+(right-left)/2/target, y:f.cy+(bottom-top)/2/target};
        const distance = Math.hypot((from.x-to.x)/W,(from.y-to.y)/H)*Math.min(target,view.k);
        zoomMotion = {from,to,initial:view.k,target,start:performance.now(),focus:true,
            duration:240+Math.min(150,distance*110), pull:Math.min(1.4,Math.max(0,distance-.35)*.48)};
        // При смене листа уже работает переход между страницами.
        if (changePage || !motionEnabled()) stepZoom(true);
        render();
    }
    function zoomButton(factor) {
        userMovedView();
        const from = toWorld(W / 2, H / 2);
        const to = factor ? (zoomMotion?.to || from) : { x:0, y:0 };
        const target = factor ? Math.min(8, Math.max(.1, (zoomMotion?.target ?? view.k) * factor)) : 1;
        zoomMotion = { from, to, start:performance.now(), initial:view.k, target };
        if (!motionEnabled()) stepZoom(true);
        render();
    }
    function stepZoom(finish) {
        const {from,to,start,initial,target,duration=210,focus,pull=0} = zoomMotion;
        const t = finish || !motionEnabled() ? 1 : Math.min(1,(performance.now()-start)/duration);
        const u = focus ? t*t*(3-2*t) : 1-(1-t)**3;
        const k = t===1 ? target : initial*(target/initial)**u/(1+pull*4*u*(1-u));
        view = { x:from.x + (to.x-from.x)*u - W/2/k, y:from.y + (to.y-from.y)*u - H/2/k, k };
        $('bdZoom').textContent = Math.round(k * 100) + '%';
        if (t < 1) renderFast();
        else { zoomMotion = null; saveView(); }
    }
    function stopZoom() {
        if (zoomMotion) { zoomMotion = null; saveView(); }
    }
    function zoomAt(sx, sy, factor) {
        stopZoom();
        userMovedView();
        const k = Math.min(8, Math.max(0.1, view.k * factor));
        const w = toWorld(sx, sy);
        view.k = k;
        view.x = w.x - sx / k;
        view.y = w.y - sy / k;
        $('bdZoom').textContent = Math.round(k * 100) + '%';
        render(); saveView();
    }

    // ================= ОТРИСОВКА =================
    const css = (n) => getComputedStyle(document.body).getPropertyValue(n).trim();
    const isLight = () => document.documentElement.classList.contains('light');
    const inkColor = () => (isLight() ? '#000000' : '#ffffff');
    const paint = (c) => (c === 'ink' ? inkColor() : c === 'contrast' ? '#ffffff' : c);
    const boardFill = () => (isLight() ? '#ffffff' : '#101010');
    const textFont = (s) => s + 'px ' + (css('--font-display') || 'sans-serif');

    // После вырезания и отмены под тем же id могут оказаться разные картинки одной длины.
    const imgCache = new Map();
    function getImg(it) {
        const key = it.id;
        let im = imgCache.get(key);
        if (!im || im.getAttribute('src') !== it.src) {
            im = new Image();
            im.onload = () => render();
            im.src = it.src;
            imgCache.set(key, im);
        }
        return im;
    }

    function resize() {
        // холст рисуется в «логических» пикселях: на больших экранах (масштаб интерфейса uiZ) всё —
        // линии, текст, сетка, ручки — крупнее, как при зуме страницы; dpr включает uiZ
        const cw = stage.clientWidth, chh = stage.clientHeight;
        // большие 4K-панели (интерактивные доски) на слабых ПК: не больше ~8 Мп на холст
        const real = Math.min(window.devicePixelRatio || 1, Math.max(1, Math.sqrt(8e6 / Math.max(1, cw * chh))));
        if (!cw || !chh) return;
        const oldW = W, oldH = H;
        W = cw / uiZ; H = chh / uiZ; dpr = real * uiZ;
        if (viewSet && (W !== oldW || H !== oldH)) {
            // Камера хранит левый верхний угол. При повороте устройства сохраняем центр всех листов.
            for (const v of [view, ...Object.values(pageViews)]) {
                v.x += (oldW-W)/(2*v.k);
                v.y += (oldH-H)/(2*v.k);
            }
        }
        const pixelW = Math.round(cw * real), pixelH = Math.round(chh * real);
        if (canvas.width !== pixelW || canvas.height !== pixelH) {
            if(canvas.width!==pixelW)canvas.width=pixelW;
            if(canvas.height!==pixelH)canvas.height=pixelH;
            if (bufferedBoard) {
                // При динамической высоте адресной строки не показываем пустой
                // кадр: старый снимок остаётся до готового кадра нового размера.
                displayCtx.setTransform(1,0,0,1,0,0);
                if (viewSet && cacheKey) displayCtx.drawImage(frameCv,0,0,pixelW,pixelH);
                else { displayCtx.fillStyle=boardFill(); displayCtx.fillRect(0,0,pixelW,pixelH); }
                frameCv.width=pixelW; frameCv.height=pixelH;
            }
        }
        if (!viewSet && W && H) { view = { x: -W / 2, y: -H / 2, k: 1 }; viewSet = true; }
        render();
    }

    // Готовые листы: миллиметровка, точки, изометрическая (для объёмных фигур), полярная сетка, прописи.
    function bgExtra(c, w, h, v, line) {
        const X = (x) => (x - v.x) * v.k, Y = (y) => (y - v.y) * v.k;
        const x0w = v.x, y0w = v.y, x1w = v.x + w / v.k, y1w = v.y + h / v.k;
        if (bg === 'mm') {
            for (const [st, a] of [[5, .07], [25, .16], [50, .32]]) {
                if (st * v.k < 4) continue;
                c.strokeStyle = line + a + ')'; c.beginPath();
                for (let x = Math.floor(x0w / st) * st; x < x1w; x += st) { const sx = Math.round(X(x)) + .5; c.moveTo(sx, 0); c.lineTo(sx, h); }
                for (let y = Math.floor(y0w / st) * st; y < y1w; y += st) { const sy = Math.round(Y(y)) + .5; c.moveTo(0, sy); c.lineTo(w, sy); }
                c.stroke();
            }
            return true;
        }
        if (bg === 'dots') {
            let st = 25; while (st * v.k < 10) st *= 5;
            c.fillStyle = line + '.45)';
            for (let x = Math.floor(x0w / st) * st; x < x1w; x += st) for (let y = Math.floor(y0w / st) * st; y < y1w; y += st) c.fillRect(X(x) - 1, Y(y) - 1, 2, 2);
            return true;
        }
        if (bg === 'iso') {
            let st = 30; while (st * v.k < 10) st *= 5;
            const hh = st * Math.sqrt(3) / 2;
            c.strokeStyle = line + '.14)'; c.beginPath();
            for (let y = Math.floor(y0w / hh) * hh; y < y1w; y += hh) { c.moveTo(0, Y(y)); c.lineTo(w, Y(y)); }
            const span = (y1w - y0w) / Math.sqrt(3);
            for (let x = Math.floor((x0w - span) / st) * st; x < x1w + span; x += st) {
                c.moveTo(X(x), Y(y0w)); c.lineTo(X(x + (y1w - y0w) / Math.sqrt(3)), Y(y1w));
                c.moveTo(X(x), Y(y0w)); c.lineTo(X(x - (y1w - y0w) / Math.sqrt(3)), Y(y1w));
            }
            c.stroke();
            return true;
        }
        if (bg === 'polar') {
            const ox = X(0), oy = Y(0), R = Math.hypot(Math.max(Math.abs(ox), Math.abs(w - ox)), Math.max(Math.abs(oy), Math.abs(h - oy)));
            let st = 50; while (st * v.k < 18) st *= 2;
            c.strokeStyle = line + '.16)'; c.beginPath();
            for (let r = st * v.k; r < R; r += st * v.k) { c.moveTo(ox + r, oy); c.arc(ox, oy, r, 0, Math.PI * 2); }
            for (let a = 0; a < 360; a += 15) { c.moveTo(ox, oy); c.lineTo(ox + R * Math.cos(a * Math.PI / 180), oy - R * Math.sin(a * Math.PI / 180)); }
            c.stroke();
            c.strokeStyle = line + '.6)'; c.beginPath(); c.moveTo(0, oy); c.lineTo(w, oy); c.moveTo(ox, 0); c.lineTo(ox, h); c.stroke();
            return true;
        }
        if (bg === 'pr') {
            // прописи: строки (линия основания и строчных), наклонные под 65°
            const L = 75, xh = 25;
            c.beginPath(); c.strokeStyle = line + '.3)';
            for (let y = Math.floor(y0w / L) * L; y < y1w; y += L) { c.moveTo(0, Math.round(Y(y)) + .5); c.lineTo(w, Math.round(Y(y)) + .5); c.moveTo(0, Math.round(Y(y - xh)) + .5); c.lineTo(w, Math.round(Y(y - xh)) + .5); }
            c.stroke();
            c.beginPath(); c.strokeStyle = line + '.12)';
            const k = 1 / Math.tan(65 * Math.PI / 180), span = (y1w - y0w) * k;
            for (let x = Math.floor((x0w - span) / 25) * 25; x < x1w + span; x += 25) { c.moveTo(X(x), Y(y1w)); c.lineTo(X(x + (y1w - y0w) * k), Y(y0w)); }
            c.stroke();
            return true;
        }
        return false;
    }
    const CELL = 25, PLOT_UNIT = 2 * CELL;
    function drawBg(c, w, h, v) {
        if (bg === 'none') return;
        const step = CELL;
        let s = step * v.k;
        let mult = 1;
        while (s < 10) { s *= 5; mult *= 5; }   // при сильном отдалении — реже
        const st = step * mult;
        const line = isLight() ? 'rgba(40,60,110,' : 'rgba(148,148,148,';
        c.lineWidth = 1;
        if (bgExtra(c, w, h, v, line)) return;
        if (bg === 'lines') {
            const y0 = Math.floor(v.y / st) * st;
            c.strokeStyle = line + '.18)';
            c.beginPath();
            for (let y = y0; (y - v.y) * v.k < h; y += st) {
                const sy = Math.round((y - v.y) * v.k) + .5;
                c.moveTo(0, sy); c.lineTo(w, sy);
            }
            c.stroke();
            return;
        }
        const x0 = Math.floor(v.x / st) * st, y0 = Math.floor(v.y / st) * st;
        c.strokeStyle = line + '.13)';
        c.beginPath();
        for (let x = x0; (x - v.x) * v.k < w; x += st) {
            const sx = Math.round((x - v.x) * v.k) + .5; c.moveTo(sx, 0); c.lineTo(sx, h);
        }
        for (let y = y0; (y - v.y) * v.k < h; y += st) {
            const sy = Math.round((y - v.y) * v.k) + .5; c.moveTo(0, sy); c.lineTo(w, sy);
        }
        c.stroke();
        if (bg === 'grid') {
            // Оси через мировой (0,0) с делениями «1 = клетка × 2».
            const ox = (0 - v.x) * v.k, oy = (0 - v.y) * v.k;
            c.strokeStyle = line + '.7)'; c.fillStyle = line + '.85)';
            c.lineWidth = 1.5;
            c.beginPath(); c.moveTo(0, oy); c.lineTo(w, oy); c.moveTo(ox, 0); c.lineTo(ox, h); c.stroke();
            c.font = '11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top';
            const unit = step * 2, um = unit * mult;
            for (let x = Math.floor(v.x / um) * um; (x - v.x) * v.k < w; x += um) {
                if (!x) continue;
                const sx = (x - v.x) * v.k;
                c.fillText(String(x / unit), sx, Math.min(Math.max(oy + 3, 2), h - 14));
            }
            c.textAlign = 'right'; c.textBaseline = 'middle';
            for (let y = Math.floor(v.y / um) * um; (y - v.y) * v.k < h; y += um) {
                if (!y) continue;
                const sy = (y - v.y) * v.k;
                c.fillText(String(-y / unit), Math.min(Math.max(ox - 4, 24), w - 2), sy);
            }
            c.textBaseline = 'top'; c.fillText('0', ox - 4, oy + 3);
        }
    }

    // Объекты, которые поворачиваются целиком (угол it.rot вокруг центра рамки);
    // у остальных (штрихи, отрезки, многоугольники…) поворот и масштаб меняют сами координаты.
    const ROT = { img: 1, tex: 1, plot: 1, vec: 1, rect: 1, ellipse: 1, text: 1, solid: 1, curtain: 1 };
    // «Геометрия» — объекты с вершинами, которые склеиваются: отрезок, проведённый от точки
    // к точке, следует за ней при перетаскивании (совпадающие координаты двигаются вместе).
    const GEO = { point: 1, line: 1, arrow: 1, poly: 1, angle: 1, circle: 1 };
    const rotPt = (x, y, cx, cy, a) => {
        const co = Math.cos(a), si = Math.sin(a), dx = x - cx, dy = y - cy;
        return { x: cx + dx * co - dy * si, y: cy + dx * si + dy * co };
    };

    // Маска сохраняет сглаживание, а цвет определяется по яркости под штрихом.
    // Цвет берём с подложки без контрастных чернил, включая предыдущие серии
    // штрихов. Порядок обычных объектов и перекрытий на самой доске сохраняется.
    const layerCv = document.createElement('canvas');
    const contrastCv = document.createElement('canvas');
    const pointRadius = width => 2.5 + width * .6;
    const solidPointWidth = it => it.pointW ?? Math.max(1, ((it.lw || 2) - 1.5) * 2);
    // В маску входят не только осевые линии. Учитываем смещённые контуры,
    // отметки равенства, дуги с градусами и вершины 3D-проекции.
    function contrastMargin(it) {
        if (it.t === 'solid') return Math.max(pointRadius(solidPointWidth(it)), it.lb?.some(Boolean) ? 40 : 0);
        const w = it.w || 0;
        if (it.t === 'angle') {
            const font = 12 + w * 1.5;
            return 22 + w * 2 + (it.nl ? 12 : 18 + font * (it.label?.length || 6) / 2);
        }
        let margin = it.mk ? 16 + w * 2 : w / 2;
        if (it.ls === 'double') {
            const off = Math.max(1.5, w * .9) * (it.dl || 1);
            // Для стыка offsetPoly предел длины биссектрисы — sqrt(2 / .1).
            margin = Math.max(margin, off * (it.t === 'poly' ? Math.sqrt(20) : 1) + w / 4);
        }
        return margin;
    }
    function contrastRect(c, it, box) {
        if (!box && ['line','arrow'].includes(it.t) && (it.ex1 || it.ex2))
            return {x:0,y:0,w:c.canvas.width,h:c.canvas.height};
        const b = box || bounds(it), m = c.getTransform();
        const pts = [[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]]
            .map(([x,y]) => ({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}));
        const pad = Math.max(2, Math.ceil(dpr * 2), Math.ceil(contrastMargin(it) * Math.hypot(m.a,m.b)));
        const x = Math.max(0, Math.floor(Math.min(...pts.map(p=>p.x))) - pad);
        const y = Math.max(0, Math.floor(Math.min(...pts.map(p=>p.y))) - pad);
        const right = Math.min(c.canvas.width, Math.ceil(Math.max(...pts.map(p=>p.x))) + pad);
        const bottom = Math.min(c.canvas.height, Math.ceil(Math.max(...pts.map(p=>p.y))) + pad);
        return {x,y,w:Math.max(0,right-x),h:Math.max(0,bottom-y)};
    }
    let contrastFilter;
    const linearChannel = v => v <= 10.31475 ? v / 3294.6 : ((v / 255 + .055) / 1.055) ** 2.4;
    const channelLight = Array.from({length:256}, (_,i) => linearChannel(i));
    function getContrastFilter() {
        if (contrastFilter !== undefined) return contrastFilter;
        contrastFilter = null;
        const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('width','0'); svg.setAttribute('height','0');
        svg.setAttribute('aria-hidden','true'); svg.style.position = 'absolute';
        svg.innerHTML = '<filter id="mfBoardContrast" color-interpolation-filters="linearRGB">' +
            '<feColorMatrix type="matrix" values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 1 0"/>' +
            '<feComponentTransfer><feFuncR type="linear" slope="-1000" intercept="179.5"/>' +
            '<feFuncG type="linear" slope="-1000" intercept="179.5"/>' +
            '<feFuncB type="linear" slope="-1000" intercept="179.5"/></feComponentTransfer></filter>';
        document.body.append(svg);
        const cv = document.createElement('canvas'); cv.width = 2; cv.height = 1;
        const g = cv.getContext('2d');
        if (!('filter' in g)) return contrastFilter;
        // Проверяем сам рендер, а не только наличие свойства context.filter.
        // Чистый красный выше среднего по линейной яркости, хотя в sRGB-сером ниже.
        try {
            g.filter = 'url(#mfBoardContrast)';
            g.fillStyle = '#f00'; g.fillRect(0,0,1,1);
            g.fillStyle = '#111'; g.fillRect(1,0,1,1);
            const d = g.getImageData(0,0,2,1).data;
            if (d[0] < 5 && d[3] > 250 && d[4] > 250 && d[7] > 250) contrastFilter = g.filter;
        } catch (e) {}
        return contrastFilter;
    }
    function drawContrastLayer(c, layer, rect, cropped, backdrop) {
        const {x,y,w,h} = rect;
        if (!w || !h) return;
        if (contrastCv.width !== w) contrastCv.width = w;
        if (contrastCv.height !== h) contrastCv.height = h;
        const p = contrastCv.getContext('2d');
        p.clearRect(0, 0, w, h);
        // Выбираем чёрный или белый с большим контрастом по линейной яркости.
        const plain = typeof backdrop === 'string';
        const filter = !plain && getContrastFilter();
        if (plain) {
            // На чистом листе даже прогноз движения пера получает один цвет.
            p.fillStyle = backdrop;
            p.fillRect(0, 0, w, h);
        } else if (filter) {
            p.filter = filter;
            p.drawImage(backdrop, x, y, w, h, 0, 0, w, h);
            p.filter = 'none';
        } else {
            // В браузерах без CanvasFilter пробуем тот же порог на малой области.
            try {
                p.drawImage(backdrop, x, y, w, h, 0, 0, w, h);
                const image = p.getImageData(0, 0, w, h), data = image.data;
                for (let i=0; i<data.length; i+=4) {
                    const l = .2126*channelLight[data[i]] + .7152*channelLight[data[i+1]] + .0722*channelLight[data[i+2]];
                    data[i] = data[i+1] = data[i+2] = l >= .179 ? 0 : 255;
                }
                p.putImageData(image, 0, 0);
            } catch (e) {
                // Например, браузер запрещает чтение пикселей внешнего изображения.
                contrastCv.width = w;
                p.fillStyle = inkColor(); p.fillRect(0, 0, w, h);
            }
        }
        p.globalCompositeOperation = 'destination-in';
        p.drawImage(layer, cropped ? 0 : x, cropped ? 0 : y, w, h, 0, 0, w, h);
        p.globalCompositeOperation = 'source-over';
        c.drawImage(contrastCv, x, y);
    }
    const tracedCurve = Symbol('tracedCurve');
    // Два прохода Чайкина за один обход каждого канала. Из первого
    // прохода достаточно хранить предыдущую и две новые точки.
    function pressureSamples(it, flat = false) {
        let p=it.p, pr=it.pr;
        const n=p.length/2;
        if (it.v !== 3 && n>2) {
            function smooth(src, dst, start, step) {
                let j=start, x=src[start] ?? .5, prev=x;
                dst[j]=x;
                for (let i=start+step; i<n*step; i+=step) {
                    const y=src[i] ?? .5, a=x*.75+y*.25, b=x*.25+y*.75;
                    dst[j+=step]=prev*.75+a*.25;
                    dst[j+=step]=prev*.25+a*.75;
                    dst[j+=step]=a*.75+b*.25;
                    dst[j+=step]=a*.25+b*.75;
                    x=y; prev=b;
                }
                dst[j+=step]=prev*.75+x*.25;
                dst[j+=step]=prev*.25+x*.75;
                dst[j+step]=x;
            }
            p=new Float64Array(8*n);
            pr=new Float64Array(4*n);
            smooth(it.p,p,0,2); smooth(it.p,p,1,2); smooth(it.pr,pr,0,1);
        } else if (flat) {
            pr=new Float64Array(n);
            for (let i=0; i<n; i++) pr[i]=it.pr[i] ?? .5;
        }
        if (flat) return {p,pr};
        const pts=[];
        for (let i=0; i<p.length; i+=2) pts.push([p[i],p[i+1],pr[i/2] ?? .5]);
        return pts;
    }
    // Для уже пройденной части оставляем в каждом окне самый заметный
    // поворот и изменение нажима. Расстояния и кончик измеряем по полной
    // кривой. Обход линейный, в том числе на частом зигзаге.
    function historySamples(p, pr, lengths) {
        const last=lengths.length-1, steps=Math.ceil(last/(pr ? 680 : 1024));
        const indices=[0];
        for (let a=0; a<last; a+=steps) {
            const b=Math.min(a+steps,last), span=lengths[b]-lengths[a];
            const x=p[2*a], y=p[2*a+1], dx=p[2*b]-x, dy=p[2*b+1]-y;
            let turn=0, peak=0, maxD=0, maxP=0;
            for (let i=a+1; i<b; i++) {
                const f=span ? (lengths[i]-lengths[a])/span : (i-a)/(b-a);
                const ex=p[2*i]-x-f*dx, ey=p[2*i+1]-y-f*dy, d=ex*ex+ey*ey;
                if (d>maxD) { turn=i; maxD=d; }
                if (pr) {
                    const e=pr[i]-pr[a]-f*(pr[b]-pr[a]);
                    if (e*e>maxP) { peak=i; maxP=e*e; }
                }
            }
            if (peak && peak<turn) indices.push(peak);
            if (turn) indices.push(turn);
            if (peak>turn) indices.push(peak);
            indices.push(b);
        }
        return indices;
    }
    function historyStroke(it) {
        if (!it || (it.t !== 'pen' && it.t !== 'marker') || !Array.isArray(it.p) ||
            it.p.length < 4 || it.p.length % 2 || !it.p.every(Number.isFinite)) return null;
        const pressure = it.t === 'pen' && Array.isArray(it.pr);
        let p = it.p, pr;
        if (pressure) {
            ({p,pr}=pressureSamples(it,true));
            if (!pr.every(Number.isFinite)) return null;
        } else if (p.length > 4) {
            // Маркер и старое перо проходят через середины звеньев.
            // Распределяем дополнительные отсчёты дуг по числу исходных
            // звеньев, чтобы даже очень длинный штрих проходить за O(n).
            const path = p.slice(0,2);
            const maxSteps = Math.max(4, Math.floor(400000/p.length));
            for (let i=2; i<p.length-2; i+=2) {
                const ax=path.at(-2), ay=path.at(-1), bx=p[i], by=p[i+1];
                const cx=(bx+p[i+2])/2, cy=(by+p[i+3])/2;
                const count=Math.min(maxSteps,Math.max(1,Math.ceil(Math.sqrt(2*Math.hypot(ax-2*bx+cx, ay-2*by+cy)))));
                for (let j=1; j<=count; j++) {
                    const t=j/count, u=1-t;
                    path.push(u*u*ax+2*t*u*bx+t*t*cx, u*u*ay+2*t*u*by+t*t*cy);
                }
            }
            path.push(p.at(-2),p.at(-1));
            p = path;
        }
        const lengths = new Float64Array(p.length/2);
        for (let i=1; i<lengths.length; i++)
            lengths[i] = lengths[i-1] + Math.hypot(p[2*i]-p[2*i-2],p[2*i+1]-p[2*i-1]);
        const total = lengths.at(-1);
        if (!Number.isFinite(total) || total <= 0) return null;
        const indices = lengths.length > 2048 ? historySamples(p,pr,lengths) : null;
        const points = [], pressures = [];
        for (let j=0; j<(indices?.length ?? lengths.length); j++) {
            const i=indices ? indices[j] : j;
            points.push(p[2*i],p[2*i+1]);
            if (pr) pressures.push(pr[i]);
        }
        function lowerBound(values, target) {
            let lo=0, hi=values.length-1;
            while (hi-lo>1) {
                const mid=(lo+hi)>>1;
                if (values[mid]<target) lo=mid; else hi=mid;
            }
            return hi;
        }
        const at = fraction => {
            if (!(fraction>0)) return null;
            if (fraction>=1) return it;
            const target=total*fraction;
            const hi=lowerBound(lengths,target), lo=hi-1;
            const end=indices ? lowerBound(indices,hi) : hi;
            const t=(target-lengths[lo])/(lengths[hi]-lengths[lo]);
            const mix=(a,b) => a+(b-a)*t;
            const item={...it, p:points.slice(0,2*end)};
            item.p.push(mix(p[2*lo],p[2*hi]), mix(p[2*lo+1],p[2*hi+1]));
            if (pressure) {
                item.v = 3; // уже сглажено
                item.pr = pressures.slice(0,end);
                item.pr.push(mix(pr[lo],pr[hi]));
            } else item[tracedCurve] = true;
            return item;
        };
        at.lengthWorld=total;
        return at;
    }
    const underInk = document.createElement('canvas');
    let inkBackdrop;
    function drawList(c, list, backdrop) {
        let pending = [], rect = null, base;
        // На обычной бумаге без фото и цветных объектов не читаем пиксели
        // вообще. Пересечения, сглаживание и толщина не влияют на цвет.
        if (c === cacheCtx && (bg === 'cells' || bg === 'none' || bg === 'lines') &&
            list.every(it => it.c === 'contrast')) backdrop = inkColor();
        const flush = (last = false) => {
            if (!rect) return;
            const {x,y,w,h} = rect, m = c.getTransform();
            // До первого наложения отделяем фон. На холсте он нужен также
            // живому перу, прогнозу и черновикам участников между кадрами.
            if (!backdrop && (!last || c === cacheCtx)) {
                backdrop = c === cacheCtx ? underInk : document.createElement('canvas');
                if (backdrop.width !== c.canvas.width) backdrop.width = c.canvas.width;
                if (backdrop.height !== c.canvas.height) backdrop.height = c.canvas.height;
                base = backdrop.getContext('2d');
                base.resetTransform();
                base.globalCompositeOperation = 'copy';
                base.drawImage(c.canvas, 0, 0);
                base.globalCompositeOperation = 'source-over';
                base.setTransform(m);
            }
            if (layerCv.width !== w) layerCv.width = w;
            if (layerCv.height !== h) layerCv.height = h;
            const mask = layerCv.getContext('2d');
            mask.setTransform(1,0,0,1,0,0); mask.clearRect(0,0,w,h);
            mask.setTransform(m.a,m.b,m.c,m.d,m.e-x,m.f-y);
            for (const it of pending) drawItem(mask, it);
            c.save(); c.setTransform(1,0,0,1,0,0);
            drawContrastLayer(c, layerCv, rect, true, backdrop || c.canvas);
            c.restore();
            pending = []; rect = null;
        };
        const enqueue = it => {
            if (!it) return;
            // Размер проекции, правильного многоугольника и его точек может
            // выходить за прямоугольник между началом жеста и курсором.
            // Считаем маску и рисуем по одному и тому же набору объектов.
            if (it.t === 'shapeDraft') {
                placementItems(it).forEach(enqueue);
                return;
            }
            if (it.c !== 'contrast') {
                flush();
                drawItem(c, it);
                if (base) drawItem(base, it);
                return;
            }
            const r = contrastRect(c, it);
            if (!r.w || !r.h) return;
            if (!rect) rect = r;
            else {
                const x = Math.min(rect.x,r.x), y = Math.min(rect.y,r.y);
                rect = {x,y,w:Math.max(rect.x+rect.w,r.x+r.w)-x,h:Math.max(rect.y+rect.h,r.y+r.h)-y};
            }
            pending.push(it);
            // Цвет контура и заливки сохраняем и у контрастных тел. Маска
            // штрихов не должна превращать сечение в чёрно-белый силуэт.
            if (it.t === 'solid' && it.plane3) {
                flush();
                paintSolidSection(c, it, true);
                if (base) paintSolidSection(base, it, true);
            }
        };
        for (const it of list) enqueue(it);
        flush(true);
        if (c === cacheCtx) inkBackdrop = backdrop || cacheCv;
    }
    // Состояние перехода существует только у временных объектов. Все
    // преобразования действуют и на цветные контуры, и на маску контраста.
    function itemTransform(c,it) {
        const clip = it[changeClip];
        if (clip) {
            c.beginPath(); c.rect(clip[0],view.y,clip[1]-clip[0],H/view.k); c.clip();
        }
        if (it.rot && ROT[it.t]) {
            const f = frameOf(it);
            c.translate(f.cx, f.cy); c.rotate(it.rot); c.translate(-f.cx, -f.cy);
        }
        const t=it[progressOf];
        if (t==null || it.t==='ellipse' || it.t==='rect') return;
        const b=lbounds(it);
        if (it.t==='img' || it.t==='curtain' || it.t==='tex' || it.t==='plot') {
            // Фото раскрывается от центра, шторка — от верхней кромки,
            // а формула и график следуют направлению чтения.
            const photo=it.t==='img', curtain=it.t==='curtain';
            const w=b.w*(curtain ? 1 : photo ? Math.sqrt(t) : t);
            const h=b.h*(curtain || photo ? t : 1);
            const r=curtain ? 0 : Math.min(w/2,h/2,18/view.k*Math.sin(t*Math.PI));
            c.beginPath();
            c.roundRect(b.x+(photo ? (b.w-w)/2 : 0), b.y+(photo ? (b.h-h)/2 : 0), w,h,r);
            c.clip();
        } else {
            const x=it.t==='point' ? it.x : it.t==='angle' ? it.p[2] : b.x+b.w/2;
            const y=it.t==='point' ? it.y : it.t==='angle' ? it.p[3] : b.y+b.h/2;
            const k=t+(it.t==='point' ? .19 : .06)*Math.sin(t*Math.PI);
            c.translate(x,y); c.scale(k,k); c.translate(-x,-y);
        }
    }
    function drawItem(c, it, sourceImage) {
        c.save();
        itemTransform(c,it);
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.strokeStyle = c.fillStyle = paint(it.c);
        c.lineWidth = it.w;
        if (it.t === 'marker') { c.globalAlpha = 0.35; c.lineCap = 'butt'; }
        if (it.t === 'pen' && it.pr) {
            c.fill(inkPath(it));
        } else if (it.t === 'pen' || it.t === 'marker') {
            const p = it.p;
            c.beginPath();
            c.moveTo(p[0], p[1]);
            if (p.length === 2) c.lineTo(p[0] + .01, p[1]);
            // При отмене маркера массив уже содержит образцы кривой.
            for (let i = 2; i < p.length - 2; i += 2) {
                if (it[tracedCurve]) { c.lineTo(p[i],p[i+1]); continue; }
                c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
            }
            if (p.length > 2) c.lineTo(p[p.length - 2], p[p.length - 1]);
            c.stroke();
        } else if (it.t === 'line' || it.t === 'arrow') {
            const dx = it.x2 - it.x1, dy = it.y2 - it.y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, FAR = 1e5;
            // продление до луча (ex1 — за начало, ex2 — за конец) или прямой (оба)
            const ax = it.ex1 ? it.x1 - ux * FAR : it.x1, ay = it.ex1 ? it.y1 - uy * FAR : it.y1;
            const bx = it.ex2 ? it.x2 + ux * FAR : it.x2, by = it.ex2 ? it.y2 + uy * FAR : it.y2;
            strokeStyled(c, it, (off) => { c.beginPath(); c.moveTo(ax - uy * off, ay + ux * off); c.lineTo(bx - uy * off, by + ux * off); c.stroke(); });
            if (it.mk) ticks(c, it, it.x1, it.y1, it.x2, it.y2, it.mk);
            if (it.t === 'arrow') {
                const a = Math.atan2(it.y2 - it.y1, it.x2 - it.x1), L = 8 + it.w * 3;
                c.beginPath();
                c.moveTo(it.x2 - L * Math.cos(a - .45), it.y2 - L * Math.sin(a - .45));
                c.lineTo(it.x2, it.y2);
                c.lineTo(it.x2 - L * Math.cos(a + .45), it.y2 - L * Math.sin(a + .45));
                c.stroke();
            }
            if (it.label) {
                const a = Math.atan2(it.y2 - it.y1, it.x2 - it.x1), off = 10 + it.w;
                drawLabel(c, it, it.label, (it.x1 + it.x2) / 2 + Math.sin(a) * off, (it.y1 + it.y2) / 2 - Math.cos(a) * off);
            }
        } else if (it.t === 'rect') {
            strokeStyled(c, it, (off) => {
                const x=Math.min(it.x1,it.x2)-off, y=Math.min(it.y1,it.y2)-off;
                const w=Math.abs(it.x2-it.x1)+2*off, h=Math.abs(it.y2-it.y1)+2*off;
                if (it[progressOf]==null) return c.strokeRect(x,y,w,h);
                let d=it[progressOf]*2*(w+h);
                c.beginPath(); c.moveTo(x,y);
                c.lineTo(x+Math.min(d,w),y);
                if ((d-=w)>0) c.lineTo(x+w,y+Math.min(d,h));
                if ((d-=h)>0) c.lineTo(x+w-Math.min(d,w),y+h);
                if ((d-=w)>0) c.lineTo(x,y+h-d);
                c.stroke();
            });
        } else if (it.t === 'ellipse') {
            strokeStyled(c, it, (off) => {
                c.beginPath();
                c.ellipse((it.x1 + it.x2) / 2, (it.y1 + it.y2) / 2, Math.max(.5, Math.abs(it.x2 - it.x1) / 2 + off), Math.max(.5, Math.abs(it.y2 - it.y1) / 2 + off), 0, 0, Math.PI * 2 * (it[progressOf] ?? 1));
                c.stroke();
            });
        } else if (it.t === 'text') {
            drawText(c, it);
        } else if (it.t === 'point') {
            const r = pointRadius(it.w);
            c.beginPath(); c.arc(it.x, it.y, r, 0, Math.PI * 2); c.fill();
            if (it.label) {
                c.font = 'italic ' + textFont(14 + it.w * 1.5); c.textBaseline = 'bottom'; c.textAlign = 'left';
                c.fillText(it.label, it.x + r + 2, it.y - r - 1);
            }
        } else if (it.t === 'circle') {
            const r = Math.hypot(it.x2 - it.x1, it.y2 - it.y1);
            strokeStyled(c, it, (off) => { c.beginPath(); c.arc(it.x1, it.y1, Math.max(.5, r + off), 0, Math.PI * 2); c.stroke(); });
            if (!it.nc) { c.beginPath(); c.arc(it.x1, it.y1, pointRadius(it.w), 0, Math.PI * 2); c.fill(); }
            if (it.label) drawLabel(c, it, it.label, it.x1 - 10 - it.w, it.y1 + 12 + it.w);
        } else if (it.t === 'poly') {
            const p0 = it.hx !== undefined ? it.p.concat([it.hx, it.hy]) : it.p;
            strokeStyled(c, it, (off) => {
                const p = off ? offsetPoly(p0, it.cl, off) : p0;
                c.beginPath(); c.moveTo(p[0], p[1]);
                for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
                if (it.cl) c.closePath();
                c.stroke();
            });
            if (it.mk) {
                const n = it.p.length / 2;
                for (let i = 0; i < n; i++) if (it.mk[i]) { const j = (i + 1) % n; if (j || it.cl) ticks(c, it, it.p[2 * i], it.p[2 * i + 1], it.p[2 * j], it.p[2 * j + 1], it.mk[i]); }
            }
            polyDecor(c, it);
        } else if (it.t === 'angle') {
            drawAngle(c, it);
        } else if (it.t === 'tex') {
            drawTex(c, it);
        } else if (it.t === 'vec') {
            drawVec(c, it);
        } else if (it.t === 'solid') {
            drawSolid(c, it);
        } else if (it.t === 'curtain') {
            drawCurtain(c, it);
        } else if (it.t === 'curtainDraft') {
            c.globalAlpha = .6; drawCurtain(c, { x: Math.min(it.x1, it.x2), y: Math.min(it.y1, it.y2), w: Math.abs(it.x2 - it.x1), h: Math.abs(it.y2 - it.y1) });
        } else if (it.t === 'arc') {
            drawArc(c, it);
        } else if (it.t === 'plot') {
            drawPlot(c, it);
        } else if (it.t === 'img') {
            const im = sourceImage || historyMotion?.plan.images.get(it.src) || getImg(it);
            if (im.complete && im.naturalWidth) c.drawImage(im, it.x, it.y, it.w, it.h);
            else if (!historyMotion?.plan.images.has(it.src)) { c.globalAlpha = .4; c.strokeStyle = inkColor(); c.lineWidth = 1; c.setLineDash([6, 6]); c.strokeRect(it.x, it.y, it.w, it.h); }
        }
        c.restore();
    }
    // ---- стиль линии: ls = solid | dash | dot | dashdot | long | double, dl — длина штриха (множитель)
    function dashFor(it) {
        const w = Math.max(1, it.w || 2), k = it.dl || 1;
        if (it.ls === 'dash') return [w * 3.5 * k, w * 2.5 * k];
        if (it.ls === 'long') return [w * 9 * k, w * 3 * k];
        if (it.ls === 'dot') return [.01, w * 2.2 * k];
        if (it.ls === 'dashdot') return [w * 6 * k, w * 2.2 * k, .01, w * 2.2 * k];
        return [];
    }
    // fn(off) рисует контур со сдвигом off по нормали; двойная линия — два сдвинутых контура
    function strokeStyled(c, it, fn) {
        if (it.ls === 'double') {
            const lw = c.lineWidth, off = Math.max(1.5, lw * .9) * (it.dl || 1);
            c.lineWidth = Math.max(1, lw * .5);
            fn(off); fn(-off);
            c.lineWidth = lw;
            return;
        }
        const d = dashFor(it);
        if (d.length) c.setLineDash(d);
        if (it.ls === 'dot') c.lineCap = 'round';
        fn(0);
        c.setLineDash([]);
    }
    // контур многоугольника, сдвинутый на off (стыки — «митрой»)
    function offsetPoly(p, cl, off) {
        const n = p.length / 2, out = [];
        if (n < 2) return p;
        const nrm = (i, j) => { const dx = p[2 * j] - p[2 * i], dy = p[2 * j + 1] - p[2 * i + 1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
        for (let i = 0; i < n; i++) {
            const hasP = cl || i > 0, hasN = cl || i < n - 1;
            const a = hasP ? nrm((i - 1 + n) % n, i) : null, b = hasN ? nrm(i, (i + 1) % n) : null;
            let mx, my;
            if (a && b) { const d = 1 + a[0] * b[0] + a[1] * b[1]; const k = d > .1 ? off / d : off; mx = (a[0] + b[0]) * k; my = (a[1] + b[1]) * k; }
            else { const q = a || b; mx = q[0] * off; my = q[1] * off; }
            out.push(p[2 * i] + mx, p[2 * i + 1] + my);
        }
        return out;
    }
    // засечки равенства на отрезке
    function ticks(c, it, x1, y1, x2, y2, n) {
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = 7 + (it.w || 2), gap = 5 + (it.w || 2) * .6;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        c.save(); c.setLineDash([]); c.lineWidth = Math.max(1.2, (it.w || 2) * .7); c.beginPath();
        for (let k = 0; k < n; k++) {
            const o = (k - (n - 1) / 2) * gap, cx = mx + ux * o, cy = my + uy * o;
            c.moveTo(cx - uy * h, cy + ux * h); c.lineTo(cx + uy * h, cy - ux * h);
        }
        c.stroke(); c.restore();
    }
    function drawLabel(c, it, text, x, y) {
        c.save();
        c.font = 'italic ' + textFont(14 + (it.w || 2) * 1.5);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(text, x, y);
        c.restore();
    }
    // подписи вершин многоугольника (наружу от центра) и значки прямых углов
    function polyDecor(c, it) {
        const p = it.p, n = p.length / 2;
        if (n < 2) return;
        let cx = 0, cy = 0;
        for (let i = 0; i < n; i++) { cx += p[2 * i]; cy += p[2 * i + 1]; }
        cx /= n; cy /= n;
        if (it.cl && n >= 3) {
            c.save(); c.lineWidth = Math.max(1, it.w * .6);
            for (let i = 0; i < n; i++) {
                const j = (i + n - 1) % n, k = (i + 1) % n;
                const ax = p[2 * j] - p[2 * i], ay = p[2 * j + 1] - p[2 * i + 1], bx = p[2 * k] - p[2 * i], by = p[2 * k + 1] - p[2 * i + 1];
                const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
                if (!la || !lb) continue;
                const cos = (ax * bx + ay * by) / la / lb;
                if (Math.abs(cos) > .01) continue;
                const s = Math.min(14 + it.w, la * .3, lb * .3), ux = ax / la * s, uy = ay / la * s, vx = bx / lb * s, vy = by / lb * s;
                c.beginPath();
                c.moveTo(p[2 * i] + ux, p[2 * i + 1] + uy);
                c.lineTo(p[2 * i] + ux + vx, p[2 * i + 1] + uy + vy);
                c.lineTo(p[2 * i] + vx, p[2 * i + 1] + vy);
                c.stroke();
            }
            c.restore();
        }
        if (it.lb) for (let i = 0; i < n; i++) {
            if (!it.lb[i]) continue;
            const q = vertexLabelPos(it, i, cx, cy);
            drawLabel(c, it, it.lb[i], q.x, q.y);
        }
    }
    function vertexLabelPos(it, i, cx, cy) {
        const p = it.p, n = p.length / 2;
        if (cx === undefined) { cx = 0; cy = 0; for (let k = 0; k < n; k++) { cx += p[2 * k]; cy += p[2 * k + 1]; } cx /= n; cy /= n; }
        const dx = p[2 * i] - cx, dy = p[2 * i + 1] - cy, d = Math.hypot(dx, dy) || 1, off = 13 + (it.w || 2) * 1.2;
        return { x: p[2 * i] + dx / d * off, y: p[2 * i + 1] + dy / d * off };
    }

    // ---------- «приятное» перо: переменная толщина (скорость/нажим), сглаживание, сужение концов
    const inkCache = new WeakMap(), draftInk = new WeakMap();
    function inkPath(it) {
        const key = it.id ? it.p : null;
        const cached = key && inkCache.get(key);
        if (cached && cached.pr === it.pr && cached.w === it.w && cached.th === it.th && cached.tp === it.tp)
            return cached.path;
        // чужой недорисованный штрих (без id): объект меняется только с новым снимком — путь считаем один раз
        if (!key && it.__d && draftInk.has(it)) return draftInk.get(it);
        let pts = pressureSamples(it);
        // После сглаживания соседние точки почти совпадают. Убираем только те,
        // что отклоняются от отрезка менее чем на 0.025 единицы, учитывая нажим.
        // Это сокращает число перекрывающихся окружностей при заливке Path2D.
        if (pts.length > 2) {
            const keep = new Uint8Array(pts.length), stack = [[0,pts.length-1]];
            keep[0] = keep[pts.length-1] = 1;
            const pressureScale = it.w || 1, tolerance2 = .025 * .025;
            while (stack.length) {
                const [a,b] = stack.pop(), u = pts[a], v = pts[b];
                const dx=v[0]-u[0],dy=v[1]-u[1],dz=(v[2]-u[2])*pressureScale;
                const len=dx*dx+dy*dy+dz*dz;
                let max=tolerance2,index=-1;
                for (let i=a+1;i<b;i++) {
                    const q=pts[i],x=q[0]-u[0],y=q[1]-u[1],z=(q[2]-u[2])*pressureScale;
                    const t=len ? Math.max(0,Math.min(1,(x*dx+y*dy+z*dz)/len)) : 0;
                    const d=(x-t*dx)**2+(y-t*dy)**2+(z-t*dz)**2;
                    if(d>max){max=d;index=i;}
                }
                if(index>=0){keep[index]=1;stack.push([a,index],[index,b]);}
            }
            pts=pts.filter((_,i)=>keep[i]);
        }
        const dist = [0];
        for (let i = 1; i < pts.length; i++) dist.push(dist[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const L = dist.at(-1), th = it.th === undefined ? .5 : it.th, tp = it.tp === undefined ? .4 : it.tp;
        const tl = tp * Math.min(L * .45, it.w * 10 + 8);
        // После упрощения прямая нередко состоит только из двух концов.
        // Сохраняем полную толщину между ними, в том числе у части штриха.
        if (tl > 0) {
            let i=1;
            for (const d of [tl*.25,tl,L-tl,L-tl*.25]) {
                while (i<dist.length && dist[i]<d) i++;
                if (i===dist.length || Math.min(d-dist[i-1],dist[i]-d)<.025) continue;
                const f=(d-dist[i-1])/(dist[i]-dist[i-1]);
                pts.splice(i,0,pts[i-1].map((v,j)=>v+(pts[i][j]-v)*f));
                dist.splice(i,0,d);
            }
        }
        const n = pts.length;
        const rad = pts.map((q, i) => {
            const pf = (1 - th) + th * (.25 + 1.25 * q[2]);
            let tf = 1;
            if (tl > 0) tf = .18 + .82 * Math.sqrt(Math.min(1, dist[i] / tl, (L - dist[i]) / tl));
            return Math.max(.3, it.w / 2 * pf * tf);
        });
        const path = new Path2D();
        for (let i = 0; i < n; i++) { path.moveTo(pts[i][0] + rad[i], pts[i][1]); path.arc(pts[i][0], pts[i][1], rad[i], 0, Math.PI * 2); }
        for (let i = 0; i < n - 1; i++) {
            const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
            if (d < 1e-6) continue;
            const nx = -dy / d, ny = dx / d;
            let q = [[a[0] + nx * rad[i], a[1] + ny * rad[i]], [b[0] + nx * rad[i + 1], b[1] + ny * rad[i + 1]],
                [b[0] - nx * rad[i + 1], b[1] - ny * rad[i + 1]], [a[0] - nx * rad[i], a[1] - ny * rad[i]]];
            // одна и та же ориентация с окружностями — иначе при «nonzero» на стыках появятся дырки
            let area = 0;
            for (let k = 0; k < 4; k++) { const u = q[k], v = q[(k + 1) % 4]; area += u[0] * v[1] - v[0] * u[1]; }
            if (area < 0) q = q.reverse();
            path.moveTo(q[0][0], q[0][1]); path.lineTo(q[1][0], q[1][1]); path.lineTo(q[2][0], q[2][1]); path.lineTo(q[3][0], q[3][1]); path.closePath();
        }
        if (key) inkCache.set(key, {pr:it.pr,w:it.w,th:it.th,tp:it.tp,path});
        else if (it.__d) draftInk.set(it, path);
        return path;
    }

    // Рамка без поворота (в мировых координатах)
    function lbounds(it) {
        if (BOX[it.t]) return { x: it.x, y: it.y, w: it.w, h: it.h };
        if (it.t === 'point') {
            const r = pointRadius(it.w) + 1.5;
            return it.label ? { x: it.x - r, y: it.y - 26, w: 30, h: 32 } : { x: it.x-r, y: it.y-r, w: r*2, h: r*2 };
        }
        if (it.t === 'arc') return arcBounds(it,it.w/2);
        if (it.t === 'circle') {
            const r = Math.hypot(it.x2 - it.x1, it.y2 - it.y1) + it.w / 2;
            return { x: it.x1 - r, y: it.y1 - r, w: 2 * r, h: 2 * r };
        }
        if (it.t === 'text') { const L = layoutText(it); return { x: it.x, y: it.y, w: L.w, h: L.h }; }
        let x1, y1, x2, y2;
        if (it.p) {
            // В ломаной и угле подвижная вершина ещё не входит в массив p.
            x1 = it.hx ?? Infinity; y1 = it.hy ?? Infinity;
            x2 = it.hx ?? -Infinity; y2 = it.hy ?? -Infinity;
            for (let i = 0; i < it.p.length; i += 2) {
                x1 = Math.min(x1, it.p[i]); x2 = Math.max(x2, it.p[i]);
                y1 = Math.min(y1, it.p[i + 1]); y2 = Math.max(y2, it.p[i + 1]);
            }
        } else { x1 = Math.min(it.x1, it.x2); x2 = Math.max(it.x1, it.x2); y1 = Math.min(it.y1, it.y2); y2 = Math.max(it.y1, it.y2); }
        const m = it.w / 2 + (it.t === 'arrow' ? 8 + it.w * 3 : 0) + (it.lb || it.label ? 22 : 0);
        return { x: x1 - m, y: y1 - m, w: x2 - x1 + 2 * m, h: y2 - y1 + 2 * m };
    }
    // Рамка с учётом поворота — для экспорта, рамки выделения и т.п.
    function bounds(it) {
        const b = lbounds(it);
        if (!it.rot || !ROT[it.t]) return b;
        const f = frameOf(it);
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            const q = rotPt(b.x + b.w / 2 + dx * b.w / 2, b.y + b.h / 2 + dy * b.h / 2, f.cx, f.cy, it.rot);
            x1 = Math.min(x1, q.x); x2 = Math.max(x2, q.x); y1 = Math.min(y1, q.y); y2 = Math.max(y2, q.y);
        }
        return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
    }
    // Рамка для ручек: центр, размеры (без полей под толщину линии) и угол
    function frameOf(it) {
        let b;
        if (it.t === 'rect' || it.t === 'ellipse') b = { x: Math.min(it.x1, it.x2), y: Math.min(it.y1, it.y2), w: Math.abs(it.x2 - it.x1), h: Math.abs(it.y2 - it.y1) };
        else if (it.t === 'arc') b = arcBounds(it);
        else if (BOX[it.t] || it.t === 'text') b = lbounds(it);
        else {
            const v = it.t === 'circle' ? [[it.x1 - Math.hypot(it.x2 - it.x1, it.y2 - it.y1), it.y1 - Math.hypot(it.x2 - it.x1, it.y2 - it.y1)],
                [it.x1 + Math.hypot(it.x2 - it.x1, it.y2 - it.y1), it.y1 + Math.hypot(it.x2 - it.x1, it.y2 - it.y1)]] : getV(it);
            let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
            for (const [x, y] of v) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
            b = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
        }
        return { cx: b.x + b.w / 2, cy: b.y + b.h / 2, w: b.w, h: b.h, rot: ROT[it.t] ? it.rot || 0 : 0 };
    }
    // Вершины объекта: [[x, y], …] и их изменение (на копии)
    function getV(it) {
        if (it.t === 'point') return [[it.x, it.y]];
        if ('x1' in it && !it.p) return [[it.x1, it.y1], [it.x2, it.y2]];
        if (it.p) { const v = []; for (let i = 0; i < it.p.length; i += 2) v.push([it.p[i], it.p[i + 1]]); return v; }
        return [];
    }
    function setV(n, i, x, y) {
        if (n.t === 'point') { n.x = x; n.y = y; }
        else if (n.p) { n.p[2 * i] = x; n.p[2 * i + 1] = y; }
        else if (i === 0) {
            if (n.t === 'circle') { n.x2 += x - n.x1; n.y2 += y - n.y1; }   // центр тянет окружность целиком
            n.x1 = x; n.y1 = y;
        } else { n.x2 = x; n.y2 = y; }
    }
    // все координаты объекта через f(x, y) → {x, y}
    function mapPts(it, f) {
        const n = clone(it);
        if (n.p) for (let i = 0; i < n.p.length; i += 2) { const q = f(n.p[i], n.p[i + 1]); n.p[i] = q.x; n.p[i + 1] = q.y; }
        else if ('x1' in n) { const a = f(n.x1, n.y1), b = f(n.x2, n.y2); n.x1 = a.x; n.y1 = a.y; n.x2 = b.x; n.y2 = b.y; }
        else {
            const q = f(n.x, n.y);
            if ('cx' in n) { n.cx += q.x - n.x; n.cy += q.y - n.y; }   // 3D-тело: центр проекции
            n.x = q.x; n.y = q.y;
        }
        return n;
    }
    const moved = (it, dx, dy) => mapPts(it, (x, y) => ({ x: x + dx, y: y + dy }));

    // ---------- ручки выделения (экранные координаты)
    const HANDLE = 9;
    // палец (телефон, интерактивная доска) — ручки крупнее и ловятся издалека; мышь/перо — как обычно
    let coarse = false;
    try { coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}
    const HS = () => (coarse ? 1.7 : 1);
    const hitTol = () => (coarse ? 16 : 6) / view.k;
    const toScreen = (x, y) => ({ x: (x - view.x) * view.k, y: (y - view.y) * view.k });
    const selItems = () => sel.map(byId).filter(Boolean);
    const selOne = () => (sel.length === 1 ? byId(sel[0]) : null);
    const EDITABLE = { plot: 1, tex: 1, text: 1, point: 1, line: 1, arrow: 1, circle: 1, angle: 1, poly: 1, vec: 1 };
    function groupFrame(its) {
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (const it of its) { const b = bounds(it); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.w); y2 = Math.max(y2, b.y + b.h); }
        return { cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, w: x2 - x1, h: y2 - y1, rot: 0 };
    }
    // Отступ в экранных пикселях не меняет положение текста или геометрию модели.
    const paragraphPad = () => 8 * HS();
    function selectionPad(one,f) {
        if (one?.t === 'text') return paragraphPad();
        const touch = coarse ? (44 - Math.min(f.w,f.h)*view.k)/2 : 0;
        // Круглая вершина не должна закрывать квадратную ручку изменения
        // размера и перехватывать её касание, например у прямоугольника.
        if (one?.t === 'poly' || (one?.t === 'solid' && one.kind === 'custom')) return Math.max(touch, 15*HS());
        return Math.max(touch, one?.t === 'solid' ? 8 : 0);
    }
    function handles() {
        if (tool !== 'select') return [];
        if (cutArea) {
            const f = drag?.preview?.to || cutArea, a = toScreen(f.cx,f.cy);
            const w = f.w*view.k/2, h = f.h*view.k/2;
            const result = [{id:'del',x:Math.min(W-20,a.x+w),y:a.y-h-29 > 18 ? a.y-h-29 : a.y+h+29,step:coarse ? 40 : 30}];
            if (Math.min(w,h) > 12*HS()) {
                for (const [id,i,j] of [['nw',-1,-1],['ne',1,-1],['sw',-1,1],['se',1,1]]) {
                    result.push({id,x:a.x+i*w,y:a.y+j*h});
                }
            }
            return result;
        }
        if (!sel.length) return [];
        const its = selItems();
        if (!its.length) return [];
        const one = its.length === 1 ? its[0] : null;
        const f = one ? frameOf(one) : groupFrame(its);
        // на касаниях маленькую рамку раздвигаем, чтобы угловые ручки не слипались под пальцем
        const S = HS(), pad = selectionPad(one,f) / view.k;
        const P = (dx, dy) => { const w = rotPt(f.cx + dx * (f.w / 2 + pad), f.cy + dy * (f.h / 2 + pad), f.cx, f.cy, f.rot); return toScreen(w.x, w.y); };
        // Панель действий остаётся горизонтальной при вращении и доступной у края.
        const actions = [];
        if (one && canEdit() && ['solid','plot','text','tex','point'].includes(one.t)) actions.push('edit');
        if (one?.t !== 'point') actions.push('rot');
        if (one?.t === 'solid') actions.push('r3');
        actions.push('more','del');
        const step = coarse ? 40 : 30, width = step * actions.length;
        const center = toScreen(f.cx,f.cy);
        const extent = Math.abs(Math.sin(f.rot))*f.w/2 + Math.abs(Math.cos(f.rot))*f.h/2 + pad;
        const left = getComputedStyle($('bdDock')).flexDirection === 'column' ? 63 : 5;
        const start = Math.max(left,Math.min(W-width-5,center.x-width/2));
        let top = center.y-extent*view.k-step-3, bottom = center.y+extent*view.k+step+3;
        if (one?.t === 'point') {
            const caption = items.find(it => it.dep?.k === 'caption' && it.dep.r[0] === one.id && inView(it));
            if (caption) {
                const b = bounds(caption), c = toScreen(b.x,b.y), gap = step/2+7;
                if (c.x < start+width+4 && c.x+b.w*view.k > start-4) {
                    const avoid = y => y+gap > c.y && y-gap < c.y+b.h*view.k;
                    if (avoid(top)) top = c.y-gap;
                    if (avoid(bottom)) bottom = c.y+b.h*view.k+gap;
                }
            }
        }
        const railBottom = mobileBoard() ? (stage.querySelector('.bd-task-actions:not([hidden])') ? 200 : 120) : 0;
        const y = mobileBoard() ? Math.max(step/2+6, Math.min(H-step/2-6-railBottom, top > step/2+5 ? top : bottom)) : top > step/2+5 ? top : Math.max(step/2+6, Math.min(H-step/2-6,bottom));
        const out = actions.map((id,i) => ({id,x:start+step*(i+.5),y,step}));
        if (one?.t === 'point') return out;
        if (one && one.t === 'solid') {
            if (one.kind === 'custom' && canEdit()) {
                const { P: projected } = solidProj(one), scale = one.scale3 || 1;
                projected.forEach(([x,y,z], i) => {
                    const q = rotPt(one.cx+x*scale, one.cy-y*scale, f.cx, f.cy, f.rot), sc = toScreen(q.x,q.y);
                    if (sc.x >= 0 && sc.y >= 0 && sc.x <= W && sc.y <= H) out.push({ id: 'v3:' + i, ...sc, depth: z });
                });
            }
        }
        if (one && GEO[one.t]) getV(one).forEach(([x, y], i) => { const s = toScreen(x, y); out.push({ id: 'v' + i, x: s.x, y: s.y }); });
        if (one && (one.t === 'line' || one.t === 'arrow' || one.t === 'angle' || one.t === 'circle')) return out;
        // Для текста сохраняем все восемь ручек, как в редакторе абзаца.
        const paragraph = one?.t === 'text';
        const bigW = paragraph || f.w * view.k > 34 * S, bigH = paragraph || f.h * view.k > 34 * S;
        for (const [id, dx, dy] of [['nw', -1, -1], ['ne', 1, -1], ['se', 1, 1], ['sw', -1, 1]]) {
            if (!paragraph && !coarse && (f.w * view.k < 2 || f.h * view.k < 2)) break;
            const s = P(dx, dy); out.push({ id, x: s.x, y: s.y });
        }
        if (bigH) for (const [id, dx] of [['e', 1], ['w', -1]]) { const s = P(dx, 0); out.push({ id, x: s.x, y: s.y }); }
        if (bigW) for (const [id, dy] of [['n', -1], ['s', 1]]) { const s = P(0, dy); out.push({ id, x: s.x, y: s.y }); }
        return out;
    }
    function handleAt(sx, sy) {
        const hs = handles();
        // кнопки и вершины важнее ручек рамки
        const order = (h) => (h.id === 'del' || h.id === 'edit' || h.id === 'more' ? 0 : h.id === 'rot' || h.id === 'r3' ? 1 : h.id[0] === 'v' ? 2 : 3);
        hs.sort((a, b) => order(a) - order(b) ||
            (a.id.startsWith('v3:') && b.id.startsWith('v3:') ?
                Math.hypot(a.x-sx,a.y-sy)-Math.hypot(b.x-sx,b.y-sy) || b.depth-a.depth : 0));
        const h = hs.find((q) => q.step ? (Math.abs(q.x-sx)<q.step/2 && Math.abs(q.y-sy)<q.step/2) : Math.hypot(q.x - sx, q.y - sy) < (HANDLE + (q.id === 'del' || q.id === 'edit' || q.id === 'more' ? 4 : 3)) * (coarse ? 1.9 : 1));
        return h ? h.id : null;
    }
    let selectedKey = '', selectAt = 0, hotHandle = null, lastHotHandle = null, hotAt = 0;
    function hoverHandle(id) {
        if (hotHandle === id) return;
        lastHotHandle = hotHandle;
        hotHandle = id;
        hotAt = performance.now();
        renderFast();
    }
    // Снимок хранит геометрию, а не пиксели доски. При исчезновении ручки
    // уже не принимают клики и не мешают начать следующее действие.
    let lastSelection = null, leavingSelection = null;
    const selectionPaths = {
        edit: new Path2D('M4 16.5 15.9 4.6a2.4 2.4 0 0 1 3.5 3.5L7.5 20 3 21z M13 7.5 16.5 11 M12 20H21'),
        rot: new Path2D('M4 11a8 8 0 1 1 2.4 7 M4 5v6h6'),
        r3: new Path2D('M12 2 21 7v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10'),
        del: new Path2D('M6 6 18 18 M18 6 6 18')
    };
    let turnCue = null;
    function startTurn(id,p) {
        turnCue = {id, p, start:performance.now()};
        stage.style.cursor = 'none';
        renderFast();
    }
    function endTurn() {
        if (!turnCue || turnCue.end != null) return;
        stage.style.cursor = '';
        turnCue.end = performance.now();
        hoverHandle(null);
        renderFast();
    }
    // Значок следует за указателем, пока рамка и панель растворяются.
    // При коротком жесте возвращаемся с уже достигнутой прозрачности.
    function drawTurnCue(now,motion) {
        if (!turnCue) return 0;
        const {id,p,start,end} = turnCue;
        const t = motion ? Math.min(1,((end ?? now)-start)/155) : 1;
        const u = end == null ? 0 : motion ? Math.min(1,(now-end)/210) : 1;
        if (u >= 1) { turnCue = null; return 0; }
        if (t < 1 || end != null) renderFast();
        const blend = (1-(1-t)**3)*(1-u)**2;
        ctx.save();
        ctx.translate(p.x,p.y);
        ctx.globalAlpha = end == null ? 1 : blend;
        const k = .8+.19*blend;
        ctx.scale(k,k); ctx.translate(-12,-12);
        ctx.lineCap=ctx.lineJoin='round';
        ctx.strokeStyle = css('--bd-surface'); ctx.lineWidth = 5;
        ctx.stroke(selectionPaths[id]);
        ctx.strokeStyle = css('--accent'); ctx.lineWidth = 2.2;
        ctx.stroke(selectionPaths[id]);
        ctx.restore();
        return blend;
    }
    function paintSelection(s, progress, leaving, hover, opacity = 1) {
        const { frames, group, grip, area } = s;
        const tint = css('--accent'), surface = css('--bd-surface') || '#fff';
        const ease = 1-(1-progress)**3, alpha = (leaving ? 1-progress**1.5 : ease)*opacity;
        const shift = leaving ? -3*ease : 4*(1-ease);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.5;
        ctx.lineJoin = ctx.lineCap = 'round';
        function box(f, dashed, pad = 0) {
            const c = toScreen(f.cx,f.cy);
            const w = Math.max(2,f.w*view.k+2*(pad+shift)), h = Math.max(2,f.h*view.k+2*(pad+shift));
            ctx.save(); ctx.translate(c.x,c.y); ctx.rotate(f.rot);
            ctx.strokeStyle = tint;
            if (dashed) ctx.setLineDash([5,4]);
            ctx.beginPath(); ctx.roundRect(-w/2,-h/2,w,h,3);
            if (area) { ctx.fillStyle = tint; ctx.globalAlpha *= .075; ctx.fill(); ctx.globalAlpha = alpha; }
            ctx.stroke(); ctx.restore();
        }
        if (group) {
            ctx.globalAlpha *= .4;
            // У многоугольника с собственными точками достаточно одной рамки.
            if (frames.length>1) frames.forEach(f => box(f,true));
            ctx.globalAlpha = alpha; box(group,false,s.pad);
        } else if (frames.length) box(frames[0],area,s.pad);

        const bar = grip.filter(h => h.step);
        const scale = leaving ? 1-.27*ease : .72+.28*ease+.07*Math.sin(Math.PI*progress);
        if (bar.length) {
            const { x, y, step } = bar[0], w = step*bar.length;
            ctx.save();
            ctx.translate(x-step/2,y+shift);
            ctx.beginPath(); ctx.roundRect(-2,-step/2-2,w+4,step+4,12);
            ctx.fillStyle = surface;
            ctx.shadowColor = '#0003'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
            ctx.fill(); ctx.shadowColor = 'transparent';
            ctx.strokeStyle = css('--bd-line') || css('--border'); ctx.lineWidth = 1; ctx.stroke();
            ctx.restore();
        }
        for (const h of grip) {
            if (turnCue?.id === h.id && turnCue.end == null) continue;
            const focus = leaving ? 0 : h.id === hotHandle ? hover : h.id === lastHotHandle ? 1-hover : 0;
            const size = scale * (1+focus*(drag ? -.08 : .13));
            ctx.save();
            ctx.translate(h.x,h.y+(h.step ? shift : 0));
            if (h.step) {
                const col = h.id === 'del' ? (isLight() ? '#bb3943' : '#ff8583') :
                    h.id === 'edit' || focus > .4 ? tint : css('--text-primary');
                const half = h.step/2-1;
                if (focus || h.id === 'edit') {
                    ctx.fillStyle = col; ctx.globalAlpha = alpha*((h.id === 'edit' ? .1 : 0)+focus*.13);
                    ctx.beginPath(); ctx.roundRect(-half,-half,2*half,2*half,9); ctx.fill();
                }
                ctx.globalAlpha = alpha;
                ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 2;
                const k = (h.step>30 ? .85 : .73)*size;
                ctx.scale(k,k); ctx.translate(-12,-12);
                if (h.id === 'more') {
                    for (const x of [5,12,19]) {
                        ctx.beginPath(); ctx.arc(x,12,1.9,0,Math.PI*2); ctx.fill();
                    }
                } else ctx.stroke(selectionPaths[h.id]);
            } else {
                const k = size*s.factor;
                ctx.scale(k,k);
                ctx.beginPath();
                if (h.id[0] === 'v') ctx.arc(0,0,5,0,Math.PI*2);
                else ctx.roundRect(-5,-5,10,10,3);
                ctx.fillStyle = focus > .4 ? tint : surface; ctx.strokeStyle = tint;
                ctx.fill(); ctx.stroke();
            }
            ctx.restore();
        }
        ctx.restore();
    }
    function drawSelection() {
        syncProps();
        syncMobileBoard();
        const active = tool === 'select' && !sectionDraft && !solidEditor && !zoomMotion?.focus;
        const its = active ? selItems() : [];
        const area = active && cutArea && (drag?.preview?.to || cutArea);
        const key = area ? 'area' : its.map(it=>it.id).join('|');
        const now = performance.now(), motion = motionEnabled() && !cur;
        if (key !== selectedKey) {
            if (lastSelection && motion && lastSelection.page === curPage && drag?.mode !== 'marquee') {
                leavingSelection = {...lastSelection, at:now};
            }
            selectedKey = key; selectAt = now; lastSelection = null;
        }
        if (leavingSelection) {
            const t = (now-leavingSelection.at)/(leavingSelection.duration || 190);
            if (motion && t<1 && leavingSelection.page === curPage) {
                paintSelection(leavingSelection,t,true,0);
                renderFast();
            } else leavingSelection = null;
        }
        const turning = drawTurnCue(now,motion);
        if (turning === 1) { lastSelection = null; return; }
        if (sectionDraft) return drawSectionEditor();
        if (solidEditor) return solidEditor.draw();
        if (!active || (historyMotion && sel.some(id=>historyMotion.plan.ids.has(id)))) return;
        if (drag?.mode === 'marquee') {
            const a = toScreen(Math.min(drag.x0, drag.x1), Math.min(drag.y0, drag.y1));
            const w = Math.abs(drag.x1-drag.x0)*view.k, h = Math.abs(drag.y1-drag.y0)*view.k;
            ctx.save(); ctx.fillStyle = ctx.strokeStyle = css('--accent'); ctx.globalAlpha = .1;
            ctx.fillRect(a.x,a.y,w,h); ctx.globalAlpha = 1; ctx.lineWidth = 1; ctx.setLineDash([4,3]);
            ctx.strokeRect(a.x+.5,a.y+.5,w,h); ctx.restore();
        }
        if (!key) return;
        const enter = motion && !drag?.moved && drag?.mode !== 'marquee' ? Math.min(1,(now-selectAt)/245) : 1;
        const hover = motion ? Math.min(1,(now-hotAt)/145) : 1;
        if (enter<1 || hover<1) renderFast();
        const skip = its.length === 1 && GEO[its[0].t] && its[0].t !== 'poly';
        const frames = area ? [area] : skip ? [] : its.filter(it => its.length===1 || it.t!=='point').map(frameOf);
        const group = its.length>1 ? groupFrame(its) : null;
        lastSelection = {
            frames, group, pad:area || skip ? 0 : selectionPad(group ? null : its[0],group || frames[0]),
            grip:handles(), factor:HS(), page:curPage, area:!!area
        };
        paintSelection(lastSelection,enter,false,hover,1-turning);
    }

    // ---- Отрисовка: не чаще раза в кадр. Полная (render) перерисовывает фон и все объекты в
    // кэш-холст; быстрая (renderFast — пока рисуется штрих, двигается указка, курсоры) только
    // копирует кэш и дорисовывает то, что меняется. Так перо не тормозит даже на большой доске.
    const cacheCv = document.createElement('canvas'), cacheCtx = cacheCv.getContext('2d');

    // История хранит два снимка без информации о жесте. У полигонов, пера
    // и отрезков поворот записан прямо в координатах, у рамок — в rot.
    function historyMorph(from,to) {
        if (!from.length || from.length!==to.length) return null;
        const shortest = a => Math.atan2(Math.sin(a),Math.cos(a));
        const plans=[], starts=[], ends=[];
        let changed=false, angle=0;
        function rigidTurn(a,b) {
            // Относительно первой вершины найдём наиболее длинный вектор
            // и проверим, что один и тот же поворот объясняет все остальные.
            let k=0, len=0;
            for (let i=2;i<a.length;i+=2) {
                const d=(a[i]-a[0])**2+(a[i+1]-a[1])**2;
                if (d>len) { len=d; k=i; }
            }
            if (!len) return 0;
            const x=a[k]-a[0], y=a[k+1]-a[1], u=b[k]-b[0], v=b[k+1]-b[1];
            const turn=Math.atan2(x*v-y*u,x*u+y*v), c=Math.cos(turn), s=Math.sin(turn);
            if (Math.abs(turn)<1e-8) return 0;
            for (let i=2;i<a.length;i+=2) {
                const dx=a[i]-a[0], dy=a[i+1]-a[1];
                if (Math.abs(c*dx-s*dy-b[i]+b[0])>.015 || Math.abs(s*dx+c*dy-b[i+1]+b[1])>.015) return 0;
            }
            return turn;
        }
        for (let i=0;i<from.length;i++) {
            const a=from[i], b=to[i];
            if (!a || !b || a.id!==b.id || a.t!==b.t) return null;
            const dims=['img','tex','plot','vec','curtain','solid'].includes(a.t);
            const fields=[], pairs=a.p ? [] : 'x1' in a ? ['x1','y1','x2','y2'] :
                a.t==='solid' ? ['cx','cy'] : ['x','y'];
            for (const key of new Set([...Object.keys(a),...Object.keys(b)])) {
                if (key==='_sz' || key==='p' || pairs.includes(key) || a[key]===b[key]) continue;
                if (a.t==='solid' && ['x','y','w','h'].includes(key)) continue; // solidFit
                if (key==='dep' && a.dep?.k==='caption' && b.dep?.k==='caption' &&
                    JSON.stringify(a.dep.r)===JSON.stringify(b.dep.r)) continue;
                const turn=key==='rot' || key==='yaw';
                if (!turn && !(dims && (key==='w'||key==='h')) &&
                    !(a.t==='text' && (key==='tw'||key==='textH')) &&
                    !(a.t==='solid' && ['sx','sy','sz','pitch','scale3'].includes(key))) {
                    if (JSON.stringify(a[key])!==JSON.stringify(b[key])) return null;
                    continue;
                }
                const value = it => it[key] ?? (key==='scale3' ? 1 : key==='tw' ? layoutText(it).w : 0);
                const start=value(a), end=value(b);
                if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
                const delta=turn ? shortest(end-start) : end-start;
                if (Math.abs(delta)<1e-10) continue;
                if (key==='rot') angle=delta;
                fields.push([key,start,delta]);
                changed=true;
            }
            const p=a.p || pairs.map(k=>a[k]), q=b.p || pairs.map(k=>b[k]);
            if (!Array.isArray(p) || !Array.isArray(q) || !p.length || p.length!==q.length || p.length%2 ||
                !p.every(Number.isFinite) || !q.every(Number.isFinite)) return null;
            const moves=p.some((x,j)=>x!==q[j]);
            if (moves) {
                changed=true;
                if (!angle && p.length>2) angle=rigidTurn(p,q);
            }
            if (a.t==='point') { starts.push(...p); ends.push(...q); }
            plans.push({a,p,q,pairs,fields,moves});
        }
        if (!changed) return null;
        if (!angle) angle=rigidTurn(starts,ends);
        return t => {
            if (t<=0) return from;
            if (t>=1) return to;
            // При общем вращении все хорды проходят одну и ту же долю дуги.
            // Это сохраняет длины даже при развороте на 180° и не требует
            // восстанавливать центр из почти параллельных направлений.
            const half=angle/2, ratio=angle ? Math.sin(t*half)/Math.sin(half) : t;
            const u=ratio*Math.cos((t-1)*half), v=ratio*Math.sin((t-1)*half);
            return plans.map(({a,p,q,pairs,fields,moves})=>{
                const n={...a};
                for (const [k,start,delta] of fields) n[k]=start+t*delta;
                if (moves) {
                    const xy=a.p ? (n.p=new Array(p.length)) : n;
                    for (let j=0;j<p.length;j+=2) {
                        const dx=q[j]-p[j], dy=q[j+1]-p[j+1];
                        xy[pairs[j] ?? j]=p[j]+u*dx-v*dy;
                        xy[pairs[j+1] ?? j+1]=p[j+1]+u*dy+v*dx;
                    }
                }
                return n.t==='solid' ? solidFit(n) : n;
            });
        };
    }
    const boardEffects = new Set();
    // Операция применяется сразу. Анимация меняет только видимый кадр.
    let historyMotion = null, historyPulse;
    function pulseHistory(kind) {
        historyPulse?.cancel();
        if (!motionEnabled() || !canvas.animate) return;
        const undoing = kind === 'undo', sign = undoing ? -1 : 1;
        const icon = $(undoing ? 'bdUndo' : 'bdRedo').querySelector('svg');
        historyPulse = icon.animate([
            {translate:'0', rotate:'0deg'},
            {translate:sign*2.7+'px -1px', rotate:sign*10+'deg', color:'var(--accent)', offset:.32},
            {translate:-sign*.6+'px 0', rotate:-sign*2+'deg', offset:.73},
            {translate:'0', rotate:'0deg'}
        ],{id:'bd-'+kind,duration:255,easing:'cubic-bezier(.27,.64,.34,1)'});
    }
    // Вершины остаются на месте до тех пор, пока конец линии не пройдёт
    // через каждую из них. Длительность ребра пропорциональна его длине.
    function historyPolygon(poly, points) {
        const p = poly.cl ? poly.p.concat(poly.p.slice(0,2)) : poly.p;
        const lengths = [0];
        for (let i=2;i<p.length;i+=2)
            lengths.push(lengths.at(-1)+Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]));
        const vertices = new Map();
        if (points.length) for (let i=poly.p.length-2;i>=0;i-=2)
            vertices.set(p[i]+','+p[i+1],i/2);
        const at = points.map(pt=>vertices.get(pt.x+','+pt.y));
        if (at.includes(undefined) || !lengths.at(-1)) return null;
        return f => {
            if (f<=0) return [];
            const d = f*lengths.at(-1), i = lengths.findIndex(n=>n>d);
            if (i<1) return [poly,...points];
            const q = p.slice(0,2*i), t = (d-lengths[i-1])/(lengths[i]-lengths[i-1]);
            q.push(q.at(-2)+(p[2*i]-q.at(-2))*t,q.at(-1)+(p[2*i+1]-q.at(-1))*t);
            return [{...poly,cl:false,p:q}, ...points.filter((_,k)=>at[k]<i)];
        };
    }
    // Для лучей и длинных отрезков отдаём всё время перехода видимой части.
    // Начало штриховки остаётся в исходной точке, даже если она вне кадра.
    function historyLine(it) {
        const dx=it.x2-it.x1, dy=it.y2-it.y1, len=Math.hypot(dx,dy);
        if (!len) return null;
        const far=1e5/len, start=it.ex1 ? -far : 0, end=it.ex2 ? 1+far : 1;
        let lo=start, hi=end;
        const pad=it.w*4+10/view.k;
        for (const [a,d,left,size] of [[it.x1,dx,view.x,W],[it.y1,dy,view.y,H]]) {
            if (!d) continue;
            const s=(left-pad-a)/d, t=(left+size/view.k+pad-a)/d;
            lo=Math.max(lo,Math.min(s,t)); hi=Math.min(hi,Math.max(s,t));
        }
        if (hi<=lo) return null;
        return f => {
            const t=lo+(hi-lo)*f;
            return [{...it,ex2:false,x2:it.x1+dx*t,y2:it.y1+dy*t,
                ex1:false,x1:it.x1+dx*start,y1:it.y1+dy*start,
                mk:0,label:'',t:it.t==='arrow' && (end>hi || t-start<.001) ? 'line' : it.t}];
        };
    }
    const progressOf = Symbol('drawing progress'), changeClip = Symbol('change clip');
    function historyTrace(it) {
        if (it.t==='text') return historyText(it);
        if (it.t==='poly') return historyPolygon(it,[]);
        if (it.t==='line' || it.t==='arrow') return historyLine(it);
        const stroke = historyStroke(it);
        if (stroke) {
            const trace = f => {
                const part=stroke(f);
                return part ? [part] : [];
            };
            trace.lengthWorld=stroke.lengthWorld;
            return trace;
        }
        if (it.t==='arc' || it.t==='circle') return f => {
            const arc = {...it,t:'arc',sw:f*(it.sw ?? Math.PI*2)};
            return it.t==='circle' && !it.nc
                ? [arc,{t:'point',x:it.x1,y:it.y1,w:it.w,c:it.c,z:it.z}] : [arc];
        };
        return null;
    }
    function historyDrawing(list) {
        if (!list.length) return null;
        let combined;
        if (list.length>1 && list[0].t==='poly' && list.slice(1).every(p=>p.t==='point'))
            combined = historyPolygon(list[0],list.slice(1));
        const traces = combined ? [] : list.map(historyTrace);
        const box = groupFrame(list);
        let span = Math.hypot(box.w,box.h)*view.k;
        let duration = 0;
        for (const [i,trace] of traces.entries()) {
            if (trace?.lengthWorld) span=Math.max(span,trace.lengthWorld*view.k);
            if (list[i].t==='text') duration=Math.max(duration,225+7*(list[i].text?.length || 0));
        }
        const at = f => {
            if (f<=0) return [];
            if (f>=1) return list;
            if (combined) return combined(f);
            if (list.length===1 && traces[0]) return traces[0](f);
            return list.flatMap((it,i)=>traces[i] ? traces[i](f) : [{...it,[progressOf]:f}]);
        };
        return {at,duration:Math.min(510,Math.max(duration,165+Math.sqrt(span)*6.5))};
    }
    // Для замен содержимого (например, после пиксельного ластика) показываем
    // каждую точку только из одной версии объекта, не трогая фон и соседей.
    function historyReplacement(a,b) {
        if (a.t==='text' && b.t==='text' && a.text!==b.text) {
            const edit=historyTextEdit(a,b);
            if (edit) return edit;
        }
        const f=groupFrame([a,b]);
        const margin=Math.max(2/view.k,contrastMargin(a),contrastMargin(b));
        const l=Math.max(view.x,f.cx-f.w/2-margin), r=Math.min(view.x+W/view.k,f.cx+f.w/2+margin);
        return p => {
            if (p<=0) return [a];
            if (p>=1) return [b];
            const k=view.k*dpr, x=view.x+Math.round((l+(r-l)*p-view.x)*k)/k;
            return [{...a,[changeClip]:[x,r]}, {...b,[changeClip]:[l,x]}];
        };
    }
    function historyPlan(op) {
        const add=(op.add || []).filter(inView), del=(op.del || []).filter(inView), pairs=[];
        for (const [a,b] of op.mod || []) {
            if (inView(a) && inView(b)) pairs.push([a,b]);
            else if (inView(a)) del.push(a);
            else if (inView(b)) add.push(b);
        }
        const list = [...add,...del,...pairs.map(([a])=>a)];
        if (!list.length) return null;
        const ids = new Set(list.map(it=>it.id));
        const firstZ = list.reduce((z,it)=>Math.min(z,it.z || 0),Infinity);
        // Верхний штрих рисуем поверх неизменного кэша. При совместном
        // движении фото и контрастных чернил фон пересчитываем в каждом кадре.
        const versions=[...list,...pairs.map(([,b])=>b)];
        const mixed=versions.some(it=>it.c==='contrast') && versions.some(it=>it.c!=='contrast');
        const top = !mixed && !bcfg.ms && !measureMotion &&
            !items.some(it => inView(it) && (it.z || 0)>=firstZ && !ids.has(it.id)) &&
            !pairs.some(([a,b])=>a.z!==b.z);
        const enter=historyDrawing(add), leave=historyDrawing(del);
        let duration=Math.max(enter?.duration || 0,leave?.duration || 0), edit;
        if (pairs.length) {
            edit=historyMorph(pairs.map(([a])=>a),pairs.map(([,b])=>b));
            if (!edit) {
                const changes=pairs.map(([a,b])=>historyMorph([a],[b]) || historyReplacement(a,b));
                edit=f=>changes.flatMap(change=>change(f));
            }
            duration=Math.max(duration,pairs.some(([a,b])=>a.text!==b.text) ? 425 : 265);
        }
        const at = p => {
            if (!edit && !leave) return enter.at(p);
            if (!edit && !enter) return leave.at(1-p);
            if (!enter && !leave) return edit(p);
            return [...(leave?.at(1-p)||[]),...(edit?.(p)||[]),...(enter?.at(p)||[])];
        };
        // Одно и то же id может перейти от фото к новому растру. Держим
        // обе версии на время жеста, не загружая их заново в каждом кадре.
        const images=new Map();
        for (const it of versions) {
            if (it.t==='img' && !images.has(it.src)) images.set(it.src,getImg(it));
        }
        return {at,ids,top,duration,images};
    }
    function historyTransition(kind,op) {
        const last = historyMotion;
        stopBoardEffects();
        if (kind==='undo' || kind==='redo') pulseHistory(kind);
        if (!op || !cacheKey || !motionEnabled() || cur || drag || solidEditor || sectionDraft) return;
        // Положение 0 — до операции, 1 — после. Разворот начинается
        // прямо с того кадра, который успел увидеть пользователь.
        const to = kind==='undo' ? 0 : 1;
        let from = 1-to, plan, retargeted = false;
        if (last?.op===op && !last.retargeted) {
            plan = last.plan; from = last.position;
        } else if (last && (kind==='change' || last.kind==='change' || last.retargeted) &&
            !op.add?.length && !op.del?.length && op.mod?.length===1 && op.mod[0][0].t==='solid') {
            // При быстрых повторных касаниях вращаем от видимого ракурса,
            // не от мгновенно записанной конечной геометрии. История при этом
            // по-прежнему хранит настоящие состояния для отмены/повтора.
            const [a,b] = op.mod[0];
            const shown = last.plan.at(last.position).find(it=>it.id===a.id && it.t==='solid');
            if (shown) {
                plan = historyPlan({mod:[kind==='undo' ? [a,shown] : [shown,b]]});
                retargeted = !!plan;
            }
        }
        plan ||= historyPlan(op);
        if (!plan || from===to) return;
        const duration = plan.duration*Math.sqrt(Math.abs(to-from));
        historyMotion = {op,plan,kind,from,to,duration,position:from,start:null,retargeted};
        render();
        if (sel.some(id=>plan.ids.has(id))) {
            if (lastSelection) leavingSelection = {...lastSelection, at:performance.now(), duration:110};
            lastSelection = null;
            hoverHandle(null);
        }
    }
    function advanceHistory(key,now) {
        const m = historyMotion;
        if (!m) return;
        m.start ??= now;
        const u = Math.min(1,(now-m.start)/m.duration);
        if (u>=1 || !motionEnabled() || key!==cacheKey || cur || drag) {
            finishHistory();
            if (sel.some(id=>m.plan.ids.has(id))) selectAt=now;
            return;
        }
        m.position = m.from+(m.to-m.from)*u*u*(3-2*u);
        m.current = m.plan.at(m.position);
        if (!m.plan.top) needFull = true;
        else if (m.current.length>1) m.current.sort((a,b)=>(a.z || 0)-(b.z || 0));
        renderFast();
    }
    function finishHistory() {
        const {images,ids}=historyMotion.plan;
        // При быстром возврате фото не показываем пустую заглушку, пока
        // браузер повторно загружает тот же самый файл.
        if (images.size) for (const it of items) {
            if (ids.has(it.id) && it.t==='img' && images.has(it.src)) imgCache.set(it.id,images.get(it.src));
        }
        historyMotion=null;
        needFull=true;
    }
    // Для остальных переходов берём снимок до перерисовки основного холста.
    let pendingEffect = null;
    function stopBoardEffects() {
        pendingEffect = null;
        for (const fx of boardEffects) fx.stop();
        if (historyMotion) { finishHistory(); renderFast(); }
        if (!motionEnabled()) historyPulse?.cancel();
    }
    reducedMotion.addEventListener?.('change', stopBoardEffects);
    function boardTransition(kind, list = [], direction = 0, contact = null) {
        if (!cacheKey || !motionEnabled() || !canvas.animate) return;
        const merge = kind === 'erase' && pendingEffect?.kind === kind;
        if (!merge) {
            if (kind !== 'erase') stopBoardEffects();
            pendingEffect = { kind, list: [], direction, contact };
        }
        // После удаления оригинал исчезает из кэша до следующего кадра.
        for (const it of list) {
            if (contact && it.t === 'img') (pendingEffect.images ||= new Map()).set(it.id, getImg(it));
            pendingEffect.list.push(it);
        }
    }
    // Снимок ограничен альфой удаляемых объектов. Волна разбирает их от места
    // касания к дальнему краю, оставляя на мгновение крошки по ходу движения.
    function eraseWave(c, fx, x, y, w, h) {
        const W = c.canvas.width, H = c.canvas.height, unit = dpr * W / w;
        const ink = document.createElement('canvas');
        ink.width = W; ink.height = H;
        const g = ink.getContext('2d');
        const { contact, images, list } = fx;
        const origin = contact.start || contact, s = toScreen(origin.x, origin.y);
        const cx = (s.x*dpr - x)*W/w, cy = (s.y*dpr - y)*H/h;
        g.setTransform(view.k*dpr*W/w, 0, 0, view.k*dpr*H/h,
            (-view.x*view.k*dpr-x)*W/w, (-view.y*view.k*dpr-y)*H/h);
        for (const it of list) drawItem(g, it, images?.get(it.id));
        if (contact.path) {
            g.globalCompositeOperation = 'destination-in';
            strokeBrush(g, contact);
        }
        g.resetTransform();
        // Берём точки только из реального следа. Ограничиваем чтение небольшой
        // копией маски, без чтения цветов фотографий и без обхода холста в кадре.
        const probe = document.createElement('canvas');
        probe.width = Math.min(W, 128); probe.height = Math.min(H, 128);
        const p = probe.getContext('2d', { willReadFrequently: true });
        p.drawImage(ink, 0, 0, probe.width, probe.height);
        let alpha;
        try { alpha = p.getImageData(0, 0, probe.width, probe.height).data; }
        catch { return; } // Запрет чтения внешней картинки не должен прерывать основную отрисовку.
        const dots = [];
        let count = 0, reach = 0;
        for (let i = 3; i < alpha.length; i += 4) {
            if (!alpha[i]) continue;
            const j = (i-3)/4, px = (j%probe.width+.5)*W/probe.width;
            const py = (Math.floor(j/probe.width)+.5)*H/probe.height;
            const distance = Math.hypot(px-cx, py-cy);
            reach = Math.max(reach, distance);
            // Равномерная выборка без выделения массива для каждого пикселя.
            const index = count < 26 ? count : Math.floor(Math.random() * (count+1));
            count++;
            if (index >= 26) continue;
            const a = Math.random()*Math.PI*2;
            dots[index] = { px, py, distance, dx: Math.cos(a)*11*unit, dy: (Math.sin(a)*8-11)*unit,
                r: (1 + Math.random()*1.5)*unit };
        }
        if (!count) return;
        g.globalCompositeOperation = 'source-in';
        g.drawImage(cacheCv, x, y, w, h, 0, 0, W, H);
        const accent = css('--accent') || '#f2a25c';
        const band = Math.max(4*unit, Math.min(20*unit, reach*.18));
        return t => {
            const front = (reach + band) * (1 - (1 - Math.min(1, t/.83)) ** 1.45);
            c.globalCompositeOperation = 'copy';
            c.drawImage(ink, 0, 0);
            // Мягкая подсветка видна только на краю исчезающих чернил.
            const rim = c.createRadialGradient(cx, cy, Math.max(0, front-band), cx, cy, front+band);
            rim.addColorStop(0, accent); rim.addColorStop(.52, accent); rim.addColorStop(1, 'transparent');
            c.globalCompositeOperation = 'source-atop';
            c.globalAlpha = .85; c.fillStyle = rim; c.fillRect(0, 0, W, H);
            const fade = c.createRadialGradient(cx, cy, Math.max(0, front-band*.6), cx, cy, front+band*.35);
            fade.addColorStop(0, '#000'); fade.addColorStop(1, 'transparent');
            c.globalCompositeOperation = 'destination-out';
            c.globalAlpha = 1; c.fillStyle = fade; c.fillRect(0, 0, W, H);
            c.globalCompositeOperation = 'source-over';
            c.fillStyle = accent;
            for (const d of dots) {
                const u = (t - .83*(1 - (1-d.distance/(reach+band)) ** (1/1.45))) / .39;
                if (u < 0 || u >= 1) continue;
                c.globalAlpha = .82*(1-u*u);
                c.beginPath();
                c.arc(d.px+d.dx*u, d.py+d.dy*u, d.r*(1-u), 0, 2*Math.PI);
                c.fill();
            }
            c.globalAlpha = 1;
        };
    }
    function playBoardEffect(key) {
        const fx = pendingEffect;
        pendingEffect = null;
        if (!fx || !motionEnabled() || cur?.t === 'pen') return;
        const { kind, list, direction, contact } = fx;
        const brush = kind === 'pixels' && contact;
        const page = kind === 'page', full = page || kind === 'present' || kind === 'paper';
        if (!full && key !== cacheKey) return;
        let x = 0, y = 0, w = cacheCv.width, h = cacheCv.height;
        if (!full) {
            const visible = list.filter(inView);
            if (!brush && !visible.length) return;
            const b = brush ? { x: brush.x0, y: brush.y0, w: brush.x - brush.x0, h: brush.y - brush.y0 } : null;
            const f = b || groupFrame(visible);
            const top = toScreen(b ? b.x : f.cx - f.w/2, b ? b.y : f.cy - f.h/2);
            // Подписи длин могут выходить за габариты фигуры целой плашкой.
            const pad = (contact ? 32 : kind==='change' && bcfg.ms ? 72 : 8) * dpr;
            x = Math.max(0, Math.floor(top.x*dpr - pad));
            y = Math.max(0, Math.floor(top.y*dpr - pad));
            w = Math.min(w, Math.ceil((top.x + f.w*view.k)*dpr + pad)) - x;
            h = Math.min(h, Math.ceil((top.y + f.h*view.k)*dpr + pad)) - y;
        }
        if (!(w > 0 && h > 0)) return;
        const layer = document.createElement('canvas');
        layer.dataset.boardEffect = kind;
        layer.setAttribute('aria-hidden', 'true');
        layer.style.cssText = 'pointer-events:none;position:absolute;inset:auto;left:' + x/cacheCv.width*100 +
            '%;top:' + y/cacheCv.height*100 + '%;width:' + w/cacheCv.width*100 + '%;height:' + h/cacheCv.height*100 + '%';
        // Уменьшаем только временный снимок на больших экранах.
        const scale = Math.min(1, Math.sqrt((contact ? 8e5 : 2e6)/(w*h)));
        layer.width = Math.ceil(w*scale); layer.height = Math.ceil(h*scale);
        const c = layer.getContext('2d');
        if (!c) return;
        const out = 'cubic-bezier(.19,.82,.22,1)';
        let duration = 180, frames;
        if (contact) {
            duration = brush ? 345 : 395;
            fx.paint = eraseWave(c, fx, x, y, w, h);
            if (!fx.paint) return;
            fx.paint(0);
            frames = [{ opacity: 1 }, { opacity: 1, offset: .65 }, { opacity: 0 }];
        } else {
            c.drawImage(cacheCv, x, y, w, h, 0, 0, layer.width, layer.height);
            if (page) {
                duration = boardEl.classList.contains('present') ? 380 : 295;
                layer.style.transformOrigin = direction > 0 ? 'left center' : 'right center';
                frames = [
                    { opacity: 1, transform: 'translateX(0) scale(1)', clipPath: 'inset(0 0 0 0 round 0px)' },
                    { opacity: 0, transform: 'translateX(' + (-direction * 12) + '%) scale(.97)',
                        clipPath: direction > 0 ? 'inset(0 82% 0 0 round 18px)' : 'inset(0 0 0 82% round 18px)' }
                ];
            } else if (kind === 'present') {
                duration = 300;
                frames = [{ opacity: .98, transform: 'scale(1)' }, { opacity: 0, transform: direction > 0 ? 'scale(1.05)' : 'scale(.94)' }];
            } else {
                frames = [{ opacity: kind === 'reveal' ? .64 : .93 }, { opacity: 0 }];
            }
        }
        while (boardEffects.size >= 3) boardEffects.values().next().value.stop();
        canvas.after(layer);
        const timing = { duration, easing:contact ? 'linear' : out };
        const animation = layer.animate(frames, timing);
        fx.stop = () => {
            if (fx.raf) cancelAnimationFrame(fx.raf);
            animation.onfinish = animation.oncancel = null;
            animation.cancel(); layer.remove(); boardEffects.delete(fx);
        };
        animation.onfinish = animation.oncancel = fx.stop;
        boardEffects.add(fx);
        if (fx.paint) {
            const tick = () => {
                if (!motionEnabled()) return fx.stop();
                fx.paint(Math.min(1, animation.currentTime / duration));
                fx.raf = requestAnimationFrame(tick);
            };
            fx.raf = requestAnimationFrame(tick);
        }
    }
    let rafId = 0, needFull = true, cacheKey = '';
    function render() { needFull = true; if (!rafId) rafId = requestAnimationFrame(frame); }
    function renderFast() { if (!rafId) rafId = requestAnimationFrame(frame); }
    function frame() {
        rafId = 0;
        if (zoomMotion) stepZoom(false);
        const key = [view.x, view.y, view.k, W, H, dpr, curPage].join('|');
        advanceHistory(key,performance.now());
        const full = needFull || key !== cacheKey;
        if (full) {
            if (pendingEffect) playBoardEffect(key);
            else if (boardEffects.size && key !== cacheKey) stopBoardEffects();
            drawScene(); cacheKey = key; needFull = false;
        }
        const dirty = !full && !shared && cur && cur.t === 'pen' && cur.pr && live && live.it === cur && live.key === cacheKey && !hand.on && !sel.length ? inkDirtyRect() : null;
        ctx.save();
        if (dirty) { ctx.setTransform(1,0,0,1,0,0); ctx.beginPath(); ctx.rect(dirty.x,dirty.y,dirty.w,dirty.h); ctx.clip(); }
        drawOverlay(dirty);
        ctx.restore();
        if (bufferedBoard) presentBoardFrame(dirty);
    }
    function presentBoardFrame(dirty) {
        // Полный непрозрачный результат либо изменившийся прямоугольник пера.
        // Никогда не очищаем отображаемый холст между двумя рисованиями.
        displayCtx.setTransform(1,0,0,1,0,0);
        if (dirty && dirty.w && dirty.h) displayCtx.drawImage(frameCv,dirty.x,dirty.y,dirty.w,dirty.h,dirty.x,dirty.y,dirty.w,dirty.h);
        else displayCtx.drawImage(frameCv,0,0);
    }
    const strokeExtents = new WeakMap();
    function strokeOnScreen(it, x0, y0, x1, y1, extra = 2 / view.k) {
        if ((it.t !== 'pen' && it.t !== 'marker') || !Array.isArray(it.p)) return true;
        let b = strokeExtents.get(it.p);
        if (!b || b.n !== it.p.length) {
            b = { x0:Infinity, y0:Infinity, x1:-Infinity, y1:-Infinity, n:it.p.length };
            for (let i=0; i<it.p.length; i+=2) {
                b.x0=Math.min(b.x0,it.p[i]); b.x1=Math.max(b.x1,it.p[i]);
                b.y0=Math.min(b.y0,it.p[i+1]); b.y1=Math.max(b.y1,it.p[i+1]);
            }
            strokeExtents.set(it.p,b);
        }
        const pad = (it.w || 0) + extra;
        return b.x1+pad >= x0 && b.x0-pad <= x1 && b.y1+pad >= y0 && b.y0-pad <= y1;
    }
    function drawScene() {
        if (cacheCv.width !== canvas.width || cacheCv.height !== canvas.height) { cacheCv.width = canvas.width; cacheCv.height = canvas.height; }
        const c = cacheCtx;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Непрозрачный фон также позволяет восстанавливать отдельные участки при письме.
        c.fillStyle = boardFill();
        c.fillRect(0, 0, W, H);
        drawBg(c, W, H, view);
        c.setTransform(dpr * view.k, 0, 0, dpr * view.k, -view.x * view.k * dpr, -view.y * view.k * dpr);
        // оригинал текста, который сейчас правит другой участник, скрыт — вместо него его живой черновик
        const editing = new Set();
        if (textEd?.existing) editing.add(textEd.existing.id);
        if (shared && bcfg.drafts) for (const p of shared.peers.values()) {
            if (p.draft?.eid && (p.pg || 'p1') === curPage && fresh(p)) editing.add(p.draft.eid);
        }
        const x1=view.x+W/view.k, y1=view.y+H/view.k;
        const visible = items.filter(i => inView(i) && !editing.has(i.id) && strokeOnScreen(i, view.x, view.y, x1, y1));
        if (solidEditor?.preview) {
            const i = visible.findIndex(it => it.id === solidEditor.preview.id);
            if (i >= 0) visible[i] = solidEditor.preview;
        }
        if (sectionDraft?.original?.plane3) {
            const i = visible.findIndex(it => it.id === sectionDraft.original.id);
            if (i >= 0) visible[i] = {...visible[i], plane3:null};
        }
        let scene = visible;
        if (drag?.preview) {
            const {updates,pieces} = drag.preview;
            scene = items.filter(inView).map(it => updates.get(it.id) || it);
            for (const it of pieces) if (!byId(it.id)) scene.push(it);
            scene.sort((a,b) => (a.z||0)-(b.z||0));
        }
        if (historyMotion) {
            const {plan,current} = historyMotion;
            scene = scene.filter(it=>!plan.ids.has(it.id));
            if (!plan.top) {
                scene.push(...current);
                scene.sort((a,b)=>(a.z || 0)-(b.z || 0));
            }
        }
        drawList(c, scene);
        sceneMeasures(c, scene);
    }
    // Штрих пера, пока его ведут: на отдельный слой каждый кадр дорисовываются только новые
    // кусочки — время кадра не растёт с длиной линии (после отпускания штрих сглаживается целиком).
    const liveCv = document.createElement('canvas'), liveCtx = liveCv.getContext('2d');
    let live = null;
    function inkDirtyRect() {
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        const add = (x,y) => { x1=Math.min(x1,x); y1=Math.min(y1,y); x2=Math.max(x2,x); y2=Math.max(y2,y); };
        for (let i=Math.max(0,live.n-1)*2;i<cur.p.length;i+=2) add(cur.p[i],cur.p[i+1]);
        for (const p of [cur.raw,cur.pred,...(live.tail || [])]) if (p) add(p.x,p.y);
        // Включаем толщину пера, кайму и сглаженные края, а также предыдущий прогноз.
        const pad = cur.w * 2 + 4 / view.k;
        return contrastRect(liveCtx, cur, {x:x1-pad,y:y1-pad,w:x2-x1+2*pad,h:y2-y1+2*pad});
    }
    function drawLiveInk(dirty) {
        const it = cur;
        if (!live || live.it !== it || live.key !== cacheKey) {
            if (liveCv.width !== canvas.width || liveCv.height !== canvas.height) { liveCv.width = canvas.width; liveCv.height = canvas.height; }
            liveCtx.setTransform(1, 0, 0, 1, 0, 0); liveCtx.clearRect(0, 0, liveCv.width, liveCv.height);
            live = { it, key: cacheKey, n: 0, dist: 0, lx: 0, ly: 0, minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
        }
        const p = it.p, n = p.length / 2, th = it.th === undefined ? .5 : it.th, tp = it.tp === undefined ? .4 : it.tp;
        if (n > live.n) {
            liveCtx.setTransform(dpr * view.k, 0, 0, dpr * view.k, -view.x * view.k * dpr, -view.y * view.k * dpr);
            liveCtx.fillStyle = paint(it.c);
            const tl = tp * (it.w * 10 + 8);
            const rad = (i, d) => Math.max(.3, it.w / 2 * ((1 - th) + th * (.25 + 1.25 * (it.pr[i] === undefined ? .5 : it.pr[i]))) * (tl > 0 ? .18 + .82 * Math.sqrt(Math.min(1, d / tl)) : 1));
            const path = new Path2D();
            for (let i = Math.max(0, live.n); i < n; i++) {
                const x = p[2 * i], y = p[2 * i + 1];
                if (i > 0) live.dist += Math.hypot(x - live.lx, y - live.ly);
                const r = rad(i, live.dist);
                live.minX = Math.min(live.minX, x-r); live.minY = Math.min(live.minY, y-r);
                live.maxX = Math.max(live.maxX, x+r); live.maxY = Math.max(live.maxY, y+r);
                path.moveTo(x + r, y); path.arc(x, y, r, 0, Math.PI * 2);
                if (i > 0) {
                    const dx = x - live.lx, dy = y - live.ly, d = Math.hypot(dx, dy);
                    if (d > 1e-6) {
                        const nx = -dy / d, ny = dx / d, r0 = live.lr;
                        let q = [[live.lx + nx * r0, live.ly + ny * r0], [x + nx * r, y + ny * r], [x - nx * r, y - ny * r], [live.lx - nx * r0, live.ly - ny * r0]];
                        let ar = 0; for (let k = 0; k < 4; k++) { const u = q[k], v = q[(k + 1) % 4]; ar += u[0] * v[1] - v[0] * u[1]; }
                        if (ar < 0) q = q.reverse();   // та же ориентация, что у кружков — без «дырок» на стыках
                        path.moveTo(q[0][0], q[0][1]); path.lineTo(q[1][0], q[1][1]); path.lineTo(q[2][0], q[2][1]); path.lineTo(q[3][0], q[3][1]); path.closePath();
                    }
                }
                live.lx = x; live.ly = y; live.lr = r;
            }
            liveCtx.fill(path, 'nonzero');
            live.n = n;
        }
        const rect = dirty ? {x:Math.max(0,dirty.x-Math.ceil(dpr)-2),y:Math.max(0,dirty.y-Math.ceil(dpr)-2),
            w:Math.min(liveCv.width,dirty.x+dirty.w+Math.ceil(dpr)+2)-Math.max(0,dirty.x-Math.ceil(dpr)-2),
            h:Math.min(liveCv.height,dirty.y+dirty.h+Math.ceil(dpr)+2)-Math.max(0,dirty.y-Math.ceil(dpr)-2)} : contrastRect(liveCtx, it, {x:live.minX,y:live.minY,w:live.maxX-live.minX,h:live.maxY-live.minY});
        live.tail = [it.raw,it.pred].filter(Boolean).map(p=>({x:p.x,y:p.y}));
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (it.c === 'contrast') drawContrastLayer(ctx, liveCv, rect, false, inkBackdrop);
        else if (rect.w && rect.h) ctx.drawImage(liveCv, rect.x,rect.y,rect.w,rect.h,rect.x,rect.y,rect.w,rect.h);
        ctx.restore();
    }
    // «хвост» от последней точки штриха до пера (и чуть вперёд — по предсказанию браузера):
    // линия появляется прямо под пером, без отставания на кадр и на сглаживание
    function drawInkTail() {
        const it = cur, n = it.p.length;
        const pts = [];
        if (it.raw && !it.rul) pts.push(it.raw);
        if (it.pred) pts.push(it.pred);
        if (!pts.length || n < 2) return;
        const [x1,y1] = it.p.slice(-2);
        const width = Math.max(.6, live && live.lr ? live.lr * 2 : it.w);
        if (it.c === 'contrast') {
            const tail = { t: 'pen', c: 'contrast', w: width, p: [x1,y1,...pts.flatMap(q => [q.x,q.y])] };
            const r = contrastRect(ctx, tail);
            if (!r.w || !r.h) return;
            if (layerCv.width !== r.w) layerCv.width = r.w;
            if (layerCv.height !== r.h) layerCv.height = r.h;
            const mask = layerCv.getContext('2d'), m = ctx.getTransform();
            mask.setTransform(1,0,0,1,0,0); mask.clearRect(0,0,r.w,r.h);
            mask.setTransform(m.a,m.b,m.c,m.d,m.e-r.x,m.f-r.y);
            drawItem(mask, tail);
            ctx.save(); ctx.setTransform(1,0,0,1,0,0);
            drawContrastLayer(ctx, layerCv, r, true, inkBackdrop);
            ctx.restore();
            return;
        }
        ctx.save();
        ctx.strokeStyle = paint(it.c); ctx.lineCap = ctx.lineJoin = 'round';
        ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(x1,y1);
        for (const q of pts) ctx.lineTo(q.x,q.y);
        ctx.stroke();
        ctx.restore();
    }
    function drawOverlay(dirty) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'copy';
        if (dirty && dirty.w && dirty.h) ctx.drawImage(cacheCv,dirty.x,dirty.y,dirty.w,dirty.h,dirty.x,dirty.y,dirty.w,dirty.h);
        else ctx.drawImage(cacheCv, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.setTransform(dpr * view.k, 0, 0, dpr * view.k, -view.x * view.k * dpr, -view.y * view.k * dpr);
        if (historyMotion?.plan.top) drawList(ctx,historyMotion.current,inkBackdrop);
        if (searchMark) drawSearchMark();
        const extra = [];
        if (shared && bcfg.drafts) for (const p of shared.peers.values()) if (p.draft && fresh(p) && (p.pg || 'p1') === curPage && (!p.draft.eid || p.draft.eid !== textEd?.existing?.id)) extra.push(p.draft);
        if (cur && cur.t === 'pen' && cur.pr) { drawLiveInk(dirty); drawInkTail(); }
        else if (cur && cur.t !== 'erase') extra.push(cur);
        if (compass?.drawing && compass.sw) extra.push(compassShape(compass,false));
        if (geo) extra.push(...previewGeometry(geo));
        if (extra.length) drawList(ctx, extra, inkBackdrop);
        if (cur?.brush) {
            ctx.save();
            ctx.globalAlpha = .8;
            ctx.strokeStyle = boardFill();
            strokeBrush(ctx, cur.brush);
            ctx.restore();
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (textEd) textEd.place();          // редактор текста следует за масштабом и сдвигом
        if (measureMotion) movingMeasures();
        drawInstruments();
        if (laserLayer || laser.on || peerLaser.size) laserFrame();
        drawCmtBadges();
        drawSolveBtns();
        drawConsPick();
        drawHand();
        drawGuides();
        drawSelection();
        drawSnapHint();
        if (shared) leadSend();
        if (shared) drawPeers();
    }

    // ================= МАТЕМАТИКА: геометрия, формулы, графики, шаблоны =================
    // Объекты-«коробки» (x, y, w, h) — двигаются и масштабируются уголком как картинки.
    //  • tex  — формула: latex + expr (линейная запись для повторного редактирования);
    //           рисуется SVG из MathJax (контуры, без шрифтов — не портит экспорт PNG);
    //  • plot — график функций: xr/yr — диапазоны, fns: [{ e, c }] (e — запись для MFMath);
    //  • vec  — векторный шаблон (тела, фигуры, числовая прямая): локальные координаты
    //           bw × bh, paths: [{ d:[x,y,…], cl, dash }], els: [{ cx, cy, rx, ry, a0, a1, dash }],
    //           labels: [{ x, y, t }]. Вложенных массивов нет — Firestore их не принимает.
    const BOX = { img: 1, tex: 1, plot: 1, vec: 1, solid: 1, curtain: 1 };

    // Притягивание к вершинам: точки, концы отрезков, вершины многоугольников, центры окружностей.
    // Привязка (Alt — без привязки), по убыванию важности:
    //  1) точки и вершины (точное совпадение — потом они склеены), 2) середины отрезков и сторон,
    //  3) узлы клетки, 4) точка на отрезке/стороне/окружности. Найденная точка подсвечивается.
    let snapHint = null, snapAlt = false;
    // настройки доски (меню-шестерёнка): привязка и чужие курсоры; хранятся в этом браузере
    const CFG_DEF = { sA: true, sr: false, ms: false, hd: 3, hf: false, hm: false, hl: 'ru', snap: true, sV: true, sM: true, sG: true, sO: true, sR: 11, ui: 'auto', cur: true, names: true, drafts: true };
    const bcfg = Object.assign({}, CFG_DEF, lsGet('mf-board-cfg', {}));
    if (bcfg.cv !== 2 && bcfg.cv !== 3) bcfg.hd = CFG_DEF.hd;      // новая задержка по умолчанию — 3 с
    if (bcfg.cv !== 3) { bcfg.hm = false; bcfg.cv = 3; }              // формулы теперь без нейросети
    function snap(w, except, hover = false) {
        snapHint = null;
        if (snapAlt || !bcfg.snap) return w;
        const r = bcfg.sR / view.k;
        let best = null, bd = r, kind = '', edge, hasSlider = false;
        const tryPt = (x, y, k, rr, seg) => {
            if (Math.abs(x - w.x) > r || Math.abs(y - w.y) > r) return;
            const d = Math.hypot(x - w.x, y - w.y);
            if (d < (rr || bd) && d < bd + 1e-9) { bd = d; best = { x, y }; kind = k; edge = seg; }
        };
        // До первого клика достаточно проверить только стороны в радиусе курсора.
        const segs = [];
        const addEdge = (a,b,c,d) => {
            if (best || !(bcfg.sM || bcfg.sO)) return;
            if (w.x < Math.min(a,c)-r || w.x > Math.max(a,c)+r || w.y < Math.min(b,d)-r || w.y > Math.max(b,d)+r) return;
            segs.push([a,b,c,d]);
        };
        for (const it of items) {
            if ((except && except.has(it.id)) || !inView(it)) continue;
            if (it.t === 'line' || it.t === 'arrow') {
                if (bcfg.sV) { tryPt(it.x1, it.y1, 'v'); tryPt(it.x2, it.y2, 'v'); }
                addEdge(it.x1,it.y1,it.x2,it.y2);
            } else if (it.t === 'poly' || it.t === 'angle') {
                const p = it.p;
                for (let i = 0; i < p.length; i += 2) {
                    if (bcfg.sV) tryPt(p[i], p[i+1], 'v');
                    const j = (i+2) % p.length;
                    if (it.t === 'poly' && (j || it.cl)) addEdge(p[i],p[i+1],p[j],p[j+1]);
                }
            } else if (bcfg.sV && it.t === 'point') tryPt(it.x, it.y, 'v');
            else if (bcfg.sV && it.t === 'circle') tryPt(it.x1, it.y1, 'v');
            else if (hover && it.t === 'plot' && it.pr) hasSlider = true;
        }
        if (geo && bcfg.sV) for (let i = 0; i < geo.p.length; i += 2) tryPt(geo.p[i], geo.p[i + 1], 'v');
        if (!best && bcfg.sM) for (const s of segs) tryPt((s[0] + s[2]) / 2, (s[1] + s[3]) / 2, 'm', 0, s);
        if (!best && bcfg.sG && bg !== 'none') {
            const st = 25, gx = Math.round(w.x / st) * st, gy = Math.round(w.y / st) * st;
            if (bg === 'lines') { if (Math.abs(gy - w.y) < r * .6) { best = { x: w.x, y: gy }; kind = 'g'; } }
            else tryPt(gx, gy, 'g', r * .6);
        }
        if (!best && bcfg.sO) for (const s of segs) {
            const [a,b,c,d] = s;
            const dx = c - a, dy = d - b, l = dx * dx + dy * dy; if (!l) continue;
            const t = Math.max(0, Math.min(1, ((w.x - a) * dx + (w.y - b) * dy) / l));
            tryPt(a + t * dx, b + t * dy, 'o', r * .7, s);
        }
        if (best && !(hasSlider && sliderAt(w))) snapHint = { x: best.x, y: best.y, kind, edge, hover };
        return best || w;
    }
    const hoverTools = new Set(['point','line','arrow','poly','shape','circle','ellipse','rect','compass']);
    function previewSnap(p) {
        const prev = snapHint?.hover && snapHint;
        if (p && hoverTools.has(tool) && !spaceDown && !geo && !compass && !pointers.size && canEdit()) {
            snap(toWorld(p.x,p.y), null, true);
            if (snapHint) snapHint.at = { ...view, page:curPage };
        } else if (prev) snapHint = null;
        else return;
        if (prev?.kind !== snapHint?.kind || prev?.x !== snapHint?.x || prev?.y !== snapHint?.y) renderFast();
    }
    // «Магнит» для перетаскиваемых объектов: края и центр рамки прилипают к краям и центрам
    // других объектов (рисуются направляющие) и к линиям клетки. Alt — без привязки.
    function alignSnap(b, ex) {
        const out = { dx: 0, dy: 0, guides: [] };
        if (snapAlt || !bcfg.snap) return out;
        const r = bcfg.sR / view.k, vx1 = view.x - W / view.k, vx2 = view.x + 2 * W / view.k, vy1 = view.y - H / view.k, vy2 = view.y + 2 * H / view.k;
        const xs = [b.x, b.x + b.w / 2, b.x + b.w], ys = [b.y, b.y + b.h / 2, b.y + b.h];
        let bx = null, by = null;
        const tryX = (c, ref) => xs.forEach((x) => { const d = c - x; if (Math.abs(d) < r && (!bx || Math.abs(d) < Math.abs(bx.d))) bx = { d, c, ref }; });
        const tryY = (c, ref) => ys.forEach((y) => { const d = c - y; if (Math.abs(d) < r && (!by || Math.abs(d) < Math.abs(by.d))) by = { d, c, ref }; });
        if (bcfg.sA) for (const it of items) {
            if (ex.has(it.id) || !inView(it)) continue;
            const o = bounds(it);
            if (o.x > vx2 || o.x + o.w < vx1 || o.y > vy2 || o.y + o.h < vy1) continue;
            [o.x, o.x + o.w / 2, o.x + o.w].forEach((c) => tryX(c, o));
            [o.y, o.y + o.h / 2, o.y + o.h].forEach((c) => tryY(c, o));
        }
        if (bcfg.sG && bg !== 'none') {
            const st = 25;
            if (!bx) [b.x, b.x + b.w].forEach((x) => { const c = Math.round(x / st) * st, d = c - x; if (Math.abs(d) < r * .7 && (!bx || Math.abs(d) < Math.abs(bx.d))) bx = { d, c }; });
            if (!by) [b.y, b.y + b.h].forEach((y) => { const c = Math.round(y / st) * st, d = c - y; if (Math.abs(d) < r * .7 && (!by || Math.abs(d) < Math.abs(by.d))) by = { d, c }; });
        }
        out.dx = bx?.d ?? 0; out.dy = by?.d ?? 0;
        // Направляющая связывает только две рамки, уже с учётом сдвига по обеим осям.
        const span = (ref, axis, size, delta) => {
            const lo = b[axis] + delta, hi = lo + b[size];
            return ref ? { from: Math.min(lo,ref[axis]), to: Math.max(hi,ref[axis]+ref[size]) }
                       : { from: lo, to: hi, grid: true };
        };
        if (bx) out.guides.push({ x: bx.c, ...span(bx.ref,'y','h',out.dy) });
        if (by) out.guides.push({ y: by.c, ...span(by.ref,'x','w',out.dx) });
        return out;
    }
    // Подложка защищает контур на фотографии, без чтения пикселей с холста.
    function snapStroke(ink, width) {
        ctx.strokeStyle = boardFill(); ctx.lineWidth = width + 2.6; ctx.stroke();
        ctx.strokeStyle = ink; ctx.lineWidth = width; ctx.stroke();
    }
    function drawGuides() {
        if (!drag?.guides?.length || !bcfg.snap || snapAlt) return;
        const light = isLight();
        for (const g of drag.guides) {
            const v = g.x !== undefined;
            const origin = v ? view.y : view.x;
            const a = (g.from-origin)*view.k-9, b = (g.to-origin)*view.k+9;
            ctx.save(); ctx.lineCap = 'round';
            if (v) { ctx.translate((g.x-view.x)*view.k,0); ctx.rotate(Math.PI/2); }
            else ctx.translate(0,(g.y-view.y)*view.k);
            ctx.beginPath();
            if (g.grid) {
                ctx.moveTo(a-6,0); ctx.lineTo(a+3,0);
                ctx.moveTo(b-3,0); ctx.lineTo(b+6,0);
                snapStroke(light ? '#2262bb' : '#81c5ff',1.8);
            } else {
                const ink = light ? '#7342c9' : '#c1a0ff';
                ctx.moveTo(a,0); ctx.lineTo(b,0);
                ctx.setLineDash([4,4]); snapStroke(ink,1.3);
                ctx.setLineDash([]); ctx.beginPath();
                for (const x of [a,b]) { ctx.moveTo(x,-3); ctx.lineTo(x,3); }
                snapStroke(ink,1.8);
            }
            ctx.restore();
        }
    }
    let snapCue = null;
    function drawSnapHint() {
        const at = snapHint?.at;
        if (at && (at.x !== view.x || at.y !== view.y || at.k !== view.k || at.page !== curPage)) snapHint = null;
        const h = snapHint;
        if (!h || snapAlt || !bcfg.snap || !(h.hover || cur || drag || geo || compassDrag || compass?.phase === 1)) {
            snapCue = null;
            return;
        }
        const s = toScreen(h.x,h.y), now = performance.now(), light = isLight();
        // Меняется только радиус метки. Её центр сразу в точке привязки,
        // при скольжении вдоль стороны анимация не запускается заново.
        if (snapCue?.kind !== h.kind || Math.hypot(s.x-snapCue.x,s.y-snapCue.y) > 18)
            snapCue = { kind:h.kind, start:now };
        snapCue.x = s.x; snapCue.y = s.y;
        const t = motionEnabled() ? Math.max(0,1-(now-snapCue.start)/145) : 0;
        if (t) renderFast();
        const scale = 1 + .38*t*t*t;
        ctx.save(); ctx.translate(s.x,s.y); ctx.lineJoin = ctx.lineCap = 'round';
        const ink = h.kind === 'g' ? (light ? '#2262bb' : '#81c5ff')
                  : h.kind === 'm' ? (light ? '#027865' : '#54e2bc')
                  : h.kind === 'o' ? (light ? '#7342c9' : '#c1a0ff')
                  : (light ? '#b54b00' : '#ffba54');
        if (h.edge) {
            const [a,b,c,d] = h.edge;
            ctx.save(); ctx.rotate(Math.atan2(d-b,c-a)); ctx.beginPath();
            const left = Math.hypot(h.x-a,h.y-b)*view.k, right = Math.hypot(h.x-c,h.y-d)*view.k;
            if (h.kind === 'o') {
                ctx.moveTo(-Math.min(16,left),0); ctx.lineTo(Math.min(16,right),0);
            } else if (left > 15) {
                for (const x of [-14,14]) { ctx.moveTo(x+1,-3); ctx.lineTo(x-1,3); }
            }
            snapStroke(ink,1.9); ctx.restore();
        }
        ctx.scale(scale,scale);
        ctx.beginPath();
        if (h.kind === 'g') {
            for (let i=0;i<4;i++) { ctx.moveTo(4,0); ctx.lineTo(9,0); ctx.rotate(Math.PI/2); }
        } else {
            if (h.kind === 'm') {
                ctx.moveTo(0,-8); ctx.lineTo(8,6); ctx.lineTo(-8,6); ctx.closePath();
            } else ctx.arc(0,0,h.kind === 'o' ? 5 : 7,0,Math.PI*2);
            ctx.fillStyle = boardFill(); ctx.fill();
        }
        snapStroke(ink,1.9/scale);
        ctx.beginPath(); ctx.arc(0,0,2.1,0,Math.PI*2);
        ctx.strokeStyle = boardFill(); ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = ink; ctx.fill();
        ctx.restore();
    }
    // все отрезки доски (отрезки, стрелки, стороны многоугольников) как [x1, y1, x2, y2]
    function allEdges() {
        const E = [];
        for (const it of items) {
            if (!inView(it)) continue;
            if (it.t === 'line' || it.t === 'arrow') E.push([it.x1, it.y1, it.x2, it.y2]);
            else if (it.t === 'poly') {
                const n = it.p.length / 2;
                for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (j || it.cl) E.push([it.p[2 * i], it.p[2 * i + 1], it.p[2 * j], it.p[2 * j + 1]]); }
            }
        }
        return E;
    }
    // угол, образованный готовыми сторонами, в который попал щелчок → [Ax, Ay, Vx, Vy, Bx, By] или null
    function sideAngleAt(w) {
        const E = allEdges(), R = 60 / view.k, eq = (a, b, c, d) => Math.abs(a - c) < 1e-6 && Math.abs(b - d) < 1e-6;
        const verts = new Map();
        const addV = (vx, vy, ox, oy) => {
            const key = vx.toFixed(4) + ',' + vy.toFixed(4);
            if (!verts.has(key)) verts.set(key, { x: vx, y: vy, dirs: [] });
            const v = verts.get(key);
            if (!v.dirs.some((d) => eq(d.x, d.y, ox, oy))) v.dirs.push({ x: ox, y: oy, a: Math.atan2(oy - vy, ox - vx) });
        };
        for (const [x1, y1, x2, y2] of E) { addV(x1, y1, x2, y2); addV(x2, y2, x1, y1); }
        let best = null, bd = R;
        for (const v of verts.values()) {
            const d = Math.hypot(w.x - v.x, w.y - v.y);
            if (v.dirs.length < 2 || d > bd) continue;
            const ds = v.dirs.slice().sort((a, b) => a.a - b.a), ac = Math.atan2(w.y - v.y, w.x - v.x);
            let pick = null;
            for (let i = 0; i < ds.length; i++) {
                const a = ds[i], b = ds[(i + 1) % ds.length];
                let span = b.a - a.a; if (span <= 0) span += 2 * Math.PI;
                let rel = ac - a.a; while (rel < 0) rel += 2 * Math.PI;
                if (rel <= span && span < Math.PI - 1e-6) { pick = [a, b]; break; }
            }
            if (!pick && d < 8 / view.k) {
                // щелчок прямо в вершину — меньший из углов
                let mn = Infinity;
                for (let i = 0; i < ds.length; i++) { const a = ds[i], b = ds[(i + 1) % ds.length]; let span = b.a - a.a; if (span <= 0) span += 2 * Math.PI; if (span < mn && span < Math.PI) { mn = span; pick = [a, b]; } }
            }
            if (pick) { bd = d; best = [pick[0].x, pick[0].y, v.x, v.y, pick[1].x, pick[1].y]; }
        }
        return best;
    }
    // отметки равенства: щелчок по отрезку / стороне / дуге угла — 1 → 2 → 3 засечки → нет;
    // щелчок внутри угла без дуги — появляется дуга-отметка
    function markAt(w) {
        const r = 8 / view.k, bump = (m) => ((m || 0) + 1) % 4;
        const ang = [...items].reverse().find((it) => it.t === 'angle' && hit(it, w.x, w.y, r) && Math.hypot(w.x - it.p[2], w.y - it.p[3]) < 70 / view.k);
        if (ang) {
            const n = clone(ang); n.mk = Math.max(1, ((ang.mk || 1) % 3) + 1);
            commit({ mod: [[clone(ang), n]] }); render(); return;
        }
        const ln = [...items].reverse().find((it) => (it.t === 'line' || it.t === 'arrow') && hit(it, w.x, w.y, r));
        if (ln) { const n = clone(ln); n.mk = bump(ln.mk); if (!n.mk) delete n.mk; commit({ mod: [[clone(ln), n]] }); render(); return; }
        for (const it of [...items].reverse()) {
            if (it.t !== 'poly' || !inView(it) || (it.lk && !hitLocked)) continue;
            const n = it.p.length / 2;
            for (let i = 0; i < n; i++) {
                const j = (i + 1) % n;
                if (!j && !it.cl) continue;
                if (distSeg(w.x, w.y, it.p[2 * i], it.p[2 * i + 1], it.p[2 * j], it.p[2 * j + 1]) < r + it.w / 2) {
                    const m = clone(it); m.mk = Array.from({ length: n }, (_, k) => (it.mk || [])[k] || 0); m.mk[i] = bump(m.mk[i]);
                    if (!m.mk.some(Boolean)) delete m.mk;
                    commit({ mod: [[clone(it), m]] }); render(); return;
                }
            }
        }
        const sa = sideAngleAt(w);
        if (sa) { const it = { id: rid(12), z: newZ(), t: 'angle', arc: 1, nl: 1, mk: 1, c: color, w: Math.max(1, size * .6), p: sa }; commit({ add: [it] }); render(); return; }
        toast('Щёлкните по отрезку, стороне или внутри угла');
    }
    // продление: щелчок у конца отрезка — луч за этот конец, посередине — прямая (повторно — убрать)
    function extendAt(w) {
        const ln = [...items].reverse().find((it) => it.t === 'line' && hit(it, w.x, w.y, 10 / view.k));
        if (!ln) { toast('Щёлкните по отрезку: у конца — луч, посередине — прямая'); return; }
        const dx = ln.x2 - ln.x1, dy = ln.y2 - ln.y1, t = ((w.x - ln.x1) * dx + (w.y - ln.y1) * dy) / (dx * dx + dy * dy || 1);
        const n = clone(ln);
        if (t < .3) n.ex1 = !ln.ex1; else if (t > .7) n.ex2 = !ln.ex2; else { const both = ln.ex1 && ln.ex2; n.ex1 = n.ex2 = !both; }
        if (!n.ex1) delete n.ex1; if (!n.ex2) delete n.ex2;
        commit({ mod: [[clone(ln), n]] }); selectMade([n]);
    }
    let lastTap = null, placementStart = null;
    // Первый жест определяет способ построения. Перетаскивание растягивает
    // шаблон. Одиночный щелчок начинает расстановку вершин на холсте.
    const placing = d => ['shapeDraft','ellipse','circle','curtainDraft','rect'].includes(d?.t);
    function placementEnd(d,w,shift) {
        if (shift) snapHint = null;
        const q = shift || d.t === 'curtainDraft' ? w : snap(w);
        d.x2 = q.x; d.y2 = q.y;
        if (d.t === 'shapeDraft' && shapeId === 'box') d.sid = shift ? 'cube' : 'box';
        if (shift && d.t !== 'circle') {
            const dx = q.x-d.x1, dy = q.y-d.y1, m = Math.max(Math.abs(dx),Math.abs(dy));
            d.x2 = d.x1 + Math.sign(dx || 1)*m; d.y2 = d.y1 + Math.sign(dy || 1)*m;
        }
    }
    function placementItems(d) {
        const w = Math.abs(d.x2-d.x1), h = Math.abs(d.y2-d.y1);
        if (d.t === 'circle') return Math.hypot(w,h)*view.k >= 3 ? [d] : [];
        if (d.t === 'shapeDraft') {
            const f = draftBox(d);
            return f && Math.min(f.w,f.h)*view.k >= 3 ? buildShapeItems(d.sid,f.x,f.y,f.w,f.h,d) : [];
        }
        if (Math.min(w,h)*view.k < (d.t === 'curtainDraft' ? 10 : 3)) return [];
        if (d.t === 'curtainDraft') return [{t:'curtain', c:'ink', x:Math.min(d.x1,d.x2), y:Math.min(d.y1,d.y2), w,h}];
        return [d];
    }
    function commitPlacement(list) {
        const z = newZ();
        const made = list.filter(q => q.t !== 'point' || !items.some(it => it.t === 'point' && inView(it) &&
            Math.abs(it.x-q.x)<1e-6 && Math.abs(it.y-q.y)<1e-6));
        made.forEach((it,i) => { it.id=rid(12); it.z=z+(it.t==='curtain' ? 1e6 : i*.001); });
        if (made[0]?.t === 'poly' && made.some(it=>it.t === 'circle')) linkIncircle(made);
        if (made.length && commit({add:made}) !== false) selectMade(made);
    }
    function beginPlacement(d) {
        const polygon = POLY_SH.find(sh => sh.id === d.sid);
        const count = polygon ? polygon.v.length/2 : d.sid === 'inscr' ? 3 : 2;
        geo = {t:'poly', sid:d.sid, c:d.c, w:d.w, p:[d.x1,d.y1], count, hx:d.x1, hy:d.y1};
        if (count === 2) geo.draft = d;
        updateConstructionGuide();
    }
    function updateConstructionGuide() {
        const guide = $('bdBuildGuide');
        guide.hidden = !geo?.count;
        if (guide.hidden) return;
        const n = geo.p.length/2;
        guide.querySelector('span').textContent = geo.count > 2 ? 'Вершины' : geo.draft.t === 'circle' ? 'Центр и радиус' : 'Углы рамки';
        guide.querySelector('b').textContent = n+' / '+geo.count;
        const dots = guide.querySelector('i');
        if (dots.childElementCount !== geo.count) dots.replaceChildren(...Array.from({length:geo.count},()=>document.createElement('i')));
        [...dots.children].forEach((el,i) => el.classList.toggle('filled', i<n));
    }
    $('bdBuildBack').onclick = () => undoVertex();
    $('bdBuildCancel').onclick = () => finishGeo(false);
    function undoVertex() {
        if (!geo) return;
        if (geo.p.length <= 2) return finishGeo(false);
        geo.p.length -= 2;
        lastTap = null;
        updateConstructionGuide();
        renderFast();
    }
    function previewGeometry(g) {
        if (g.t !== 'poly') return [g];
        if (g.draft) {
            const d = g.draft;
            if (Math.hypot(d.x2-d.x1,d.y2-d.y1)*view.k < 3)
                return [{ t:'point', c:g.c, w:g.w, x:d.x1, y:d.y1 }];
            return [d];
        }
        const p = g.p.slice();
        if (Math.hypot(g.hx-p.at(-2),g.hy-p.at(-1))*view.k >= 2) p.push(g.hx,g.hy);
        return polygonItems(p,g,p.length === g.count*2);
    }
    function geoClick(q, sp) {
        const now = Date.now();
        const dbl = lastTap && now - lastTap.t < 380 && Math.hypot(sp.x - lastTap.x, sp.y - lastTap.y) < 12;
        lastTap = { t: now, x: sp.x, y: sp.y };
        if (!geo) {
            geo = { t:tool, c:color, w:size, p:[q.x,q.y], hx:q.x, hy:q.y };
            render();
            return;
        }
        const n = geo.p.length;
        if (geo.t === 'poly' && !geo.count) {
            if (dbl) return finishGeo(true, false);
            if (n >= 6 && Math.hypot(q.x-geo.p[0], q.y-geo.p[1])*view.k < 12) return finishGeo(true, true);
        }
        for (let i=geo.count ? 0 : n-2; i<n; i+=2) {
            if (Math.hypot(q.x-geo.p[i],q.y-geo.p[i+1])*view.k < 3) return;
        }
        if (geo.count===3 && n===4) {
            const [x,y,u,v] = geo.p;
            if (Math.abs((u-x)*(q.y-y)-(v-y)*(q.x-x))*view.k < Math.hypot(u-x,v-y)) return;
        }
        geo.hx=q.x; geo.hy=q.y;
        geo.p.push(q.x, q.y);
        if (geo.t === 'angle' && geo.p.length === 6) return finishGeo(true);
        if (geo.p.length === geo.count*2) return finishGeo(true,true);
        updateConstructionGuide();
        renderFast();
    }
    function finishGeo(keep, close) {
        const g = geo;
        geo = lastTap = snapHint = null;
        updateConstructionGuide();
        if (keep && g && g.p.length >= 4) {
            if (g.t === 'poly') commitPlacement(polygonItems(g.p,g,close));
            else commitPlacement([{ t:g.t, c:g.c, w:g.w, p:g.p, ...styleFor(g.t) }]);
        }
        render();
    }
    // Специальные инструменты (фигуры, окружность, эллипс, многоугольник, угол, отметки, продление)
    // после создания переключают на «Выбор» и выделяют созданное; отрезки, стрелки, точки,
    // перо и текст — остаются в своём инструменте.
    const SPECIAL = { circle: 1, ellipse: 1, rect: 1, poly: 1, angle: 1 };
    function selectMade(list) { setTool('select'); sel = list.map((x) => x.id); render(); }
    function drawAngle(c, it) {
        const p = it.p;
        // arc — угол на уже нарисованных сторонах: только дуга (стороны не дублируем)
        if (!it.arc) {
            c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]);
            if (p.length >= 6) c.lineTo(p[4], p[5]); else if (it.hx !== undefined) c.lineTo(it.hx, it.hy);
            c.stroke();
        }
        const bx = p.length >= 6 ? p[4] : it.hx, by = p.length >= 6 ? p[5] : it.hy;
        if (p.length < 4 || bx === undefined) return;
        const a1 = Math.atan2(p[1] - p[3], p[0] - p[2]), a2 = Math.atan2(by - p[3], bx - p[2]);
        let d = a2 - a1;
        while (d <= -Math.PI) d += 2 * Math.PI;
        while (d > Math.PI) d -= 2 * Math.PI;
        const deg = Math.abs(d) * 180 / Math.PI;
        if (!isFinite(deg) || deg < .5) return;
        const R = 22 + it.w * 2;
        c.lineWidth = Math.max(1, it.w * .6);
        if (Math.abs(deg - 90) < .5) {
            // прямой угол — квадратик
            const u = [Math.cos(a1), Math.sin(a1)], v = [Math.cos(a2), Math.sin(a2)], k = R * .6;
            c.beginPath();
            c.moveTo(p[2] + u[0] * k, p[3] + u[1] * k);
            c.lineTo(p[2] + (u[0] + v[0]) * k, p[3] + (u[1] + v[1]) * k);
            c.lineTo(p[2] + v[0] * k, p[3] + v[1] * k);
            c.stroke();
        } else {
            // отметка равных углов — несколько дуг
            for (let k = 0; k < Math.max(1, it.mk || 1); k++) { c.beginPath(); c.arc(p[2], p[3], R + k * 5, a1, a2, d < 0); c.stroke(); }
        }
        if (it.nl) return;                                   // угол-отметка без градусов
        const am = a1 + d / 2;
        c.font = textFont(12 + it.w * 1.5);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(it.label || (Math.round(deg * 10) / 10).toString().replace('.', ',') + '°', p[2] + Math.cos(am) * (R + 18), p[3] + Math.sin(am) * (R + 14));
    }

    // ---- формулы: MathJax (лениво, с CDN) → SVG → картинка
    let mjP = null;
    function loadMathJax() {
        if (mjP) return mjP;
        mjP = new Promise((ok, fail) => {
            window.MathJax = { tex: { packages: { '[+]': ['ams'] } }, svg: { fontCache: 'none' }, startup: { typeset: false } };
            const sc = document.createElement('script');
            sc.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js';
            sc.onload = () => MathJax.startup.promise.then(ok, fail);
            sc.onerror = () => {
                // Не повторяем запрос на каждом движении пера или правке функции.
                sc.remove();
                setTimeout(() => { mjP = null; }, 15000);
                fail(new Error('Не удалось загрузить MathJax'));
            };
            document.head.appendChild(sc);
        });
        return mjP;
    }
    // latex → { svg (строка с currentColor), wEx, hEx }
    // имена функций, набранные буквами (s-i-n), — прямым шрифтом, как принято
    const texFix = (l) => l.replace(/(^|[^\\a-zA-Z])(arcsin|arccos|arctan|arcctg|arctg|sinh|cosh|tanh|sin|cos|tan|cot|ctg|tg|ln|lg|log|exp|max|min|sgn)(?![a-zA-Z])/g,
        (m, a, f) => a + (/^(tg|ctg|arctg|arcctg|sgn)$/.test(f) ? '\\operatorname{' + f + '}' : '\\' + f));
    function texSvg(latex) {
        const node = MathJax.tex2svg(texFix(latex), { display: true });
        const svg = node.querySelector('svg');
        return { svg: svg.outerHTML, wEx: parseFloat(svg.getAttribute('width')) || 1, hEx: parseFloat(svg.getAttribute('height')) || 1 };
    }
    const texCache = new Map();
    let plotFrame = 0;
    function formulaReady() {
        render();
        // Предпросмотр графика рисуется на отдельном холсте. Обновляем
        // подписи и при загрузке MathJax, и когда декодировался их SVG.
        if (!plotFrame && !$('bdMathDlg').hidden) plotFrame = requestAnimationFrame(() => {
            plotFrame = 0;
            if (!$('bdMathDlg').hidden) plotPreview();
        });
    }
    function texImage(latex, col) {
        const key = col + '|' + latex;
        let im = texCache.get(key);
        if (im) return im;
        if (!window.MathJax || !MathJax.tex2svg) { loadMathJax().then(formulaReady, () => {}); return null; }
        im = new Image();
        im.onload = formulaReady;
        const r = texSvg(latex);
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.svg.replace(/currentColor/g, col));
        texCache.set(key, im);
        return im;
    }
    function drawTex(c, it) {
        const im = texImage(it.latex, paint(it.c));
        if (im && im.complete && im.naturalWidth) c.drawImage(im, it.x, it.y, it.w, it.h);
        else {
            c.globalAlpha = .45; c.font = textFont(Math.min(it.h * .6, 28)); c.textBaseline = 'middle';
            c.fillText(it.latex, it.x, it.y + it.h / 2, it.w);
        }
    }

    // ---- текст с формулами: всё между $…$ — формула (MathJax), остальное — обычный текст
    const texInfo = new Map();
    function texDims(latex) {
        if (!window.MathJax || !MathJax.tex2svg) return null;
        let d = texInfo.get(latex);
        if (!d) {
            try {
                const node = MathJax.tex2svg('\\displaystyle ' + texFix(latex), { display: false });
                const svg = node.querySelector('svg');
                const va = /vertical-align:\s*(-?[\d.]+)ex/.exec(svg.getAttribute('style') || '');
                d = { svg: svg.outerHTML, wEx: parseFloat(svg.getAttribute('width')) || 1, hEx: parseFloat(svg.getAttribute('height')) || 1, dEx: va ? -parseFloat(va[1]) : 0 };
            } catch (e) { d = null; }
            texInfo.set(latex, d);
        }
        return d;
    }
    const inlineCache = new Map();
    function inlineImage(latex, col) {
        const key = col + '|' + latex;
        let im = inlineCache.get(key);
        if (im) return im;
        const d = texDims(latex);
        if (!d) return null;
        im = new Image();
        im.onload = () => render();
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d.svg.replace(/currentColor/g, col));
        inlineCache.set(key, im);
        return im;
    }
    const hasMath = (t) => /\$[^$]+\$/.test(t);
    const layoutCache = new Map();
    const graphemes = typeof Intl.Segmenter === 'function' && new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    // tw — ширина абзаца в координатах доски. Без неё короткие подписи
    // и старые объекты занимают ровно столько места, сколько нужно тексту.
    function layoutText(it) {
        if (it[tracedText]) return it[tracedText].layout;
        const ready = !!(window.MathJax && MathJax.tex2svg);
        const limit = it.tw > 0 ? it.tw : Infinity;
        const key = [it.s, limit, it.textH, ready, it.text].join('|');
        let L = layoutCache.get(key);
        if (L) return L;
        if (!ready && hasMath(it.text)) loadMathJax().then(() => { layoutCache.clear(); render(); }, () => {});
        const s = it.s, ex = s * .45, lines = [];
        ctx.save(); ctx.font = textFont(s);
        const measure = t => ctx.measureText(t).width;
        let segs = [], w = 0, pending = '';
        function finish() {
            let asc = s * .8, desc = s * .25;
            for (const g of segs) if (g.t === 'm') {
                asc = Math.max(asc, g.h - g.d);
                desc = Math.max(desc, g.d);
            }
            lines.push({ segs, w, asc, h: asc + desc + s * .2 });
            segs = []; w = 0; pending = '';
        }
        function append(g) {
            // Отрисовываем строку целиком, сохраняя кернинг и лигатуры.
            const prev = segs[segs.length - 1];
            if (g.t === 's' && prev?.t === 's') { prev.v += g.v; prev.w += g.w; }
            else segs.push(g);
            w += g.w;
        }
        function add(g) {
            const space = pending ? measure(pending) : 0;
            if (segs.length && w + space + g.w > limit) finish();
            if (pending && space + g.w <= limit) append({ t: 's', v: pending, w: space });
            pending = '';
            append(g);
        }
        function plain(text) {
            if (!text) return;
            if (limit === Infinity) return add({ t: 's', v: text, w: measure(text) });
            for (const token of text.match(/[ \t]+|[^ \t]+/g)) {
                if (token[0] === ' ' || token[0] === '\t') { pending = token; continue; }
                const width = measure(token);
                if (width <= limit) { add({ t: 's', v: token, w: width }); continue; }
                // Только длинное слово делим по графемам, не разрывая эмодзи и диакритику.
                if (w) finish();
                const chars = graphemes ? graphemes.segment(token) : token;
                for (const ch of chars) {
                    const v = ch.segment || ch;
                    add({ t: 's', v, w: measure(v) });
                }
            }
        }
        for (const ln of String(it.text).split('\n')) {
            let last = 0, m;
            const re = /\$([^$\n]+)\$/g;
            while ((m = re.exec(ln))) {
                plain(ln.slice(last, m.index));
                const d = texDims(m[1]);
                if (d) add({ t: 'm', v: m[1], w: d.wEx * ex, h: d.hEx * ex, d: d.dEx * ex });
                else plain(m[0]);
                last = m.index + m[0].length;
            }
            plain(ln.slice(last));
            finish();
        }
        ctx.restore();
        // Неразрывная формула может быть шире заданной колонки.
        L = { lines, w: lines.reduce((a, l) => Math.max(a, l.w), it.tw || 4),
            h: Math.max(it.textH || 0, lines.reduce((a, l) => a + l.h, 0)) };
        if (layoutCache.size > 500) layoutCache.clear();
        layoutCache.set(key, L);
        return L;
    }
    document.fonts?.addEventListener('loadingdone', () => { layoutCache.clear(); render(); });
    // Координаты и размеры абзаца фиксируются до начала перехода. Временная
    // маска хранится только на кадре, исходный объект и кэш разметки неизменны.
    const tracedText = Symbol('historyText');
    function historyTextRows(it) {
        const layout = layoutText(it), runs = [];
        let y=it.y;
        for (const line of layout.lines) {
            let x=it.x;
            const base=y+line.asc+it.s*.1;
            for (const g of line.segs) {
                runs.push({g,x,base,keep:0});
                x+=g.w;
            }
            y+=line.h;
        }
        return {it,layout,runs};
    }
    function historyTextWave({it,layout,runs}) {
        // У длинного абзаца объединяем графемы, не разрезая составные знаки.
        // Переменный край измеряем один раз. Готовая часть строки всегда
        // рисуется целиком, с теми же лигатурами и кернингом, что и в drawText.
        const step=Math.max(1,Math.ceil(it.text.length/96));
        let count=0;
        ctx.save(); ctx.font=textFont(it.s);
        for (const run of runs) {
            const {g,keep}=run, text=g.v;
            const groups=run.groups=[];
            if (keep===text.length) continue;
            const chars=g.t==='s' && !text.includes('$') && graphemes && graphemes.segment(text);
            for (let start=keep; start<text.length;) {
                const endAt=chars && chars.containing(Math.min(start+step-1,text.length-1));
                const end=endAt ? endAt.index+endAt.segment.length : text.length;
                const part=text.slice(start,end);
                const offset=start ? ctx.measureText(text.slice(0,end)).width-ctx.measureText(part).width : 0;
                groups.push({part,end,offset,index:count++});
                start=end;
            }
        }
        ctx.restore();
        const width=Math.max(2.4,count*.28);
        return {
            count,
            at(f) {
                if (f>=1 || !count) return [it];
                const edge=f*(count-1+width);
                return [{...it,[tracedText]:{layout,runs,edge,width}}];
            }
        };
    }
    function historyText(it) {
        if (it.t!=='text' || !it.text) return null;
        const wave=historyTextWave(historyTextRows(it));
        return f=>f<=0 ? [] : wave.at(f);
    }
    function historyTextEdit(a,b) {
        if (a.t!=='text' || b.t!=='text' || a.id!==b.id || a.text===b.text || !a.text || !b.text) return null;
        const old=historyTextRows(a), next=historyTextRows(b);
        const sameAngle=(a.rot || 0)===(b.rot || 0);
        const samePivot=!a.rot || (old.layout.w===next.layout.w && old.layout.h===next.layout.h);
        if (sameAngle && samePivot && a.s===b.s && a.c===b.c) {
            for (let i=0;i<Math.min(old.runs.length,next.runs.length);i++) {
                const x=old.runs[i], y=next.runs[i];
                if (x.x!==y.x || x.base!==y.base || x.g.t!==y.g.t) break;
                const u=x.g.v, v=y.g.v;
                if (u===v) { x.keep=y.keep=u.length; continue; }
                if (x.g.t==='s' && graphemes && !u.includes('$') && !v.includes('$')) {
                    let k=0;
                    while (k<u.length && u[k]===v[k]) k++;
                    // Например, «е» и «е + диакритика» различаются с начала графемы.
                    for (const text of [u,v]) {
                        if (k<text.length) k=graphemes.segment(text).containing(k).index;
                    }
                    x.keep=y.keep=k;
                }
                break;
            }
        }
        const erase=historyTextWave(old), write=historyTextWave(next);
        const split=erase.count ? write.count ? .5 : 1 : 0;
        return f=>{
            if (f<=0) return [a];
            if (f>=1) return [b];
            // В каждый момент на доске один объект. Неизменившееся начало
            // остаётся видимым и при добавлении, и при замене части строки.
            return f<split ? erase.at(1-f/split) : write.at((f-split)/(1-split));
        };
    }
    function drawHistoryText(c,it,{runs,edge,width},col) {
        const opacity=c.globalAlpha;
        for (const {g,x,base,keep,groups} of runs) {
            const complete=!groups.length || edge>=groups.at(-1).index+width;
            if (!complete && !keep && edge<=groups[0].index) break;
            const show=(part,offset,alpha)=>{
                c.globalAlpha=opacity*alpha;
                const y=base+it.s*.14*(1-alpha)**2;
                if (g.t==='s') c.fillText(part,x+offset,y);
                else {
                    const im=inlineImage(g.v,col);
                    if (im?.complete && im.naturalWidth) c.drawImage(im,x,y-g.h+g.d,g.w,g.h);
                }
            };
            if (complete) { show(g.v,0,1); continue; }
            let prefix=keep;
            for (const group of groups) {
                const t=(edge-group.index)/width;
                if (t<=0) break;
                if (t>=1) prefix=group.end;
                else show(group.part,group.offset,t*t*(3-2*t));
            }
            if (prefix) show(g.v.slice(0,prefix),0,1);
        }
        c.globalAlpha=opacity;
    }
    function drawText(c, it) {
        const L = layoutText(it), col = paint(it.c);
        c.font = textFont(it.s); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
        if (it[tracedText]) return drawHistoryText(c,it,it[tracedText],col);
        let y = it.y;
        for (const ln of L.lines) {
            let x = it.x;
            const base = y + ln.asc + it.s * .1;
            for (const g of ln.segs) {
                if (g.t === 's') c.fillText(g.v, x, base);
                else {
                    const im = inlineImage(g.v, col);
                    if (im && im.complete && im.naturalWidth) c.drawImage(im, x, base - (g.h - g.d), g.w, g.h);
                }
                x += g.w;
            }
            y += ln.h;
        }
    }

    // ---- 3D-тела: настоящая модель (вершины, грани), поворот в пространстве (yaw — вокруг
    // вертикали, pitch — наклон), ортогональная проекция. Невидимые рёбра — пунктиром,
    // у круглых тел рисуется только контур и края оснований. Поля объекта:
    //   kind, sx/sy/sz — полуразмеры, yaw/pitch, cx/cy — проекция центра тела,
    //   x/y/w/h — рамка проекции (пересчитывается), lb — подписи вершин, lw — толщина.
    const SUB1 = '₁';
    const SOLID_DIM = { cube: [1, 1, 1], box: [1.5, .8, .8], pyr: [1, 1.15, 1], tpyr: [1, 1.15, 1], prism: [1, 1.1, 1], cyl: [.85, 1.1, .85], cone: [.9, 1.15, .9], sph: [1, 1, 1] };
    const solidModels = {};
    function solidModel(kind) {
        if (solidModels[kind]) return solidModels[kind];
        const v = [], f = [], inner = [];
        let lb = [];
        const ring = (y, n, g0) => { const s = v.length; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n; v.push([Math.cos(a), y, Math.sin(a)]); } return s; };
        if (kind === 'cube' || kind === 'box' || kind === 'pyr') {
            v.push([-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1]);
            f.push({ i: [0, 1, 2, 3], g: 'b' });
            if (kind === 'pyr') {
                v.push([0, 1, 0]);
                [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([a, b], k) => f.push({ i: [a, b, 4], g: 's' + k }));
                lb = ['A', 'B', 'C', 'D', 'S'];
            } else {
                v.push([-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]);
                f.push({ i: [4, 5, 6, 7], g: 't' });
                [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([a, b], k) => f.push({ i: [a, b, b + 4, a + 4], g: 's' + k }));
                lb = ['A', 'B', 'C', 'D', 'A' + SUB1, 'B' + SUB1, 'C' + SUB1, 'D' + SUB1];
            }
        } else if (kind === 'tpyr' || kind === 'prism') {
            const base = [[-1, -1, 1/Math.sqrt(3)], [1, -1, 1/Math.sqrt(3)], [0, -1, -2/Math.sqrt(3)]];
            v.push(...base);
            f.push({ i: [0, 1, 2], g: 'b' });
            if (kind === 'tpyr') {
                v.push([0, 1, 0]);
                [[0, 1], [1, 2], [2, 0]].forEach(([a, b], k) => f.push({ i: [a, b, 3], g: 's' + k }));
                lb = ['A', 'B', 'C', 'S'];
            } else {
                v.push(...base.map(([x, , z]) => [x, 1, z]));
                f.push({ i: [3, 4, 5], g: 't' });
                [[0, 1], [1, 2], [2, 0]].forEach(([a, b], k) => f.push({ i: [a, b, b + 3, a + 3], g: 's' + k }));
                lb = ['A', 'B', 'C', 'A' + SUB1, 'B' + SUB1, 'C' + SUB1];
            }
        } else if (kind === 'cyl' || kind === 'cone') {
            const N = 48, b = ring(-1, N);
            f.push({ i: Array.from({ length: N }, (_, i) => b + i), g: 'b' });
            if (kind === 'cyl') {
                const t = ring(1, N);
                f.push({ i: Array.from({ length: N }, (_, i) => t + i), g: 't' });
                for (let i = 0; i < N; i++) f.push({ i: [b + i, b + (i + 1) % N, t + (i + 1) % N, t + i], g: 'side', sm: 1 });
                v.push([0, -1, 0], [0, 1, 0]);
                inner.push([2 * N, 2 * N + 1], [2 * N, b]);
                lb = []; lb[2 * N] = 'O'; lb[2 * N + 1] = 'O' + SUB1;
            } else {
                v.push([0, 1, 0]);
                for (let i = 0; i < N; i++) f.push({ i: [b + i, b + (i + 1) % N, N], g: 'side', sm: 1 });
                v.push([0, -1, 0]);
                inner.push([N + 1, N], [N + 1, b]);
                lb = []; lb[N] = 'S'; lb[N + 1] = 'O';
            }
        } else if (kind === 'sph') {
            const NU = 48, NV = 24, idx = (i, j) => 1 + (j - 1) * NU + (i % NU);
            v.push([0, 1, 0]);
            for (let j = 1; j < NV; j++) { const th = Math.PI * j / NV; for (let i = 0; i < NU; i++) { const a = 2 * Math.PI * i / NU; v.push([Math.sin(th) * Math.cos(a), Math.cos(th), Math.sin(th) * Math.sin(a)]); } }
            v.push([0, -1, 0]);
            const S = v.length - 1;
            for (let i = 0; i < NU; i++) {
                f.push({ i: [0, idx(i + 1, 1), idx(i, 1)], g: 'n', sm: 1 });
                f.push({ i: [S, idx(i, NV - 1), idx(i + 1, NV - 1)], g: 's', sm: 1 });
                for (let j = 1; j < NV - 1; j++) f.push({ i: [idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)], g: j < NV / 2 ? 'n' : 's', sm: 1 });
            }
            v.push([0, 0, 0]);
            inner.push([v.length - 1, idx(0, NV / 2)]);
            lb = []; lb[v.length - 1] = 'O';
        }
        // рёбра: пара вершин → грани; «жёсткое» ребро — между разными группами граней
        const E = new Map();
        f.forEach((fc, k) => fc.i.forEach((a, j) => {
            const b = fc.i[(j + 1) % fc.i.length], key = a < b ? a + ',' + b : b + ',' + a;
            if (!E.has(key)) E.set(key, { a, b, f: [] });
            E.get(key).f.push(k);
        }));
        const edges = [...E.values()].map((e) => Object.assign(e, { hard: e.f.length < 2 || f[e.f[0]].g !== f[e.f[1]].g || !f[e.f[0]].sm }));
        return (solidModels[kind] = { v, f, edges, inner, lb });
    }
    // Custom wireframes and planar faces share the same projection and board persistence.
    // Use text fields in the persisted item: Firestore cannot store nested arrays.
    const customModelCache = new Map();
    // У стандартного тела индексы начинаются с его исходных вершин.
    // Достроенные точки хранятся в тех же долях полуосей и масштабируются вместе с телом.
    function customSolidModel(points, topology, baseKind = '') {
        const key = baseKind + '|' + points + '\n|' + topology;
        if (customModelCache.has(key)) return customModelCache.get(key);
        const rows = (text) => (text || '').trim().split(/\n|;/).map((r) => r.trim()).filter(Boolean);
        const values = (r) => r.split(/[\s,]+/).map(Number);
        const base = baseKind && solidModel(baseKind);
        const extra = rows(points).map(values);
        if ((!extra.length && !base) || extra.length > 200 || extra.some((p) => p.length !== 3 || p.some((x) => !Number.isFinite(x) || Math.abs(x) > 1e5))) {
            throw new Error('Введите от 1 до 200 строк с тремя координатами X Y Z.');
        }
        const v = base ? base.v.concat(extra) : extra;
        const f = base ? base.f.slice() : [], edges = base ? base.edges.slice() : [], used = new Map();
        const edge = (a, b, face) => {
            if (base && a < base.v.length && b < base.v.length &&
                base.edges.some(e => e.hard && (e.a === a && e.b === b || e.a === b && e.b === a))) return;
            const k = a < b ? a + ',' + b : b + ',' + a;
            if (!used.has(k)) { const e = { a, b, f: [], hard: true, extra:true }; used.set(k, e); edges.push(e); }
            if (face != null) used.get(k).f.push(face);
        };
        const ts = rows(topology);
        if (ts.length > 400) throw new Error('Максимум 400 рёбер и граней.');
        for (const r of ts) {
            const ids = values(r).map((x) => x - 1);
            if (ids.length < 2 || new Set(ids).size !== ids.length || ids.some((x) => !Number.isInteger(x) || x < 0 || x >= v.length)) {
                throw new Error('В каждой строке рёбер и граней укажите разные номера существующих точек.');
            }
            if (ids.length === 2) { edge(ids[0], ids[1]); continue; }
            const ps = ids.map((i) => v[i]);
            const dif = (a, b) => a.map((x, j) => x - b[j]);
            const d = ps.map((p) => dif(p, ps[0])), u = d[1];
            const n = d.slice(2).map((w) => [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]])
                .find((w) => Math.hypot(...w) > 1e-10);
            if (!n || d.some((w) => Math.abs(w.reduce((sum, x, j) => sum + x*n[j], 0)) > 1e-7 * Math.hypot(...n) * Math.max(1, Math.hypot(...w)))) {
                throw new Error('Вершины каждой грани должны лежать в одной плоскости и не на одной прямой.');
            }
            ids.forEach((a,i) => edge(a, ids[(i + 1) % ids.length], f.length));
            f.push({ i: ids, g: 'custom' });
        }
        const lb = v.map((_, i) => String.fromCharCode(65 + i % 26) + (i < 26 ? '' : Math.floor(i / 26)));
        const m = { v, f, edges, inner: base ? base.inner : [], lb, fixed:base ? base.v.length : 0 };
        if (customModelCache.size >= 32) customModelCache.delete(customModelCache.keys().next().value);
        customModelCache.set(key, m);
        return m;
    }
    function modelFor(it) {
        const base = it.kind === 'custom' ? '' : it.kind;
        if (base && !it.vertices3 && !it.topology3) return solidModel(base);
        try { return customSolidModel(it.vertices3, it.topology3, base); }
        catch { return base ? solidModel(base) : { v: [], f: [], edges: [], inner: [], lb: [] }; }
    }
    function sectionSegments(m, xyz, plane) {
        if (!plane) return [];
        const n = plane.slice(0, 3), ds = xyz.map((p) => p.reduce((sum, x, i) => sum + x*n[i], 0) - plane[3]);
        const eps = 1e-8 * Math.max(1, Math.abs(plane[3]), ...xyz.map((p) => Math.hypot(...p)));
        const out = [], seen = new Set(), distance = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
        const addSegment = (a,b) => {
            if (distance(a,b)<=eps) return;
            const ends = [a,b].map((p) => p.map((x) => Math.round(x/eps)).join(',')).sort().join('|');
            if (!seen.has(ends)) { seen.add(ends); out.push([a,b]); }
        };
        for (const fc of m.f) {
            const polygon = fc.i.map((i) => xyz[i]), nPts = polygon.length, hits = [];
            const add = (p) => { if (!hits.some((x) => distance(x, p) <= eps)) hits.push(p); };
            if (fc.i.every((i) => Math.abs(ds[i]) <= eps)) {
                polygon.forEach((a, i) => addSegment(a, polygon[(i+1)%nPts]));
                continue;
            }
            fc.i.forEach((id, i) => {
                const j = (i+1)%nPts, a = ds[id], b = ds[fc.i[j]];
                if (Math.abs(a) <= eps) add(polygon[i]);
                if (a*b < 0 && Math.abs(a) > eps && Math.abs(b) > eps) add(polygon[i].map((x, k) => x + a/(a-b)*(polygon[j][k]-x)));
            });
            if (hits.length < 2) continue;
            const first = hits[0], dir = hits[1].map((x, i) => x - first[i]);
            const dot = (p) => p.reduce((sum, x, i) => sum + dir[i]*x, 0);
            hits.sort((a, b) => dot(a)-dot(b));
            // Keep consecutive intervals whose midpoints lie in the face (also handles concave faces).
            const bounds = [0,1,2].map((k) => Math.max(...polygon.map((p) => p[k])) - Math.min(...polygon.map((p) => p[k])));
            const cost = [0,1,2].map((drop) => {
                const [u,v] = [0,1,2].filter((x) => x !== drop);
                let area = 0;
                polygon.forEach((a,i) => { const b = polygon[(i+1)%nPts]; area += a[u]*b[v]-b[u]*a[v]; });
                return Math.abs(area);
            });
            const drop = cost.indexOf(Math.max(...cost)), [u,v] = [0,1,2].filter((x) => x !== drop);
            if (!bounds.some(Boolean)) continue;
            const contains = (x,y) => {
                let inside = false;
                for (let i=0;i<nPts;i++) {
                    const a=polygon[i],b=polygon[(i+1)%nPts], dx=b[u]-a[u],dy=b[v]-a[v];
                    const px=x-a[u],py=y-a[v], l=Math.hypot(dx,dy);
                    if (l > eps && Math.abs(dx*py-dy*px)<=eps*l && px*dx+py*dy>=-eps*l && px*dx+py*dy<=l*l+eps*l) return true;
                    if ((a[v]>y)!==(b[v]>y) && x < a[u]+dx*(y-a[v])/dy) inside=!inside;
                }
                return inside;
            };
            for (let i=1;i<hits.length;i++) {
                const a=hits[i-1],b=hits[i];
                if (contains((a[u]+b[u])/2,(a[v]+b[v])/2)) addSegment(a,b);
            }
        }
        return out;
    }
    // Точки задаём долями рёбер модели. Поворот и масштаб изображения, в том
    // числе поворот в плоскости доски, не меняют само сечение.
    const onEdge = (vertices, {a,b,t}) => vertices[a].map((x,i) => x + (vertices[b][i]-x)*t);
    function sectionPlaneThrough(it, anchors) {
        const m = modelFor(it);
        const points = anchors.map(edge => {
            const {a,b,t} = edge;
            if (!m.v[a] || !m.v[b] || !(t>=0 && t<=1) || (a !== b &&
                !m.edges.some(e => (e.a===a && e.b===b) || (e.a===b && e.b===a)) &&
                !m.inner.some(([i,j]) => (i===a && j===b) || (i===b && j===a)))) {
                throw new Error('Ребро изменилось. Выберите точки сечения заново.');
            }
            const [x,y,z] = onEdge(m.v, edge);
            return [x*it.sx, y*it.sy, z*it.sz];
        });
        return parseSectionPlane('@ 1 2 3', points);
    }
    // Замыкаем только настоящие контуры в 3D. Сортировка проекций по углу
    // склеила бы вогнутые грани, перекрывающиеся и раздельные части.
    function sectionLoops(pairs) {
        if (pairs.length < 3) return [];
        const graph = new Map(), loops = [];
        const scale = 1e-8 * Math.max(1,...pairs.map(([p]) => Math.hypot(...p)));
        function node(p) {
            const key = p.map(x => Math.round(x / scale)).join(',');
            if (!graph.has(key)) graph.set(key, {p, links:[]});
            return graph.get(key);
        }
        for (const [a,b] of pairs) {
            const x = node(a), y = node(b);
            x.links.push(y); y.links.push(x);
        }
        for (const start of graph.values()) {
            if (start.seen || start.links.length !== 2) continue;
            const path = [];
            let prev, cur = start;
            while (!cur.seen && cur.links.length === 2) {
                cur.seen = true;
                path.push(cur.p);
                const next = cur.links[0] === prev ? cur.links[1] : cur.links[0];
                prev = cur; cur = next;
            }
            if (cur === start && path.length > 2) loops.push(path);
        }
        return loops;
    }
    const solidProjectionCache = new WeakMap();
    function solidProj(it) {
        const m = modelFor(it);
        const state = [m,it.sx,it.sy,it.sz,it.yaw,it.pitch,it.plane3,it.sketch3];
        const old = solidProjectionCache.get(it);
        if (old && old.state.every((x, i) => x === state[i])) return old.value;
        const cy = Math.cos(it.yaw), sy = Math.sin(it.yaw), cp = Math.cos(it.pitch), sp = Math.sin(it.pitch);
        const xyz = m.v.map(([x, y, z]) => [x*it.sx,y*it.sy,z*it.sz]);
        const project = ([x,y,z]) => {
            const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
            const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
            return [x1, y2, z2];
        };
        const P = xyz.map(project);
        const centre = it.sketch3 && P.length ? [0,1,2].map(i=>P.reduce((sum,p)=>sum+p[i],0)/P.length) : [0,0,0];
        const front = m.f.map((fc) => {
            // нормаль (Ньюэлл) наружу: смотрим, что она направлена от центра тела
            let nx = 0, ny = 0, nz = 0, gx = 0, gy = 0, gz = 0;
            const n = fc.i.length;
            for (let j = 0; j < n; j++) {
                const a = P[fc.i[j]], b = P[fc.i[(j + 1) % n]];
                nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
                gx += a[0]; gy += a[1]; gz += a[2];
            }
            if (nx * (gx-n*centre[0]) + ny * (gy-n*centre[1]) + nz * (gz-n*centre[2]) < 0) nz = -nz;
            return nz > 1e-9;
        });
        const segments = sectionSegments(m, xyz, it.plane3);
        const value = { m, P, front, section: segments.map(pair => pair.map(project)),
            loops: sectionLoops(segments).map(path => path.map(project)) };
        solidProjectionCache.set(it, { state, value });
        return value;
    }
    // рамка проекции; центр тела (cx, cy) не меняется
    function solidFit(it) {
        const { P } = solidProj(it);
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (const [px, py] of P) { const z = it.scale3 || 1, x = px*z, y = py*z; x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, -y); y2 = Math.max(y2, -y); }
        if (!P.length) return it;
        it.x = it.cx + x1; it.y = it.cy + y1; it.w = Math.max(4, x2 - x1); it.h = Math.max(4, y2 - y1);
        return it;
    }
    const solidFields = {
        cube: [['a', 'Ребро', 4]], box: [['a', 'Ширина X', 6], ['b', 'Высота Y', 3], ['c', 'Глубина Z', 4]],
        pyr: [['a', 'Сторона основания X', 4], ['b', 'Высота Y', 4], ['c', 'Сторона основания Z', 4]],
        tpyr: [['a', 'Сторона основания', 4], ['b', 'Высота', 4]],
        prism: [['a', 'Сторона основания', 4], ['b', 'Высота', 4]],
        cyl: [['a', 'Радиус', 2], ['b', 'Высота', 4]],
        cone: [['a', 'Радиус', 2], ['b', 'Высота', 4]], sph: [['a', 'Радиус', 2]]
    };
    // У треугольного основания при повороте на 30° два ребра почти
    // совпадают на экране. Разводим их только у новых построений.
    const initialSolidYaw = kind => kind === 'prism' || kind === 'tpyr' ? -.22 : -.55;
    function exactSolidAxes(kind, a, b, c) {
        if (kind === 'cube') return [a/2,a/2,a/2];
        if (kind === 'sph') return [a,a,a];
        if (kind === 'cyl' || kind === 'cone') return [a,b/2,a];
        if (kind === 'prism' || kind === 'tpyr') return [a/2,b/2,a/2];
        return [a/2,b/2,c/2];
    }
    function solidParameters(it) {
        if (it.kind === 'sph' || it.kind === 'cyl' || it.kind === 'cone') return [it.sx, 2*it.sy];
        return [2*it.sx, 2*it.sy, 2*it.sz];
    }
    function sectionPointPlane(input, vertices) {
        const ids = input.slice(1).trim().split(/\s+/).map((x) => Number(x)-1);
        if (ids.length !== 3 || new Set(ids).size !== 3 || ids.some((i) => !Number.isInteger(i) || !vertices[i])) {
            throw new Error('После @ укажите три разных номера существующих точек.');
        }
        const [a,b,c] = ids.map((i) => vertices[i]);
        const u = b.map((x,i) => x-a[i]), v = c.map((x,i) => x-a[i]);
        const n = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
        if (Math.hypot(...n) <= 1e-10*Math.hypot(...u)*Math.hypot(...v)) {
            throw new Error('Три точки сечения не могут лежать на одной прямой.');
        }
        return n.concat(a.reduce((sum,x,i) => sum+x*n[i],0));
    }
    function parseSectionPlane(source, vertices = []) {
        const input = source.trim();
        if (!input) return null;
        const a = input.startsWith('@') ? sectionPointPlane(input,vertices) : input.split(/[\s,]+/).map(Number);
        if (a.length !== 4 || a.some((x) => !Number.isFinite(x)) || !a.slice(0,3).some(Boolean)) {
            throw new Error('Для сечения введите четыре числа A B C D; нормаль A B C не может быть нулевой.');
        }
        const scale = Math.max(...a.slice(0,3).map(Math.abs));
        const length = Math.hypot(...a.slice(0,3).map((x) => x/scale));
        const plane = a.map((x) => (x/scale)/length);
        if (plane.some((x) => !Number.isFinite(x))) throw new Error('Коэффициенты плоскости слишком велики.');
        return plane;
    }
    function openSolidOptions(kind, before) {
        if (!canEdit()) return;
        const prior = $('bdSolidOptions');
        if (prior) { prior.close(); prior.remove(); }
        const d = document.createElement('dialog');
        d.id = 'bdSolidOptions'; d.className = 'bd-solid-options';
        const form = document.createElement('form');
        const heading = document.createElement('h3');
        heading.id = 'bdSolidTitle'; heading.textContent = kind === 'custom' ? 'Чертёж в 3D' : SHAPES.find((sh) => sh.id === kind).name;
        d.setAttribute('aria-labelledby', heading.id);
        form.append(heading);
        const field = (label, name, value, multiline = false) => {
            const l = document.createElement('label'), input = document.createElement(multiline ? 'textarea' : 'input');
            l.append(document.createTextNode(label));
            input.name = name; input.value = value; l.append(input); form.append(l);
            if (multiline) { input.rows = 4; input.spellcheck = false; }
            return input;
        };
        const hint = (text) => { const p = document.createElement('p'); p.textContent = text; form.append(p); };
        if (kind === 'custom') {
            field('Точки (X Y Z, одна точка на строку)', 'points', before?.vertices3 || '0 0 0\n4 0 0\n0 4 0\n0 0 4', true).required = true;
            field('Рёбра и грани (номера точек с 1, по строкам)', 'topology', before?.topology3 ?? '1 2 3\n1 2 4\n1 3 4\n2 3 4', true);
            hint('Два номера задают ребро, три и более — плоскую грань в порядке обхода. Оставьте поле пустым, чтобы построить только точки. Чтобы изменить одну точку, выделите чертёж и нажмите на неё.');
        } else {
            const dims = before ? solidParameters(before) : [];
            hint('Размеры в единицах чертежа. Ручки на доске меняют только размер изображения, не размеры модели.');
            solidFields[kind].forEach(([n,l,v],i) => {
                const input = field(l, n, before?.exact3 ? +dims[i].toPrecision(12) : v);
                input.type = 'number'; input.inputMode = 'decimal'; input.step = 'any'; input.min = '0.000001'; input.max = '100000'; input.required = true;
            });
        }
        hint('Для сечения выделите фигуру на доске и укажите три точки кнопкой «Сечение».');
        const err = document.createElement('p'); err.className = 'bd-solid-error'; err.setAttribute('role','alert'); form.append(err);
        const actions = document.createElement('footer');
        const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Отмена'; cancel.onclick = () => d.close();
        const save = document.createElement('button'); save.type = 'submit'; save.textContent = before ? 'Сохранить' : 'Построить';
        actions.append(cancel,save); form.append(actions); d.append(form); document.body.append(d);
        d.addEventListener('close', () => d.remove(), { once: true });
        // Board shortcuts also listen on document: text entry here must not delete or move a figure.
        d.addEventListener('keydown', (e) => e.stopPropagation());
        form.onsubmit = (event) => {
            event.preventDefault();
            if (!canEdit()) return;
            const data = new FormData(form), next = before ? clone(before) : { id: rid(12), z: newZ(), t: 'solid', kind, c: color, lw: 2 + size*.25, pointW: size, yaw: initialSolidYaw(kind), pitch: .38 };
            try {
                if (kind === 'custom') {
                    next.vertices3 = data.get('points').trim(); next.topology3 = data.get('topology').trim();
                    const model = customSolidModel(next.vertices3,next.topology3);
                    [next.sx,next.sy,next.sz] = [1,1,1];
                    next.lb = model.lb.map((l,i) => before?.lb?.[i] ?? '');
                } else {
                    const dims = solidFields[kind].map(([n]) => Number(data.get(n)));
                    if (dims.some((x) => !Number.isFinite(x) || x <= 0)) throw new Error('Размеры должны быть положительными числами.');
                    [next.sx,next.sy,next.sz] = exactSolidAxes(kind,...dims);
                    if (!next.lb) next.lb = solidModel(kind).lb.map(() => '');
                    next.lb = Array.from(next.lb, (l) => l || '');
                }
                next.exact3 = true;
                refreshSection(next, modelFor(next));
                const center = before ? {x:before.cx,y:before.cy} : toWorld(W/2,H/2);
                next.cx = center.x; next.cy = center.y;
                if (!before?.exact3) {
                    const { P } = solidProj(next), bounds = [0, 1].map((i) => {
                        const xs=P.map((v) => v[i]); return Math.max(...xs)-Math.min(...xs);
                    });
                    let w = 200/view.k, h = 170/view.k;
                    if (before) ({w,h} = before);
                    next.scale3 = Math.min(w/Math.max(bounds[0],.001),h/Math.max(bounds[1],.001));
                    if (bounds.every((x) => x < .001)) next.scale3 = 30/view.k;
                }
                solidFit(next);
                if (!before) {
                    next.cx += center.x - next.x - next.w/2; next.cy += center.y - next.y - next.h/2;
                    solidFit(next);
                }
                if (commit(before ? { mod: [[clone(before),next]] } : { add: [next] }) === false) return;
                if (solidEditor && before) render(); else selectMade([next]);
                d.close();
            } catch (error) { err.textContent = error.message; }
        };
        d.showModal();
    }
    function refreshSection(next, m) {
        if (next.section3) {
            next.plane3 = sectionPlaneThrough(next, next.section3);
            next.plane3text = next.plane3.join(' ');
        } else if (next.plane3text) {
            // Старые доски хранят уравнение или ссылку на три номера вершин.
            next.plane3 = parseSectionPlane(next.plane3text, m.v.map(([x,y,z]) => [x*next.sx,y*next.sy,z*next.sz]));
        }
        if (next.plane3 && !m.f.length) throw new Error('Сначала удалите сечение с фигуры.');
    }
    // Сохраняем положение неподвижных точек, когда из-за достроений меняется
    // центр рамки, вокруг которого применён поворот на плоскости доски.
    function refitSolid(before,next) {
        solidFit(next);
        if (!before.rot) return next;
        const a = frameOf(before), b = frameOf(next);
        const c = rotPt(b.cx,b.cy,a.cx,a.cy,a.rot);
        next.cx += c.x-b.cx; next.cy += c.y-b.cy;
        return solidFit(next);
    }
    function relocateSolidVertex(before,index,coords,label) {
        const current = modelFor(before);
        if (!current.v[index] || coords.length !== 3 || coords.some((x) => !Number.isFinite(x))) throw new Error('Введите три числовые координаты.');
        const next = clone(before);
        const fixed = current.fixed || 0;
        if (index < fixed) throw new Error('Размеры исходного тела меняются в параметрах.');
        next.vertices3 = current.v.slice(fixed).map((p,i) => (i + fixed === index ?
            coords.map((x,j)=>x/[next.sx,next.sy,next.sz][j]) : p).join(' ')).join('\n');
        const m = customSolidModel(next.vertices3,next.topology3, next.kind === 'custom' ? '' : next.kind);
        next.lb = m.lb.map((l,i) => i === index ? label : before.lb?.[i] ?? '');
        refreshSection(next,m);
        return refitSolid(before,next);
    }
    function openSolidVertex(before, startIndex) {
        if (!canEdit()) return;
        const m = modelFor(before);
        if (!m.v[startIndex]) return;
        const prior = $('bdSolidVertex');
        if (prior) { prior.close(); prior.remove(); }
        const dialog = document.createElement('dialog'), form = document.createElement('form');
        dialog.id = 'bdSolidVertex'; dialog.className = 'bd-solid-options';
        dialog.setAttribute('aria-label','Координаты точки в 3D');
        form.innerHTML = '<h3>Координаты точки в 3D</h3><label>Точка <select name="vertex"></select></label>' +
            '<div class="bd-solid-coords">' + ['X','Y','Z'].map((axis) => '<label>'+axis+' <input name="'+axis+'" type="number" step="any" inputmode="decimal" min="-100000" max="100000" required></label>').join('') +
            '</div><label>Подпись на чертеже <input name="vertexLabel" maxlength="60"></label>' +
            '<p class="bd-solid-error" role="alert"></p><footer><button type="button">Отмена</button><button type="submit">Сохранить точку</button></footer>';
        const pick = form.elements.namedItem('vertex'), label = form.elements.namedItem('vertexLabel');
        const coords = ['X','Y','Z'].map((axis) => form.elements.namedItem(axis));
        const error = form.querySelector('[role=alert]');
        m.v.forEach((_,i) => {
            if (i < (m.fixed || 0)) return;
            const option = document.createElement('option'); option.value = i;
            const value = before.lb?.[i] ?? '';
            option.textContent = 'Точка ' + (i+1) + (value ? ' ('+value+')' : '');
            pick.append(option);
        });
        const selectPoint = () => {
            const index = Number(pick.value);
            coords.forEach((input,i) => { input.value = +(m.v[index][i]*[before.sx,before.sy,before.sz][i]).toPrecision(12); });
            label.value = before.lb?.[index] ?? '';
            error.textContent = '';
        };
        pick.value = startIndex; pick.onchange = selectPoint; selectPoint();
        form.querySelector('[type=button]').onclick = () => dialog.close();
        dialog.addEventListener('close', () => dialog.remove(), {once:true});
        dialog.addEventListener('keydown', (e) => e.stopPropagation());
        dialog.append(form); document.body.append(dialog);
        form.onsubmit = (e) => {
            e.preventDefault();
            const latest = byId(before.id);
            if (!latest || !canEdit()) { error.textContent = 'Чертёж больше недоступен для редактирования.'; return; }
            if (latest.vertices3 !== before.vertices3 || latest.topology3 !== before.topology3) {
                error.textContent = 'Чертёж изменился. Закройте окно и снова выберите точку.';
                return;
            }
            try {
                const next = relocateSolidVertex(latest, Number(pick.value), coords.map((input) => input.valueAsNumber), label.value.trim());
                if (commit({mod:[[clone(latest),next]]}) !== false) { render(); dialog.close(); }
            } catch(e) { error.textContent=e.message; }
        };
        dialog.showModal();
        coords[0].focus(); coords[0].select();
    }
    function makeSolid(kind, x, y, w, h, o) {
        const d = SOLID_DIM[kind] || [1, 1, 1];
        const it = { t: 'solid', kind, c: o.c, lw: 2 + o.w * .25, pointW: o.w, sx: d[0], sy: d[1], sz: d[2], yaw: initialSolidYaw(kind), pitch: .38, cx: 0, cy: 0, lb: solidModel(kind).lb.map(() => '') };
        // Считаем по проекции вершин до округления рамки в solidFit.
        const {m,P} = solidProj(it);
        const span = a => Math.max(...a)-Math.min(...a);
        const k = w/span(P.map(p=>p[0]));
        if (kind === 'cube' || kind === 'sph') {
            const scale = Math.min(k,h/span(P.map(p=>p[1])));
            it.sx *= scale; it.sz *= scale; it.sy *= scale;
        } else {
            // Сохраняем пропорции основания. Для низкой рамки уменьшаем наклон,
            // чтобы проекция основания не заняла всю высоту тела.
            it.sx *= k; it.sz *= k;
            const depth = ([x,,z]) => -x*it.sx*Math.sin(it.yaw)+z*it.sz*Math.cos(it.yaw);
            const base = m.v.filter(([,y])=>y===-1).map(depth);
            const top = m.v.filter(([,y])=>y===1).map(depth);
            // У широкой призмы проекции оснований не должны накладываться.
            const depthLimit = kind === 'prism' ? .38 : .55;
            it.pitch = Math.asin(Math.min(Math.sin(it.pitch), h*depthLimit/span(base)));
            const rise = (Math.max(...base)-Math.min(...top))*Math.sin(it.pitch);
            it.sy = (h-rise)/(2*Math.cos(it.pitch));
        }
        it.cx = x + w / 2; it.cy = y + h / 2;
        solidFit(it);
        // выравниваем рамку по центру растянутой области
        it.cx += x + w / 2 - (it.x + it.w / 2); it.cy += y + h / 2 - (it.y + it.h / 2);
        return solidFit(it);
    }
    function drawSolid(c, it) {
        const { m, P, front } = solidProj(it);
        if (!P.length) return;
        const z = it.scale3 || 1;
        const X = (i) => it.cx + P[i][0]*z, Y = (i) => it.cy - P[i][1]*z;
        c.lineWidth = it.lw || 2.5;
        const vis = new Path2D(), hid = new Path2D();
        const dashed = new Set((it.dashed3 || "").split(";").filter(Boolean));
        for (const e of m.edges) {
            const fr = e.f.map((k) => front[k]);
            const anyF = fr.some(Boolean);
            if (!e.hard) { if (fr.length === 2 && fr[0] !== fr[1]) { vis.moveTo(X(e.a), Y(e.a)); vis.lineTo(X(e.b), Y(e.b)); } continue; }
            const key = [e.a,e.b].sort((a,b)=>a-b).join(",");
            const p = !dashed.has(key) && (anyF || e.extra && (!it.sketch3 || !e.f.length)) ? vis : hid;
            p.moveTo(X(e.a), Y(e.a)); p.lineTo(X(e.b), Y(e.b));
        }
        for (const [a, b] of m.inner) { hid.moveTo(X(a), Y(a)); hid.lineTo(X(b), Y(b)); }
        c.stroke(vis);
        c.save(); c.setLineDash([7, 6]); c.lineWidth = Math.max(1, (it.lw || 2.5) * .8); c.stroke(hid); c.restore();
        if (it.plane3 && c.canvas !== layerCv) paintSolidSection(c, it);
        // У тела w — ширина проекции, а lw — толщина ребра. Размер
        // вершины задаёт тот же параметр, что и у отдельной точки.
        const rr = pointRadius(solidPointWidth(it));
        if (!/^(cyl|cone|sph)$/.test(it.kind) || it.vertices3) {
            const first = /^(cyl|cone|sph)$/.test(it.kind) ? m.fixed : 0;
            const used = Array.from({length:P.length-first}, (_,i)=>i+first);
            c.beginPath(); used.forEach((i) => { c.moveTo(X(i) + rr, Y(i)); c.arc(X(i), Y(i), rr, 0, Math.PI * 2); }); c.fill();
        }
        // подписи вершин — наружу от центра проекции, всегда ровные
        const lb = it.lb || [];
        c.save();
        if (it.rot) { c.translate(0, 0); }
        c.font = 'italic ' + textFont(15 + (it.lw || 2) * .8); c.textAlign = 'center'; c.textBaseline = 'middle';
        lb.forEach((t, i) => {
            if (!t || !P[i]) return;
            const x = X(i), y = Y(i), dx = x - it.cx, dy = y - it.cy, d = Math.hypot(dx, dy);
            if (d < 1) { c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill(); }
            const q = d < 1 ? { x: x - 12, y: y + 12 } : { x: x + dx / d * 14, y: y + dy / d * 14 };
            if (it.kind !== 'custom' && m.f.every((fc) => !fc.i.includes(i)) && d >= 1) { c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill(); }
            c.save(); c.translate(q.x, q.y); c.rotate(-(it.rot || 0)); c.fillText(t, 0, 0); c.restore();
        });
        c.restore();
    }

    function editSolid(it) {
        if (!canEdit() || !it || it.lk || it.t !== 'solid') return;
        closeMenus();
        setTool('select');
        stopBoardEffects();
        sel = [it.id];
        const page = curPage, board = localId, room = shared;
        const current = () => {
            const target = selOne();
            return canEdit() && page === curPage && board === localId && room === shared &&
                target?.id === it.id && inView(target) && !target.lk ? target : null;
        };
        solidEditor = window.MFBoardSolidEditor({
            stage, ctx, current, modelFor, solidProj, refitSolid, customSolidModel, refreshSection,
            sectionScreen, sectionHit, visibleSolidEdges, rotPt, frameOf, toScreen, toWorld,
            openSolidOptions, openSolidVertex, clone, render, renderFast, isLight, boardFill,
            viewport:() => ({k:view.k, width:W, height:H, coarse}),
            close() { solidEditor = null; stage.style.cursor = ''; render(); },
            section:target => startSection(target,true),
            save(before, next) {
                if (before !== current() || commit({mod:[[clone(before),next]]}) === false) return false;
                stopBoardEffects();
                render();
                return true;
            }
        });
        render();
    }

    // Сечение: до «Готово» меняется только локальный черновик.
    function paintSolidSection(c, it, rotate = false) {
        const {section, loops} = solidProj(it), scale = it.scale3 || 1;
        if (!section.length) return;
        c.save();
        if (rotate) itemTransform(c,it);
        c.translate(it.cx, it.cy);
        const point = p => [p[0] * scale, -p[1] * scale];
        c.fillStyle = c.strokeStyle = isLight() ? '#bb5508' : '#ffae45';
        c.beginPath();
        for (const loop of loops) {
            c.moveTo(...point(loop[0]));
            for (let i=1; i<loop.length; i++) c.lineTo(...point(loop[i]));
            c.closePath();
        }
        c.globalAlpha *= .21;
        c.fill('evenodd');
        c.globalAlpha /= .21;
        c.lineCap = c.lineJoin = 'round';
        c.lineWidth = (it.lw || 2.5)*1.35;
        c.beginPath();
        for (const [a,b] of section) { c.moveTo(...point(a)); c.lineTo(...point(b)); }
        c.stroke(); c.restore();
    }

    const sectionIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 10V6l8-4 8 4v4M4 14v4l8 4 8-4v-4M4 6l8 4 8-4M12 10v12"/><path d="M2 14l5-4h15l-5 4Z" fill="currentColor" fill-opacity=".4"/></svg>';
    function bindSection(panel) {
        panel.insertAdjacentHTML('afterbegin','<button id="bdSection" class="bd-btn" hidden title="Сечение по трём точкам" aria-label="Сечение по трём точкам">' + sectionIcon + '<span>Сечение</span></button>');
        $('bdSection').onclick = () => startSection();
        stage.insertAdjacentHTML('beforeend', `<div id="bdSectionBar" hidden tabindex="0" role="group" aria-label="Сечение по трём точкам" aria-describedby="bdSectionHelp">
            <div class="bd-section-info">
                <strong>Сечение <span id="bdSectionCount"></span></strong>
                <span id="bdSectionStatus" role="status"></span>
                <span id="bdSectionHelp">Влево и вправо — выбор ребра, вверх и вниз — положение точки. Enter — поставить точку или подтвердить. Esc — отменить.</span>
            </div>
            <div class="bd-section-actions">
                <button id="bdSectionBack" class="bd-btn" title="Отменить выбор точки (Ctrl+Z)" aria-label="Отменить выбор точки">${toolIcon('sectionBack')}</button>
                <button id="bdSectionDelete" class="bd-btn" title="Удалить сечение" aria-label="Удалить сечение">${toolIcon('sectionDelete')}</button>
                <button id="bdSectionApply" class="bd-btn">Готово</button>
                <button id="bdSectionCancel" class="bd-btn" title="Отменить (Esc)" aria-label="Отменить сечение">${toolIcon('sectionClose')}</button>
            </div>
        </div>`);
        $('bdSectionCancel').onclick = () => endSection();
        $('bdSectionBack').onclick = () => sectionUndo();
        $('bdSectionDelete').onclick = () => saveSection(true);
        $('bdSectionApply').onclick = () => saveSection(false);
    }
    const canSection = it => it?.t === 'solid' && inView(it) && !it.lk && modelFor(it).f.length > 0;
    function startSection(target = selOne(), resumeEditor = false) {
        if (!canEdit()) return toast('Владелец доски включил режим «только просмотр»');
        closeMenus();
        if (target?.t === 'solid' && !canSection(target)) return toast('Для сечения нужны грани и незакреплённое тело');
        if (!items.some(canSection)) return toast('Сначала постройте объёмную фигуру с гранями');
        setTool('select');
        stopBoardEffects();
        sel = [];
        sectionDraft = { page:curPage, localId, shared, resumeEditor, points:[], undo:[], redo:[] };
        if (canSection(target)) chooseSectionBody(target);
        $('bdSectionBar').hidden = false;
        $('bdSectionBar').focus({preventScroll:true});
        stage.style.cursor = 'crosshair';
        updateSection();
        render();
    }
    function visibleSolidEdges(m, front) {
        return m.edges.filter(e => e.hard || front[e.f[0]] !== front[e.f[1]])
            .concat(m.inner.map(([a,b]) => ({a,b})));
    }
    function chooseSectionBody(it) {
        const s = sectionDraft;
        s.original = it;
        sel = [it.id];
        const {m,front} = solidProj(it);
        s.edges = visibleSolidEdges(m,front);
        // В том числе отдельно поставленные точки за пределами рёбер.
        s.firstPoint = m.fixed ?? m.v.length;
        for (let a = s.firstPoint; a < m.v.length; a++) s.edges.push({a,b:a});
        if (it.section3?.length === 3) {
            try {
                sectionPlaneThrough(it, it.section3);
                s.points = clone(it.section3);
            } catch { /* Устаревшие привязки можно задать заново. */ }
        }
        const pos = toScreen(it.x + it.w/2, it.y + it.h/2);
        $('bdSectionBar').classList.toggle('bd-section-low', pos.y < H*.35);
        s.hover = null;
    }
    function sectionValid() {
        const s = sectionDraft;
        if (!s || s.page !== curPage || s.localId !== localId || s.shared !== shared || !canEdit()) return false;
        if (!s.original) return true;
        const it = byId(s.original.id);
        // Пользователь мог сменить страницу, а соавтор — изменить модель
        // во время выбора точек. Не восстанавливаем старую версию поверх неё.
        return canSection(it) && selOne() === it && it.kind === s.original.kind &&
            it.vertices3 === s.original.vertices3 && it.topology3 === s.original.topology3 &&
            String(it.plane3) === String(s.original.plane3);
    }
    function endSection(resume = true) {
        if (!sectionDraft) return;
        const back = resume && sectionDraft.resumeEditor && selOne()?.id === sectionDraft.original?.id;
        sectionDraft = null;
        const bar = $('bdSectionBar'), focused = bar.contains(document.activeElement);
        bar.hidden = true;
        bar.classList.remove('bd-section-low');
        stage.style.cursor = '';
        syncHistory(); render();
        if (back) return editSolid(selOne());
        if (focused) requestAnimationFrame(() => { if (!sectionDraft && !$('bdSection').hidden) $('bdSection').focus({preventScroll:true}); });
    }
    function saveSection(remove) {
        if (!sectionValid()) return endSection();
        const s = sectionDraft;
        if (!s.original || (!remove && s.points.length !== 3)) return;
        const it = byId(s.original.id), next = clone(it);
        if (remove) {
            delete next.section3; delete next.plane3; delete next.plane3text;
        } else {
            try { next.plane3 = sectionPlaneThrough(it, s.points); }
            catch (err) { return updateSection(err.message); }
            next.plane3text = next.plane3.join(' ');
            next.section3 = s.points;
            if (!solidProj(next).section.length) return updateSection('Плоскость не пересекает грани');
        }
        if (remove || JSON.stringify(s.points) !== JSON.stringify(it.section3)) {
            if (commit({mod:[[clone(it),next]]}) === false) return;
        }
        endSection();
    }
    function updateSection(error = '') {
        const s = sectionDraft;
        const n = s.points.length;
        const text = !s.original ? 'Выберите объёмную фигуру' : n === 3 ? 'Перетяните точку или подтвердите' :
            'Укажите ' + ['первую','вторую','третью'][n] + ' точку на чертеже';
        $('bdSectionStatus').textContent = error || text;
        $('bdSectionStatus').classList.toggle('is-error', !!error);
        $('bdSectionCount').textContent = s.original ? n + ' / 3' : '';
        $('bdSectionDelete').hidden = !s.original?.plane3;
        $('bdSectionBack').disabled = !s.undo.length && !n;
        $('bdSectionApply').disabled = n < 3;
        syncHistory();
        renderFast();
    }
    function sectionUndo(redoStep = false) {
        const s = sectionDraft, from = redoStep ? s.redo : s.undo;
        if (!from.length && (redoStep || !s.points.length)) return;
        historyTransition(redoStep ? 'redo' : 'undo');
        render();
        (redoStep ? s.undo : s.redo).push(s.points);
        s.points = from.pop() || s.points.slice(0,-1);
        s.hover = s.press = null;
        updateSection();
    }
    function sectionScreen(it) {
        const f = frameOf(it), scale = it.scale3 || 1;
        return solidProj(it).P.map(([x,y,z]) => {
            const w = rotPt(it.cx + x*scale, it.cy - y*scale, f.cx, f.cy, f.rot);
            const p = toScreen(w.x,w.y);
            return [p.x,p.y,z];
        });
    }
    // Курсор переводим в параметр проекции ребра. У ортогональной
    // проекции параметр тот же и в пространстве.
    function sectionHit(s, screen, p, alt) {
        const radius = coarse ? 18 : 10;
        // Отдельная точка должна выбираться целиком, даже рядом с ребром.
        if (s.firstPoint != null) {
            let closest, d0 = radius;
            for (let i=s.firstPoint; i<screen.length; i++) {
                const d = Math.hypot(screen[i][0]-p.x,screen[i][1]-p.y);
                if (d < d0) { closest = {a:i,b:i,t:0}; d0 = d; }
            }
            if (closest) return closest;
        }
        let best, dist = radius, depth = -Infinity;
        for (const {a,b} of s.edges) {
            const [x,y,z] = screen[a], [u,v,w] = screen[b];
            const dx = u-x, dy = v-y, length = Math.hypot(dx,dy);
            let t = length < .001 ? +(w>z) : Math.max(0,Math.min(1, ((p.x-x)*dx + (p.y-y)*dy)/(length*length)));
            const d = Math.hypot(p.x-x-dx*t,p.y-y-dy*t), dz = z+(w-z)*t;
            if (d > dist+.25 || (Math.abs(d-dist)<.25 && dz <= depth)) continue;
            dist = d; depth = dz;
            if (!alt) {
                const tol = Math.min(radius*.75, length*.2);
                if (t*length < tol) t = 0;
                else if ((1-t)*length < tol) t = 1;
                else if (Math.abs(t-.5)*length < tol) t = .5;
            }
            best = {a,b,t};
        }
        return best;
    }
    function sectionHover(p, alt) {
        const s = sectionDraft;
        if (!sectionValid()) return endSection();
        if (!s.original) {
            const w = toWorld(p.x,p.y);
            s.body = [...items].reverse().find(it => canSection(it) && hit(it, w.x, w.y, hitTol(), true));
            stage.style.cursor = s.body ? 'pointer' : 'crosshair';
        } else {
            const screen = sectionScreen(selOne());
            const i = s.points.findIndex(edge => {
                const [x,y] = onEdge(screen, edge);
                return Math.hypot(p.x-x,p.y-y) < (coarse ? 16 : 9);
            });
            s.over = i;
            s.hover = i >= 0 && !(s.press?.index >= 0) ? null : sectionHit(s, screen, p, alt);
            s.keyEdge = null;
            stage.style.cursor = i >= 0 ? 'grab' : 'crosshair';
        }
        renderFast();
    }
    function sectionCandidate(s) {
        const next = s.points.slice();
        if (s.hover) {
            if (s.press?.index >= 0) next[s.press.index] = s.hover;
            else if (next.length < 3) next.push(s.hover);
        }
        return next;
    }
    function sectionPick() {
        const s = sectionDraft;
        if (!sectionValid()) return endSection();
        if (!s.original) {
            if (!s.body || !canSection(s.body)) return updateSection('Нажмите на незакреплённое тело с гранями');
            chooseSectionBody(s.body);
            updateSection(); render(); return;
        }
        const points = sectionCandidate(s);
        const pressed = s.press;
        s.press = s.hover = null;
        if (pressed?.index >= 0 && !pressed.moved) points.splice(pressed.index,1);
        else if (JSON.stringify(points) === JSON.stringify(s.points)) return updateSection(
            points.length === 3 ? 'Перетяните одну из выбранных точек' : 'Укажите точку ближе к ребру');
        const it = selOne(), {m} = solidProj(it);
        const xyz = points.map(anchor => onEdge(m.v,anchor));
        if (xyz.some((p,i) => xyz.slice(0,i).some(q => Math.hypot(...q.map((x,k) => x-p[k])) < 1e-10))) {
            return updateSection('Выберите другую точку');
        }
        if (points.length === 3) {
            try {
                const plane3 = sectionPlaneThrough(it, points);
                if (!solidProj({...it,plane3}).section.length) return updateSection('Плоскость не пересекает грани');
            } catch (err) { return updateSection(err.message); }
        }
        s.undo.push(s.points);
        s.redo.length = 0;
        s.points = points;
        updateSection();
    }
    function sectionKeys(e) {
        const s = sectionDraft;
        if (e.key === 'Escape') { e.preventDefault(); endSection(); return true; }
        if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return false;
        if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); sectionUndo(); return true; }
        if (e.key === 'Enter' || e.key === ' ') {
            if (e.target.closest?.('button')) return true;
            e.preventDefault();
            if (s.points.length === 3) saveSection(false);
            else sectionPick();
            return true;
        }
        if (!e.key.startsWith('Arrow')) return false;
        e.preventDefault();
        const forward = e.key === 'ArrowRight' || e.key === 'ArrowUp';
        const step = forward ? 1 : -1;
        if (!s.original) {
            const list = items.filter(canSection);
            if (!list.length) return true;
            s.body = list[(list.indexOf(s.body)+step+list.length)%list.length];
            $('bdSectionStatus').textContent = 'Фигура ' + (list.indexOf(s.body)+1) + ' из ' + list.length;
        } else if (s.points.length < 3 && s.edges.length) {
            const along = e.key === 'ArrowUp' || e.key === 'ArrowDown';
            const current = s.hover || s.keyEdge;
            const i = s.edges.findIndex(edge => edge.a === current?.a && edge.b === current?.b);
            const j = i < 0 ? 0 : (i + (along ? 0 : step) + s.edges.length)%s.edges.length;
            const {a,b} = s.edges[j];
            const t = along ? Math.min(1,Math.max(0,R2((current?.t ?? .5) + step*(e.shiftKey ? .01 : .1)))) : .5;
            s.over = -1;
            s.keyEdge = s.hover = {a,b,t};
            $('bdSectionStatus').textContent = 'Ребро ' + (a+1) + '–' + (b+1) + ', ' + Math.round(t*100) + ' % · Enter';
        }
        renderFast();
        return true;
    }
    function drawSectionEditor() {
        if (!sectionValid()) return endSection();
        const s = sectionDraft, it = selOne() || s.body;
        if (!it) return;
        const screen = sectionScreen(it), accent = isLight() ? '#a64c00' : '#ffba5d';
        ctx.save();
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.strokeStyle = ctx.fillStyle = accent;
        if (!s.original) {
            const b = bounds(it), q = toScreen(b.x,b.y);
            ctx.lineWidth = 2;
            ctx.strokeRect(q.x-4,q.y-4,b.w*view.k+8,b.h*view.k+8);
            ctx.restore(); return;
        }
        const points = sectionCandidate(s);
        if (points.length === 3) {
            let plane3;
            try { plane3 = sectionPlaneThrough(it,points); }
            catch { /* Три точки на одной прямой не определяют плоскость. */ }
            if (plane3) {
                ctx.save();
                ctx.scale(view.k,view.k); ctx.translate(-view.x,-view.y);
                paintSolidSection(ctx, {...it, plane3, lw:Math.max(it.lw || 2.5, 2/view.k)}, true);
                ctx.restore();
            }
        }
        if (s.hover && (s.points.length < 3 || s.press?.index >= 0)) {
            const {a,b,t} = s.hover;
            const [x,y] = onEdge(screen,s.hover);
            ctx.lineWidth = 4;
            ctx.globalAlpha = .65;
            ctx.beginPath(); ctx.moveTo(screen[a][0],screen[a][1]); ctx.lineTo(screen[b][0],screen[b][1]); ctx.stroke();
            ctx.globalAlpha = 1;
            const label = t === 0 || t === 1 ? 'Вершина' : t === .5 ? 'Середина' : Math.round(t*100) + ' %';
            ctx.font = '600 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            const w = ctx.measureText(label).width+16;
            const tx = Math.max(w/2+2,Math.min(W-w/2-2,x)), ty = y>45 ? y-29 : y+29;
            ctx.fillStyle = boardFill(); ctx.lineWidth = 1;
            ctx.beginPath(); ctx.roundRect(tx-w/2,ty-11,w,22,7); ctx.fill(); ctx.stroke();
            ctx.fillStyle = accent; ctx.fillText(label,tx,ty);
        }
        for (let i=0; i<points.length; i++) {
            const [x,y] = onEdge(screen,points[i]), hot = i===s.over || i===s.press?.index || i===s.points.length;
            ctx.lineWidth = 2; ctx.strokeStyle = boardFill(); ctx.fillStyle = accent;
            ctx.beginPath(); ctx.arc(x,y,hot ? 10 : 8.5,0,Math.PI*2); ctx.fill(); ctx.stroke();
            ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = boardFill(); ctx.fillText(String(i+1),x,y+.5);
        }
        ctx.restore();
    }

    // ---- векторные шаблоны
    function drawVec(c, it) {
        const sx = it.w / it.bw, sy = it.h / it.bh, s = (sx + sy) / 2;
        c.translate(it.x, it.y); c.scale(sx, sy);
        c.lineWidth = (it.lw || 2.5) / s;
        const dash = [7 / s, 6 / s];
        for (const ph of it.paths || []) {
            c.setLineDash(ph.dash ? dash : []);
            c.beginPath(); c.moveTo(ph.d[0], ph.d[1]);
            for (let i = 2; i < ph.d.length; i += 2) c.lineTo(ph.d[i], ph.d[i + 1]);
            if (ph.cl) c.closePath();
            if (ph.fill) c.fill(); else c.stroke();
        }
        for (const e of it.els || []) {
            c.setLineDash(e.dash ? dash : []);
            c.beginPath(); c.ellipse(e.cx, e.cy, e.rx, e.ry, 0, e.a0 || 0, e.a1 === undefined ? Math.PI * 2 : e.a1); c.stroke();
        }
        c.setLineDash([]);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        // подписи — всегда ровные и без искажений, как бы тело ни растянули и ни повернули
        for (const l of it.labels || []) {
            c.save();
            c.translate(l.x, l.y); c.scale(1 / sx, 1 / sy); c.rotate(-(it.rot || 0));
            c.font = (l.i === false ? '' : 'italic ') + textFont((l.s || 16) * Math.min(1.6, Math.max(.8, s)));
            c.fillText(l.t, 0, 0);
            c.restore();
        }
    }

    // ---- графики функций
    const fnCache = new Map();
    function compileFn(e) {
        if (!fnCache.has(e)) fnCache.set(e, window.MFMath ? MFMath.compile(e, 'x') : null);
        return fnCache.get(e);
    }
    function niceStep(r) {
        const p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p;
        return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
    }
    const fmtTick = (v) => String(+v.toPrecision(6)).replace('.', ',').replace('-', '−');
    function evalFn(f, x) {
        try { const v = f.at(x, curP); return typeof v === 'number' ? v : NaN; } catch (e) { return NaN; }
    }
    function drawPlot(c, it) {
        curP = it.pr ? plotVals(it) : null;
        try { drawPlotIn(c, it); } finally { curP = null; }
        if (it.pr) drawSliders(c, it);
    }
    // Одинаковая цена деления по обеим осям, включая эскиз и старые доски.
    function plotViewport(it) {
        const dx = it.xr[1] - it.xr[0], dy = it.yr[1] - it.yr[0];
        const unit = Math.min(it.w / dx, it.h / dy);
        const w = dx * unit, h = dy * unit;
        return { x: it.x + (it.w-w)/2, y: it.y + (it.h-h)/2, w, h, unit };
    }
    function drawPlotIn(c, it) {
        const { x, y, w, h, unit } = plotViewport(it), [x0, x1] = it.xr, [y0, y1] = it.yr;
        if (!(unit > 0) || !Number.isFinite(unit)) return;
        const X = (v) => x + (v - x0) / (x1 - x0) * w, Y = (v) => y + h - (v - y0) / (y1 - y0) * h;
        const ink = paint(it.c || 'ink');
        const fs = Math.max(9, Math.min(15, Math.min(w, h) / 26));
        c.save();
        c.beginPath(); c.rect(x, y, w, h); c.clip();
        const onAxes = bg === 'grid' && !it.rot && Math.abs(unit-PLOT_UNIT) < 1e-6 &&
            Math.abs(X(0)) < 1e-6 && Math.abs(Y(0)) < 1e-6;
        if (!onAxes) {
            const sx = niceStep(44 / unit), sy = sx;
            c.strokeStyle = ink;
            c.globalAlpha = .85; c.lineWidth = 1.4;
            const ax = Math.min(Math.max(X(0), x), x + w), ay = Math.min(Math.max(Y(0), y), y + h);
            c.beginPath(); c.moveTo(x, ay); c.lineTo(x + w, ay); c.moveTo(ax, y); c.lineTo(ax, y + h); c.stroke();
            // стрелки осей
            c.fillStyle = ink;
            c.beginPath(); c.moveTo(x + w, ay); c.lineTo(x + w - 9, ay - 4); c.lineTo(x + w - 9, ay + 4); c.fill();
            c.beginPath(); c.moveTo(ax, y); c.lineTo(ax - 4, y + 9); c.lineTo(ax + 4, y + 9); c.fill();
            c.font = fs + 'px sans-serif'; c.globalAlpha = .8;
            c.textAlign = 'center'; c.textBaseline = 'top';
            for (let i = 0, v = Math.ceil(x0 / sx) * sx; i < 200 && v <= x1 - sx / 2; i++, v += sx) {
                if (Math.abs(v) < sx / 2 || X(v)-c.measureText(fmtTick(v)).width/2 < x+1) continue;
                c.fillText(fmtTick(v), X(v), Math.min(ay + 3, y + h - fs - 2));
            }
            c.textAlign = 'right'; c.textBaseline = 'middle';
            for (let i = 0, v = Math.ceil(y0 / sy) * sy; i < 200 && v <= y1 - sy / 2; i++, v += sy) {
                if (Math.abs(v) < sy / 2 || Y(v)+fs/2 > y+h-1) continue;
                c.fillText(fmtTick(v), Math.max(ax - 4, x + fs * 2.4), Y(v));
            }
            c.textAlign = 'left'; c.textBaseline = 'top'; c.font = 'italic ' + (fs + 2) + 'px serif';
            c.fillText('x', x + w - fs, ay + 4); c.fillText('y', ax + 6, y + 2);
        }
        c.globalAlpha = 1; c.lineWidth = it.lw || 2.5; c.lineJoin = 'round';
        const N = Math.max(300, Math.min(1500, Math.round(w * 1.5)));
        for (const fn of it.fns || []) {
            const f = compileFn(fn.e);
            if (!f) continue;
            c.strokeStyle = paint(fn.c || 'ink');
            c.beginPath();
            let pen = false, py = 0;
            for (let i = 0; i <= N; i++) {
                const xv = x0 + (x1 - x0) * i / N, v = evalFn(f, xv);
                if (!isFinite(v) || Math.abs(v) > 1e7) { pen = false; continue; }
                const sy2 = Y(v);
                if (pen && Math.abs(sy2 - py) > h * 1.2) pen = false;   // разрыв (асимптота)
                if (pen) c.lineTo(X(xv), sy2); else c.moveTo(X(xv), sy2);
                pen = true; py = sy2;
            }
            c.stroke();
        }
        c.restore();
        // подписи функций в углу
        c.save(); c.font = (fs + 1) + 'px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
        let ly = y + 6;
        (it.fns || []).forEach((fn) => {
            const col = paint(fn.c || 'ink'), im = fn.l && texImage(fn.l, col);
            if (im && im.complete && im.naturalWidth) {
                const k = fs / 11, lh = im.naturalHeight * k, lw = im.naturalWidth * k;
                c.drawImage(im, x + 6, ly, lw, lh); ly += lh + 4;
            } else { c.fillStyle = col; c.fillText('y = ' + fn.e, x + 6, ly); ly += fs + 5; }
        });
        c.restore();
    }
    // автодиапазон по y: по значениям функций на [x0, x1] без выбросов
    function autoY(fns, x0, x1) {
        const vs = [];
        for (const fn of fns) {
            const f = compileFn(fn.e); if (!f) continue;
            for (let i = 0; i <= 400; i++) { const v = evalFn(f, x0 + (x1 - x0) * i / 400); if (isFinite(v)) vs.push(v); }
        }
        if (!vs.length) return [-(x1 - x0) / 2 * .7, (x1 - x0) / 2 * .7];
        vs.sort((a, b) => a - b);
        // Не растягиваем рамку параболы или экспоненты на десятки экранов.
        const half = Math.max(1, Math.ceil((x1 - x0) * .4));
        const low = Math.floor(vs[0]), high = Math.ceil(vs[vs.length - 1]);
        const center = Math.max(Math.min(0, high), low);
        if (high - low <= 3 * half) return [Math.min(center-half, low-1), Math.max(center+half, high+1)];
        return [center - half, center + half];
    }

    // ---- шаблоны: генераторы в локальных координатах
    const P = (d, o) => Object.assign({ d }, o || {});
    const L = (x, y, t, o) => Object.assign({ x, y, t }, o || {});
    const SUB = '₀₁₂₃₄₅₆₇₈₉';
    const sub1 = (s) => s + SUB[1];
    const SHAPE_DEFS = [
        { id: 'tri', name: 'Треугольник', g: () => ({ bw: 220, bh: 180, paths: [P([20, 155, 200, 155, 80, 25], { cl: 1 })],
            labels: [L(10, 168, 'A'), L(210, 168, 'B'), L(80, 10, 'C')] }) },
        { id: 'rtri', name: 'Прямоугольный треугольник', g: () => ({ bw: 220, bh: 180, paths: [P([25, 155, 195, 155, 25, 25], { cl: 1 }), P([25, 137, 43, 137, 43, 155])],
            labels: [L(12, 168, 'C'), L(205, 168, 'B'), L(12, 15, 'A')] }) },
        { id: 'sq', name: 'Квадрат', g: () => ({ bw: 180, bh: 180, paths: [P([20, 160, 160, 160, 160, 20, 20, 20], { cl: 1 })],
            labels: [L(8, 170, 'A'), L(172, 170, 'B'), L(172, 10, 'C'), L(8, 10, 'D')] }) },
        { id: 'rect', name: 'Прямоугольник', g: () => ({ bw: 260, bh: 160, paths: [P([20, 140, 240, 140, 240, 20, 20, 20], { cl: 1 })],
            labels: [L(8, 150, 'A'), L(252, 150, 'B'), L(252, 10, 'C'), L(8, 10, 'D')] }) },
        { id: 'par', name: 'Параллелограмм', g: () => ({ bw: 260, bh: 160, paths: [P([20, 140, 190, 140, 240, 20, 70, 20], { cl: 1 })],
            labels: [L(8, 150, 'A'), L(200, 152, 'B'), L(252, 10, 'C'), L(60, 10, 'D')] }) },
        { id: 'rhomb', name: 'Ромб', g: () => ({ bw: 220, bh: 200, paths: [P([110, 20, 200, 100, 110, 180, 20, 100], { cl: 1 }), P([110, 20, 110, 180], { dash: 1 }), P([20, 100, 200, 100], { dash: 1 })],
            labels: [L(8, 100, 'A'), L(110, 193, 'B'), L(212, 100, 'C'), L(110, 8, 'D')] }) },
        { id: 'trap', name: 'Трапеция', g: () => ({ bw: 260, bh: 160, paths: [P([20, 140, 240, 140, 180, 20, 75, 20], { cl: 1 })],
            labels: [L(8, 150, 'A'), L(252, 150, 'B'), L(190, 8, 'C'), L(65, 8, 'D')] }) },
        { id: 'hex', name: 'Правильный шестиугольник', g: () => {
            const d = []; for (let i = 0; i < 6; i++) d.push(110 + 85 * Math.cos(i * Math.PI / 3), 100 + 85 * Math.sin(i * Math.PI / 3));
            return { bw: 220, bh: 200, paths: [P(d, { cl: 1 })], labels: [] };
        } },
        { id: 'circ', name: 'Окружность (центр, радиус)', g: () => ({ bw: 200, bh: 200, els: [{ cx: 100, cy: 100, rx: 85, ry: 85 }],
            paths: [P([100, 100, 185, 100])], labels: [L(96, 116, 'O'), L(142, 88, 'R')] }) },
        { id: 'inscr', name: 'Вписанная окружность', g: () => {
            const A = [20, 175], B = [240, 175], C = [100, 20];
            const a = Math.hypot(B[0] - C[0], B[1] - C[1]), b = Math.hypot(A[0] - C[0], A[1] - C[1]), c = Math.hypot(A[0] - B[0], A[1] - B[1]);
            const per = a + b + c, ix = (a * A[0] + b * B[0] + c * C[0]) / per, iy = (a * A[1] + b * B[1] + c * C[1]) / per;
            const r = Math.abs(175 - iy);
            return { bw: 260, bh: 195, paths: [P([...A, ...B, ...C], { cl: 1 })], els: [{ cx: ix, cy: iy, rx: r, ry: r }],
                labels: [L(10, 186, 'A'), L(250, 186, 'B'), L(100, 6, 'C'), L(ix, iy - 10, 'O')] };
        } },
        { id: 'cube', name: 'Куб', g: () => ({ bw: 220, bh: 220, paths: [
            P([20, 200, 150, 200, 150, 70, 20, 70], { cl: 1 }), P([150, 200, 200, 150, 200, 20, 150, 70]), P([20, 70, 70, 20, 200, 20]),
            P([20, 200, 70, 150], { dash: 1 }), P([70, 150, 200, 150], { dash: 1 }), P([70, 150, 70, 20], { dash: 1 })],
            labels: [L(10, 210, 'A'), L(155, 212, 'B'), L(212, 155, 'C'), L(78, 140, 'D'), L(10, 62, sub1('A')), L(150, 58, sub1('B')), L(212, 12, sub1('C')), L(62, 10, sub1('D'))] }) },
        { id: 'box', name: 'Прямоугольный параллелепипед', g: () => ({ bw: 300, bh: 200, paths: [
            P([20, 180, 220, 180, 220, 80, 20, 80], { cl: 1 }), P([220, 180, 280, 130, 280, 30, 220, 80]), P([20, 80, 80, 30, 280, 30]),
            P([20, 180, 80, 130], { dash: 1 }), P([80, 130, 280, 130], { dash: 1 }), P([80, 130, 80, 30], { dash: 1 })],
            labels: [L(10, 190, 'A'), L(225, 192, 'B'), L(292, 135, 'C'), L(88, 120, 'D'), L(10, 72, sub1('A')), L(220, 66, sub1('B')), L(292, 22, sub1('C')), L(72, 20, sub1('D'))] }) },
        { id: 'pyr', name: 'Четырёхугольная пирамида', g: () => ({ bw: 240, bh: 220, paths: [
            P([20, 190, 160, 190, 220, 140]), P([20, 190, 110, 15, 160, 190]), P([110, 15, 220, 140]),
            P([20, 190, 80, 140, 220, 140], { dash: 1 }), P([110, 15, 80, 140], { dash: 1 }), P([20, 190, 220, 140], { dash: 1 }), P([160, 190, 80, 140], { dash: 1 })],
            labels: [L(10, 200, 'A'), L(165, 204, 'B'), L(232, 140, 'C'), L(70, 130, 'D'), L(110, 4, 'S')] }) },
        { id: 'tpyr', name: 'Треугольная пирамида', g: () => ({ bw: 240, bh: 210, paths: [
            P([20, 185, 200, 185]), P([20, 185, 120, 15, 200, 185]), P([120, 15, 140, 130]),
            P([20, 185, 140, 130, 200, 185], { dash: 1 })],
            labels: [L(10, 195, 'A'), L(212, 195, 'C'), L(150, 122, 'B'), L(120, 4, 'S')] }) },
        { id: 'prism', name: 'Треугольная призма', g: () => ({ bw: 240, bh: 230, paths: [
            P([20, 60, 180, 60, 100, 20], { cl: 1 }), P([20, 60, 20, 210, 180, 210, 180, 60]),
            P([20, 210, 100, 170, 180, 210], { dash: 1 }), P([100, 20, 100, 170], { dash: 1 })],
            labels: [L(10, 220, 'A'), L(192, 220, 'C'), L(110, 160, 'B'), L(8, 52, sub1('A')), L(194, 52, sub1('C')), L(100, 8, sub1('B'))] }) },
        { id: 'cyl', name: 'Цилиндр', g: () => ({ bw: 200, bh: 230, els: [
            { cx: 100, cy: 35, rx: 80, ry: 22 }, { cx: 100, cy: 195, rx: 80, ry: 22, a0: 0, a1: Math.PI }, { cx: 100, cy: 195, rx: 80, ry: 22, a0: Math.PI, a1: 2 * Math.PI, dash: 1 }],
            paths: [P([20, 35, 20, 195]), P([180, 35, 180, 195]), P([100, 35, 100, 195], { dash: 1 }), P([100, 195, 180, 195], { dash: 1 })],
            labels: [L(140, 185, 'R', { s: 14 }), L(90, 115, 'h', { s: 14 })] }) },
        { id: 'cone', name: 'Конус', g: () => ({ bw: 200, bh: 230, els: [
            { cx: 100, cy: 195, rx: 80, ry: 22, a0: 0, a1: Math.PI }, { cx: 100, cy: 195, rx: 80, ry: 22, a0: Math.PI, a1: 2 * Math.PI, dash: 1 }],
            paths: [P([20, 195, 100, 15, 180, 195]), P([100, 15, 100, 195], { dash: 1 }), P([100, 195, 180, 195], { dash: 1 })],
            labels: [L(140, 185, 'R', { s: 14 }), L(90, 120, 'h', { s: 14 }), L(152, 100, 'l', { s: 14 })] }) },
        { id: 'sph', name: 'Шар', g: () => ({ bw: 200, bh: 200, els: [
            { cx: 100, cy: 100, rx: 85, ry: 85 }, { cx: 100, cy: 100, rx: 85, ry: 22, a0: 0, a1: Math.PI }, { cx: 100, cy: 100, rx: 85, ry: 22, a0: Math.PI, a1: 2 * Math.PI, dash: 1 }],
            paths: [P([100, 100, 185, 100], { dash: 1 }), P([97, 100, 103, 100, 103, 103, 97, 103], { cl: 1, fill: 1 })],
            labels: [L(140, 90, 'R', { s: 14 }), L(96, 116, 'O')] }) },
        { id: 'nline', name: 'Числовая прямая', g: () => {
            const paths = [P([10, 40, 440, 40]), P([428, 33, 440, 40, 428, 47])], labels = [];
            for (let i = -5; i <= 5; i++) { const x = 225 + i * 40; paths.push(P([x, 33, x, 47])); labels.push(L(x, 62, String(i).replace('-', '−'), { i: false, s: 15 })); }
            labels.push(L(438, 18, 'x'));
            return { bw: 450, bh: 75, paths, labels };
        } },
        { id: 'ucirc', name: 'Единичная окружность', g: () => {
            const cx = 170, cy = 170, R = 130, paths = [P([20, cy, 330, cy]), P([cx, 330, cx, 10]), P([320, cy - 6, 330, cy, 320, cy + 6]), P([cx - 6, 20, cx, 10, cx + 6, 20])];
            const labels = [L(322, cy + 16, 'x'), L(cx + 14, 14, 'y'), L(cx + R + 12, cy + 14, '1', { i: false, s: 13 }), L(cx - 10, cy + 14, '0', { i: false, s: 13 })];
            const names = { 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6' };
            for (const a in names) {
                const r = a * Math.PI / 180, x = cx + R * Math.cos(r), y = cy - R * Math.sin(r);
                paths.push(P([x - 2.5, y - 2.5, x + 2.5, y - 2.5, x + 2.5, y + 2.5, x - 2.5, y + 2.5], { cl: 1, fill: 1 }));
                labels.push(L(cx + (R + 22) * Math.cos(r), cy - (R + 18) * Math.sin(r), names[a], { i: false, s: 12 }));
            }
            return { bw: 340, bh: 340, els: [{ cx, cy, rx: R, ry: R }], paths, labels };
        } },
        { id: 'plane', name: 'Координатная плоскость', plot: true },
    ];

    // ---- фигуры-инструменты: выбираются в меню «Фигуры» и рисуются мышкой (рамкой) на холсте.
    // Многоугольники становятся обычными многоугольниками (вершины потом можно тянуть),
    // тела и окружности-шаблоны — векторными объектами (растягиваются, поворачиваются).
    const regV = (n, a0) => { const v = []; for (let i = 0; i < n; i++) { const a = a0 + 2 * Math.PI * i / n; v.push(.5 + .5 * Math.cos(a), .5 + .5 * Math.sin(a)); } return v; };
    const POLY_SH = [
        { id: 'ptri', name: 'Треугольник', v: [0, 1, 1, 1, .35, 0] },
        { id: 'pisos', name: 'Равнобедренный треугольник', v: [0, 1, 1, 1, .5, 0] },
        { id: 'prtri', name: 'Прямоугольный треугольник', v: [0, 1, 1, 1, 0, 0] },
        { id: 'prect', name: 'Прямоугольник', v: [0, 1, 1, 1, 1, 0, 0, 0] },
        { id: 'ppar', name: 'Параллелограмм', v: [0, 1, .75, 1, 1, 0, .25, 0] },
        { id: 'prhomb', name: 'Ромб', v: [0, .5, .5, 1, 1, .5, .5, 0] },
        { id: 'ptrap', name: 'Трапеция', v: [0, 1, 1, 1, .75, 0, .25, 0] },
        { id: 'ppent', name: 'Пятиугольник', v: regV(5, -Math.PI / 2), sq: 1 },
        { id: 'phex', name: 'Шестиугольник', v: regV(6, 0), sq: 1 },
    ];
    const SHAPES = POLY_SH.concat(SHAPE_DEFS.filter((s) => !['tri', 'rtri', 'sq', 'rect', 'par', 'rhomb', 'trap', 'hex', 'nline', 'ucirc', 'plane'].includes(s.id)));
    // инструменты построения, которые тоже живут в меню «Фигуры»
    const MENU_TOOLS = [['circle', 'Окружность: центр → радиус'], ['ellipse', 'Эллипс'], ['poly', 'Многоугольник по точкам'],
        ['angle', 'Угол: по трём точкам или щелчком внутри готового угла'], ['mark', 'Отметить равные стороны и углы'], ['extend', 'Продлить отрезок до луча или прямой'],
        ['curtain', 'Шторка: закрыть часть доски и открывать постепенно']];
    const SHAPE_TOOLS = { shape: 1, circle: 1, ellipse: 1, poly: 1, angle: 1, rect: 1, mark: 1, extend: 1, cons: 1, compass: 1, curtain: 1 };
    const IS_3D = { cube: 1, box: 1, pyr: 1, tpyr: 1, prism: 1, cyl: 1, cone: 1, sph: 1 };
    let shapeId = 'ptri';
    function draftBox(d) {
        let w = d.x2 - d.x1, h = d.y2 - d.y1;
        if (Math.abs(w) * view.k < 4 && Math.abs(h) * view.k < 4) return null;
        const sh = SHAPES.find((s) => s.id === d.sid) || {};
        if (sh.sq) { const m = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * m; h = Math.sign(h || 1) * m; }
        return { x: Math.min(d.x1, d.x1 + w), y: Math.min(d.y1, d.y1 + h), w: Math.abs(w), h: Math.abs(h) };
    }
    function flatDimensions(kind, a, b) {
        if (kind === 'circ') return [2*a,2*a];
        if (kind === 'ppent' || kind === 'phex') {
            const diameter = a / Math.sin(Math.PI / (kind === 'ppent' ? 5 : 6));
            return [diameter,diameter];
        }
        return [a,b];
    }
    function openFlatOptions(sh) {
        if (!canEdit()) return;
        const fixed = sh.sq || sh.id === 'circ', isTri = ['ptri','pisos','prtri','inscr'].includes(sh.id);
        const title = sh.id === 'circ' ? 'Радиус' : fixed ? 'Сторона' : isTri ? 'Основание' : 'Ширина';
        const d = document.createElement('dialog');
        d.className = 'bd-solid-options';
        d.id = 'bdFlatOptions';
        d.setAttribute('aria-labelledby','bdFlatTitle');
        d.innerHTML = '<form><h3 id="bdFlatTitle">' + esc(sh.name) + '</h3>' +
            '<p>Размеры в координатах доски. Фигура появится в центре видимой области.</p>' +
            '<label>' + title + '<input name="a" type="number" inputmode="decimal" min="0.1" max="100000" step="any" required></label>' +
            (fixed ? '' : '<label>Высота<input name="b" type="number" inputmode="decimal" min="0.1" max="100000" step="any" required></label>') +
            '<footer><button type="button" data-place>' + (sh.id === 'ptri' ? 'По трём точкам' : 'На доске вручную') +
            '</button><button type="button" data-cancel>Отмена</button><button type="submit">Построить</button></footer></form>';
        const form = d.querySelector('form');
        form.elements.a.value = R2((sh.id === 'circ' ? 55 : fixed ? 90 : 160) / view.k);
        if (!fixed) form.elements.b.value = R2(115 / view.k);
        d.querySelector('[data-cancel]').onclick = () => d.close();
        d.querySelector('[data-place]').onclick = () => {
            d.close();
            if (sh.id === 'ellipse' || sh.id === 'circ') setTool(sh.id === 'circ' ? 'circle' : 'ellipse');
            else { shapeId = sh.id; setTool('shape'); }
        };
        d.addEventListener('close', () => d.remove(), {once:true});
        d.addEventListener('keydown', e => e.stopPropagation());
        form.onsubmit = e => {
            e.preventDefault();
            if (!canEdit()) return;
            const [w,h] = flatDimensions(sh.id, form.elements.a.valueAsNumber, fixed ? 0 : form.elements.b.valueAsNumber);
            if (![w,h].every(v => Number.isFinite(v) && v > 0)) return;
            const p = toWorld(W/2,H/2), z = newZ();
            const made = buildShapeItems(sh.id,p.x-w/2,p.y-h/2,w,h,{w:size,c:color})
                .map((it,i) => Object.assign(it,{id:rid(12),z:z+i*.001}));
            if (sh.id === 'inscr') linkIncircle(made);
            if (commit({add:made}) !== false) { d.close(); selectMade(made); }
        };
        document.body.append(d); d.showModal();
    }
    const R2 = (v) => Math.round(v * 100) / 100;
    function incircle([x,y,u,v,s,t]) {
        const a = Math.hypot(s-u,t-v), b = Math.hypot(x-s,y-t), c = Math.hypot(u-x,v-y);
        const per = a+b+c, r = Math.abs((u-x)*(t-y)-(v-y)*(s-x))/per;
        if (!(r > 0)) return null;
        const x1 = R2((a*x+b*u+c*s)/per), y1 = R2((a*y+b*v+c*t)/per);
        return {x1,y1,x2:R2(x1+r),y2:y1};
    }
    // При выборе трёх уже существующих вершин не накладываем второй треугольник.
    function linkIncircle(made) {
        const vertices = getV(made[0]);
        const prev = items.find(it => it.t === 'poly' && it.cl && it.p.length === 6 && inView(it) &&
            getV(it).every(([x,y])=>vertices.some(([u,v])=>Math.hypot(x-u,y-v)<1e-6)));
        const id = prev?.id || made[0].id;
        if (prev) made.shift();
        const circle = made.find(it=>it.t === 'circle');
        const center = made.find(it=>it.t === 'point' && it.x === circle.x1 && it.y === circle.y1);
        circle.dep = {k:'incircle',r:[id]};
        if (center) center.dep = {k:'incenter',r:[id]};
    }
    // фигура из инструмента «Фигуры» → набор объектов: стороны + точки на вершинах
    // (вершины склеены с точками — тянешь точку, тянется фигура)
    function polygonItems(p,o,closed) {
        const poly = {t:'poly',c:o.c,w:o.w,p,...styleFor('poly')};
        if (closed) poly.cl = true;
        const made = [poly];
        const point = (x,y) => ({t:'point',x,y,c:o.c,w:o.w});
        for (let i=0; i<p.length; i+=2) made.push(point(p[i],p[i+1]));
        if (closed && o.sid === 'inscr' && p.length === 6) {
            const circle = incircle(p);
            if (circle) made.push({t:'circle',c:o.c,w:o.w,nc:1,...circle,...styleFor('circle')},point(circle.x1,circle.y1));
        }
        return made;
    }
    function buildShapeItems(sid, x, y, w, h, o) {
        const sh = SHAPES.find((s) => s.id === sid) || SHAPES[0];
        if (sid === 'ellipse') return [Object.assign({ t: 'ellipse', c: o.c, w: o.w, x1: x, y1: y, x2: x+w, y2: y+h }, styleFor('ellipse'))];
        if (sh.v || sid === 'inscr') {
            const v = sh.v || [0,1,1,1,.35,0];
            const p = v.map((u,i) => R2(i%2 ? y+u*h : x+u*w));
            return polygonItems(p,{...o,sid},true);
        }
        if (sid === 'circ') {
            const r = Math.min(w, h) / 2, cx = R2(x + w / 2), cy = R2(y + h / 2);
            return [Object.assign({ t: 'circle', c: o.c, w: o.w, nc: 1, x1: cx, y1: cy, x2: R2(cx + r), y2: cy }, styleFor('circle')),
                { t: 'line', c: o.c, w: Math.max(1, o.w * .7), x1: cx, y1: cy, x2: R2(cx + r), y2: cy }, { t:'point', x:cx, y:cy, c:o.c, w:o.w }];
        }
        return [buildShape(sid, x, y, w, h, o)];
    }
    function buildShape(sid, x, y, w, h, o) {
        const sh = SHAPES.find((s) => s.id === sid) || SHAPES[0];
        if (sh.v) return buildShapeItems(sid, x, y, w, h, o)[0];
        if (IS_3D[sid]) return makeSolid(sid, x, y, Math.max(w, 8), Math.max(h, 8), o);
        const g = sh.g();
        return Object.assign({ t: 'vec', c: o.c, lw: 2 + o.w * .25, x, y, w: Math.max(w, 8), h: Math.max(h, 8) }, g);
    }

    // ---- заготовки: вставляются готовыми в центр экрана
    const PRESETS = SHAPE_DEFS.filter((s) => ['ucirc', 'nline', 'plane'].includes(s.id)).concat([
        { id: 'table', name: 'Таблица значений функции', tbl: 1 },
        { id: 'test', name: 'Тест с вариантами ответа', text: '1. Вопрос: …\nA) …     B) …     C) …     D) …\n\n2. Вопрос: …\nA) …     B) …     C) …     D) …' },
        { id: 'f-quad', name: 'Квадратное уравнение', text: '$ax^2+bx+c=0$\n$D=b^2-4ac$\n$x_{1,2}=\\dfrac{-b\\pm\\sqrt{D}}{2a}$' },
        { id: 'f-vieta', name: 'Теорема Виета', text: '$x_1+x_2=-\\dfrac{b}{a}$\n$x_1\\cdot x_2=\\dfrac{c}{a}$' },
        { id: 'f-mult', name: 'Формулы сокращённого умножения', text: '$(a+b)^2=a^2+2ab+b^2$\n$(a-b)^2=a^2-2ab+b^2$\n$a^2-b^2=(a-b)(a+b)$\n$a^3\\pm b^3=(a\\pm b)(a^2\\mp ab+b^2)$' },
        { id: 'f-pyth', name: 'Теорема Пифагора', text: '$c^2=a^2+b^2$' },
        { id: 'f-sin', name: 'Теорема синусов', text: '$\\dfrac{a}{\\sin\\alpha}=\\dfrac{b}{\\sin\\beta}=\\dfrac{c}{\\sin\\gamma}=2R$' },
        { id: 'f-cos', name: 'Теорема косинусов', text: '$c^2=a^2+b^2-2ab\\cos\\gamma$' },
        { id: 'f-trig', name: 'Тригонометрические тождества', text: '$\\sin^2\\alpha+\\cos^2\\alpha=1$\n$\\operatorname{tg}\\alpha=\\dfrac{\\sin\\alpha}{\\cos\\alpha}$\n$\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha$' },
        { id: 'f-area', name: 'Площади фигур', text: 'Треугольник: $S=\\dfrac{1}{2}ah$\nКруг: $S=\\pi r^2$\nТрапеция: $S=\\dfrac{a+b}{2}h$' },
        { id: 'f-vol', name: 'Объёмы тел', text: 'Призма: $V=S h$\nПирамида: $V=\\dfrac{1}{3}S h$\nШар: $V=\\dfrac{4}{3}\\pi R^3$' },
        { id: 'f-log', name: 'Свойства логарифмов', text: '$\\log_a(bc)=\\log_a b+\\log_a c$\n$\\log_a b^n=n\\log_a b$\n$\\log_a b=\\dfrac{\\log_c b}{\\log_c a}$' },
        { id: 'f-der', name: 'Таблица производных', text: '$(x^n)\'=nx^{n-1}$\n$(\\sin x)\'=\\cos x$\n$(e^x)\'=e^x$\n$(\\ln x)\'=\\dfrac{1}{x}$' },
    ]);
    // заготовки из точек и отрезков (всё потом правится как обычная геометрия)
    function presetItems(id, cx, cy, k) {
        const ink = color;
        // Подписи вынесены за окружность и остаются прикреплёнными к точкам.
        const labeled = (x,y,text,nx=0,ny=-1) => {
            const point = { id:rid(12), t:'point', x:R2(x), y:R2(y), c:ink, w:2*k };
            const s = 17*k, {w,h} = layoutText({text,s});
            const dx = nx*(w/2+8*k)-w/2, dy = ny*(h/2+8*k)-h/2;
            return [point,{ t:'text', text,s,c:ink,w:0,x:point.x+dx,y:point.y+dy,
                dep:{k:'caption',r:[point.id],dx,dy} }];
        };
        const T = (x, y, text) => ({ t: 'text', x: R2(x), y: R2(y), s: 18 * k, c: ink, w: 0, text });
        if (id === 'ucirc') {
            const R = 150 * k, e = 45 * k, out = [
                { t: 'arrow', c: ink, w: 2*k, x1: R2(cx - R - e), y1: cy, x2: R2(cx + R + e), y2: cy },
                { t: 'arrow', c: ink, w: 2*k, x1: cx, y1: R2(cy + R + e), x2: cx, y2: R2(cy - R - e) },
                { t: 'circle', c: ink, w: 2.5*k, nc: 1, x1: cx, y1: cy, x2: R2(cx + R), y2: cy },
                ...labeled(cx,cy,'O',1,-1), T(cx + R + e - 4 * k, cy + 6 * k, 'x'), T(cx + 8 * k, cy - R - e - 4 * k, 'y')];
            const names = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6' };
            for (const a in names) {
                const r = a * Math.PI / 180, u = Math.cos(r), v = -Math.sin(r);
                out.push(...labeled(cx+R*u, cy+R*v, names[a], a%180 === 90 ? 1 : u, a%180 === 0 ? -1 : v));
            }
            return out;
        }
        if (id === 'table') {
            // таблица x | y из отрезков и подписей — всё правится как обычные объекты
            const cw = 56 * k, rh = 36 * k, n = 8, x0 = cx - cw * (n + 1) / 2, y0 = cy - rh, out = [];
            for (let r = 0; r <= 2; r++) out.push({ t: 'line', c: ink, w: 2*k, x1: R2(x0), y1: R2(y0 + r * rh), x2: R2(x0 + cw * (n + 1)), y2: R2(y0 + r * rh) });
            for (let q = 0; q <= n + 1; q++) out.push({ t: 'line', c: ink, w: (q === 1 ? 2.5 : 2)*k, x1: R2(x0 + q * cw), y1: R2(y0), x2: R2(x0 + q * cw), y2: R2(y0 + 2 * rh) });
            out.push(T(x0 + cw * .38, y0 + rh * .2, 'x'), T(x0 + cw * .38, y0 + rh * 1.2, 'y'));
            for (let q = 0; q < n; q++) out.push(T(x0 + cw * (q + 1.3), y0 + rh * .2, String(q - 3).replace('-', '−')));
            return out;
        }
        if (id === 'nline') {
            const st = 44 * k, out = [{ t: 'arrow', c: ink, w: 2*k, x1: R2(cx - 6 * st), y1: cy, x2: R2(cx + 6 * st), y2: cy }, T(cx + 6 * st - 6 * k, cy + 8 * k, 'x')];
            for (let i = -5; i <= 5; i++) out.push(...labeled(cx + i * st, cy, String(i).replace('-', '−')));
            return out;
        }
        return null;
    }
    function insertPreset(pr) {
        const dimensions = { nline:[554, 84], ucirc:[432, 432], table:[504, 72] }[pr.id];
        if (dimensions) {
            const dock = getComputedStyle($('bdDock')).flexDirection === 'row';
            const left = dock ? 0 : 60, bottom = dock ? 110 : 58;
            const c = toWorld((W+left)/2,(H-bottom)/2);
            const scale = Math.max(.1, Math.min(1, (W-left-48)/dimensions[0], (H-bottom-48)/dimensions[1]));
            const group = pr.tbl ? { gr:rid(8) } : {};
            const list = presetItems(pr.id, R2(c.x), R2(c.y), scale / view.k)
                .map((x,i) => ({...x, ...group, id:x.id || rid(12), z:newZ()+i*1e-3}));
            if (commit({ add:list }) === false) return;
            setTool('select'); sel = list.map(x => x.id); render();
            return;
        }
        if (pr.text) {
            const c = toWorld(W / 2, H / 2), s = 22 / view.k;
            const it = { id: rid(12), z: newZ(), t: 'text', x: c.x, y: c.y, s, c: color, w: 0, text: pr.text };
            const L = layoutText(it);
            it.x -= L.w / 2; it.y -= L.h / 2;
            if (commit({ add: [it] }) === false) return;
            setTool('select'); sel = [it.id]; render();
            if (hasMath(pr.text)) loadMathJax().then(() => { layoutCache.clear(); render(); }, () => {});
            return;
        }
        insertShape(pr);
    }
    function shapeIcon(sh) {
        if (sh.v) {
            const pts = []; for (let i = 0; i < sh.v.length; i += 2) pts.push((4 + sh.v[i] * 32).toFixed(1) + ',' + (4 + sh.v[i + 1] * 32).toFixed(1));
            return `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><polygon points="${pts.join(' ')}"/></svg>`;
        }
        if (sh.tbl) return '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="12" width="34" height="16"/><path d="M3 20h34M10 12v16M17 12v16M24 12v16M31 12v16"/></svg>';
        if (sh.text) return '<svg viewBox="0 0 40 40"><text x="20" y="27" text-anchor="middle" font-size="20" font-style="italic" fill="currentColor" font-family="serif">ƒ</text></svg>';
        if (sh.plot) return '<svg viewBox="0 0 40 40"><path d="M3 20h34M20 37V3" stroke="currentColor" fill="none" stroke-width="2"/><path d="M5 34Q20-4 35 34" stroke="currentColor" fill="none" stroke-width="1.6" opacity=".6"/></svg>';
        const g = sh.g(), k = 36 / Math.max(g.bw, g.bh), ox = (40 - g.bw * k) / 2, oy = (40 - g.bh * k) / 2;
        let out = '';
        for (const ph of g.paths || []) {
            const pts = []; for (let i = 0; i < ph.d.length; i += 2) pts.push((ox + ph.d[i] * k).toFixed(1) + ',' + (oy + ph.d[i + 1] * k).toFixed(1));
            out += `<${ph.cl ? 'polygon' : 'polyline'} points="${pts.join(' ')}"${ph.dash ? ' stroke-dasharray="2 2"' : ''}/>`;
        }
        for (const e of g.els || []) {
            if (e.a0 === undefined) out += `<ellipse cx="${ox + e.cx * k}" cy="${oy + e.cy * k}" rx="${e.rx * k}" ry="${e.ry * k}"${e.dash ? ' stroke-dasharray="2 2"' : ''}/>`;
            else {
                const x0 = ox + (e.cx + e.rx * Math.cos(e.a0)) * k, y0 = oy + (e.cy + e.ry * Math.sin(e.a0)) * k;
                const x1 = ox + (e.cx + e.rx * Math.cos(e.a1)) * k, y1 = oy + (e.cy + e.ry * Math.sin(e.a1)) * k;
                out += `<path d="M${x0} ${y0}A${e.rx * k} ${e.ry * k} 0 0 1 ${x1} ${y1}"${e.dash ? ' stroke-dasharray="2 2"' : ''}/>`;
            }
        }
        return `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">${out}</svg>`;
    }
    // вставить объект-«коробку» в центр экрана и выделить
    // keep — не вписывать в экран (формула остаётся в своём размере на экране)
    function placeBox(it, keep) {
        const c = toWorld(W / 2, H / 2);
        const k = keep ? 1 / view.k : Math.min(1 / view.k, (W * .6) / view.k / it.w, (H * .6) / view.k / it.h);
        it.w *= k; it.h *= k;
        Object.assign(it, { id: rid(12), z: newZ(), x: c.x - it.w / 2, y: c.y - it.h / 2 });
        commit({ add: [it] });
        setTool('select'); sel = [it.id]; render();
    }
    function placePlot(pl, old) {
        const [x0, x1] = pl.xr, [y0, y1] = pl.yr;
        const previous = old && plotViewport(old);
        const unit = previous ? previous.unit : PLOT_UNIT;
        const center = toWorld(W/2, H/2);
        // На координатном фоне начало координат общее для всех функций.
        const origin = old ? { x: previous.x - old.xr[0]*unit, y: previous.y + old.yr[1]*unit } :
            bg === 'grid' ? { x: 0, y: 0 } : {
                x: Math.round((center.x - (x0+x1)*unit/2) / CELL) * CELL,
                y: Math.round((center.y + (y0+y1)*unit/2) / CELL) * CELL
            };
        const it = Object.assign(old ? clone(old) : { id: rid(12), z: newZ() }, pl, {
            x: origin.x + x0*unit, y: origin.y - y1*unit, w: (x1-x0)*unit, h: (y1-y0)*unit
        });
        if (!pl.pr) delete it.pr;
        if (old) { commit({ mod: [[clone(old), it]] }); render(); }
        else if (commit({ add: [it] }) !== false) {
            const a = toScreen(it.x, it.y), b = toScreen(it.x + it.w, it.y + it.h);
            if (a.x > W || a.y > H || b.x < 0 || b.y < 0) {
                userMovedView();
                view.x = it.x + it.w/2 - W/(2*view.k);
                view.y = it.y + it.h/2 - H/(2*view.k);
                saveView();
            }
            selectMade([it]);
        }
    }
    function insertShape(sh) {
        if (sh.plot) {
            placePlot({ t: 'plot', c: 'ink', xr: [-6, 6], yr: [-5, 5], fns: [] });
            return;
        }
        const g = sh.g();
        placeBox(Object.assign({ t: 'vec', c: color, lw: 2 + size * .25, w: g.bw * 1.4, h: g.bh * 1.4 }, g));
    }

    // ---- окно «Математика»: формула · график · фигуры
    const FN_COLORS = ['#3e8bff', '#e5484d', '#30a46c', '#9b6bff', '#f2a25c'];
    const M = { tab: 'f', tex: null, kb: null, fns: [], editing: null };
    function mathReady() { return window.MathField && window.MFKeyboard; }
    function buildMath() {
        if (M.tex || !mathReady()) return;
        M.tex = new MathField($('bdTexField'), { label: 'Формула', onChange: () => {} });
        M.kb = new MFKeyboard($('bdKb'), M.tex, { collapsed: !coarse, allowSystem: true, allowComplex: true, onEnter: () => mathOk() });
        $('bdTexField').addEventListener('focus', () => { M.kb.field = M.tex; });
        $('bdMathDlg').querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => mathTab(b.dataset.tab)));
        new ResizeObserver(plotPreview).observe($('bdPlotPrev'));
        $('bdFnAdd').onclick = () => { addFnRow(''); plotPreview(); };
        ['bdX0', 'bdX1', 'bdY0', 'bdY1'].forEach((id) => $(id).addEventListener('input', plotPreview));
        $('bdMathOk').onclick = mathOk;
        $('bdMathDlg').addEventListener('click', (e) => { if (e.target === $('bdMathDlg') || e.target.closest('[data-close]')) closeMath(); });
    }
    function addFnRow(expr) {
        if (M.fns.length >= FN_COLORS.length) return;
        const rowEl = document.createElement('div');
        rowEl.className = 'bd-fn';
        const col = FN_COLORS[M.fns.length];
        rowEl.innerHTML = `<i style="background:${col}"></i><span>y =</span><div class="bd-fn-f"></div><button class="bd-btn" title="Убрать" aria-label="Убрать функцию">×</button>`;
        $('bdFns').appendChild(rowEl);
        const f = new MathField(rowEl.querySelector('.bd-fn-f'), { label: 'Функция', onChange: plotPreview });
        if (expr) f.setExpr(expr);
        const ent = { f, col, el: rowEl };
        M.fns.push(ent);
        $('bdFnAdd').disabled = M.fns.length >= FN_COLORS.length;
        f.host.addEventListener('focus', () => { M.kb.field = f; });
        rowEl.querySelector('button').onclick = () => {
            M.fns.splice(M.fns.indexOf(ent), 1); rowEl.remove();
            $('bdFnAdd').disabled = false;
            M.fns.forEach((x, i) => { x.col = FN_COLORS[i]; x.el.querySelector('i').style.background = x.col; });
            if (M.kb.field === f) M.kb.field = M.fns[0] ? M.fns[0].f : M.tex;
            plotPreview();
        };
        M.kb.field = f;
        setTimeout(() => f.host.focus(), 0);
    }
    const fnLatex = (f) => { const l = f.latex().trim(); return /^(y|f\(x\))\s*=/.test(l) ? l : 'y=' + l; };
    const fnExpr = (f) => { const e = f.expr().trim(); const i = e.lastIndexOf('='); return (i >= 0 ? e.slice(i + 1) : e).trim(); };
    function readPlot() {
        const num = id => {
            const text = $(id).value.trim().replace(',', '.').replace('−','-');
            return text ? Number(text) : null;
        };
        const valid = ([a,b]) => a != null && b != null && b-a >= .001 && Math.max(Math.abs(a), Math.abs(b)) <= 1e6;
        const xr = [num('bdX0'),num('bdX1')], [x0,x1] = xr;
        let yr = [num('bdY0'),num('bdY1')];
        const fns = [];
        for (const {f,col} of M.fns) {
            const e = fnExpr(f);
            const invalid = !!f.expr().trim() && (!e || /[+*/^=−-]$/.test(e) || !compileFn(e));
            f.host.classList.toggle('mf-field-err',invalid);
            if (e && !invalid) fns.push({e, l:fnLatex(f), c:col});
        }
        const auto = yr.every(v => v == null);
        for (const axis of ['X','Y']) {
            const error = axis === 'X' ? !valid(xr) : !auto && !valid(yr);
            for (const n of [0,1]) $('bd'+axis+n).setAttribute('aria-invalid',String(error));
        }
        if (!valid(xr) || !auto && !valid(yr)) return null;
        // параметры (все буквы кроме x) — ползунки; значения при правке сохраняются
        const old = (M.editing && M.editing.pr) || {}, pr = {};
        for (const n of fnParams(fns)) pr[n] = old[n] || { v: 1, lo: -5, hi: 5 };
        const P = Object.keys(pr).length ? pr : null;
        if (auto) { curP = P ? plotVals({ pr: P }) : null; yr = autoY(fns, x0, x1); curP = null; }
        if (!valid(yr)) return null;
        return Object.assign({ t: 'plot', c: 'ink', xr: [x0, x1], yr, fns }, P ? { pr: P } : {});
    }
    function plotPreview() {
        if (M.tab !== 'g') return;
        const cv = $('bdPlotPrev'), r = {width:cv.clientWidth,height:cv.clientHeight}, d = (window.devicePixelRatio || 1)*uiZ;
        if (!r.width) return;
        cv.width = r.width * d; cv.height = r.height * d;
        const g = cv.getContext('2d');
        g.setTransform(d, 0, 0, d, 0, 0);
        const plot = readPlot();
        if (plot) drawPlot(g, Object.assign(plot, { x: 0, y: 0, w: r.width, h: r.height }));
    }
    function mathTab(t) {
        M.tab = t;
        $('bdMathDlg').querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
        $('bdMathDlg').querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== t; });
        $('bdKb').hidden = t === 's';
        $('bdMathOk').hidden = t === 's';
        if (t === 'f') { M.kb.field = M.tex; setTimeout(() => M.tex.host.focus(), 0); }
        if (t === 'g') { if (!M.fns.length) addFnRow(''); else M.kb.field = M.fns[0].f; setTimeout(plotPreview, 0); }
    }
    function openMath(tab, editing) {
        if (!mathReady()) { toast('Модуль формул не загрузился — обновите страницу'); return; }
        buildMath();
        if (tab === 'f') loadMathJax().catch(() => toast('Не удалось загрузить отрисовку формул — проверьте интернет'));
        M.editing = editing || null;
        M.tex.setExpr(editing && editing.t === 'tex' ? editing.expr || '' : '');
        if (!editing || editing.t === 'plot') {
            M.fns.splice(0).forEach((x) => x.el.remove());
            if (editing) {
                editing.fns.forEach((fn) => addFnRow(fn.e));
                $('bdX0').value = editing.xr[0]; $('bdX1').value = editing.xr[1];
                $('bdY0').value = editing.yr[0]; $('bdY1').value = editing.yr[1];
            } else { $('bdX0').value = -6; $('bdX1').value = 6; $('bdY0').value = ''; $('bdY1').value = ''; }
        }
        $('bdMathOk').textContent = editing ? 'Готово' : 'Вставить';
        $('bdMathDlg').hidden = false;
        $('bdMathTitle').textContent = tab === 'f' ? 'Формула' : 'График функции';
        mathTab(tab);
    }
    function closeMath() { $('bdMathDlg').hidden = true; M.editing = null; }
    async function mathOk() {
        const ed = M.editing;
        if (M.tab === 'f') {
            if (M.tex.isEmpty()) { M.tex.host.focus(); return; }
            const latex = M.tex.latex(), expr = M.tex.expr();
            try { await loadMathJax(); } catch (e) { toast('Не удалось загрузить отрисовку формул'); return; }
            const r = texSvg(latex), fs = ed ? ed.h / ed.hEx : 9 + size * 1.5;
            const it = { t: 'tex', c: ed ? ed.c : color, latex, expr, hEx: r.hEx, w: r.wEx * fs, h: r.hEx * fs };
            closeMath();
            if (ed) { const n = Object.assign(clone(ed), it); commit({ mod: [[clone(ed), n]] }); render(); }
            else placeBox(it, true);
            return;
        }
        if (M.tab === 'g') {
            const pl = readPlot();
            if (!pl) { toast('Проверьте границы графика'); return; }
            if (pl.fns.length < M.fns.filter(x => x.f.expr().trim()).length) { toast('Не получилось разобрать функцию — проверьте запись'); return; }
            closeMath();
            placePlot(pl, ed);
        }
    }
    // ================= ИНТЕРАКТИВНАЯ ГЕОМЕТРИЯ: ЗАВИСИМЫЕ ПОСТРОЕНИЯ =================
    // У объекта dep = { k, r: [id опорных объектов] } — его координаты всегда вычисляются из опорных:
    //   точки: mid (середина AB), foot (основание перпендикуляра из P на AB), bisd (точка биссектрисы
    //          угла V на стороне AB), int (пересечение прямых двух отрезков), cc (центр окружности по 3 точкам);
    //   отрезки: seg (между двумя точками), par (через P параллельно AB, длиной AB);
    //   углы: ang (дуга угла AVB); окружности: c3 (через три точки).
    // Двигаете опорную точку — построение перестраивается (и при перетаскивании, и после отмены).
    const PT = (id) => { const it = byId(id); return it && it.t === 'point' ? [it.x, it.y] : null; };
    const LN = (id) => { const it = byId(id); return it && (it.t === 'line' || it.t === 'arrow') ? [it.x1, it.y1, it.x2, it.y2] : null; };
    function lineX(a, b, c, d) {
        const r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], den = r[0] * q[1] - r[1] * q[0];
        if (Math.abs(den) < 1e-9) return null;
        const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den;
        return [a[0] + t * r[0], a[1] + t * r[1]];
    }
    function circum(a, b, c) {
        const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
        if (Math.abs(d) < 1e-9) return null;
        const s = (p) => p[0] * p[0] + p[1] * p[1];
        return [(s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d, (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d];
    }
    function depEval(it) {
        const d = it.dep; if (!d) return null;
        if (d.k === 'incircle' || d.k === 'incenter') {
            const poly = byId(d.r[0]);
            if (poly?.t !== 'poly' || poly.p.length !== 6) return null;
            const c = incircle(poly.p);
            return c && Object.assign(clone(it), d.k === 'incircle' ? c : {x:c.x1,y:c.y1});
        }
        const r = d.r.map((id) => PT(id) || LN(id));
        if (r.some((x) => !x)) return null;                   // опорный объект удалён — остаётся как есть
        const n = clone(it), R = (v) => Math.round(v * 100) / 100;
        const setP = (q) => { if (!q) return null; n.x = R(q[0]); n.y = R(q[1]); return n; };
        switch (d.k) {
            case 'caption': return setP([r[0][0] + d.dx, r[0][1] + d.dy]);
            case 'mid': return setP([(r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2]);
            case 'foot': {
                const [p, a, b] = r, dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l;
                return setP([a[0] + t * dx, a[1] + t * dy]);
            }
            case 'bisd': {
                const [a, v, b] = r, la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), t = la / (la + lb || 1);
                return setP([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
            }
            case 'int': return setP(lineX([r[0][0], r[0][1]], [r[0][2], r[0][3]], [r[1][0], r[1][1]], [r[1][2], r[1][3]]));
            case 'cc': return setP(circum(r[0], r[1], r[2]));
            case 'seg': n.x1 = r[0][0]; n.y1 = r[0][1]; n.x2 = r[1][0]; n.y2 = r[1][1]; return n;
            case 'par': n.x1 = r[0][0]; n.y1 = r[0][1]; n.x2 = R(r[0][0] + r[2][0] - r[1][0]); n.y2 = R(r[0][1] + r[2][1] - r[1][1]); return n;
            case 'ang': n.p = [r[0][0], r[0][1], r[1][0], r[1][1], r[2][0], r[2][1]]; return n;
            case 'c3': { const c = circum(r[0], r[1], r[2]); if (!c) return null; n.x1 = R(c[0]); n.y1 = R(c[1]); n.x2 = r[0][0]; n.y2 = r[0][1]; return n; }
        }
        return null;
    }
    // пересчитать всё, что зависит от changed (по цепочке); live — без записи (во время перетаскивания)
    function depsRun(changed, live, onChange) {
        const ch = new Set(changed);
        for (let pass = 0; pass < 8; pass++) {
            let any = false;
            for (const it of items) {
                if (!it.dep || !it.dep.r.some((id) => ch.has(id))) continue;
                const n = depEval(it);
                if (!n || JSON.stringify(n) === JSON.stringify(it)) continue;
                onChange(it, n);
                setLive(n);
                if (!ch.has(it.id)) { ch.add(it.id); any = true; }
            }
            if (!any) break;
        }
    }
    function depsAfter(op) {
        if (!items.some((i) => i.dep)) return [];
        const ids = [].concat((op.add || []).map((i) => i.id), (op.mod || []).map((p) => p[1].id));
        const before = new Map();
        depsRun(ids, false, (it, n) => { if (!before.has(it.id)) before.set(it.id, clone(it)); });
        return [...before.entries()].map(([id, b]) => [b, clone(byId(id))]);
    }

    // ---- инструмент «Построения»: выбор опорных точек/отрезков по шагам
    const CONS = {
        mid: { name: 'Середина отрезка', slots: ['P', 'P'], hint: ['первый конец отрезка', 'второй конец'] },
        alt: { name: 'Высота (перпендикуляр из точки)', slots: ['P', 'P', 'P'], hint: ['точку, из которой опускаем перпендикуляр', 'первую точку прямой', 'вторую точку прямой'] },
        med: { name: 'Медиана', slots: ['P', 'P', 'P'], hint: ['вершину', 'первый конец противоположной стороны', 'второй конец'] },
        bis: { name: 'Биссектриса угла', slots: ['P', 'P', 'P'], hint: ['точку на первой стороне угла', 'вершину угла', 'точку на второй стороне'] },
        par: { name: 'Параллельная прямая', slots: ['P', 'P', 'P'], hint: ['точку, через которую проводим', 'первую точку прямой', 'вторую точку прямой'] },
        int: { name: 'Точка пересечения', slots: ['L', 'L'], hint: ['первый отрезок', 'второй отрезок'] },
        c3: { name: 'Окружность через 3 точки', slots: ['P', 'P', 'P'], hint: ['первую точку', 'вторую точку', 'третью точку'] },
    };
    let consKind = 'mid', consPick = [];
    // иконки построений: тонкие линии — опорные фигуры, акцент — то, что строится
    const CONS_ICONS = {
        mid: '<path d="M5 30h30"/><circle cx="5" cy="30" r="2" fill="currentColor"/><circle cx="35" cy="30" r="2" fill="currentColor"/><circle cx="20" cy="30" r="3" class="a"/><path d="M12 26v8M28 26v8" class="a"/>',
        alt: '<path d="M4 33h32L14 7z"/><path d="M14 7v26" class="a" stroke-dasharray="3 2"/><path d="M14 28h5v5" class="a"/><circle cx="14" cy="33" r="2.4" class="a"/>',
        med: '<path d="M4 33h32L14 7z"/><path d="M14 7l6 26" class="a"/><circle cx="20" cy="33" r="2.4" class="a"/><path d="M11 30v6M29 30v6" class="a"/>',
        bis: '<path d="M6 32h30M6 32 26 6"/><path d="M6 32l30-12" class="a"/><path d="M14 32a8 8 0 0 0-.5-3.5M13 29a8 8 0 0 0-2-4" class="a"/>',
        par: '<path d="M4 30 30 12"/><path d="M10 34 36 16" class="a"/><circle cx="20" cy="27" r="2.2" fill="currentColor"/><path d="M15 19l2 2M24 13l2 2"/>',
        int: '<path d="M4 8l32 26M4 32 36 10"/><circle cx="20" cy="21" r="3" class="a"/>',
        c3: '<circle cx="20" cy="20" r="13" class="a"/><circle cx="9" cy="13" r="2.2" fill="currentColor"/><circle cx="32" cy="16" r="2.2" fill="currentColor"/><circle cx="20" cy="33" r="2.2" fill="currentColor"/><circle cx="20" cy="20" r="1.4" fill="currentColor"/>',
    };
    const consIcon = (k) => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="bd-cons-ic">${CONS_ICONS[k]}</svg>`;
    function consHint() { const c = CONS[consKind]; toast(c.name + ': выберите ' + c.hint[consPick.length]); }
    function consClick(w) {
        // Опорную точку могли отменить между двумя щелчками.
        consPick = consPick.filter(id => byId(id) && inView(byId(id)));
        const c = CONS[consKind], slot = c.slots[consPick.length], r = 16 / view.k;
        let id = null;
        if (slot === 'P') {
            const pt = [...items].reverse().find((it) => it.t === 'point' && inView(it) && Math.hypot(it.x - w.x, it.y - w.y) < r);
            if (pt) id = pt.id;
            else {   // точки нет — ставим новую там, где щёлкнули
                const q = snap(w), it = { id: rid(12), z: newZ(), t: 'point', x: R2(q.x), y: R2(q.y), c: color, w: size };
                if (commit({ add: [it] }) === false) return;
                id = it.id;
            }
        } else {
            const ln = [...items].reverse().find((it) => (it.t === 'line' || it.t === 'arrow') && hit(it, w.x, w.y, 8 / view.k));
            if (!ln) { toast('Щёлкните по отрезку'); return; }
            id = ln.id;
        }
        if (consPick.includes(id)) return;
        consPick.push(id);
        render();
        if (consPick.length < c.slots.length) { consHint(); return; }
        const r0 = consPick.slice(); consPick = [];
        const base = { c: color, w: size };
        const pt = (k, refs) => Object.assign({ id: rid(12), z: newZ(), t: 'point', x: 0, y: 0, c: color, w: size, dep: { k, r: refs } });
        const seg = (a, b, extra) => Object.assign({ id: rid(12), z: newZ(), t: 'line', x1: 0, y1: 0, x2: 0, y2: 0, dep: { k: 'seg', r: [a, b] } }, base, styleFor('line'), extra || {});
        let made = [];
        if (consKind === 'mid') made = [pt('mid', r0)];
        else if (consKind === 'alt') { const H = pt('foot', r0); made = [H, seg(r0[0], H.id), Object.assign({ id: rid(12), z: newZ(), t: 'angle', arc: 1, nl: 1, c: color, w: Math.max(1, size * .6), p: [0, 0, 0, 0, 0, 0], dep: { k: 'ang', r: [r0[0], H.id, r0[2]] } })]; }
        else if (consKind === 'med') { const M = pt('mid', [r0[1], r0[2]]); made = [M, seg(r0[0], M.id)]; }
        else if (consKind === 'bis') { const D = pt('bisd', r0); made = [D, seg(r0[1], D.id)]; }
        else if (consKind === 'par') made = [Object.assign({ id: rid(12), z: newZ(), t: 'line', x1: 0, y1: 0, x2: 0, y2: 0, ex1: true, ex2: true, dep: { k: 'par', r: r0 } }, base, styleFor('line'))];
        else if (consKind === 'int') made = [pt('int', r0)];
        else if (consKind === 'c3') { const O = pt('cc', r0); made = [Object.assign({ id: rid(12), z: newZ(), t: 'circle', nc: 1, x1: 0, y1: 0, x2: 0, y2: 0, dep: { k: 'c3', r: r0 } }, base, styleFor('circle')), O]; }
        // Точки вычисляются до зависимых от них отрезков. При вырождении
        // не сохраняем заготовки с нулевыми координатами в начале отсчёта.
        const tmp = items;
        items = items.slice();
        try {
            for (let i=0; i<made.length; i++) {
                const n = depEval(made[i]);
                if (!n) {
                    consPick = r0.slice(0,-1);
                    toast(consKind === 'int' ? 'Нет единственной точки пересечения. Выберите другой отрезок.'
                        : 'Через эти точки не провести окружность. Выберите другую третью точку.');
                    return;
                }
                made[i] = n;
                items.push(n);
            }
        } finally { items = tmp; }
        if (commit({ add: made }) !== false) selectMade(made);
    }
    function drawConsPick() {
        if (tool !== 'cons' || !consPick.length) return;
        const acc = css('--accent') || '#f2a25c';
        ctx.save(); ctx.strokeStyle = acc; ctx.lineWidth = 2.5;
        for (const id of consPick) {
            const it = byId(id); if (!it) continue;
            ctx.beginPath();
            if (it.t === 'point') { const s = toScreen(it.x, it.y); ctx.arc(s.x, s.y, 10, 0, Math.PI * 2); }
            else { const a = toScreen(it.x1, it.y1), b = toScreen(it.x2, it.y2); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.globalAlpha = .5; ctx.lineWidth = 8; }
            ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 2.5;
        }
        ctx.restore();
    }

    // ---- измерения на лету (настройки доски → «Измерения»): длины, углы, площади, радиусы.
    // Единица — деление координатной сетки (2 клетки).
    const UNIT = 50;
    const fmtM = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
    // При переключении размеры считаются один раз. В следующих кадрах
    // двигаются только подписи, затем они снова попадают в кэш доски.
    let measured, measureMotion;
    function measureLevel(now) {
        const {from,to,start,duration} = measureMotion;
        const t = Math.min(1, Math.max(0, (now-start)/duration));
        return t === 1 ? to : from + (to-from)*t;
    }
    function drawMeasureTags(c, tags, level) {
        c.save(); c.setTransform(dpr,0,0,dpr,0,0);
        c.font = '600 12px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.setLineDash([]); c.lineWidth = 1; c.strokeStyle = tags.border;
        for (const {cx,cy,w,t} of tags.used) {
            const p = Math.min(1, level*1.22 - .22*(cx/W + cy/H)/2);
            if (p <= 0) continue;
            c.save();
            if (p < 1) {
                const ease = 1 - (1-p)**3;
                const scale = .68 + .32*ease + .08*Math.sin(p*Math.PI);
                c.globalAlpha = Math.min(1, p*1.9);
                c.translate(cx,cy + 8*(1-ease)); c.scale(scale,scale);
            } else c.translate(cx,cy);
            c.fillStyle = tags.fill;
            c.beginPath(); c.roundRect(-w/2,-10.5,w,21,7); c.fill(); c.stroke();
            c.fillStyle = tags.ink; c.fillText(t,0,.5);
            c.restore();
        }
        c.restore();
    }
    function sceneMeasures(c, scene) {
        const on = !!bcfg.ms;
        if (!motionEnabled()) measureMotion = null;
        else if (measured !== undefined && on !== measured) {
            const start = performance.now(), to = Number(on);
            const from = measureMotion ? measureLevel(start) : Number(measured);
            measureMotion = { from,to,start,duration:Math.max(1, Math.abs(to-from)*(on ? 345 : 240)) };
        }
        measured = on;
        if (!on && !measureMotion) return;
        const tags = { used:[], fill:css('--bd-surface') || '#fff', border:css('--border-strong'), ink:css('--accent') };
        for (const it of scene) drawMeasures(c,it,tags);
        if (!tags.used.length) { measureMotion = null; return; }
        if (measureMotion) measureMotion.tags = tags;
        else drawMeasureTags(c,tags,1);
    }
    function movingMeasures() {
        const level = motionEnabled() ? measureLevel(performance.now()) : measureMotion.to;
        if (level > 0) drawMeasureTags(ctx,measureMotion.tags,level);
        if (level !== measureMotion.to) return renderFast();
        // Фон и объекты уже готовы. Впекаем финальный кадр подписей без
        // повторного прохода по всем объектам, в том числе по фотографиям.
        if (measured) drawMeasureTags(cacheCtx,measureMotion.tags,1);
        measureMotion = null;
    }
    function drawMeasures(c, it, tags) {
        if (!['line','arrow','circle','poly','solid'].includes(it.t)) return;
        c.save(); c.setLineDash([]); c.globalCompositeOperation = 'source-over';
        c.setTransform(dpr,0,0,dpr,0,0);
        c.font = '600 12px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
        // Отступ учитывает и толщину самого штриха, и проекцию всей таблички
        // на нормаль к наклонному отрезку. Измерения остаются горизонтальными.
        const tag = (t, x, y, nx=0, ny=0) => {
            const p = toScreen(x,y), w = Math.ceil(c.measureText(t).width)+14, h = 21;
            const gap = (Math.abs(nx)*w+Math.abs(ny)*h+((it.t==='solid'?it.lw:it.w) || 1)*view.k)/2 + 7;
            for (const offset of nx || ny ? [gap,gap+14,-gap] : [0]) {
                const cx = Math.round(p.x+nx*offset)+.5, cy = Math.round(p.y+ny*offset)+.5;
                const left = cx-w/2, top = cy-h/2;
                if (left<2 || top<2 || left+w>W-2 || top+h>H-2) continue;
                if (tags.used.some(b => Math.abs(b.cx-cx)<(b.w+w)/2+4 && Math.abs(b.cy-cy)<h+4)) continue;
                tags.used.push({cx,cy,w,t});
                break;
            }
        };
        const segTag = (x1,y1,x2,y2,side,value) => {
            const L = Math.hypot(x2-x1,y2-y1);
            if (L*view.k < 20) return;
            tag(fmtM(value ?? L/UNIT),(x1+x2)/2,(y1+y2)/2,-(y2-y1)*side/L,(x2-x1)*side/L);
        };
        if (it.t === 'line' || it.t === 'arrow') segTag(it.x1, it.y1, it.x2, it.y2, -1);
        else if (it.t === 'circle') { const r = Math.hypot(it.x2 - it.x1, it.y2 - it.y1); tag('r = ' + fmtM(r / UNIT), it.x1,it.y1+r,0,1); }
        else if (it.t === 'solid') {
            const {m,P,front}=solidProj(it), scale=it.scale3||1, axes=[it.sx,it.sy,it.sz], unit=it.exact3?1:UNIT;
            const f=frameOf(it);
            const projected=i=>{
                const p={x:it.cx+P[i][0]*scale,y:it.cy-P[i][1]*scale};
                return it.rot?rotPt(p.x,p.y,f.cx,f.cy,it.rot):p;
            };
            const length=(a,b)=>Math.hypot(...m.v[a].map((v,i)=>(v-m.v[b][i])*axes[i]))/unit;
            const round=['cyl','cone','sph'].includes(it.kind);
            if(round){
                const values=solidParameters(it);
                tag('r = '+fmtM(values[0]/unit),f.cx,f.cy+f.h*.25,0,1);
                if(it.kind!=='sph')tag('h = '+fmtM(values[1]/unit),f.cx+f.w/2,f.cy,1,0);
            }else{
                // Надписи сначала на видимых рёбрах; при коллизии подпись
                // пропускается, как у обычных плоских измерений.
                const edges=m.edges.filter(e=>e.hard)
                    .sort((a,b)=>Number(b.f.some(i=>front[i]))-Number(a.f.some(i=>front[i])));
                for(const e of edges){
                    const a=projected(e.a),b=projected(e.b);
                    const dx=b.x-a.x,dy=b.y-a.y,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
                    const side=((mx-f.cx)*-dy+(my-f.cy)*dx)>0?1:-1;
                    segTag(a.x,a.y,b.x,b.y,side,length(e.a,e.b));
                }
            }
        }
        else if (it.t === 'poly') {
            const p = it.p, n = p.length / 2;
            let cx = 0, cy = 0, A = 0;
            for (let i = 0; i < n; i++) { const j = (i + 1) % n; cx += p[2 * i]; cy += p[2 * i + 1]; A += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]; }
            cx /= n; cy /= n;
            for (let i = 0; i < n; i++) {
                const j = (i + 1) % n; if (!j && !it.cl) continue;
                const mx = (p[2 * i] + p[2 * j]) / 2, my = (p[2 * i + 1] + p[2 * j + 1]) / 2, sd = ((mx - cx) * -(p[2 * j + 1] - p[2 * i + 1]) + (my - cy) * (p[2 * j] - p[2 * i])) > 0 ? 1 : -1;
                segTag(p[2 * i], p[2 * i + 1], p[2 * j], p[2 * j + 1], sd);
            }
            if (it.cl && n >= 3) {
                tag('S = ' + fmtM(Math.abs(A) / 2 / UNIT / UNIT), cx, cy);
                for (let i = 0; i < n; i++) {   // углы многоугольника
                    const j = (i + n - 1) % n, k = (i + 1) % n;
                    const a1 = Math.atan2(p[2 * j + 1] - p[2 * i + 1], p[2 * j] - p[2 * i]), a2 = Math.atan2(p[2 * k + 1] - p[2 * i + 1], p[2 * k] - p[2 * i]);
                    let d = Math.abs(a2 - a1); if (d > Math.PI) d = 2 * Math.PI - d;
                    // На биссектрисе отступ до каждой стороны одинаков. Учитываем
                    // проекцию горизонтальной плашки на обе нормали.
                    const dx = Math.cos(a1)+Math.cos(a2), dy = Math.sin(a1)+Math.sin(a2);
                    const l = Math.hypot(dx,dy), label = fmtM(d*180/Math.PI)+'°';
                    const w = Math.ceil(c.measureText(label).width)+14;
                    const reach = a => (Math.abs(Math.sin(a))*w+Math.abs(Math.cos(a))*21)/2;
                    const margin = (Math.max(reach(a1),reach(a2))+5+(it.w || 1)*view.k/2)/Math.sin(d/2);
                    if (l > .001 && margin+8 < Math.hypot(cx-p[2*i],cy-p[2*i+1])*view.k)
                        tag(label,p[2*i]+dx/l*margin/view.k,p[2*i+1]+dy/l*margin/view.k);
                }
            }
        }
        c.restore();
    }

    // ================= ЛАСТИК / ПОПАДАНИЕ =================
    function distSeg(px, py, ax, ay, bx, by) {
        const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
        let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - ax - t * dx, py - ay - t * dy);
    }
    // inside — считать попаданием и внутренность замкнутой фигуры (для выделения, не для ластика)
    function hit(it, x, y, r, inside, sweep) {
        if (!inView(it)) return false;                  // другой лист или скрытое решение
        if (it.lk && !hitLocked) return false;           // закреплённое — не выделяется и не стирается
        if (it.rot && ROT[it.t]) { const f = frameOf(it), q = rotPt(x, y, f.cx, f.cy, -it.rot); x = q.x; y = q.y; }
        if (inside && it.t === 'poly' && it.cl && pointInPoly(it.p, x, y)) return true;
        if (inside && (it.t === 'rect' || it.t === 'ellipse' || it.t === 'circle')) {
            const b = lbounds(it);
            if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return true;
        }
        if (it.t === 'pen' && it.pr) r += it.w * .3;
        const tol = r + (BOX[it.t] ? 0 : it.w / 2);
        if (it.t === 'point') return Math.hypot(x - it.x, y - it.y) < tol + 6;
        if (it.t === 'circle') return Math.abs(Math.hypot(x - it.x1, y - it.y1) - Math.hypot(it.x2 - it.x1, it.y2 - it.y1)) < tol;
        if (it.t === 'arc') {
            const r = Math.hypot(it.x2 - it.x1, it.y2 - it.y1);
            if (Math.abs(Math.hypot(x - it.x1, y - it.y1) - r) >= tol) return false;
            const a0=Math.atan2(it.y2-it.y1,it.x2-it.x1), a1=a0+it.sw;
            const d=(Math.atan2(y-it.y1,x-it.x1)-a0)*Math.sign(it.sw);
            return (d+2*Math.PI)%(2*Math.PI)<=Math.abs(it.sw) ||
                Math.hypot(x-it.x2,y-it.y2)<tol ||
                Math.hypot(x-it.x1-r*Math.cos(a1),y-it.y1-r*Math.sin(a1))<tol;
        }
        if (it.t === 'angle' && it.arc) return Math.hypot(x - it.p[2], y - it.p[3]) < 22 + it.w * 2 + 10 + (it.mk || 0) * 5 + r;
        if (it.t === 'poly' || it.t === 'angle') {
            const p = it.p, n = p.length;
            for (let i = 0; i < n - 2; i += 2) if (distSeg(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]) < tol) return true;
            return !!it.cl && distSeg(x, y, p[n - 2], p[n - 1], p[0], p[1]) < tol;
        }
        if (it.t === 'pen' || it.t === 'marker') {
            if (!strokeOnScreen(it,x,y,x,y,tol)) return false;
            const p = it.p;
            if (p.length === 2) return Math.hypot(x - p[0], y - p[1]) < tol;
            for (let i = 0; i < p.length - 2; i += 2) if (distSeg(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]) < tol) return true;
            return false;
        }
        if (it.t === 'line' || it.t === 'arrow') return distSeg(x, y, it.x1, it.y1, it.x2, it.y2) < tol;
        if (it.t === 'rect') {
            const { x1, y1, x2, y2 } = it;
            return [[x1, y1, x2, y1], [x2, y1, x2, y2], [x2, y2, x1, y2], [x1, y2, x1, y1]]
                .some((s) => distSeg(x, y, ...s) < tol);
        }
        if (it.t === 'ellipse') {
            const cx = (it.x1 + it.x2) / 2, cy = (it.y1 + it.y2) / 2;
            const rx = Math.abs(it.x2 - it.x1) / 2 || 1e-6, ry = Math.abs(it.y2 - it.y1) / 2 || 1e-6;
            const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
            return Math.abs(d - 1) * Math.min(rx, ry) < tol;
        }
        if (it.t === 'img' && it.raster && /^data:image\/(png|webp);base64,/.test(it.src)) {
            if (sweep) return rasterSweep(it, x, y, r, sweep);
            if (x < it.x || y < it.y || x >= it.x + it.w || y >= it.y + it.h) return false;
            const im = getImg(it);
            if (!im.naturalWidth) return false;
            const px = Math.floor((x - it.x) / it.w * im.naturalWidth);
            const py = Math.floor((y - it.y) / it.h * im.naturalHeight);
            // Сквозь прозрачный вырез можно выбрать объекты нижнего слоя.
            pixelProbe.clearRect(0, 0, 1, 1);
            pixelProbe.drawImage(im, px, py, 1, 1, 0, 0, 1, 1);
            return pixelProbe.getImageData(0, 0, 1, 1).data[3] > 0;
        }
        if (it.t === 'text' || BOX[it.t]) {
            // Курсор уже переведён в систему координат объекта.
            const b = lbounds(it);
            const h = it.t === 'curtain' && it.fold ? Math.min(b.h,26/view.k) : b.h;
            return x > b.x - r && x < b.x + b.w + r && y > b.y - r && y < b.y + h + r;
        }
        return false;
    }
    // Частичное выделение. Рисуем каждый объект отдельно, чтобы не вырезать
    // фон, сетку, закреплённые объекты и пустые участки между штрихами.
    const pixelProbe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    pixelProbe.canvas.width = pixelProbe.canvas.height = 1;
    // Проверяем всю полосу под круглым ластиком, включая путь между
    // событиями. Разворачиваем её вдоль оси X, чтобы считывать только узкую
    // часть растра даже при быстром диагональном движении.
    const sweepProbe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    function rasterSweep(it, x, y, radius, sweep) {
        const a = it.rot ? rotPt(sweep.x, sweep.y, it.x+it.w/2, it.y+it.h/2, -it.rot) : sweep;
        if (Math.max(a.x,x)+radius < it.x || Math.min(a.x,x)-radius >= it.x+it.w ||
            Math.max(a.y,y)+radius < it.y || Math.min(a.y,y)-radius >= it.y+it.h) return false;
        const im = getImg(it);
        if (!im.naturalWidth || !(it.w > 0 && it.h > 0)) return false;
        const d = Math.hypot(x-a.x,y-a.y), ux = d ? (x-a.x)/d : 1, uy = d ? (y-a.y)/d : 0;
        const k = Math.min(120/radius, 4094/(d+2*radius),
            2*Math.max(im.naturalWidth/it.w, im.naturalHeight/it.h));
        const r = Math.ceil(radius*k), n = Math.ceil(d*k);
        const w = n+2*r+1, h = 2*r+1, g = sweepProbe;
        if (g.canvas.width < w) g.canvas.width = w;
        if (g.canvas.height < h) g.canvas.height = h;
        g.resetTransform(); g.clearRect(0,0,w,h);
        g.imageSmoothingEnabled = false;
        g.setTransform(k*ux, -k*uy, k*uy, k*ux, r+.5, r+.5);
        g.drawImage(im, it.x-a.x, it.y-a.y, it.w, it.h);
        const pixels = g.getImageData(0,0,w,h).data;
        // Касание внешней границей выреза не должно удалять остаток рисунка.
        let first = Infinity;
        for (let j=-r+1; j<r; j++) {
            const span = (radius*k)**2 - j*j;
            if (span <= 0) continue;
            const margin = Math.ceil(Math.sqrt(span)) - 1;
            const base = (j+r)*w + r;
            for (let i=-margin; i<=n+margin && i-margin<first; i++) {
                if (!pixels[4*(base+i)+3]) continue;
                first = i-margin;
                if (first <= 0) { sweep.t = 0; return true; }
                break;
            }
        }
        if (!Number.isFinite(first)) return false;
        sweep.t = Math.min(sweep.t,first/n);
        return true;
    }
    function rasterLayer(it, b, k, previous) {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(b.w * k); cv.height = Math.ceil(b.h * k);
        const g = cv.getContext('2d', { willReadFrequently: true });
        g.setTransform(k, 0, 0, k, -b.x * k, -b.y * k);
        drawItem(g, it);
        g.resetTransform();
        if (it.c === 'contrast') {
            // Сохраняем видимый цвет пера, но не содержимое под ним.
            const bgLayer = document.createElement('canvas');
            bgLayer.width = cv.width; bgLayer.height = cv.height;
            const base = bgLayer.getContext('2d');
            base.fillStyle = boardFill(); base.fillRect(0, 0, cv.width, cv.height);
            drawBg(base, cv.width, cv.height, { x: b.x, y: b.y, k });
            base.setTransform(k, 0, 0, k, -b.x * k, -b.y * k);
            const under = previous.filter(obj => {
                if (obj.c === 'contrast') return false;
                if (obj.ex1 || obj.ex2) return true;
                const r = bounds(obj);
                return r.x < b.x + b.w && r.y < b.y + b.h && r.x + r.w > b.x && r.y + r.h > b.y;
            });
            drawList(base, under);
            const mask = document.createElement('canvas');
            mask.width = cv.width; mask.height = cv.height;
            mask.getContext('2d').drawImage(cv, 0, 0);
            g.clearRect(0, 0, cv.width, cv.height);
            drawContrastLayer(g, mask, { x: 0, y: 0, w: cv.width, h: cv.height }, false, bgLayer);
        }
        return g;
    }
    function rasterPart(cv, b, k, x, y, w, h) {
        const part = document.createElement('canvas');
        part.width = w; part.height = h;
        part.getContext('2d').drawImage(cv, x, y, w, h, 0, 0, w, h);
        let src = part.toDataURL();
        // Лимит документа учитывает всю строку base64. WebP сохраняет прозрачность.
        for (const q of [.95, .82, .7, .55]) {
            if (src.length <= IMG_MAX_BYTES) break;
            src = part.toDataURL('image/webp', q);
        }
        if (src === 'data:,' || src.length > IMG_MAX_BYTES) throw new Error('Слишком большой фрагмент для сохранения');
        return { t: 'img', raster: true, src, x: b.x + x / k, y: b.y + y / k, w: w / k, h: h / k };
    }
    function strokeBrush(g, brush) {
        g.lineWidth = brush.radius * 2;
        g.lineCap = g.lineJoin = 'round';
        g.stroke(brush.path);
    }
    function erasePixels(g, brush, b, k, x, y, w, h) {
        const before = g.getImageData(x, y, w, h).data;
        g.save();
        g.setTransform(k, 0, 0, k, -b.x*k, -b.y*k);
        g.globalCompositeOperation = 'destination-out';
        strokeBrush(g, brush);
        g.restore();
        const after = g.getImageData(x, y, w, h).data;
        for (let i=3; i<after.length; i+=4) if (after[i] !== before[i]) return true;
        return false;
    }
    function editPixels(d, end = d) {
        const brush = d.path ? d : null;
        if (!canEdit()) return toast('Владелец доски включил режим «только просмотр»');
        const x0 = Math.min(d.x0, end.x), x1 = Math.max(d.x0, end.x);
        const y0 = Math.min(d.y0, end.y), y1 = Math.max(d.y0, end.y);
        if (Math.min(x1 - x0, y1 - y0) * view.k < 1) return;
        const mod = [], add = [], del = [], picked = [], previous = [];
        try {
            for (const it of items) {
                if (!inView(it)) continue;
                previous.push(it);
                if (it.lk || it.t === 'curtain' || it.ex1 || it.ex2) continue;
                const b = bounds(it);
                if (b.x >= x1 || b.y >= y1 || b.x + b.w <= x0 || b.y + b.h <= y0) continue;
                if (!brush && x0 <= b.x && y0 <= b.y && x1 >= b.x + b.w && y1 >= b.y + b.h) {
                    picked.push(it.id); // объект целиком — сохраняем вектор
                    continue;
                }
                const im = it.t === 'img' ? getImg(it) : null;
                if (im && !im.naturalWidth) throw new Error('Дождитесь загрузки изображения');
                if (!im) {
                    // Дать место сглаженным краям и выступающим за метрики буквам.
                    const pad = it.t === 'text' ? it.s * .25 : Math.max(2, BOX[it.t] ? it.lw || 2 : it.w * .5);
                    b.x -= pad; b.y -= pad; b.w += 2 * pad; b.h += 2 * pad;
                }
                const scale = im ? im.naturalWidth / it.w : Math.max(2, view.k * dpr);
                const k = Math.min(scale, 4096 / Math.max(b.w, b.h), Math.sqrt(8e6 / (b.w * b.h)));
                const g = rasterLayer(it, b, k, previous), cv = g.canvas;
                const x = Math.max(0, Math.round((x0 - b.x) * k)), y = Math.max(0, Math.round((y0 - b.y) * k));
                const w = Math.min(cv.width, Math.round((x1 - b.x) * k)) - x;
                const h = Math.min(cv.height, Math.round((y1 - b.y) * k)) - y;
                if (w <= 0 || h <= 0) continue;
                if (brush) {
                    if (!erasePixels(g, brush, b, k, x, y, w, h)) continue;
                    if (!hasPixels(g, 0, 0, cv.width, cv.height)) {
                        del.push(clone(it));
                        continue;
                    }
                } else {
                    if (!hasPixels(g, x, y, w, h)) continue;
                    const inner = rasterPart(cv, b, k, x, y, w, h);
                    g.clearRect(x, y, w, h);
                    if (!hasPixels(g, 0, 0, cv.width, cv.height)) {
                        picked.push(it.id);
                        continue;
                    }
                    inner.id = rid(12);
                    inner.z = it.z || 0;
                    for (const key of ['pg','sol']) if (it[key]) inner[key] = it[key];
                    add.push(inner);
                    picked.push(inner.id);
                }
                const outer = rasterPart(cv, b, k, 0, 0, cv.width, cv.height);
                outer.id = it.id; outer.z = it.z || 0;
                for (const key of ['pg','sol','cm','rx','gr']) if (it[key]) outer[key] = it[key];
                mod.push([clone(it), outer]);
            }
        } catch (e) {
            toast(e.name === 'SecurityError' ? 'Нет доступа к пикселям изображения' : e.message);
            return;
        }
        if (brush) {
            if (mod.length || del.length) commit({mod,del});
            return;
        }
        const fragments = new Set(add.map(it => it.id));
        const whole = picked.filter(id => !fragments.has(id)).map(id => clone(byId(id)));
        return { mod, whole, pieces:[...whole,...add] };
    }
    // До перемещения, копирования или удаления храним только координаты рамки.
    let cutArea = null;
    function selectArea(d, end) {
        const w = Math.abs(end.x-d.x0), h = Math.abs(end.y-d.y0);
        const area = { cx:(d.x0+end.x)/2, cy:(d.y0+end.y)/2, w, h, rot:0 };
        if (Math.min(w,h)*view.k < 3) return;
        if (items.some(it => {
            if (!inView(it) || it.lk || it.t === 'curtain' || it.ex1 || it.ex2) return false;
            const b = bounds(it);
            return Math.abs(b.x+b.w/2-area.cx) < (w+b.w)/2 && Math.abs(b.y+b.h/2-area.cy) < (h+b.h)/2;
        })) cutArea = area;
    }
    function prepareArea(f) {
        return editPixels({x0:f.cx-f.w/2,y0:f.cy-f.h/2}, {x:f.cx+f.w/2,y:f.cy+f.h/2});
    }
    function moveArea(d, w, shift) {
        const f = d.f0;
        let dx = w.x-d.w0.x, dy = w.y-d.w0.y;
        if (shift && !d.hid) {
            if (Math.abs(dx)>Math.abs(dy)) dy=0; else dx=0;
        }
        d.preview = null;
        if (Math.hypot(dx,dy)*view.k < 2) return;
        const to = d.hid ? scaleFrame(f,d.hid,w,shift) : {...f, cx:f.cx+dx, cy:f.cy+dy};
        if (Math.max(Math.abs(f.w-to.w),Math.abs(f.h-to.h),Math.abs(f.cx-to.cx),Math.abs(f.cy-to.cy))*view.k < 1) return;
        if (!d.parts) d.parts = prepareArea(f) || { pieces:[] };
        if (!d.parts.pieces.length) return;
        const pieces = d.parts.pieces.map(it => d.hid ? groupApply(it,f,to) : moved(it,dx,dy));
        const updates = new Map(d.parts.mod.map(([before,after]) => [before.id,after]));
        for (const it of pieces) updates.set(it.id,it);
        d.preview = { to, pieces, updates };
    }
    function applyArea(parts, pieces) {
        if (!parts?.pieces.length) return;
        const mod = parts.mod.slice(), add = [], del = [];
        const originals = [...mod.map(([before]) => before), ...parts.whole];
        // Не перезаписываем изменения соавтора, пришедшие во время перетаскивания.
        if (originals.some(before => JSON.stringify(byId(before.id)) !== JSON.stringify(before))) {
            return toast('Область изменилась. Выделите её заново.');
        }
        const whole = new Map(parts.whole.map(it => [it.id,it]));
        if (!pieces) del.push(...parts.whole);
        for (const it of pieces || []) {
            if (whole.has(it.id)) mod.push([whole.get(it.id), it]);
            else add.push(it);
        }
        const op = {};
        if (mod.length) op.mod = mod;
        if (del.length) op.del = del;
        if (add.length) op.add = add;
        if (commit(op) !== false) {
            cutArea = null;
            sel = (pieces || []).map(it => it.id);
        }
        render();
    }

    function hasPixels(g, x, y, w, h) {
        const pixels = g.getImageData(x, y, w, h).data;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true;
        return false;
    }
    function pointInPoly(p, x, y) {
        let ins = false;
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
            if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) ins = !ins;
        }
        return ins;
    }
    // точки важнее остального: иначе их не ухватить из-под отрезка, проведённого через них
    let hitLocked = false;
    const topHit = (x, y, r, inside) => {
        const hs = [...items].reverse().filter((it) => hit(it, x, y, r, inside));
        return hs.find((it) => it.t === 'point') || hs.find((it) => !inside || !(it.t === 'poly' && it.cl && !hit(it, x, y, r))) || hs[0];
    };
    // Указатель повторяет реальный диаметр ластика, даже при масштабировании.
    // Положение меняется мгновенно, анимируется только ободок.
    const eraserCursor = document.createElement('i');
    eraserCursor.setAttribute('aria-hidden', 'true');
    eraserCursor.hidden = true;
    eraserCursor.style.cssText = 'pointer-events:none;position:absolute;left:0;top:0;box-sizing:border-box;' +
        'border:1.5px solid var(--accent);border-radius:50%;box-shadow:0 0 0 1px var(--pnl),inset 0 0 0 1px var(--pnl)';
    canvas.after(eraserCursor);
    function showEraser(p, down) {
        const r = (size * 2 + 4) * uiZ;
        const el = eraserCursor;
        el.style.translate = (p.x*uiZ-r) + 'px ' + (p.y*uiZ-r) + 'px';
        el.style.width = el.style.height = 2*r + 'px';
        el.style.borderStyle = pixelEraser ? 'solid' : 'dashed';
        if (el.hidden || !!down !== el.classList.contains('down')) {
            el.classList.toggle('down', !!down);
            el.style.backgroundColor = down ? 'var(--accent-soft)' : 'transparent';
            if (motionEnabled() && el.animate) {
                el.getAnimations().forEach(a => a.cancel());
                el.animate({ scale: down ? [1.32, .94, 1] : [.74, 1.08, 1], opacity: [.5, 1] },
                    { duration: 185, easing: 'cubic-bezier(.22,.74,.28,1)' });
            }
        }
        el.hidden = false;
    }
    stage.addEventListener('pointerleave', () => {
        previewSnap(null);
        eraserCursor.hidden = true;
        hoverHandle(null);
    });
    function eraseAt(x, y) {
        if (cur.brush) {
            const b = cur.brush;
            b.path.lineTo(x, y);
            b.x0 = Math.min(b.x0, x-b.radius); b.y0 = Math.min(b.y0, y-b.radius);
            b.x = Math.max(b.x, x+b.radius); b.y = Math.max(b.y, y+b.radius);
            renderFast();
            return;
        }
        const r = (size * 2 + 4) / view.k;
        // Фотографии защищены, но разрезанные фрагменты уже часть рисунка.
        const sweep = cur.previous || { x, y, t: 1 };
        cur.previous = { x, y, t: 1 };
        const gone = items.filter(it => (it.t !== 'img' || it.raster) && hit(it, x, y, r, false, sweep));
        if (!gone.length) return;
        const contact = { x: sweep.x + (x-sweep.x)*sweep.t, y: sweep.y + (y-sweep.y)*sweep.t };
        boardTransition('erase', gone, 0, contact);
        cur.erased.push(...gone.map(clone));
        dropItems(gone.map((i) => i.id));
        render();
    }

    // ================= МАСШТАБ ИНТЕРФЕЙСА =================
    // Интерактивные доски: огромный экран при 100 % в Windows — кнопки и текст крошечные.
    // «Авто» увеличивает панели, меню и диалоги по ширине экрана (и сенсору); холст не трогаем.
    function autoUiZ() {
        const w = Math.max(screen.width || 0, window.innerWidth || 0);
        let touch = false;
        try { touch = matchMedia('(any-pointer: coarse)').matches; } catch (e) {}
        return w >= 3000 ? 2 : w >= 2400 ? 1.6 : w >= 1800 && touch ? 1.5 : w >= 1500 && touch ? 1.25 : 1;
    }
    function applyUiZ() {
        const v = bcfg.ui, prevZ = uiZ;
        uiZ = v === 'auto' || !v ? autoUiZ() : Math.min(3, Math.max(.75, +v || 1));
        // не больше, чем помещается: панель инструментов должна влезать по высоте
        uiZ = Math.min(uiZ, Math.max(1, (window.innerHeight || 800) / 640));
        if (mobileBoard()) uiZ = 1; // телефонная панель уже рассчитана на касание и ширину экрана
        document.documentElement.style.setProperty('--bdz', uiZ);
        if (uiZ !== prevZ) resize();
    }
    // меню, позиционированные в экранных пикселях: перевести в собственные (зум умножает left/top) и не дать вылезти за доску
    function zfix(m) {
        if (uiZ === 1 || m.hidden) return;
        const l = parseFloat(m.style.left) || 0, t = parseFloat(m.style.top) || 0;
        m.style.left = l / uiZ + 'px'; m.style.top = t / uiZ + 'px';
        const r = m.getBoundingClientRect(), br = boardEl.getBoundingClientRect();
        let dx = 0, dy = 0;
        if (r.right > br.right - 4) dx = br.right - 4 - r.right;
        if (r.left + dx < br.left + 4) dx = br.left + 4 - r.left;
        if (r.bottom > br.bottom - 4) dy = br.bottom - 4 - r.bottom;
        if (r.top + dy < br.top + 4) dy = br.top + 4 - r.top;
        if (dx || dy) { m.style.left = (l + dx) / uiZ + 'px'; m.style.top = (t + dy) / uiZ + 'px'; }
    }

    // ================= МЕНЮ «ФИГУРЫ», «ЗАГОТОВКИ», НАСТРОЙКИ ПЕРА =================
    function closeMenus(except) {
        ['bdShapeMenu', 'bdShapeOptions', 'bdPresetMenu', 'bdPenCfg', 'bdLsMenu', 'bdCfgMenu', 'bdPageMenu', 'bdInstrMenu', 'bdMoreMenu', 'bdMobileToolsMenu'].forEach((id) => { if (id !== except && $(id)) $(id).hidden = true; });
    }
    function toggleMenu(id, anchor) {
        const m = $(id);
        if (mobileBoard() && !anchor.getBoundingClientRect().width && $('bdMobileAll') && anchor.closest('.bd-dock')) anchor=$('bdMobileAll');
        const anchorBox = anchor.getBoundingClientRect();
        closeMenus(id);
        m.hidden = !m.hidden;
        if (m.hidden) return;
        // offsetWidth/Height всегда дают конечный размер, даже в первом кадре
        // анимации. Ограничения и координаты считаем в одних экранных пикселях.
        const r = anchorBox, br = boardEl.getBoundingClientRect();
        const mw = m.offsetWidth * uiZ, mh = m.offsetHeight * uiZ;
        const dock = anchor.closest('.bd-dock');
        let x = r.right - br.left - mw, y = r.bottom - br.top + 6;
        if (id === 'bdShapeOptions') x = r.left - br.left;
        else if (dock && getComputedStyle(dock).flexDirection === 'column') {
            x = dock.getBoundingClientRect().right - br.left + 10 * uiZ;
            // Оставляем свободными обе панели даже при большом размере интерфейса.
            const bottom = br.height - 66 * uiZ;
            y = Math.min(r.top - br.top + (r.height - mh) / 2, bottom - mh);
        } else if (anchor.closest('.bd-props, .bd-dock, .bd-pages')) {
            x = r.left - br.left + (r.width - mw) / 2;
            y = r.top - br.top - mh - 10;
        }
        x = Math.max(4, Math.min(x, br.width - mw - 4));
        y = Math.max(4, Math.min(y, br.height - mh - 4));
        m.style.left = x / uiZ + 'px';
        m.style.top = y / uiZ + 'px';
        const ox = Math.max(0, Math.min(mw, r.left + r.width/2 - br.left - x));
        const oy = Math.max(0, Math.min(mh, r.top + r.height/2 - br.top - y));
        m.style.setProperty('--pop-at', ox/uiZ + 'px ' + oy/uiZ + 'px');
    }
    const menuLabels = {
        circle:'Окружность', poly:'Многоугольник', angle:'Угол', mark:'Знаки равенства',
        extend:'Продлить отрезок', curtain:'Шторка', alt:'Высота', mid:'Середина отрезка',
        bis:'Биссектриса', int:'Пересечение', par:'Параллельная прямая',
        c3:'Окружность по 3 точкам', ppent:'Пятиугольник', phex:'Шестиугольник',
        box:'Параллелепипед', pyr:'Пирамида', tpyr:'Треугольная пирамида', prism:'Призма',
        table:'Таблица значений', test:'Тест с вариантами', 'f-mult':'Сокращённое умножение',
        'f-trig':'Тригонометрия', 'f-der':'Производные'
    };
    const formulaIcons = {
        test:'AB', 'f-quad':'x²', 'f-vieta':'Σ', 'f-mult':'a³', 'f-pyth':'c²',
        'f-sin':'sin', 'f-cos':'cos', 'f-trig':'tg', 'f-area':'S', 'f-vol':'V', 'f-log':'log', 'f-der':'f′'
    };
    function menuItem(id, name, icon, extra) {
        const label = menuLabels[id] || name;
        const preview = formulaIcons[id] ? '<i aria-hidden="true">' + formulaIcons[id] + '</i>' : icon;
        return `<button class="bd-mi" ${extra} title="${esc(name)}">${preview}<span>${esc(label)}</span></button>`;
    }
    const toolIcon = (t) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[t]}</svg>`;
    function buildMenus() {
        const sec = (title, html) => `<div class="bd-msec"><h4>${title}</h4><div class="bd-mgrid">${html}</div></div>`;
        const tools = ids => MENU_TOOLS.filter(([id]) => ids.includes(id))
            .map(([t,n]) => menuItem(t,n,toolIcon(t),`data-tool2="${t}"`)).join('');
        const shape = sh => menuItem(sh.id,sh.name,shapeIcon(sh),`data-sid="${sh.id}"`);
        const solids = SHAPES.filter(sh => IS_3D[sh.id] && sh.id !== 'cube');
        const sectionAction = `<button id="bdSectionBtn" class="bd-btn" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 2 3 6.5v11L12 22l9-4.5v-11zM3 6.5l9 4.5 9-4.5M12 11v11"/>
                <path d="m3 14 9-7 9 2-9 7z" fill="currentColor" fill-opacity=".26"/>
            </svg>Построить сечение</button>`;
        const groups = [
            ['Фигуры', toolIcon('shapes'),
                sec('Основные', tools(['circle','ellipse','poly']) + shape(POLY_SH.find(sh => sh.id === 'prect'))) +
                sec('Многоугольники', POLY_SH.filter(sh => sh.id !== 'prect').map(shape).join('')),
                'Клики задают вершины, растягивание — шаблон. Shift — квадрат или круг. ПКМ — размеры.'],
            ['Построения', toolIcon('angle'),
                sec('Разметка', tools(['angle','mark','extend','curtain'])) +
                sec('По точкам и линиям', Object.keys(CONS).map(k => menuItem(k,CONS[k].name,consIcon(k),`data-cons="${k}"`)).join('') +
                    SHAPES.filter(sh => !sh.v && !IS_3D[sh.id] && sh.id !== 'circ').map(shape).join('')),
                'Зависимые построения меняются вместе с опорными точками.'],
            ['3D', shapeIcon(SHAPES.find(sh => sh.id === 'cube')),
                sec('Объёмные фигуры', solids.map(shape).join('') +
                    menuItem('custom','По координатам','<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4v22h23M9 8l4-4 4 4m15 14 4 4-4 4m-19-4L4 36m0-5v5h5"/><path d="M13 12h13v14" stroke-dasharray="2 3"/><circle cx="26" cy="12" r="2" fill="currentColor"/></svg>','data-sid="custom"')) + sectionAction,
                'Потяните мышью или укажите два угла рамки. Shift — куб.']
        ];
        const menu = $('bdShapeMenu'), options = $('bdShapeOptions');
        menu.innerHTML = '<div class="bd-categories" role="group" aria-label="Разделы фигур">' +
            groups.map(([title,icon],i) => `<button class="bd-btn" aria-controls="bdGroup${i}" aria-pressed="${i===0}">${icon}${title}</button>`).join('') +
            '</div><div class="bd-shelves">' + groups.map(([title,,content],i) =>
                `<section class="bd-shelf" id="bdGroup${i}" aria-label="${title}">${content}</section>`).join('') +
            '</div><p class="bd-mnote"></p>';
        const shelves = menu.querySelector('.bd-shelves'), note = menu.querySelector('.bd-mnote');
        const sections = [...shelves.children];
        const categories = menu.querySelector('.bd-categories');
        const tabs = [...categories.children];
        let current = 0, shelfWidth = 0;
        function showNote(text) {
            if (note.textContent === text) return;
            note.textContent = text;
            if (!menu.hidden && motionEnabled() && note.animate) {
                note.animate([{ opacity:.42, translate:'0 3px' }, { opacity:1, translate:'0 0' }],
                    { duration:190, easing:'ease-out' });
            }
        }
        let tabFrame = 0;
        function stopSlide() {
            if (tabFrame) cancelAnimationFrame(tabFrame);
            tabFrame = 0;
            shelves.style.removeProperty('scroll-snap-type');
        }
        // Запоминаем вкладку сразу, прокручиваем от фактического положения.
        // Палец или тачпад могут перехватить управление в середине перехода.
        function slideTo(i, animate) {
            const from = shelves.scrollLeft, to = i*shelfWidth;
            stopSlide();
            if (!animate || Math.abs(to-from)<2 || !motionEnabled()) {
                shelves.scrollLeft = to;
                return;
            }
            const start = performance.now(), duration = Math.abs(to-from)>1.3*shelfWidth ? 465 : 385;
            shelves.style.scrollSnapType = 'none';
            function step(now) {
                if (menu.hidden || !motionEnabled() || now-start >= duration) {
                    shelves.scrollLeft = to;
                    stopSlide();
                    return;
                }
                const t = Math.max(0,(now-start)/duration);
                shelves.scrollLeft = from+(to-from)*(1-(1-t)**3*(1+2.35*t));
                tabFrame = requestAnimationFrame(step);
            }
            tabFrame = requestAnimationFrame(step);
        }
        shelves.addEventListener('pointerdown',stopSlide,{passive:true});
        shelves.addEventListener('wheel',e => { if (e.deltaX) stopSlide(); },{passive:true});
        function selectGroup(i, fromSwipe = false) {
            const direction = Math.sign(i - current);
            current = i;
            // Запоминаем выбор сразу. После display:none и изменения масштаба
            // scrollLeft может быть сброшен или соответствовать прежней ширине.
            shelfWidth = shelves.clientWidth;
            if (!fromSwipe && shelfWidth) {
                slideTo(i, !!direction);
            }
            if (direction) categories.dataset.direction = direction > 0 ? 'next' : 'prev';
            tabs.forEach((b,j) => {
                b.setAttribute('aria-pressed', String(i === j));
                b.tabIndex = i === j ? 0 : -1;
                sections[j].querySelectorAll('button').forEach(button => { button.tabIndex = b.tabIndex; });
            });
            showNote(groups[i][3]);
            if (!direction || !motionEnabled() || !shelves.animate) return;
            // Всё содержимое движется единым полотном, без паузы между вкладками.
            if (!fromSwipe) sections[i].animate(
                [{opacity:.72},{opacity:1}], {duration:395,easing:'ease-in-out'}
            );
        }
        selectGroup(0);
        tabs.forEach((b,i) => b.addEventListener('click', () => selectGroup(i)));
        categories.addEventListener('keydown', e => {
            const len = tabs.length;
            const target = { ArrowLeft:(current+len-1)%len, ArrowRight:(current+1)%len, Home:0, End:len-1 }[e.key];
            if (target === undefined) return;
            e.preventDefault(); e.stopPropagation();
            selectGroup(target);
            tabs[target].focus({preventScroll:true});
        });
        shelves.addEventListener('scroll', () => {
            if (menu.hidden || tabFrame || !shelfWidth || shelfWidth !== shelves.clientWidth) return;
            const i = Math.max(0, Math.min(groups.length-1, Math.round(shelves.scrollLeft / shelfWidth)));
            if (i !== current) selectGroup(i, true);
        }, { passive:true });
        new ResizeObserver(() => {
            if (!menu.hidden && shelves.clientWidth && shelves.clientWidth !== shelfWidth) selectGroup(current);
        }).observe(shelves);
        $('bdSectionBtn').onclick = () => { closeMenus(); startSection(); };
        function describe(e) {
            if (tabFrame) return;
            const item = e.target.closest('.bd-mi, #bdSectionBtn');
            showNote(item?.id === 'bdSectionBtn' ? 'Укажите три точки на рёбрах, вершинах или среди построенных точек.' : item?.dataset.hint || groups[current][3]);
        }
        for (const b of shelves.querySelectorAll('.bd-mi')) {
            if (b.title !== b.textContent) {
                b.dataset.hint = b.title;
                b.setAttribute('aria-description', b.title);
            }
            b.removeAttribute('title');
        }
        shelves.addEventListener('pointerover', describe);
        shelves.addEventListener('focusin', describe);
        shelves.addEventListener('pointerleave', () => showNote(groups[current][3]));
        menu.addEventListener('contextmenu', e => {
            const b = e.target.closest('[data-sid], [data-tool2="circle"], [data-tool2="ellipse"]');
            if (!b) return;
            e.preventDefault();
            const id = b.dataset.sid || (b.dataset.tool2 === 'circle' ? 'circ' : 'ellipse');
            const option = (kind, name) => '<button class="bd-mi" data-precise="' + kind + '">' + name + '</button>';
            options.innerHTML = option(id, id === 'custom' ? 'Задать координаты' : 'Задать размеры') +
                (id === 'box' ? option('cube', 'Куб по ребру') : '') +
                (IS_3D[id] ? option('custom', 'По координатам') : '');
            options.hidden = true;
            toggleMenu('bdShapeOptions', b);
            options.firstElementChild.focus({ preventScroll: true });
        });
        options.onclick = e => {
            const id = e.target.closest('[data-precise]')?.dataset.precise;
            if (!id) return;
            closeMenus();
            if (id === 'custom' || IS_3D[id]) openSolidOptions(id);
            else openFlatOptions(id === 'ellipse' ? {id, name: 'Эллипс'} : SHAPES.find(sh => sh.id === id));
        };
        menu.addEventListener('click', (e) => {
            const b = e.target.closest('[data-sid],[data-tool2],[data-cons]'); if (!b) return;
            if (b.dataset.cons) { consKind = b.dataset.cons; setTool('cons'); consHint(); }
            else if (b.dataset.sid === 'custom') { closeMenus(); openSolidOptions('custom'); return; }
            else if (b.dataset.sid) { shapeId = b.dataset.sid; setTool('shape'); }
            else setTool(b.dataset.tool2);
            closeMenus();
        });
        $('bdPresetMenu').innerHTML =
            sec('Шаблоны', PRESETS.filter((p) => !p.text || p.id === 'test').map((p) => menuItem(p.id, p.name, shapeIcon(p), `data-pr="${p.id}"`)).join('')) +
            sec('Формулы', PRESETS.filter((p) => p.text && p.id !== 'test').map((p) => menuItem(p.id, p.name, shapeIcon(p), `data-pr="${p.id}"`)).join(''));
        $('bdPresetMenu').addEventListener('click', (e) => {
            const b = e.target.closest('[data-pr]'); if (!b) return;
            closeMenus(); insertPreset(PRESETS.find((p) => p.id === b.dataset.pr));
        });
        $('bdShapesBtn').onclick = () => {
            toggleMenu('bdShapeMenu', $('bdShapesBtn'));
            if (!menu.hidden) selectGroup(current);
            else stopSlide();
        };
        $('bdFig').onclick = () => toggleMenu('bdPresetMenu', $('bdFig'));
        // настройки доски
        const chk = (k,t,sub) => `<label class="bd-chk${sub ? ' bd-sub' : ''}"><span>${t}</span><input type="checkbox" data-cfg="${k}"></label>`;
        $('bdCfgMenu').innerHTML = '<h4>Отображение</h4><label>Размер интерфейса <select data-cfg="ui"><option value="auto">авто (по экрану)</option><option value="1">100 %</option><option value="1.25">125 %</option><option value="1.5">150 %</option><option value="1.75">175 %</option><option value="2">200 %</option><option value="2.5">250 %</option></select></label>' + chk('ms', 'Измерения на лету<small>Длины, углы и площади. 1 ед. = 2 клетки</small>') +
            chk('sr', 'Фигуры от руки<small>Выравнивать линии, окружности и многоугольники</small>') + '<div id="bdOwnerCfg" hidden><h4>Общая доска (вы владелец)</h4><label class="bd-chk"><input type="checkbox" id="bdNoSolve"> Кнопка «Решить» у участников</label>' +
            '<label class="bd-chk"><input type="checkbox" id="bdNoSketch"> Кнопка «Начертить по условию» у участников</label>' +
            '<label class="bd-chk"><input type="checkbox" id="bdNoCalc"> Калькуляторы у участников</label>' +
            '<label>Участники могут <select id="bdMode"><option value="edit">рисовать</option><option value="view">только смотреть</option></select></label></div>' +
            '<h4>Распознавание почерка</h4><label>Задержка, с <input type="range" data-cfg="hd" min="1" max="20"><b id="bdHdV"></b></label>' +
            chk('hf', 'Рамка вокруг надписи') +
            chk('hm', 'Распознавание формул с ИИ<small>Число запросов ограничено</small>') +
            '<label>Язык письма <select data-cfg="hl"><option value="ru">русский</option><option value="en">английский</option><option value="uk">украинский</option></select></label>' +
            '<h4>Привязка</h4>' + chk('snap', 'Привязка включена<small>Удерживайте Alt для свободного рисования</small>') +
            chk('sV', 'к точкам и вершинам', 1) + chk('sM', 'к серединам отрезков', 1) + chk('sG', 'к клеткам (узлы, края объектов)', 1) + chk('sO', 'к точкам на отрезках', 1) + chk('sA', 'объекты — к краям и центрам других (направляющие)', 1) +
            '<label class="bd-sub">Сила притяжения <input type="range" data-cfg="sR" min="4" max="30"></label>' +
            '<h4>Другие участники</h4>' + chk('cur', 'Показывать курсоры') + chk('names', 'Имена у курсоров', 1) + chk('drafts', 'Показывать недорисованные штрихи') +
            '<button class="mini-btn bd-ghost" id="bdCfgReset">Сбросить</button>';
        const syncCfg = () => $('bdCfgMenu').querySelectorAll('[data-cfg]').forEach((el) => {
            const k = el.dataset.cfg;
            if (el.type === 'checkbox') el.checked = !!bcfg[k]; else el.value = bcfg[k];
            if (el.tagName === 'SELECT') return;
            const dep = /^s[A-Z]/.test(k) ? !bcfg.snap : k === 'names' ? !bcfg.cur : false;
            el.disabled = dep; el.closest('label').style.opacity = dep ? .45 : '';
        }) || ($('bdHdV').textContent = bcfg.hd);
        $('bdCfgMenu').addEventListener('input', (e) => {
            const el = e.target.closest('[data-cfg]'); if (!el) return;
            bcfg[el.dataset.cfg] = el.type === 'checkbox' ? el.checked : el.tagName === 'SELECT' ? el.value : +el.value;
            lsSet('mf-board-cfg', bcfg); syncCfg(); render();
            if (el.dataset.cfg === 'ui') { applyUiZ(); toggleMenu('bdCfgMenu', $('bdCfg')); toggleMenu('bdCfgMenu', $('bdCfg')); }
        });
        $('bdCfgReset').onclick = () => { Object.assign(bcfg, CFG_DEF); lsSet('mf-board-cfg', bcfg); syncCfg(); applyUiZ(); };
        $('bdCfg').onclick = () => { syncOwnerCfg(); toggleMenu('bdCfgMenu', $('bdCfg')); };
        $('bdMode').addEventListener('change', () => {
            if (!shared || !shared.owner) return;
            shared.ref.set({ mode: $('bdMode').value, updatedAt: Date.now() }, { merge: true }).catch(syncError);
            toast($('bdMode').value === 'view' ? 'Участники теперь только смотрят (указка им доступна)' : 'Участники снова могут рисовать');
        });
        $('bdLead').onclick = leadClick;
        $('bdNoSolve').addEventListener('change', () => {
            if (!shared || !shared.owner) return;
            shared.noSolve = !$('bdNoSolve').checked;
            shared.ref.update({ noSolve: shared.noSolve, updatedAt: Date.now() }).catch(syncError);
            toast(shared.noSolve ? 'Участники больше не видят кнопку «Решить»' : 'Кнопка «Решить» снова доступна участникам');
        });
        $('bdNoSketch').addEventListener('change', () => {
            if (!shared?.owner) return;
            shared.ref.update({ noSketch: !$('bdNoSketch').checked, updatedAt: Date.now() }).catch(e => {
                syncOwnerCfg(); syncError(e);
            });
        });
        $('bdNoCalc').addEventListener('change', () => {
            if (!shared?.owner) return;
            shared.ref.update({ noCalc: !$('bdNoCalc').checked, updatedAt: Date.now() }).catch(e => {
                syncOwnerCfg(); syncError(e);
            });
        });
        $('bdHand').onclick = handToggle;
        $('bdCfgMenu').addEventListener('input', handBtn);
        handBtn();
        syncCfg();
        $('bdPenBtn').onclick = () => { toggleMenu('bdPenCfg', $('bdPenBtn')); penPreview(); };
        // настройки пера
        const bind = (id, key, scale) => {
            const el = $(id);
            el.value = Math.round(penCfg[key] * (scale || 100));
            el.addEventListener('input', () => { penCfg[key] = el.value / (scale || 100); savePen(); penPreview(); });
        };
        bind('bdPenSm', 'sm'); bind('bdPenTh', 'th'); bind('bdPenTp', 'tp');
        $('bdPenSt').checked = penCfg.st;
        $('bdPenSt').addEventListener('change', () => { penCfg.st = $('bdPenSt').checked; savePen(); });
        $('bdPenReset').onclick = () => { Object.assign(penCfg, PEN_DEF); savePen(); ['Sm', 'Th', 'Tp'].forEach((k) => { $('bdPen' + k).value = Math.round(penCfg[k.toLowerCase()] * 100); }); $('bdPenSt').checked = penCfg.st; penPreview(); };
        document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.bd-menu, .bd-options, #bdShapesBtn, #bdFig, #bdPenBtn, #bdLsBtn, #bdCfg, #bdPageLbl, #bdInstr, #bdMore, #bdMobileAll')) closeMenus(); });
    }
    // вид линии для новых объектов (и выделенных — при смене)
    const STYLED = { arc: 1, line: 1, arrow: 1, circle: 1, rect: 1, ellipse: 1, poly: 1 };
    const lineStyle = Object.assign({ ls: 'solid', dl: 1 }, lsGet('mf-board-ls', {}));
    const styleFor = (t) => (STYLED[t] && lineStyle.ls !== 'solid' ? { ls: lineStyle.ls, dl: lineStyle.dl } : {});
    function applyToSel(fn, interpolate = false) {
        if (tool !== 'select' || !sel.length) return;
        const pairs = selItems().map((it) => { const n = clone(it); fn(n); return [clone(it), n]; }).filter(([a, b]) => JSON.stringify(a) !== JSON.stringify(b));
        if (pairs.length) { commit({ mod: pairs }, interpolate); render(); }
    }
    const PEN_DEF = { sm: .3, th: .6, tp: .5, st: true };
    const penCfg = Object.assign({}, PEN_DEF, lsGet('mf-board-pen', {}));
    const savePen = () => lsSet('mf-board-pen', penCfg);
    // образец штриха в окне настроек
    function penPreview() {
        const cv = $('bdPenPrev'); if (!cv || $('bdPenCfg').hidden) return;
        const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
        cv.width = r.width * d; cv.height = r.height * d;
        const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
        g.fillStyle = boardFill(); g.fillRect(0, 0, r.width, r.height);
        const p = [], pr = [];
        let last = .5;
        for (let i = 0; i <= 60; i++) {
            const t = i / 60, x = 14 + t * (r.width - 28), y = r.height / 2 + Math.sin(t * Math.PI * 2.2) * r.height * .28;
            const sp = 2.6 * Math.abs(Math.cos(t * Math.PI * 2.2));
            last = last + (Math.max(0, Math.min(1, 1 - sp / 2.2)) - last) * .35;
            p.push(x, y); pr.push(last);
        }
        g.fillStyle = paint(color === 'contrast' ? 'ink' : color);
        g.fill(inkPath({ t: 'pen', p, pr, w: Math.max(size, 3), th: penCfg.th, tp: penCfg.tp }));
    }

    // ================= ПОДПИСИ (точки, вершины, отрезки, тела) =================
    let lblEd = null;
    // открыть поле подписи в экранной точке; get/set — чтение и запись в копию объекта
    function openLabel(it, sx, sy, get, set, hint) {
        closeLabel(true);
        const inp = document.createElement('input');
        inp.className = 'bd-lbl'; inp.value = get(it) || ''; inp.placeholder = hint || 'Подпись';
        inp.setAttribute('aria-label', hint || 'Подпись');
        stage.appendChild(inp);
        const padX = Math.min(W / 2, inp.offsetWidth / 2 + 6);
        const padY = Math.min(H / 2, inp.offsetHeight / 2 + 6);
        inp.style.left = Math.max(padX, Math.min(W - padX, sx)) + 'px';
        inp.style.top = Math.max(padY, Math.min(H - padY, sy)) + 'px';
        lblEd = { inp, id: it.id, set };
        inp.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') { e.preventDefault(); closeLabel(true); }
            if (e.key === 'Escape') { e.preventDefault(); closeLabel(false); }
        });
        inp.addEventListener('blur', () => setTimeout(() => { if (lblEd?.inp === inp) closeLabel(true); }, 0));
        inp.focus({ preventScroll: true }); inp.select();
    }
    function closeLabel(save) {
        if (!lblEd) return;
        const { inp, id, set } = lblEd;
        lblEd = null;
        inp.remove();
        const it = byId(id);
        if (!save || !it) return;
        const n = clone(it);
        set(n, inp.value.trim().slice(0, 60));
        if (JSON.stringify(n) !== JSON.stringify(it)) { commit({ mod: [[clone(it), n]] }); render(); }
    }
    // подписать то, что под указателем: вершину многоугольника, подпись тела, точку, отрезок…
    function labelAt(it, w) {
        if (it.t === 'point' && !it.label) return captionAt(it);
        if (it.t === 'poly' && !it.lb?.some(Boolean)) {
            const vertices = getV(it).sort(([x,y],[a,b]) => Math.hypot(w.x-x,w.y-y) - Math.hypot(w.x-a,w.y-b));
            const point = items.find(p => p.t === 'point' && inView(p) &&
                Math.hypot(p.x-vertices[0][0],p.y-vertices[0][1]) < .02);
            if (point) captionAt(point);
            return;
        }
        const near = (x, y, r) => Math.hypot(x - w.x, y - w.y) * view.k < r;
        if (it.t === 'poly') {
            const n = it.p.length / 2;
            let best = -1, bd = 1e9;
            for (let i = 0; i < n; i++) { const d = Math.hypot(it.p[2 * i] - w.x, it.p[2 * i + 1] - w.y); if (d < bd) { bd = d; best = i; } }
            if (bd*view.k > 24 || !it.lb[best]) return;
            const q = vertexLabelPos(it, best), s = toScreen(q.x, q.y);
            return openLabel(it, s.x, s.y, (o) => (o.lb || [])[best], (o, v) => { o.lb = Array.from({ length: n }, (_, k) => (o.lb || [])[k] || ''); o.lb[best] = v; }, 'Подпись вершины');
        }
        if (it.t === 'solid') {
            if (!it.lb?.some(Boolean)) return;
            const { P, m } = solidProj(it), f = frameOf(it), z = it.scale3 || 1;
            let best = -1, bd = 1e9;
            P.forEach((q, i) => {
                const wq = rotPt(it.cx + q[0]*z, it.cy - q[1]*z, f.cx, f.cy, it.rot || 0), d = Math.hypot(wq.x - w.x, wq.y - w.y);
                if (d < bd && (m.f.some((fc) => fc.i.includes(i)) || (it.lb || [])[i] !== undefined)) { bd = d; best = i; }
            });
            if (best < 0 || bd*view.k > 24 || !it.lb[best]) return;
            const wq = rotPt(it.cx + P[best][0]*z, it.cy - P[best][1]*z, f.cx, f.cy, it.rot || 0), s = toScreen(wq.x, wq.y);
            return openLabel(it, s.x, s.y - 18, (o) => (o.lb || [])[best], (o, v) => { o.lb = (o.lb || []).slice(); for (let k = 0; k <= best; k++) if (o.lb[k] === undefined) o.lb[k] = ''; o.lb[best] = v; }, 'Подпись вершины');
        }
        if (it.t === 'vec') {
            const sx = it.w / it.bw, sy = it.h / it.bh, f = frameOf(it);
            const L = (it.labels || []).map((l, j) => { const q = rotPt(it.x + l.x * sx, it.y + l.y * sy, f.cx, f.cy, it.rot || 0); return { j, q }; });
            const hitL = L.filter((l) => near(l.q.x, l.q.y, 30)).sort((a, b) => Math.hypot(a.q.x - w.x, a.q.y - w.y) - Math.hypot(b.q.x - w.x, b.q.y - w.y))[0];
            if (hitL) { const s = toScreen(hitL.q.x, hitL.q.y); return openLabel(it, s.x, s.y, (o) => o.labels[hitL.j].t, (o, v) => { o.labels[hitL.j].t = v; }); }
            // новая подпись там, где щёлкнули
            const lq = rotPt(w.x, w.y, f.cx, f.cy, -(it.rot || 0)), s = toScreen(w.x, w.y);
            return openLabel(it, s.x, s.y, () => '', (o, v) => { if (v) (o.labels = o.labels || []).push({ x: (lq.x - it.x) / sx, y: (lq.y - it.y) / sy, t: v }); }, 'Новая подпись');
        }
        const b = toScreen(...(it.t === 'point' ? [it.x + 12, it.y - 16] : it.t === 'circle' ? [it.x1, it.y1 + 14] : 'x1' in it ? [(it.x1 + it.x2) / 2, (it.y1 + it.y2) / 2 - 14] : it.p ? [it.p[2], it.p[3]] : [w.x, w.y]));
        if (GEO[it.t]) return openLabel(it, b.x, b.y, (o) => o.label, (o, v) => { o.label = v; }, it.t === 'angle' ? 'Например, α (пусто — градусы)' : 'Подпись');
    }
    function editItem(it, w) {
        if (!it) return;
        if (it.t === 'curtain') { const n = clone(it); if (n.fold) delete n.fold; else n.fold = 1; commit({ mod: [[clone(it), n]] }); render(); return; }
        if (it.t === 'solid' && !w) return editSolid(it);
        if (it.t === 'plot') return openMath('g', it);
        if (it.t === 'tex') return openMath('f', it);
        if (it.t === 'text') { sel = []; return openText(it.x, it.y, it); }
        if (it.t === 'poly' && !w && it.lb?.some(Boolean)) {
            // все вершины сразу: «ABC» или «A B C»
            const s = toScreen(it.p[0], it.p[1]), n = it.p.length / 2;
            return openLabel(it, s.x, s.y - 30, (o) => (o.lb || []).join(' ').trim(), (o, v) => {
                const parts = /\s|,/.test(v) ? v.split(/[\s,]+/) : v.length === n ? v.split('') : [v];
                o.lb = Array.from({ length: n }, (_, k) => parts[k] || '');
            }, 'Вершины: ABC или A B C');
        }
        const f = frameOf(it);
        labelAt(it, w || { x: f.cx, y: f.cy - f.h / 2 });
    }
    function pointLabelHit(x, y) {
        const pad = 4 / view.k;
        ctx.save();
        try {
            for (let j = items.length - 1; j >= 0; j--) {
                const it = items[j];
                if (it.t !== 'point' || !it.label || !inView(it)) continue;
                const r = 2.5 + it.w * .6, size = 14 + it.w * 1.5;
                const left = it.x + r + 2, bottom = it.y - r - 1;
                if (x < left - pad || y > bottom + pad || y < bottom - size - pad) continue;
                ctx.font = 'italic ' + textFont(size);
                if (x <= left + ctx.measureText(it.label).width + pad) return it;
            }
        } finally { ctx.restore(); }
        return null;
    }
    stage.addEventListener('dblclick', (e) => {
        if (sectionDraft || solidEditor) return;
        if (tool === 'poly' && geo) { finishGeo(true, false); return; }
        if (partialSelect || tool !== 'select' || (e.target !== canvas && e.target !== stage) || !canEdit()) return;
        const p = localPt(e), w = toWorld(p.x, p.y);
        const it = pointLabelHit(w.x, w.y) || topHit(w.x, w.y, hitTol(), true);
        if (!it) return;
        sel = [it.id];
        if (it.t === 'solid' || it.t === 'plot' || it.t === 'tex' || it.t === 'text') editItem(it);
        else labelAt(it, w);
        render();
    });

    // ================= ТЕКСТ С ФОРМУЛАМИ =================
    // Редактор — строка contenteditable, а формулы в ней — встроенные поля MathField, как в
    // мини-сервисах: дроби, корни и степени видны сразу, а не как $…$. В объекте текст хранится
    // как «…$latex$…» (так он рисуется на холсте), а деревья формул — в fx (JSON-строки по
    // порядку формул), чтобы при повторной правке формула открывалась без потерь.
    // Новая формула — кнопка ƒx у строки или Ctrl+M / Alt+=; выйти из формулы — → в конце, Enter или Esc.
    const FX = { kb: null, field: null };
    const ZW = '​';   // невидимый символ рядом с формулой — чтобы было куда поставить курсор
    function fxKeyboard(f) {
        if (!window.MFKeyboard) return;
        if (!FX.kb) {
            let touch = false;
            try { touch = matchMedia('(pointer: coarse)').matches; } catch (e) {}
            FX.kb = new MFKeyboard($('bdFxKb'), f, { collapsed: !touch, allowSystem: true, allowComplex: true, onEnter: () => FX.field && leaveFormula(FX.field, 1) });
        }
        FX.kb.field = f; FX.field = f;
        $('bdFx').hidden = false;
    }
    function hideFxKb() { $('bdFx').hidden = true; FX.field = null; }
    function caretAt(node, after) {
        const r = document.createRange();
        if (node.nodeType === 3) r.setStart(node, after ? node.length : 0);
        else if (node.classList && node.classList.contains('bd-text')) { r.selectNodeContents(node); r.collapse(!after); }
        else if (after) r.setStartAfter(node); else r.setStartBefore(node);
        r.collapse(true);
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    function leaveFormula(f, dir) {
        const chip = f.host.closest('.bd-chip');
        if (!textEd || !chip) return;
        textEd.ed.focus({ preventScroll: true });
        const sib = dir > 0 ? chip.nextSibling : chip.previousSibling;
        if (sib && sib.nodeType === 3) caretAt(sib, dir < 0); else caretAt(chip, dir > 0);
        hideFxKb();
    }
    function makeChip(tree, latex) {
        const chip = document.createElement('span');
        chip.className = 'bd-chip'; chip.contentEditable = 'false';
        const host = document.createElement('span');
        chip.appendChild(host);
        if (window.MathField && (tree || !latex)) {
            const f = new MathField(host, {
                label: 'Формула',
                onChange: (fld, enter) => { if (enter) leaveFormula(fld, 1); textEd?.refresh(); },
                onExit: (d) => leaveFormula(f, d)
            });
            if (tree) {
                try {
                    f.setTree(tree);
                    chip.__initialTree = JSON.stringify(f.getTree());
                    chip.__initialLatex = latex;
                } catch (e) { return makeChip(null, latex); }
            }
            chip.__f = f;
            host.addEventListener('focus', () => fxKeyboard(f));
        } else {
            // формула, набранная вручную как $…$: показываем готовой, щелчок — вернуть исходный текст
            chip.__latex = latex; chip.__tree = tree;
            chip.classList.add('bd-chip-raw');
            chip.title = 'Щёлкните, чтобы править как текст';
            const d = texDims(latex);
            if (d) host.innerHTML = d.svg; else host.textContent = '$' + latex + '$';
            chip.addEventListener('click', () => { const t = document.createTextNode('$' + latex + '$'); chip.replaceWith(t); caretAt(t, true); textEd?.refresh(); });
        }
        return chip;
    }
    function insertFormula() {
        if (!textEd || !window.MathField) return;
        const ed = textEd.ed, s = getSelection();
        let r = s.rangeCount && ed.contains(s.getRangeAt(0).startContainer) ? s.getRangeAt(0) : null;
        if (!r) { r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); }
        r.deleteContents();
        const chip = makeChip(null, null), after = document.createTextNode(ZW);
        r.insertNode(after); r.insertNode(chip);
        if (!chip.previousSibling || chip.previousSibling.nodeType !== 3) chip.before(document.createTextNode(ZW));
        textEd.refresh();
        setTimeout(() => chip.__f.host.focus({ preventScroll: true }), 0);
    }
    // содержимое редактора → { text, fx }
    function serializeEd(ed) {
        let text = '';
        const fx = [];
        let plain = '';
        const flush = () => {
            const matches = plain.match(/\$[^$\n]+\$/g);
            if (matches) matches.forEach(() => fx.push(''));
            text += plain; plain = '';
        };
        (function walk(node) {
            for (const n of node.childNodes) {
                if (n.nodeType === 3) plain += n.data.replaceAll(ZW, '');
                else if (n.classList?.contains('bd-chip')) {
                    flush();
                    if (n.__f && !n.__f.isEmpty()) {
                        const tree = JSON.stringify(n.__f.getTree());
                        const latex = tree === n.__initialTree ? n.__initialLatex : n.__f.latex().trim();
                        if (latex) { text += '$' + latex + '$'; fx.push(tree); }
                    } else if (n.__latex) { text += '$' + n.__latex + '$'; fx.push(n.__tree ? JSON.stringify(n.__tree) : ''); }
                } else if (n.nodeName === 'BR') {
                    // Браузер заполняет пустой абзац единственным <br>.
                    if (node.childNodes.length > 1) plain += '\n';
                } else {
                    if (/^(DIV|P)$/.test(n.nodeName) && n !== node.childNodes[0]) plain += '\n';
                    walk(n);
                }
            }
        })(ed);
        flush();
        return { text, fx };
    }
    // { text, fx } → содержимое редактора
    function fillEd(ed, text, fx) {
        const re = /\$([^$\n]+)\$/g;
        let last = 0, m, k = 0;
        const addText = (t) => { if (t) ed.appendChild(document.createTextNode(t)); };
        while ((m = re.exec(text))) {
            addText(text.slice(last, m.index));
            let tree = null;
            try { tree = fx && fx[k] ? JSON.parse(fx[k]) : null; } catch (e) {}
            ed.appendChild(document.createTextNode(ZW));
            ed.appendChild(makeChip(tree, m[1]));
            ed.appendChild(document.createTextNode(ZW));
            last = m.index + m[0].length; k++;
        }
        addText(text.slice(last));
        if (!ed.childNodes.length) ed.appendChild(document.createTextNode(''));
    }
    // набираемый текст виден остальным сразу (как черновик штриха)
    function sendTextDraft() {
        if (!shared || !textEd) return;
        const r = serializeEd(textEd.ed);
        const d = { id: textEd.existing ? textEd.existing.id : 'draft-' + shared.peerId, t: 'text', x: textEd.wx, y: textEd.wy, s: textEd.s, c: textEd.col, w: 0, text: r.text, z: 1e9 };
        if (textEd.tw) d.tw = textEd.tw;
        if (textEd.textH) d.textH = textEd.textH;
        if (r.fx.some(Boolean)) d.fx = r.fx;
        if (textEd.existing) d.eid = textEd.existing.id;
        writePeer({ draft: d, pg: curPage });
    }
    function captionAt(point) {
        const old = items.find(it => it.dep?.k === 'caption' && it.dep.r[0] === point.id && inView(it));
        sel = [];
        if (old) return openText(old.x, old.y, old);
        const dx = pointRadius(point.w) + 1.5 + 3 / view.k, dy = -dx - 24 / view.k;
        openText(R2(point.x + dx), R2(point.y + dy), null, { k: 'caption', r: [point.id], dx, dy });
    }
    // Ручки редактора и выделения меняют одну геометрию: углы задают
    // ширину, верх/низ — минимальную высоту. Текст всегда помещается целиком.
    function resizeParagraph(b, f, hid, width, height) {
        const n = { ...b };
        if (/[ew]/.test(hid)) n.tw = Math.max(24 / view.k, width);
        else n.textH = Math.max(0, height);
        const { w, h } = layoutText(n);
        const dx = (hid.includes('w') ? -1 : 1) * (w - f.w) / 2;
        const dy = (hid.includes('n') ? -1 : 1) * (h - f.h) / 2;
        const center = rotPt(f.cx + dx, f.cy + dy, f.cx, f.cy, f.rot);
        n.x = center.x - w / 2; n.y = center.y - h / 2;
        return n;
    }
    // Двигаем только визуальную копию изменённого фрагмента. Внутри contenteditable
    // остаются родные текстовые узлы, выделение и история браузера.
    function bindGlyphMotion(ed, frame, outline, rotation) {
        let deleted, active, shrink;
        function clear() {
            if (!active) return;
            shrink?.cancel();
            shrink = null;
            if (active.dataset.kind === 'in') CSS.highlights.delete('bd-typing');
            active.remove();
            active = null;
        }
        function sample(node, start, end) {
            if (node?.nodeType !== Node.TEXT_NODE || !ed.contains(node) || node.parentElement.closest('.bd-chip') ||
                start < 0 || end <= start || end-start > 24) return;
            const text = node.data.slice(start,end);
            if (!text.trim() || text.includes(ZW) || text.includes('\n')) return;
            const range = document.createRange();
            range.setStart(node,start); range.setEnd(node,end);
            const rects = range.getClientRects();
            if (rects.length !== 1 || !rects[0].width) return;
            const r = rects[0], b = frame.getBoundingClientRect();
            const p = rotPt(r.left+r.width/2-b.left-b.width/2, r.top+r.height/2-b.top-b.height/2, 0,0,-rotation);
            const width = frame.offsetWidth;
            return { text, range, width, x:p.x+width/2, y:p.y+frame.offsetHeight/2 };
        }
        function play(glyph, enter) {
            clear();
            if (!glyph || !motionEnabled()) return;
            const el = document.createElement('span');
            el.className = 'bd-glyph-motion';
            el.dataset.kind = enter ? 'in' : 'out';
            el.setAttribute('aria-hidden', 'true');
            el.textContent = glyph.text;
            const style = getComputedStyle(ed);
            const lift = Math.min(5, parseFloat(style.fontSize)*.13);
            Object.assign(el.style, { font:style.font, color:style.color, left:glyph.x+'px', top:glyph.y+'px' });
            if (enter) {
                // На время появления прячем только чернила, чтобы курсор не сдвигался.
                CSS.highlights.set('bd-typing', new Highlight(glyph.range));
            } else if (glyph.width > frame.offsetWidth) {
                // На удалённую букву не должна наезжать ручка. Двигаем только
                // контур: длина строки и позиция курсора уже изменены браузером.
                const delta = glyph.width - frame.offsetWidth;
                shrink = outline.animate([
                    { right:'calc(-1 * var(--pad) - '+delta+'px)' },
                    { right:'calc(-1 * var(--pad))' }
                ], {duration:105, delay:35, fill:'backwards', easing:'cubic-bezier(.36,0,.24,1)'});
            }
            active = el;
            frame.append(el);
            const anim = el.animate(enter ? [
                { opacity:.28, transform:'translateY('+lift+'px) scale(.91) rotate(-2deg)' },
                { opacity:1, transform:'translateY(-.35px) scale(1.015)', offset:.73 },
                { opacity:1, transform:'none' }
            ] : [
                { opacity:shrink ? .72 : .42, transform:'none' },
                { opacity:0, transform:'translateY(-'+(lift*1.35)+'px) scale(.78) rotate(4deg)' }
            ], {duration:enter ? 145 : 140, easing:'cubic-bezier(.22,.65,.3,1)'});
            anim.onfinish = anim.oncancel = () => { if (active === el) clear(); };
        }
        const enabled = e => e.target === ed && !e.isComposing && motionEnabled() && frame.animate;
        ed.addEventListener('beforeinput', e => {
            clear();
            deleted = null;
            if (!enabled(e) || !e.inputType.startsWith('delete')) return;
            // После удаления диапазон уже схлопнут. Браузер заранее сообщает
            // его границы для Backspace, Delete, выделенных слов и emoji.
            const r = e.getTargetRanges?.()[0];
            if (r && r.startContainer === r.endContainer)
                deleted = sample(r.startContainer,r.startOffset,r.endOffset);
        });
        ed.addEventListener('input', e => {
            const old = deleted;
            deleted = null;
            if (!enabled(e)) return;
            if (e.inputType.startsWith('delete')) return play(old,false);
            if (e.inputType !== 'insertText' || !e.data || !CSS.highlights || !window.Highlight) return;
            const s = getSelection();
            if (!s?.isCollapsed) return;
            play(sample(s.focusNode,s.focusOffset-e.data.length,s.focusOffset),true);
        });
        ed.addEventListener('compositionstart', clear);
        frame.addEventListener('pointerdown', clear);
        return clear;
    }
    function openText(wx, wy, existing, dep) {
        if (!canEdit() || existing?.lk) return;
        closeText();
        const ed = document.createElement('div'), frame = document.createElement('div');
        ed.className = 'bd-text'; ed.contentEditable = 'true'; ed.spellcheck = false;
        ed.setAttribute('role', 'textbox'); ed.setAttribute('aria-multiline', 'true');
        ed.setAttribute('aria-label', 'Текст на доске');
        frame.className = 'bd-text-frame';
        frame.append(ed);
        if (existing) fillEd(ed, existing.text, existing.fx);
        const fx = document.createElement('button');
        fx.className = 'bd-btn bd-fxbtn'; fx.type = 'button';
        fx.innerHTML = toolIcon('formula'); fx.title = 'Вставить формулу (Ctrl+M или Alt+=)';
        fx.setAttribute('aria-label', 'Вставить формулу');
        fx.setAttribute('aria-keyshortcuts', 'Control+m Meta+m Alt+=');
        frame.append(fx);
        fx.addEventListener('pointerdown', e => e.preventDefault());
        fx.addEventListener('click', insertFormula);
        const limit = Math.max(paragraphLimit(toScreen(wx, wy).x), existing ? layoutText(existing).w : 0);
        const draft = {
            ed, frame, dep, wx, wy, s: existing?.s ?? (dep && !textSize ? 20 / view.k : defaultTextSize()),
            col: existing?.c ?? color, tw: existing?.tw, textH: existing?.textH,
            existing: existing ? clone(existing) : null, place, refresh
        };
        function place() {
            const { x, y } = toScreen(draft.wx, draft.wy), scale = view.k * uiZ;
            frame.style.setProperty('--pad', paragraphPad() * uiZ + 'px');
            frame.style.left = x * uiZ + 'px';
            frame.style.top = y * uiZ + 'px';
            frame.style.transform = existing?.rot ? 'rotate(' + existing.rot + 'rad)' : '';
            frame.style.width = draft.tw ? draft.tw * scale + 'px' : 'max-content';
            frame.style.maxWidth = (draft.tw || limit) * scale + 'px';
            frame.style.minWidth = draft.tw || existing ? '' : Math.min(42 * uiZ, limit * scale) + 'px';
            ed.style.minHeight = Math.max(draft.s * 1.25, draft.textH || 0) * scale + 'px';
            // Кнопка следует за первой строкой, в том числе при повороте рамки.
            // Слева оставляем место для панели инструментов и ручки ширины.
            const side = coarse ? 34 : 28;
            const angle = existing?.rot || 0;
            const extra = (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)) - 1) * side/2;
            const gap = paragraphPad() + (coarse ? 13 : 10) + extra;
            const left = x >= gap + side + (innerWidth > 640 ? 60 : 4);
            const above = !left && y >= gap + side + 4;
            const line = Math.max(side/2 - paragraphPad(),draft.s * view.k * .625);
            fx.style.width = fx.style.height = side * uiZ + 'px';
            fx.style.left = left ? -(gap + side)*uiZ+'px' : '0px';
            if (left) fx.style.top = (line-side/2)*uiZ+'px';
            else fx.style.top = above ? -(gap+side)*uiZ+'px' : 'calc(100% + '+gap*uiZ+'px)';
            fx.style.rotate = -angle + 'rad';
            ed.style.fontSize = draft.s * scale + 'px';
            ed.style.color = paint(draft.col === 'contrast' ? 'ink' : draft.col);
        }
        // Короткое слово не оставляет большую пустую область попадания.
        // Фиксируем ширину только после переноса или явного растягивания.
        function refresh() {
            if (textEd !== draft) return;
            if (!draft.tw) {
                const t = serializeEd(ed).text;
                if (layoutText({ text: t, s: draft.s }).w > limit) draft.tw = limit;
            }
            place(); sendTextDraft();
        }
        function startBox() {
            const scale = view.k * uiZ;
            const rect = getComputedStyle(frame);
            const w = parseFloat(rect.width) / scale, h = parseFloat(rect.height) / scale;
            const box = { s: draft.s, tw: draft.tw, textH: draft.textH, text: serializeEd(ed).text };
            return { box, scale, f: { cx: draft.wx + w / 2, cy: draft.wy + h / 2, w, h, rot: existing?.rot || 0 } };
        }
        const outline = document.createElement('div');
        outline.className = 'bd-text-outline';
        frame.append(outline);
        for (const id of ['nw','n','ne','e','se','s','sw','w']) {
            const grip = document.createElement('button');
            grip.className = 'bd-text-grip'; grip.type = 'button'; grip.dataset.handle = id;
            grip.title = /[ew]/.test(id) ? 'Ширина абзаца' : 'Высота рамки';
            grip.setAttribute('aria-label', grip.title);
            const sx = id.includes('e') ? 1 : id.includes('w') ? -1 : 0;
            const sy = id.includes('s') ? 1 : id.includes('n') ? -1 : 0;
            grip.style.left = (sx + 1) * 50 + '%';
            grip.style.top = (sy + 1) * 50 + '%';
            grip.style.cursor = (sx * sy > 0 ? 'nwse' : sx * sy < 0 ? 'nesw' : sx ? 'ew' : 'ns') + '-resize';
            outline.append(grip);
            let start;
            function adjust({ box, scale, f }, dx, dy) {
                const n = resizeParagraph(box, f, id, f.w + dx * sx / scale, f.h + dy * sy / scale);
                Object.assign(draft, { wx: n.x, wy: n.y, tw: n.tw, textH: n.textH });
                refresh();
            }
            grip.onpointerdown = e => {
                e.preventDefault();
                grip.setPointerCapture(e.pointerId);
                start = { ...startBox(), x: e.clientX, y: e.clientY };
            };
            grip.onpointermove = e => {
                if (!start || !grip.hasPointerCapture(e.pointerId)) return;
                const d = rotPt(e.clientX - start.x, e.clientY - start.y, 0, 0, -start.f.rot);
                adjust(start, d.x, d.y);
            };
            grip.onlostpointercapture = () => { start = null; };
            grip.onkeydown = e => {
                e.stopPropagation();
                if (e.key.startsWith('Arrow')) {
                    e.preventDefault();
                    const step = (e.shiftKey ? 10 : 1) * (/Up|Left/.test(e.key) ? -1 : 1);
                    adjust(startBox(), step, step);
                }
                if (e.key === 'Escape') ed.focus();
            };
        }
        ed.addEventListener('input', refresh);
        const clearGlyph = bindGlyphMotion(ed,frame,outline,existing?.rot || 0);
        ed.addEventListener('paste', (e) => {
            // только простой текст
            e.preventDefault(); e.stopPropagation();
            const t = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
            if (!/^mf-board:/.test(t)) document.execCommand('insertText', false, t);
        });
        ed.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.target !== ed) {                     // клавиши внутри формулы
                if (e.key === 'Escape') { e.preventDefault(); const c = e.target.closest('.bd-chip'); if (c && c.__f) leaveFormula(c.__f, 1); }
                return;
            }
            const k = e.key.toLowerCase();
            if (((e.ctrlKey || e.metaKey) && (k === 'm' || k === 'ь')) || (e.altKey && (e.key === '=' || e.code === 'Equal'))) { e.preventDefault(); insertFormula(); }
            else if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); closeText(); }
            else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); document.execCommand('insertText', false, '\n'); }
        });
        // Переход на поле размера, цвет или клавиатуру формул не завершает ввод.
        const props = $('bdProps');
        const leave = () => setTimeout(() => {
            const a = document.activeElement;
            if (textEd !== draft || frame.contains(a) || props.contains(a) || $('bdFx').contains(a)) return;
            closeText();
        }, 0);
        frame.addEventListener('focusout', leave);
        props.addEventListener('focusout', leave);
        // Сдвигаем вид, сохраняя исходные координаты текста на листе.
        // Это важно у края экрана, когда появляется клавиатура или новая строка.
        const viewport = window.visualViewport;
        function revealTyping() {
            if (textEd !== draft || frame.querySelector('.bd-text-grip:active')) return;
            const area = stage.getBoundingClientRect(), box = frame.getBoundingClientRect();
            const pad = (paragraphPad()+7)*uiZ;
            const top = Math.max(area.top,viewport?.offsetTop || 0)+pad;
            let bottom = Math.min(area.bottom,viewport ? viewport.height+viewport.offsetTop : innerHeight);
            for (const panel of [props,$('bdPages'),$('bdDock'),$('bdFx')]) {
                if (panel.hidden || panel.id === 'bdDock' && getComputedStyle(panel).flexDirection !== 'row') continue;
                const r = panel.getBoundingClientRect();
                // У клавиатуры ещё может идти анимация появления снизу.
                const panelTop = panel.id === 'bdFx' ? area.bottom-(panel.offsetHeight+10)*uiZ : r.top;
                if (r.right > box.left-pad && r.left < box.right+pad) bottom = Math.min(bottom,panelTop);
            }
            bottom -= pad;
            if (bottom <= top) return;
            let rect = box;
            if (box.height > bottom-top || box.width > area.width-2*pad) {
                const sel = getSelection();
                const caret = FX.field?.host.getBoundingClientRect() ||
                    (sel.rangeCount && ed.contains(sel.anchorNode) && sel.getRangeAt(0).getBoundingClientRect());
                if (caret?.height) rect = caret;
            }
            const dx = rect.right > area.right-pad ? rect.right-area.right+pad : Math.min(0,rect.left-area.left-pad);
            const dy = rect.bottom > bottom ? rect.bottom-bottom : Math.min(0,rect.top-top);
            if (Math.abs(dx)<1 && Math.abs(dy)<1) return;
            stopZoom(); userMovedView();
            view.x += dx/(uiZ*view.k); view.y += dy/(uiZ*view.k);
            place(); render(); saveView();
        }
        const watcher = new ResizeObserver(revealTyping);
        watcher.observe(frame); watcher.observe($('bdFx'));
        viewport?.addEventListener('resize',revealTyping);
        draft.detach = () => {
            watcher.disconnect();
            viewport?.removeEventListener('resize',revealTyping);
            clearGlyph();
            props.removeEventListener('focusout', leave);
        };
        let caret;
        ed.addEventListener('focusout', e => {
            const selection = getSelection();
            if (e.target === ed && props.contains(e.relatedTarget) && selection.rangeCount &&
                ed.contains(selection.anchorNode)) caret = selection.getRangeAt(0).cloneRange();
        });
        ed.addEventListener('focusin', e => {
            if (e.target !== ed) return;
            hideFxKb();
            if (caret) {
                const selection = getSelection();
                selection.removeAllRanges(); selection.addRange(caret);
                caret = null;
            }
        });
        textEd = draft;
        stage.append(frame);
        place(); render();
        setTimeout(sendTextDraft, 0);
        ed.focus({ preventScroll: true });
        caretAt(ed.lastChild && ed.lastChild.nodeType === 3 ? ed.lastChild : ed, true);
        if (existing && hasMath(existing.text) && !(window.MathJax && MathJax.tex2svg)) loadMathJax().catch(() => {});
    }
    function closeText() {
        if (!textEd) return;
        const { ed, frame, dep, wx, wy, s, col, existing, tw, textH } = textEd;
        textEd.detach?.();
        textEd = null;
        if (shared) writePeer({ draft: null });
        hideFxKb();
        const r = serializeEd(ed);
        const text = r.text.replace(/\s+$/, '');
        frame.remove();
        if (hasMath(text)) loadMathJax().then(() => { layoutCache.clear(); render(); }, () => {});
        const data = { text };
        if (dep) {
            const p = PT(dep.r[0]);
            data.dep = p ? { ...dep, dx: wx - p[0], dy: wy - p[1] } : dep;
        }
        if (tw && tw !== existing?.tw) data.tw = tw;
        if (textH != null && textH !== existing?.textH) data.textH = textH;
        if (existing?.c != null && col !== existing.c) data.c = col;
        if (existing?.s != null && s !== existing.s) data.s = s;
        if (r.fx.some(Boolean)) data.fx = r.fx;
        if (existing) {
            const current = byId(existing.id);
            // Не восстанавливаем удалённый кем-то объект и не перезаписываем чужие
            // изменения позиции/цвета, если правили только содержание.
            const changed = text !== existing.text || JSON.stringify(data.fx) !== JSON.stringify(existing.fx);
            if (current && (data.s || data.c || data.tw || data.textH != null || changed)) {
                if (!text) commit({ del: [clone(current)] });
                else {
                    if (!changed) { delete data.text; delete data.fx; }
                    const n = Object.assign({}, current, data);
                    if (data.tw || data.textH != null) {
                        // Отступ подписи меняется относительно актуальной позиции точки.
                        const dx = wx - existing.x, dy = wy - existing.y;
                        n.x += dx; n.y += dy;
                        if (n.dep?.k === 'caption') n.dep = { ...n.dep, dx: n.dep.dx + dx, dy: n.dep.dy + dy };
                    }
                    if (changed && !data.fx) delete n.fx;
                    commit({ mod: [[clone(current), n]] });
                }
            }
        } else if (text) {
            commit({ add: [Object.assign({ id: rid(12), z: newZ(), t: 'text', x: wx, y: wy, s, c: col, w: 0 }, data)] });
        }
        render();
    }

    // ================= «РЕШИТЬ» НАД ФОТО И ТЕКСТОМ =================
    // Как на странице мини-сервисов: фото распознаёт нейросеть (api/ai-task.js, режим board —
    // все задачи с фото по отдельности), пример решает алгебраический калькулятор (MFSolver),
    // геометрическую задачу — геометрический решатель (geo-problem.js), остальное — нейросеть.
    // Решение пишется прямо на доску обычными объектами — текст с формулами, точки, отрезки,
    // окружности — под исходным фото/текстом; каждую часть потом можно править как обычно.
    const solving = new Map();   // id → { done, total } — прогресс на кнопке
    let solveBtns = [];
    const sketchBusy = new Set();
    const allowAction = action => canEdit() && (!shared || shared.owner || !(action === 'sketch' ? shared.noSketch : shared.noSolve));
    const SOLVABLE = (it) => it.dep?.k !== 'caption' && (it.t === 'img' || (it.t === 'text' && String(it.text).trim().length > 1)) && !it.sol;
    const actionPanels = new Map();
    const actionPaths = {
        solve:'M4 13l5 5L20 6',
        similar:'M3 8q4-4 9 0t9 0M3 16q4-4 9 0t9 0',
        sketch:'M3 20 9 4l12 16z M9 4v16 M9 16h4v4'
    };
    function actionPanel(id, actions) {
        let p = actionPanels.get(id);
        if (!p) {
            const box = document.createElement('div');
            box.className = 'bd-task-actions';
            box.setAttribute('role','group');
            box.setAttribute('aria-label','Действия с условием');
            box.addEventListener('click', e => {
                const b = e.target.closest('button'), it = byId(id);
                if (!it || !b || b.disabled || !allowAction(b.dataset.action)) return;
                if (b.dataset.action === 'sketch') sketchItem(it);
                else if (b.dataset.action === 'similar') similarItem(it);
                else solveToggle(it);
            });
            stage.append(box);
            p = { box };
            actionPanels.set(id,p);
        }
        const key = JSON.stringify(actions);
        if (key !== p.key) {
            p.key = key;
            p.box.replaceChildren(...actions.map(([action,title,pending],i) => {
                const b = document.createElement('button');
                b.className = 'bd-btn'; b.dataset.action = action;
                b.style.setProperty('--row',i); b.disabled = pending;
                b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+actionPaths[action]+'"/></svg>';
                b.append(title);
                return b;
            }));
        }
        return p.box;
    }
    function drawSolveBtns() {
        solveBtns = [];
        const show = new Set([...solving.keys(), ...sketchBusy]);
        const visible = new Set();
        if (tool === 'select' && sel.length === 1 && !historyMotion?.plan.ids.has(sel[0])) show.add(sel[0]);
        if (cur || drag || textEd || zoomMotion?.focus) show.clear();
        if (mobileBoard() && show.size > 1) {
            const focused = tool === 'select' && sel.length === 1 && show.has(sel[0]) && SOLVABLE(byId(sel[0]) || {}) ? sel[0] : [...show].at(-1);
            show.clear(); show.add(focused);
        }
        for (const it of [...show].map(byId).filter(Boolean)) {
            if (!inView(it) || !SOLVABLE(it)) continue;
            const b = bounds(it), s = toScreen(b.x, b.y), e = toScreen(b.x + b.w, b.y + b.h);
            if (e.x < 0 || e.y < 0 || s.x > W || s.y > H) continue;
            const st = solving.get(it.id), busy = !!st;
            const sols = items.filter((x) => x.sol === it.id), shown = sols.some((x) => !x.hid);
            const label = !busy ? (!sols.length ? 'Решить' : shown ? 'Скрыть решение' : 'Показать решение') : st.total > 1 ? 'Решаю ' + st.done + ' из ' + st.total + '…' : st.total ? 'Решаю…' : 'Распознаю…';
            const actions = [];
            if (allowAction('solve') && !sketchBusy.has(it.id)) {
                actions.push(['solve', label, busy]);
                if (!busy) actions.push(['similar', simBusy.has(it.id) ? 'Составляю…' : 'Похожая', simBusy.has(it.id)]);
            }
            if (!busy && allowAction('sketch')) {
                actions.push(['sketch', sketchBusy.has(it.id) ? 'Черчу…' : 'Начертить по условию', sketchBusy.has(it.id)]);
            }
            if (!actions.length) continue;
            const box = actionPanel(it.id,actions);
            visible.add(it.id);
            box.hidden = false;
            if (mobileBoard()) {
                // Панель действий закреплена над нижней панелью; положение задачи на холсте не влияет на доступность кнопок.
                // На телефоне клики обрабатывают настоящие DOM-кнопки (не canvas).
                continue;
            }
            const left = getComputedStyle($('bdDock')).flexDirection === 'column' ? 63 : 6;
            const w = 195, h = coarse ? 38 : 32;
            const bottom = H - (left === 6 ? 110 : 58) - actions.length*h - 10;
            const gap = 14 + (it.t === 'text' ? paragraphPad() : 0);
            let x = e.x + gap, y = s.y;
            if (x + w > W-5) {
                if (s.x-w-gap >= left) x = s.x-w-gap;
                else {
                    x = Math.max(left,Math.min(s.x,W-w-5));
                    y = e.y+gap <= bottom ? e.y+gap : s.y-h*actions.length-gap-54;
                }
            }
            y = Math.max(5,Math.min(y,bottom));
            box.style.left = x+'px'; box.style.top = y+'px';
            box.style.setProperty('--action-h',h+'px');
            box.style.transformOrigin = x < s.x ? 'right top' : 'left top';
            actions.forEach(([action,,pending],i) => solveBtns.push({id:it.id, x:x+5, y:y+5+h*i, w:w-10, h, action, pending}));
        }
        for (const [id,p] of actionPanels) {
            if (visible.has(id) || p.box.hidden) continue;
            p.box.hidden = true;
            setTimeout(() => {
                if (p.box.hidden) { p.box.remove(); actionPanels.delete(id); }
            },210);
        }
    }

    async function aiPost(body) {
        deskOffline();
        const hd = { 'content-type': 'application/json' };
        try { const u = window.Auth && Auth.getCurrentUser && Auth.getCurrentUser(); if (u) hd.authorization = 'Bearer ' + (await u.getIdToken()); } catch (e) {}
        const r = await fetch('/api/ai-task', { method: 'POST', headers: hd, body: JSON.stringify(body) }).catch((e) => { if (DESK) throw new Error('нет подключения к интернету'); throw e; });
        const d = await r.json().catch(() => null);
        if (DESK && r.status === 401) throw new Error('функции нейросети требуют входа — откройте доску на сайте math-frame.vercel.app');
        if (!r.ok) throw new Error((d && d.error) || ('ошибка сервера (' + r.status + ')'));
        return d || {};
    }
    // картинка → JPEG data URL (как на мини-сервисах)
    function imgToJpeg(src) {
        return new Promise((ok, fail) => {
            const im = new Image();
            im.onload = () => {
                const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
                c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
                const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
                ok(c.toDataURL('image/jpeg', .86));
            };
            im.onerror = () => fail(new Error('не удалось открыть картинку'));
            im.src = src;
        });
    }
    // LaTeX (формулы, набранные вручную) → линейная запись калькулятора
    function latexToLinear(l) {
        let s = String(l);
        for (let k = 0; k < 6; k++) {
            s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
                .replace(/\\sqrt\[([^\]]*)\]\{([^{}]*)\}/g, 'root($1,$2)').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)')
                .replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/_\{([^{}]*)\}/g, '_$1');
        }
        return s.replace(/\\left|\\right/g, '').replace(/\\cdot|\\times/g, '*').replace(/\\div/g, '/').replace(/\\pi/g, 'pi')
            .replace(/\\le(q)?/g, '<=').replace(/\\ge(q)?/g, '>=').replace(/\\ne(q)?/g, '!=').replace(/\\operatorname\{([^{}]*)\}/g, '$1')
            .replace(/\\(sin|cos|tan|tg|cot|ctg|ln|log|lg|arcsin|arccos|arctan)/g, '$1').replace(/\\[a-z]+/gi, '').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
    }
    // текст объекта с формулами → обычная запись (формулы — линейно, для решателей)
    function textForSolve(it) {
        let k = 0;
        return String(it.text).replace(/\$([^$]+)\$/g, (m, l) => {
            const fx = it.fx && it.fx[k++];
            if (fx && window.MathField) {
                try { const f = new MathField(document.createElement('div'), {}); f.setTree(JSON.parse(fx)); return f.expr(); } catch (e) {}
            }
            return latexToLinear(l);
        });
    }
    // несколько задач в одном тексте: нумерация «1.», «2)», «№3», «а)» — или по строке на пример
    function splitProblems(text) {
        const lines = String(text).split('\n').map((l) => l.trim()).filter(Boolean);
        const NUM = /^(?:№\s*\d+[.)]?|\d+\s*[.)]|[а-гa-d]\))\s*/i;
        if (lines.filter((l) => NUM.test(l)).length >= 2) {
            const out = [];
            for (const l of lines) { if (NUM.test(l) || !out.length) out.push(l.replace(NUM, '')); else out[out.length - 1] += ' ' + l; }
            return out.filter(Boolean);
        }
        if (lines.length > 1 && lines.every((l) => !/[а-яё]{3,}/i.test(l) && /[=<>]|\d/.test(l))) return lines;
        return [lines.join(' ')];
    }
    let geoMods = null;
    const loadGeo = () => (geoMods = geoMods || Promise.all([import('/assets/js/geo/geo-problem.js'), import('/assets/js/geo/geo-ai.js')]).catch((e) => { geoMods = null; throw e; }));
    // одна задача → { steps: [строки с $…$], answer, sketch?, notes, error? }
    async function solveOne(text) {
        const [GP, GA] = await loadGeo();
        if (!GP.checkProblemText(text)) {
            const r = await GP.solveGeometryProblem(text, { ai: GA.aiParseGeometry, aiSolve: GA.aiSolveGeometry, theme: isLight() ? 'light' : 'dark' });
            if (r.ok) {
                const steps = r.stepsMd ? r.stepsMd : r.steps.map((s) => htmlToText(s.html));
                const answer = r.answerMd || r.answers.map((a) => htmlToText(GP.answerText(a))).join('; ');
                return { steps, answer, sketch: r.sketch || modelSketch(r), notes: (r.notes || []).map(htmlToText) };
            }
            if (r.invalid) { /* не геометрия — пробуем как алгебру */ } else return { error: htmlToText(r.error || 'не удалось решить') };
        }
        const f = GA.extractFormula(text) || (!/[а-яё]{3,}/i.test(text) ? text : null);
        if (f && window.MFSolver && window.MFMath) {
            const lin = MFMath.normalizeLinear(f), rows = lin.indexOf(';') >= 0 ? lin.split(';') : null;
            const r = rows ? MFSolver.solve({ rows }) : MFSolver.solve({ linear: lin });
            if (!r.error) return algSteps(r);
        }
        const d = await GA.aiSolveAlgebra(text);
        return { steps: d.steps, answer: d.answer, notes: ['Решено нейросетью — проверьте рассуждения.'] };
    }
    function algSteps(r) {
        const out = [];
        (function walk(list) {
            for (const st of list) {
                if (st.group) { out.push('**' + st.group + '**'); walk(st.steps || []); continue; }
                if ((st.lvl || 0) > 1) continue;
                out.push([st.text, st.tex ? '$' + st.tex + '$' : ''].filter(Boolean).join('\n'));
            }
        })(r.steps || []);
        const a = r.answer;
        const answer = a ? a.items.map((x) => '$' + x.tex + '$').join(';  ') + (a.note ? ' (' + a.note + ')' : '') : '';
        return { steps: out, answer };
    }
    function htmlToText(h) {
        return String(h || '').replace(/<sup>(.*?)<\/sup>/g, (m, x) => (x === '2' ? '²' : x === '3' ? '³' : '^' + x)).replace(/<sub>(.*?)<\/sub>/g, '$1')
            .replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
            .replace(/√\(([^()]*)\)/g, (m, x) => '$\\sqrt{' + x.replace(/·/g, '\\cdot ') + '}$').replace(/√(\d+(?:,\d+)?)/g, '$\\sqrt{$1}$');
    }
    // чертёж из модели геометрического решателя: фигура, построения (пунктиром), искомое
    function modelSketch(r) {
        if (!r.model || !r.ir) return null;
        const pts = {}, M = r.model.pts;
        for (const n in M) if (M[n] && isFinite(M[n].x) && isFinite(M[n].y)) pts[n] = [M[n].x, M[n].y];
        const V = r.ir.figure.vertices, segments = [], dashed = [], highlight = [];
        V.forEach((v, i) => segments.push([v, V[(i + 1) % V.length]]));
        for (const c of r.ir.constructions || []) {
            if (c.kind === 'bisector' || c.kind === 'median' || c.kind === 'altitude') dashed.push([c.vertex, c.point]);
            else if (c.kind === 'bisectorMeet') c.vertices.forEach((v) => dashed.push([v, c.point]));
            else if (c.kind === 'intersection') c.lines.forEach((l) => segments.push([l[0], l[1]]));
            else if (c.kind === 'segment') segments.push([c.seg[0], c.seg[1]]);
        }
        for (const f of r.ir.find || []) if (f.seg && pts[f.seg[0]] && pts[f.seg[1]]) highlight.push([f.seg[0], f.seg[1]]);
        return { points: pts, segments, dashed, highlight };
    }
    // Эскиз стереометрии — настоящий редактируемый объект solid. Масштаб
    // показа хранится отдельно от математических координат (exact3).
    function sketchSolid(sk, x0, y0, wT) {
        let it;
        if (sk.solid) {
            const {kind,dimensions,labels} = sk.solid;
            if (!solidFields[kind] || !Array.isArray(dimensions) || dimensions.length !== solidFields[kind].length ||
                dimensions.some(v=>!Number.isFinite(v)||v<=0)) return null;
            const [sx,sy,sz] = exactSolidAxes(kind,...dimensions);
            it = {t:'solid',kind,sx,sy,sz,exact3:true,sketch3:true,
                lb:solidModel(kind).lb.map((n,i)=>labels?.[i] ?? n ?? '')};
            it.lb=Array.from(it.lb,n=>n || '');
        } else {
            const pts=sk.points || {}, names=Object.keys(pts);
            if(!names.length||names.some(n=>!Array.isArray(pts[n])||pts[n].length!==3||pts[n].some(v=>!Number.isFinite(v))))return null;
            const index=new Map(names.map((n,i)=>[n,i]));
            const topology=[], dashed=[];
            for (const row of [...(sk.faces||[]),...(sk.segments||[]),...(sk.dashed||[]),...(sk.highlight||[])]) {
                if(!Array.isArray(row)||row.length<2||row.some(n=>!index.has(n)))continue;
                topology.push(row.map(n=>index.get(n)+1).join(' '));
            }
            for(const [a,b] of sk.dashed||[])if(index.has(a)&&index.has(b))dashed.push([index.get(a),index.get(b)].sort((a,b)=>a-b).join(','));
            const vertices3=names.map(n=>pts[n].join(' ')).join('\n'),topology3=topology.join('\n');
            customSolidModel(vertices3,topology3);
            it={t:'solid',kind:'custom',sx:1,sy:1,sz:1,exact3:true,sketch3:true,vertices3,topology3,
                lb:names.map(n=>n.startsWith('_')?'':n),dashed3:dashed.join(';')};
        }
        Object.assign(it,{c:'ink',lw:2.5,pointW:2,yaw:initialSolidYaw(it.kind),pitch:.38,cx:0,cy:0});
        solidFit(it);
        // Fit projected appearance only; coordinates + true edge lengths stay exact.
        it.scale3 = Math.min(wT / Math.max(it.w, 1e-6), wT * .8 / Math.max(it.h, 1e-6));
        if (!Number.isFinite(it.scale3)||it.scale3<=0) return null;
        solidFit(it);
        const pad=24*wT/300;
        it.cx += x0+pad-it.x; it.cy += y0+pad-it.y;
        solidFit(it);
        return { list:[it], h:it.h+2*pad };
    }
    // Единица доски = UNIT мировых пикселей. Эскиз не масштабируем
    // для подгонки под экран: измерения должны соответствовать условию.
    function sketchItems(sk, x0, y0, wT) {
        if (sk && (sk.solid || Object.values(sk.points||{}).some(v=>Array.isArray(v)&&v.length===3))) {
            return sketchSolid(sk,x0,y0,wT) || {list:[],h:0};
        }
        const P = {};
        for (const [n, v] of Object.entries((sk && sk.points) || {})) if (Array.isArray(v) && isFinite(v[0]) && isFinite(v[1])) P[n] = v;
        const names = Object.keys(P);
        if (!names.length || (names.length < 2 && !sk.circles?.length)) return { list: [], h: 0 };
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        const ext = (x, y) => { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); };
        names.forEach((n) => ext(P[n][0], P[n][1]));
        const circles = ((sk && sk.circles) || []).map((c) => { const ctr = typeof c.center === 'string' ? P[c.center] : c.center; return ctr && +c.radius > 0 ? { c: ctr, r: +c.radius } : null; }).filter(Boolean);
        circles.forEach((c) => { ext(c.c[0] - c.r, c.c[1] - c.r); ext(c.c[0] + c.r, c.c[1] + c.r); });
        const bh = Math.max(1e-6, y2 - y1), k = UNIT;
        const pad = 24 * (wT / 300);
        const X = (x) => R2(x0 + pad + (x - x1) * k), Y = (y) => R2(y0 + pad + (y2 - y) * k);
        const list = [], ink = 'ink';
        const seg = (s, extra) => { if (Array.isArray(s) && P[s[0]] && P[s[1]]) list.push(Object.assign({ t: 'line', c: ink, w: 2.5, x1: X(P[s[0]][0]), y1: Y(P[s[0]][1]), x2: X(P[s[1]][0]), y2: Y(P[s[1]][1]) }, extra)); };
        (sk.segments || []).forEach((s) => seg(s));
        (sk.dashed || []).forEach((s) => seg(s, { ls: 'dash', dl: 1, w: 2 }));
        (sk.highlight || []).forEach((s) => seg(s, { c: '#e5484d', w: 3.5 }));
        circles.forEach((c) => list.push({ t: 'circle', c: ink, w: 2.5, nc: 1, x1: X(c.c[0]), y1: Y(c.c[1]), x2: R2(X(c.c[0]) + c.r * k), y2: Y(c.c[1]) }));
        names.forEach((n) => list.push({ t: 'point', c: ink, w: 2, x: X(P[n][0]), y: Y(P[n][1]), label: n }));
        return { list, h: bh * k + 2 * pad };
    }
    // Отдельный запрос на эскиз. Не вызываем ни один из решателей.
    async function sketchItem(it) {
        if (sketchBusy.has(it.id) || !allowAction('sketch')) return;
        const session = shared, board = localId, pg = curPage;
        const source = () => {
            const current = byId(it.id);
            if (session === shared && board === localId && pg === curPage && allowAction('sketch') &&
                current && inView(current) && current.src === it.src && current.text === it.text) return current;
        };
        sketchBusy.add(it.id); render();
        try {
            const text = it.t === 'img' ?
                (await aiPost({ task: 'ocr', mode: 'geometry', image: await imgToJpeg(it.src) })).text : textForSolve(it);
            if (!source()) return;
            const { sketch } = await aiPost({ task: 'sketch', text });
            const current = source();
            if (!current) return;
            const b = bounds(current), width = Math.min(350, W * .7, H * .65) / view.k;
            const { list } = sketchItems(sketch, b.x, b.y + b.h + 12 / view.k, width);
            if (!list.length) throw new Error('В условии не нашлось фигур');
            const z = newZ(), made = [];
            for (const obj of list) {
                obj.id = rid(12);
                const name = obj.label;
                delete obj.label;
                made.push(obj);
                if (obj.t === 'point' && name && !name.startsWith('_')) {
                    const dx = 8 / view.k, dy = -28 / view.k;
                    made.push({ id: rid(12), t: 'text', s: 18 / view.k, w: 0, c: 'ink', text: name,
                        x: R2(obj.x + dx), y: R2(obj.y + dy), dep: { k: 'caption', r: [obj.id], dx, dy } });
                }
            }
            made.forEach((obj, i) => { obj.z = z + i * .001; });
            if (commit({ add: made }) !== false) {
                selectMade(made);
                const f=groupFrame([current,...made]);
                const a=toScreen(f.cx-f.w/2,f.cy-f.h/2), z=toScreen(f.cx+f.w/2,f.cy+f.h/2);
                if(a.x<45||a.y<30||z.x>W-18||z.y>H-100)focusBoard(f,true);
            }
        } catch (e) {
            if (source()) toast('Не удалось начертить: ' + e.message);
        } finally { sketchBusy.delete(it.id); render(); }
    }

    // перенос длинных строк по словам (формулы $…$ не разрываем)
    function wrapText(t, max) {
        return String(t).split('\n').map((line) => {
            const toks = line.match(/\$[^$]*\$|\S+/g) || [];
            const out = []; let curL = '', len = 0;
            for (const tk of toks) {
                const tl = tk[0] === '$' ? Math.min(30, tk.length * .6) : tk.length;
                if (curL && len + tl + 1 > max) { out.push(curL); curL = tk; len = tl; } else { curL += (curL ? ' ' : '') + tk; len += tl + (curL === tk ? 0 : 1); }
            }
            if (curL) out.push(curL);
            return out.join('\n');
        }).join('\n');
    }
    // условие для заголовка: пример — формулой, текст — как есть
    function problemTitle(t) {
        if (!/[а-яё]{3,}/i.test(t) && window.MFMath) {
            try { const parts = MFMath.normalizeLinear(t).split(';').map((x) => { const sides = x.split(/(<=|>=|!=|=|<|>)/); return sides.map((p) => (/^(<=|>=|!=|=|<|>)$/.test(p) ? ({ '<=': '\\le', '>=': '\\ge', '!=': '\\ne' }[p] || p) : MFMath.tex(MFMath.parse(p), 0))).join(' '); }); return '$' + parts.join(';\\ ') + '$'; } catch (e) {}
        }
        return t.length > 160 ? t.slice(0, 157) + '…' : t;
    }
    // Решить → Скрыть решение → Показать решение: решение не удаляется, а прячется (hid),
    // поэтому показывается снова мгновенно, без повторного решения; «Отменить» тоже работает.
    function solveToggle(it) {
        const sols = items.filter((x) => x.sol === it.id);
        if (!sols.length) return solveItem(it);
        const hide = sols.some((x) => !x.hid);
        commit({ mod: sols.map((x) => { const n = clone(x); if (hide) n.hid = 1; else delete n.hid; return [clone(x), n]; }) });
        sel = [it.id]; render();
    }
    async function solveItem(it) {
        if (solving.has(it.id)) return;
        const prog = { done: 0, total: 0 };
        solving.set(it.id, prog); render();
        try {
            let probs;
            if (it.t === 'img') {
                const d = await aiPost({ task: 'ocr', mode: 'board', image: await imgToJpeg(it.src) });
                probs = String(d.text || '').split(/\n\s*-{3,}\s*\n?/).map((x) => x.trim()).filter(Boolean);
                if (!probs.length) throw new Error('на фото не нашлось задач');
            } else probs = splitProblems(textForSolve(it));
            prog.total = probs.length; render();
            // все задачи решаются параллельно (по 4 одновременно), у каждой — свой предел времени
            const results = new Array(probs.length);
            let next = 0;
            const worker = async () => {
                while (next < probs.length) {
                    const i = next++;
                    try {
                        results[i] = await Promise.race([solveOne(probs[i]),
                            new Promise((_, no) => setTimeout(() => no(new Error('решение заняло слишком много времени')), 90000))]);
                    } catch (e) { results[i] = { error: e && e.message ? e.message : String(e) }; }
                    prog.done++; render();
                }
            };
            await Promise.all(Array.from({ length: Math.min(4, probs.length) }, worker));
            await loadMathJax().catch(() => {});
            layoutCache.clear();
            const b = bounds(it), s = Math.max(12, Math.min(30, it.t === 'text' ? it.s : b.w / 28)), gap = s * .9;
            const x0 = b.x, wrapN = Math.max(40, Math.round(Math.max(b.w, s * 28) / (s * .55)));
            let y = b.y + b.h + gap * 1.5;
            const made = [];
            const addText = (text, extra) => {
                const t = Object.assign({ t: 'text', x: R2(x0), y: R2(y), s, c: 'ink', w: 0, text: wrapText(text, wrapN), sol: it.id }, extra);
                made.push(t); y += layoutText(t).h + gap * .5;
                return t;
            };
            for (let i = 0; i < probs.length; i++) {
                const res = results[i];
                addText((probs.length > 1 ? '№' + (i + 1) + '. ' : '') + problemTitle(probs[i]), { c: '#3e8bff' });
                if (res.error) { addText('Не получилось решить: ' + res.error, { c: '#e5484d', s: s * .85 }); y += gap; continue; }
                if (res.sketch) {
                    const sk = sketchItems(res.sketch, x0, y, Math.min(Math.max(b.w, 260), s * 18));
                    sk.list.forEach((x) => { x.sol = it.id; made.push(x); });
                    y += sk.h + gap * .5;
                }
                addText(res.steps.map((st, k) => (/^\*\*/.test(st) ? st.replace(/\*\*/g, '') : (k + 1) + ') ' + st)).join('\n'));
                if (res.answer) addText('Ответ: ' + res.answer, { c: '#30a46c' });
                if (res.notes && res.notes.length) addText(res.notes.join(' '), { s: s * .75 });
                y += gap;
            }
            const list = made.map((x, k) => Object.assign(x, { id: rid(12), z: newZ() + k * 1e-3 }));
            if (commit({ add: list }) !== false) { setTool('select'); sel = [it.id]; }
        } catch (e) {
            toast('Не удалось решить: ' + (e && e.message ? e.message : e));
        } finally { solving.delete(it.id); render(); }
    }


    // ================= ЖИВОЕ РАСПОЗНАВАНИЕ ПОЧЕРКА =================
    // После паузы bcfg.hd распознаются только штрихи текущего листа.
    // Распознавание формул по изображению включается отдельно в настройках.
    // Замена — одна операция: «Отменить» возвращает рукописные штрихи.
    const hand = { on: lsGet('mf-board-hand', false) === true, pend: [], timer: 0, due: 0, busy: [] };
    function handBtn() {
        const b = $('bdHand'); if (!b) return;
        b.classList.toggle('on', hand.on);
        b.setAttribute('aria-pressed',String(hand.on));
        b.dataset.tip = (hand.on ? 'Распознавание почерка включено' : 'Распознавание почерка: рукописное → печатный текст и формулы') + ' (задержка ' + bcfg.hd + ' с — в настройках доски)';
    }
    function handToggle() {
        hand.on = !hand.on; lsSet('mf-board-hand', hand.on); handBtn();
        if (!hand.on) cancelHand();
        else if (tool !== 'pen') setTool('pen');
        toast(hand.on ? 'Пишите пером — через ' + bcfg.hd + ' с после последнего штриха надпись станет печатным текстом' : 'Распознавание почерка выключено');
        render();
    }
    function cancelHand() {
        handHold();
        hand.pend.length = hand.busy.length = 0;
    }
    function handHold() { clearTimeout(hand.timer); clearTimeout(handTickTimer); hand.due = 0; }
    function handStroke(id) {
        hand.pend.push(id);
        clearTimeout(hand.timer);
        hand.due = Date.now() + bcfg.hd * 1000;
        hand.timer = setTimeout(handRun, bcfg.hd * 1000);
        handTick();
    }
    let handTickTimer = 0;
    function handTick() {   // отсчёт на подсказке
        clearTimeout(handTickTimer);
        if (!hand.due) return;
        renderFast();
        handTickTimer = setTimeout(handTick, 1000);
    }
    function boxOf(list) {
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (const it of list) { const b = bounds(it); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.w); y2 = Math.max(y2, b.y + b.h); }
        return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
    }
    function drawHand() {
        const groups = [];
        const pend = hand.pend.map(byId).filter(Boolean);
        if (pend.length && hand.due) groups.push({ b: boxOf(pend), t: 'Распознаю через ' + Math.max(0, Math.ceil((hand.due - Date.now()) / 1000)) + ' с' });
        for (const g of hand.busy) { const l = g.map(byId).filter(Boolean); if (l.length) groups.push({ b: boxOf(l), t: 'Распознаю…' }); }
        if (!groups.length) return;
        const acc = css('--accent') || '#f2a25c';
        ctx.save(); ctx.font = '600 11px sans-serif'; ctx.textBaseline = 'middle';
        for (const g of groups) {
            const a = toScreen(g.b.x, g.b.y), w = g.b.w * view.k, h = g.b.h * view.k;
            if (bcfg.hf) {
                ctx.strokeStyle = acc; ctx.globalAlpha = .7; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
                ctx.strokeRect(a.x - 6, a.y - 6, w + 12, h + 12); ctx.setLineDash([]); ctx.globalAlpha = 1;
            }
            const tw = ctx.measureText(g.t).width + 14;
            ctx.fillStyle = acc; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(a.x - 6, a.y + h + 10, tw, 18, 9) : ctx.rect(a.x - 6, a.y + h + 10, tw, 18); ctx.fill();
            ctx.fillStyle = css('--bd-on-accent') || '#fff'; ctx.fillText(g.t, a.x + 1, a.y + h + 19.5);
        }
        ctx.restore();
    }
    // --- бесплатное распознавание по штрихам (Google Input Tools — то же, что в Google-клавиатуре):
    // без ключа и без лимита, хорошо понимает русский прописной; формулы (дроби, степени) — не умеет.
    // Строки разделяем сами (по вертикали), каждую распознаём отдельно.
    function splitLines(strokes) {
        // строки — по заметным разрывам в проекции на вертикаль (дробь — числитель, черта,
        // знаменатель — остаётся одной строкой: промежутки в ней меньше высоты символа)
        const bx = strokes.map((it) => ({ it, q: rb(it) })).sort((p, q) => p.q.y - q.q.y);
        const med = median(bx.map((x) => x.q.h).filter((h) => h > 2)) || 20;
        const lines = [];
        for (const x of bx) {
            const ln = lines[lines.length - 1];
            if (ln && x.q.y <= ln.bottom + med * .6) { ln.list.push(x.it); ln.bottom = Math.max(ln.bottom, x.q.y + x.q.h); }
            else lines.push({ list: [x.it], bottom: x.q.y + x.q.h });
        }
        return lines.map((l) => l.list);
    }
    async function googleInk(strokes, lang) {
        deskOffline();
        const b = boxOf(strokes);
        const ink = strokes.map((it) => {
            const xs = [], ys = [];
            for (let i = 0; i < it.p.length; i += 2) { xs.push(Math.round(it.p[i] - b.x)); ys.push(Math.round(it.p[i + 1] - b.y)); }
            return [xs, ys];
        });
        const r = await fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ options: 'enable_pre_space', requests: [{ writing_guide: { writing_area_width: Math.ceil(b.w) + 1, writing_area_height: Math.ceil(b.h) + 1 }, ink, language: lang, max_num_results: 5 }] })
        });
        const d = await r.json();
        if (d[0] !== 'SUCCESS') throw new Error('сервис распознавания недоступен');
        return ((d[1] && d[1][0] && d[1][0][1]) || []).filter((c) => c !== 'scribble');   // «scribble» — жест «зачеркнуть», не текст
    }
    // ---- формулы без лимита: структуру (дроби, степени, индексы, корни) разбираем сами по
    // расположению штрихов, а каждый «ряд» символов распознаёт тот же бесплатный сервис.
    const rb = (it) => { const f = frameOf(it); return { x: f.cx - f.w / 2, y: f.cy - f.h / 2, w: f.w, h: f.h, cx: f.cx, cy: f.cy }; };
    const unionB = (list) => {
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (const it of list) { const q = rb(it); x1 = Math.min(x1, q.x); y1 = Math.min(y1, q.y); x2 = Math.max(x2, q.x + q.w); y2 = Math.max(y2, q.y + q.h); }
        return { x: x1, y: y1, w: x2 - x1, h: y2 - y1, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2 };
    };
    // дробная черта: длинный горизонтальный штрих, над и под которым (в его ширину) есть штрихи
    function fracBar(strokes) {
        let best = null;
        for (const f of strokes) {
            const q = rb(f);
            if (q.w < 3 * Math.max(q.h, 1) || q.w < 8) continue;
            const inX = (o) => { const c = rb(o).cx; return c > q.x && c < q.x + q.w; };
            const above = strokes.filter((o) => o !== f && inX(o) && rb(o).cy < q.cy);
            const below = strokes.filter((o) => o !== f && inX(o) && rb(o).cy > q.cy);
            if (above.length && below.length && (!best || q.w > best.q.w)) best = { f, q, above, below };
        }
        return best;
    }
    // знак корня: штрих, низшая точка которого в левой части, а правый конец — наверху;
    // внутри его рамки справа — подкоренное
    function isRadical(it) {
        const q = rb(it), p = it.p;
        if (!p || q.w < 10 || q.h < 10) return false;
        let lo = 0, ri = 0;
        for (let i = 0; i < p.length; i += 2) { if (p[i + 1] > p[lo + 1]) lo = i; if (p[i] > p[ri]) ri = i; }
        const n = p.length / 2, li = lo / 2;
        // «галочка»: низшая точка — внутри штриха (не на конце), начало выше неё, правый конец наверху
        return li > n * .05 && li < n * .75 && p[1] < p[lo + 1] - q.h * .15 && p[lo] < q.x + q.w * .45 && p[ri + 1] < q.y + q.h * .3 && q.w > q.h * .8;
    }
    // символы ряда: штрихи, перекрывающиеся по горизонтали, — один символ
    function symbols(strokes) {
        const arr = strokes.map((it) => ({ it, q: rb(it) })).sort((a, c) => a.q.x - c.q.x), out = [];
        for (const s of arr) {
            const L = out[out.length - 1];
            if (L && s.q.x < L.x2 - Math.min(s.q.w, L.x2 - L.x1) * .3) { L.list.push(s.it); L.x2 = Math.max(L.x2, s.q.x + s.q.w); L.y1 = Math.min(L.y1, s.q.y); L.y2 = Math.max(L.y2, s.q.y + s.q.h); }
            else out.push({ list: [s.it], x1: s.q.x, x2: s.q.x + s.q.w, y1: s.q.y, y2: s.q.y + s.q.h });
        }
        return out.map((c) => Object.assign(c, { h: c.y2 - c.y1, cy: (c.y1 + c.y2) / 2 }));
    }
    const median = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
    function g2tex(t) {
        return String(t).replace(/×/g, '\\times ').replace(/[·*]/g, '\\cdot ').replace(/÷/g, '\\div ').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ')
            .replace(/≠/g, '\\ne ').replace(/±/g, '\\pm ').replace(/π/g, '\\pi ').replace(/∞/g, '\\infty ').replace(/√/g, '\\surd ').trim();
    }
    async function gMath(strokes) { const c = await googleInk(strokes, 'en'); return g2tex(c[0] || ''); }
    // разметка ряда: роли символов (основа / степень / индекс), корни внутри
    function rowPlan(strokes) {
        const sy = symbols(strokes);
        const tall = sy.filter((c) => c.h > 0), H = median(tall.map((c) => c.h)) || 1, C = median(tall.filter((c) => c.h > H * .35).map((c) => c.cy));
        let prevBase = false;
        return sy.map((c) => {
            const flat = c.h < H * .35;
            const rad = c.list.length > 1 && c.list.find((it) => isRadical(it) && rb(it).w > (c.x2 - c.x1) * .6);
            let role = 'base';
            if (!flat && !rad && prevBase && c.h < H * .85) { if (c.cy < C - H * .3) role = 'sup'; else if (c.cy > C + H * .3) role = 'sub'; }
            if (role === 'base') prevBase = true;
            return Object.assign(c, { role, rad });
        });
    }
    const hasStructure = (strokes) => !!fracBar(strokes) || rowPlan(strokes).some((c) => c.role !== 'base' || c.rad);
    async function parseMath(strokes) {
        if (!strokes.length) return '';
        const fb = fracBar(strokes);
        if (fb) {
            const used = new Set([fb.f, ...fb.above, ...fb.below]);
            const rest = strokes.filter((o) => !used.has(o));
            const left = rest.filter((o) => rb(o).cx <= fb.q.x), right = rest.filter((o) => rb(o).cx >= fb.q.x + fb.q.w);
            const [l, n, d, r] = await Promise.all([parseMath(left), parseMath(fb.above), parseMath(fb.below), parseMath(right)]);
            return l + '\\frac{' + n + '}{' + d + '}' + r;
        }
        // ряд: подряд идущие символы одной роли распознаём вместе
        const plan = rowPlan(strokes), runs = [];
        for (const c of plan) {
            const L = runs[runs.length - 1];
            if (c.rad) runs.push({ role: c.role, rad: c });
            else if (L && !L.rad && L.role === c.role) L.list.push(...c.list);
            else runs.push({ role: c.role, list: c.list.slice() });
        }
        const parts = await Promise.all(runs.map(async (r) => {
            if (r.rad) {
                const sign = r.rad.rad, inside = r.rad.list.filter((o) => o !== sign);
                return '\\sqrt{' + (await parseMath(inside)) + '}';
            }
            return r.role === 'base' ? gMath(r.list) : parseMath(r.list);
        }));
        return runs.map((r, i) => (r.role === 'sup' ? '^{' + parts[i] + '}' : r.role === 'sub' ? '_{' + parts[i] + '}' : parts[i])).join('');
    }
    const mathy = (t) => /[0-9=+×÷^√<>±]/.test(t) && !/[а-яё]{3,}/i.test(t);
    async function handOcrAi(strokes) {
        const b = boxOf(strokes), pad = Math.max(16, b.h * .15);
        // картинка: крупные буквы, ровная линия ~6 px (петли связного письма не слипаются)
        const k = Math.min(1600 / (b.w + 2 * pad), Math.max(400 / (b.h + 2 * pad), 1));
        const cv = document.createElement('canvas');
        cv.width = Math.max(64, Math.ceil((b.w + 2 * pad) * k)); cv.height = Math.max(64, Math.ceil((b.h + 2 * pad) * k));
        const g = cv.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
        g.setTransform(k, 0, 0, k, (pad - b.x) * k, (pad - b.y) * k);
        strokes.forEach((it) => drawItem(g, { t: 'pen', p: it.p, w: 6 / k, c: '#000000' }));
        const d = await aiPost({ task: 'ocr', mode: 'hand', image: cv.toDataURL('image/jpeg', .9) });
        const text = String(d.text || '').replace(/\$\$([^$]+)\$\$/g, '$$$1$').replace(/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g, (m, x, y) => '$' + (x || y) + '$').trim();
        return /^ПУСТО$/i.test(text) ? '' : text;
    }
    async function handRun() {
        hand.due = 0;
        const strokes = hand.pend.splice(0).map(byId).filter(it => it?.t === 'pen' && inView(it) && !it.lk);
        if (!strokes.length || !canEdit()) { render(); return; }
        const ids = strokes.map(it => it.id);
        hand.busy.push(ids); render();
        // Не удаляем другие штрихи или правки, сделанные во время распознавания.
        const valid = () => hand.busy.includes(ids) && canEdit() &&
            strokes.every(it => byId(it.id) === it && inView(it) && !it.lk);
        try {
            const b = boxOf(strokes);
            const lines = splitLines(strokes);
            let gErr = null;
            // по строкам: формула (дробь, степень, корень или цифры со знаками) — разбором структуры,
            // текст — как есть; всё бесплатно и без лимита. Нейросеть — только если включена в настройках.
            const out = await Promise.all(lines.map(async (l) => {
                try {
                    const struct = hasStructure(l);
                    let ru = struct ? '' : ((await googleInk(l, bcfg.hl || 'ru'))[0] || '');
                    if (!struct && !mathy(ru)) return ru;
                    if (!valid()) return '';
                    if (bcfg.hm) { try { const t = await handOcrAi(l); if (t) return t; } catch (e) { /* дальше — без нейросети */ } }
                    if (!valid()) return '';
                    const tex = await parseMath(l);
                    return tex ? '$' + tex + '$' : ru;
                } catch (e) { gErr = e; return ''; }
            }));
            if (!valid()) return;
            if (gErr) throw gErr;
            if (out.some(line => !line.trim())) { toast('Не удалось разобрать надпись — штрихи оставлены'); return; }
            const text = out.join('\n').trim();
            if (hasMath(text)) await loadMathJax().catch(() => {});
            if (!valid()) return;
            const nl = text.split('\n').length;
            const s = Math.max(10, Math.min(120, b.h / nl * .62));
            const t = { id: rid(12), z: newZ(), t: 'text', x: R2(b.x), y: R2(b.y), s, c: strokes[0].c, w: 0, text };
            const L = layoutText(t);
            t.y = R2(b.y + (b.h - L.h) / 2);
            commit({ del: strokes.map(clone), add: [t] });
        } catch (e) {
            toast('Распознавание почерка: ' + (e && e.message ? e.message : e));
        } finally {
            hand.busy = hand.busy.filter((x) => x !== ids);
            render();
        }
    }
    // ================= ЛИСТЫ И ПРЕЗЕНТАЦИЯ =================
    const pageIdx = () => Math.max(0, pages.findIndex((p) => p.id === curPage));
    const pageName = (p, i) => p.name || 'Лист ' + (i + 1);
    function savePages() {
        if (shared) { if (canEdit()) shared.ref.set({ pages, updatedAt: Date.now() }, { merge: true }).catch(syncError); }
        else saveLocal();
        pageBar();
    }
    function goPage(id, noFollow) {
        stopZoom();
        searchMark = null;
        if (!pages.some((p) => p.id === id) || id === curPage) { pageBar(); return; }
        cancelHand();
        if (sectionDraft) endSection(false);
        solidEditor?.close();
        if (textEd) closeText();
        if (lblEd) closeLabel(true);
        if (cmtOpen) closeCmt();
        if (geo) finishGeo(false);
        snapHint = compass = compassDrag = null;
        if (!presentation) pageViews[curPage] = { ...view };
        boardTransition('page', [], pages.findIndex(p => p.id === id) > pageIdx() ? 1 : -1);
        laserEnd();
        cutArea = null; curPage = id; sel = []; cur = null; consPick = [];
        if (localId && !shared) lsSet('mf-board-page-' + localId, id);
        if (pageViews[id]) view = Object.assign({}, pageViews[id]);
        else view = { x: -W / 2, y: -H / 2, k: 1 };
        if (boardEl.classList.contains('present')) fitPage();
        else if (!pageViews[id]) fitPage(1);
        $('bdZoom').textContent = Math.round(view.k * 100) + '%';
        pageBar(); render();
        if (!noFollow) leadSend();
    }
    function addPage() {
        if (!canEdit()) return toast('Владелец доски включил режим «только просмотр»');
        const p = { id: 'p' + rid(8), name: '' };
        pages.splice(pageIdx() + 1, 0, p);
        savePages(); goPage(p.id);
    }
    function delPage(id) {
        if (!canEdit()) return toast('Владелец доски включил режим «только просмотр»');
        if (pages.length < 2) return toast('Это единственный лист');
        const i = pages.findIndex(p => p.id === id);
        if (i < 0 || !confirm('Удалить «' + pageName(pages[i], i) + '» со всеми объектами? Лист можно вернуть кнопкой «Отменить».')) return;
        if (textEd) closeText();
        if (lblEd) closeLabel(true);
        removePage(i, items.filter(it => (it.pg || 'p1') === id));
    }
    function removePage(index, contents, replay = false) {
        const page = pages[index];
        if (curPage === page.id) goPage((pages[index-1] || pages[index+1]).id);
        pages.splice(index, 1);
        const op = { removedPage: { page, index } };
        if (contents.length) op.del = contents.map(clone);
        apply(op, false);
        savePages();
        if (replay) { undo.push(op); syncHistory(); }
        else record(op);
    }
    function pageBar() {
        const el = $('bdPages'); if (!el) return;
        const counter = $('bdPageLbl'), label = (pageIdx() + 1) + ' / ' + pages.length;
        if (counter.textContent !== label) {
            counter.textContent = label;
            if (motionEnabled() && counter.animate) counter.animate([
                { opacity:.3, translate:'0 4px' }, { opacity:1, translate:'0 0' }
            ], { duration:200, easing:'ease-out' });
        }
        $('bdPagePrev').disabled = pageIdx() === 0;
        $('bdPageNext').disabled = pageIdx() === pages.length - 1;
        const m = $('bdPageMenu');
        if (m && !m.hidden) pageMenu();
    }
    // Снимки существуют только в открытом списке. Не загружаем сетевые картинки
    // и MathJax ради миниатюры, не переключаем лист и не трогаем холст доски.
    let pageObserver;
    function pagePreviews(menu, grouped) {
        const list = menu.querySelector('.bd-blist'), queue = new Set();
        let working = false;
        const observer = pageObserver = new IntersectionObserver(entries => {
            for (const {target, isIntersecting} of entries) {
                if (isIntersecting) queue.add(target);
                else queue.delete(target);
            }
            if (!working) paintVisible();
        }, {root:list});
        for (const slot of list.querySelectorAll('.bd-thumb')) observer.observe(slot);

        async function paintVisible() {
            working = true;
            const live = () => observer === pageObserver && !menu.hidden;
            const perf = document.documentElement.classList.contains('mf-perf');
            const budget = perf ? 2 : 4;
            let until = performance.now() + budget;
            while (queue.size && live()) {
                const slot = queue.values().next().value;
                const visible = () => live() && queue.has(slot);
                const scene = grouped.get(slot.closest('li').dataset.pid);
                try {
                    // Один бюджет времени для всех миниатюр, включая расчёт границ.
                    const cv = document.createElement('canvas'), c = cv.getContext('2d');
                    cv.width = perf ? 80 : 160; cv.height = perf ? 50 : 100;
                    c.fillStyle = boardFill(); c.fillRect(0,0,cv.width,cv.height);
                    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
                    const draw = [];
                    for (let it of scene) {
                        if (performance.now() >= until) {
                            await new Promise(requestAnimationFrame); until = performance.now() + budget;
                            if (!visible()) break;
                        }
                        if (it.t === 'text' && hasMath(it.text)) it = {...it,text:it.text.replaceAll('$','')};
                        if (it.t === 'plot') it = {...it,fns:it.fns.map(({e,c}) => ({e,c}))};
                        if (it.t === 'tex' && !texCache.has(paint(it.c)+'|'+it.latex))
                            it = {...it,t:'text',text:it.latex.replaceAll('$',''),s:it.h*.65};
                        const b = bounds(it);
                        if (![b.x,b.y,b.w,b.h].every(Number.isFinite)) continue;
                        x1 = Math.min(x1,b.x); y1 = Math.min(y1,b.y);
                        x2 = Math.max(x2,b.x+b.w); y2 = Math.max(y2,b.y+b.h);
                        draw.push(it);
                    }
                    if (!visible()) continue;
                    // Первое измерение может запустить загрузку шрифта. Границы
                    // и рисунок должны использовать одинаковые метрики.
                    if (document.fonts?.status === 'loading' && draw.some(it => it.t === 'text')) {
                        observer.unobserve(slot); queue.delete(slot);
                        document.fonts.ready.then(() => { if (live()) observer.observe(slot); });
                        continue;
                    }
                    if (draw.length) {
                        const k = .85*Math.min(cv.width/Math.max(1,x2-x1),cv.height/Math.max(1,y2-y1));
                        c.translate(cv.width/2,cv.height/2); c.scale(k,k); c.translate(-(x1+x2)/2,-(y1+y2)/2);
                    }
                    // Общая подложка для всех контрастных штрихов. Пересечения
                    // не должны менять цвет, даже если миниатюра заняла несколько кадров.
                    let base;
                    if (draw.some(it=>it.c==='contrast') && draw.some(it=>it.c!=='contrast')) {
                        base = cv.cloneNode().getContext('2d');
                        base.drawImage(cv,0,0);
                        base.setTransform(c.getTransform());
                    }
                    for (const it of draw) {
                        if (performance.now() >= until) {
                            await new Promise(requestAnimationFrame); until = performance.now() + budget;
                            if (!visible()) break;
                        }
                        let im;
                        if (it.t === 'img') {
                            im = imgCache.get(it.id);
                            if (im?.getAttribute('src') !== it.src) {
                                im = new Image();
                                if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(it.src)) im.src = it.src;
                            }
                            if (!im.complete) await im.decode().catch(() => {});
                            if (!visible()) break;
                        }
                        if (it.c === 'contrast' && !im) drawList(c,[it],base?.canvas || inkColor());
                        else {
                            drawItem(c,it,im);
                            if (base) drawItem(base,it,im);
                        }
                    }
                    if (visible()) slot.append(cv);
                } catch { /* Повреждённый объект не мешает навигации по другим листам. */ }
                if (queue.delete(slot)) observer.unobserve(slot);
            }
            working = false;
        }
    }
    function pageMenu() {
        const menu = $('bdPageMenu'), grouped = new Map(pages.map(p => [p.id, []]));
        for (const it of items) if (!it.hid) grouped.get(it.pg || 'p1')?.push(it);
        pageObserver?.disconnect();
        const active = document.activeElement?.closest('#bdPageMenu [data-pid]');
        menu.innerHTML = '<h4>Листы</h4><ul class="bd-blist">' + pages.map((p, i) => {
            const current = p.id === curPage, name = esc(pageName(p,i)), count = grouped.get(p.id).length;
            return `<li class="bd-brow${current ? ' cur' : ''}" data-pid="${esc(p.id)}">
                <button class="bd-bopen" data-act="go" title="${name}" ${current ? 'aria-current="page"' : ''}>
                  <span class="bd-thumb" aria-hidden="true"></span>
                  <span class="bd-page-name"><b>${name}</b>
                    <small>${p.name ? 'Лист '+(i+1)+' · ' : ''}<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><title>объектов</title><path d="M1 5 8 1.5 15 5 8 8.5zM1 8l7 3.5L15 8M1 11l7 3.5 7-3.5"/></svg>${count}</small>
                  </span>
                </button>
                <button class="bd-btn" data-act="up" title="Выше" ${i ? '' : 'disabled'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>
                <button class="bd-btn" data-act="ren" title="Переименовать">${I_EDIT}</button>
                <button class="bd-btn" data-act="del" title="Удалить">${I_DEL}</button>
            </li>`;
        }).join('') + '</ul><button class="mini-btn" data-act="add">+ Новый лист</button>';
        const list = menu.querySelector('.bd-blist');
        if (active) {
            const i = pages.findIndex(p => p.id === active.dataset.pid);
            (list.children[i] || list.querySelector('.cur'))?.querySelector('button').focus({preventScroll:true});
        }
        pagePreviews(menu,grouped);
        requestAnimationFrame(() => {
            if (menu.hidden || !list.isConnected) return;
            const row = list.querySelector(':focus-within') || list.querySelector('.cur');
            if (row) list.scrollTop = row.offsetTop + (row.offsetHeight-list.clientHeight)/2;
        });
    }
    function fitPage(maxZoom = 4) {
        if (!W || !H) return false;
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (const it of items) {
            if (!inView(it)) continue;
            const b = bounds(it);
            if (![b.x,b.y,b.w,b.h].every(Number.isFinite)) continue;
            x1 = Math.min(x1,b.x); y1 = Math.min(y1,b.y);
            x2 = Math.max(x2,b.x+b.w); y2 = Math.max(y2,b.y+b.h);
        }
        if (x1 === Infinity) { view = { x:-W/2, y:-H/2, k:1 }; return false; }
        const k = Math.min(maxZoom, Math.max(1, W - 60) / Math.max(1, x2 - x1),
            Math.max(1, H - 80) / Math.max(1, y2 - y1));
        view = { k, x:(x1+x2)/2-W/2/k, y:(y1+y2)/2-H/2/k };
        return true;
    }
    function restoreContentView() {
        if (restoredContentView || viewTouched || !fitPage(1)) return;
        restoredContentView = true;
        $('bdZoom').textContent = Math.round(view.k * 100) + '%';
        render();
    }
    let presentation = null;
    function present(on) {
        if (on === undefined) on = !boardEl.classList.contains('present');
        if (on === !!presentation) return;
        stopZoom();
        if (on) {
            presentation = { tool, full:boardEl.classList.contains('full') };
            pageViews[curPage] = { ...view };
        }
        if (!presentation.full) toggleFull(true);
        boardEl.classList.toggle('present', on);
        const presentBtn = $('bdPresent');
        presentBtn.setAttribute('aria-pressed', String(on));
        presentBtn.setAttribute('aria-label', on ? 'Завершить презентацию' : 'Презентация');
        presentBtn.dataset.tip = on ? 'Завершить презентацию (Esc)' : 'Презентация на весь экран';
        sel = []; setTool(on ? 'laser' : presentation.tool);
        boardTransition('present', [], on ? 1 : -1);
        resize();
        if (on) {
            fitPage();
            toast('← → или пробел для смены листа · Esc для выхода');
        } else {
            presentation = null;
            $('bdToast').classList.remove('show');
            if (pageViews[curPage]) view = { ...pageViews[curPage] };
            else fitPage(1);
        }
        $('bdZoom').textContent = Math.round(view.k * 100) + '%';
        render();
    }
    function bindPages() {
        $('bdPagePrev').onclick = () => { const i = pageIdx(); if (i > 0) goPage(pages[i - 1].id); };
        $('bdPageNext').onclick = () => { const i = pageIdx(); if (i < pages.length - 1) goPage(pages[i + 1].id); };
        $('bdPageAdd').onclick = addPage;
        $('bdPresent').onclick = () => present();
        const menu = $('bdPageMenu'), anchor = $('bdPageLbl');
        new MutationObserver(() => {
            if (!menu.hidden) return;
            pageObserver?.disconnect(); pageObserver = null;
            Promise.allSettled(menu.getAnimations().map(a=>a.finished)).then(() => {
                if (menu.hidden) menu.replaceChildren();
            });
        }).observe(menu,{attributes:true,attributeFilter:['hidden']});
        anchor.onclick = e => {
            if (menu.hidden) pageMenu();
            toggleMenu('bdPageMenu',anchor);
            if (menu.hidden) return;
            // После добавления листов меню растёт вверх, не перекрывая счётчик.
            const bottom = (boardEl.getBoundingClientRect().bottom-anchor.getBoundingClientRect().top+10)/uiZ;
            menu.style.top = 'auto'; menu.style.bottom = bottom+'px';
            menu.style.setProperty('--page-bottom',bottom+'px');
            if (!e.detail) menu.querySelector('[aria-current]')?.focus({preventScroll:true});
        };
        menu.addEventListener('keydown', e => {
            if (e.key === 'Escape') { e.stopPropagation(); closeMenus(); anchor.focus({preventScroll:true}); }
        });
        menu.addEventListener('click', (e) => {
            const b = e.target.closest('[data-act]'); if (!b) return;
            const li = b.closest('[data-pid]'), id = li && li.dataset.pid, i = pages.findIndex((p) => p.id === id);
            if (b.dataset.act === 'add') return addPage();
            if (b.dataset.act === 'go') { closeMenus(); if (!e.detail) anchor.focus({preventScroll:true}); return goPage(id); }
            if (!canEdit()) return toast('Владелец доски включил режим «только просмотр»');
            if (b.dataset.act === 'del') return delPage(id);
            if (b.dataset.act === 'up' && i > 0) { [pages[i - 1], pages[i]] = [pages[i], pages[i - 1]]; return savePages(); }
            if (b.dataset.act === 'ren') { const n = prompt('Название листа', pageName(pages[i], i)); if (n !== null) { pages[i].name = n.trim().slice(0, 60); savePages(); } }
        });
        pageBar();
    }
    // ================= УКАЗКА =================
    // Указка рисуется на отдельном прозрачном слое без перерисовки доски.
    // Держим исходные координаты пера. Один кадр обслуживает всех участников.
    const LASER_MS = 850;
    const laser = { pts: [], on: false }, peerLaser = new Map();
    const laserRects = [];
    let laserLayer, laserRaf = 0, laserWake = 0, laserBeat = 0;
    function laserFrame() {
        if (!laserRaf) laserRaf = requestAnimationFrame(drawLasers);
    }
    function drawLaserTrail(g, l, now, motion) {
        const pts = l.pts, h = pts[pts.length - 1], { x, y } = toScreen(h.x, h.y);
        const age = Math.max(0, now - l.start);
        const fade = l.on ? 1 : Math.max(0, 1 - (now - l.end) / LASER_MS);
        const power = motion ? fade * fade * (3 - 2 * fade) : 1;
        const col = l.color;
        let x0 = x, y0 = y, x1 = x, y1 = y;
        g.lineCap = 'butt'; g.lineJoin = 'round';
        // Небольшое число слоёв света даже при вводе стилусом в 240 Гц.
        // Соседние отрезки одного возраста рисуем одним путём без shadowBlur.
        if (motion) for (let i = pts.length - 1; i > 0;) {
            const elapsed = now - pts[i].t;
            if (elapsed >= LASER_MS) break;
            const strength = 1 - elapsed / LASER_MS;
            const p = toScreen(pts[i].x, pts[i].y);
            g.beginPath(); g.moveTo(p.x, p.y);
            do {
                const q = pts[--i];
                const sx = (q.x - view.x) * view.k, sy = (q.y - view.y) * view.k;
                x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
                y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
                g.lineTo(sx, sy);
            } while (i > 0 && now - pts[i].t < elapsed + 55);
            g.strokeStyle = col;
            g.globalAlpha = .13 * strength * power; g.lineWidth = 3 + strength * 8; g.stroke();
            g.globalAlpha = .95 * strength * power; g.lineWidth = .55 + strength * 3.9; g.stroke();
            g.strokeStyle = '#fff';
            g.globalAlpha = .72 * strength * strength * power; g.lineWidth = 1.4 * strength; g.stroke();
        }
        const ring = Math.min(1, age / 360);
        const r = 5.3 * (.45 + .55 * power) + (motion ? 1.6 * (1 - ring) ** 3 : 0);
        const circle = radius => { g.beginPath(); g.arc(x, y, radius, 0, Math.PI * 2); };
        if (motion) {
            const glow = g.createRadialGradient(x, y, r * .4, x, y, r * 4);
            glow.addColorStop(0, col); glow.addColorStop(1, col + '00');
            g.globalAlpha = .48 * power; g.fillStyle = glow; circle(r * 4); g.fill();
            if (ring < 1) {
                g.strokeStyle = col; g.lineWidth = 1.8 - ring; g.globalAlpha = .85 * (1 - ring);
                circle(7 + 16 * (1 - (1 - ring) ** 2)); g.stroke();
            }
        }
        g.globalAlpha = power; g.fillStyle = col; circle(r); g.fill();
        g.fillStyle = '#fff'; circle(r * .53); g.fill();
        laserRects.push([x0 - 32, y0 - 32, x1 - x0 + 64, y1 - y0 + 64]);
    }
    function drawLasers() {
        laserRaf = 0;
        clearTimeout(laserWake);
        const now = performance.now(), motion = motionEnabled();
        let animate = false, wake = Infinity, visible = false;
        function draw(l) {
            if (!l.pts.length) return;
            if (l.on && l !== laser && now >= l.until) { l.on = false; l.end = l.until; }
            const until = l.on ? l.until : l.end + (motion ? LASER_MS : 200);
            if (now >= until) { l.pts.length = 0; return; }
            wake = Math.min(wake, until);
            if (l.page !== curPage) return;
            visible = true;
            const head = l.pts[l.pts.length-1];
            if (motion && (!l.on || now - l.start < 360 || (l.pts.length > 1 && now - head.t < LASER_MS))) animate = true;
            if (!laserLayer) {
                laserLayer = document.createElement('canvas');
                laserLayer.id = 'bdLaser';
                laserLayer.style.pointerEvents = 'none';
                laserLayer.setAttribute('aria-hidden', 'true');
                canvas.after(laserLayer);
            }
            const k = Math.min(dpr, Math.sqrt(3e6 / Math.max(1, W * H)));
            if (laserLayer.width !== Math.ceil(W * k)) laserLayer.width = Math.ceil(W * k);
            if (laserLayer.height !== Math.ceil(H * k)) laserLayer.height = Math.ceil(H * k);
            const g = laserLayer.getContext('2d');
            g.setTransform(k, 0, 0, k, 0, 0);
            drawLaserTrail(g, l, now, motion);
        }
        if (laserLayer) {
            const g = laserLayer.getContext('2d');
            for (const rect of laserRects) g.clearRect(...rect);
            laserRects.length = 0;
        }
        for (const [id, l] of peerLaser) {
            draw(l);
            if (!l.pts.length) peerLaser.delete(id);
        }
        draw(laser);
        if (!visible && laserLayer) { laserLayer.remove(); laserLayer = null; }
        if (animate) laserFrame();
        else if (Number.isFinite(wake)) laserWake = setTimeout(laserFrame, Math.ceil(wake - now));
    }
    function laserAdd(w) {
        const now = performance.now(), pts = laser.pts;
        if (!laser.on) {
            Object.assign(laser, { on:true, page:curPage, start:now, until:Infinity, color:'#ff2d55' });
            pts.length = 0;
            if (shared) laserBeat = setInterval(() => writePeer({ lsT:Date.now() }), 1100);
        }
        const last = pts[pts.length - 1];
        if (last && (now - last.t > LASER_MS || (pts.length > 1 && now - pts[pts.length-2].t < 5))) pts.pop();
        pts.push({ x:w.x, y:w.y, t:now });
        while (pts.length > 160 || now - pts[0].t > LASER_MS) pts.shift();
        laserFrame();
        if (shared) writePeer({ lsT:Date.now(), pg:curPage });
    }
    function laserEnd() {
        if (!laser.on) return;
        clearInterval(laserBeat);
        laser.on = false; laser.end = performance.now();
        laserFrame();
        if (shared) writePeer({ lsT:Date.now() });
    }
    window.addEventListener('blur', laserEnd);
    // Координаты остаются понятны прежним клиентам. Возраст точек вместо
    // абсолютного времени не требует синхронных часов на устройствах.
    function laserPacket() {
        const now = performance.now(), ls = [], lsAge = [];
        for (const p of laser.pts.slice(-40)) {
            ls.push(+p.x.toFixed(2), +p.y.toFixed(2)); lsAge.push(Math.round(now - p.t));
        }
        return { ls, lsAge, lsOn:laser.on, lsPage:laser.page, lsElapsed:Math.round(now - laser.start) };
    }
    function receiveLaser(id, d) {
        const now = performance.now(), pts = [];
        if (!Array.isArray(d.ls) || d.ls.length > 80 || d.ls.length % 2) return;
        if (!d.ls.length) { peerLaser.delete(id); laserFrame(); return; }
        for (let i = 0; i < d.ls.length; i += 2) {
            const x = d.ls[i], y = d.ls[i + 1], age = d.lsAge?.[i/2];
            if (!Number.isFinite(x) || !Number.isFinite(y)) return;
            pts.push({x, y, t:now - (Number.isFinite(age) ? Math.max(0, age) : (d.ls.length - i - 2) * 8)});
        }
        const color = typeof d.color === 'string' && /^#[\da-f]{6}$/i.test(d.color) ? d.color : '#ff2d55';
        peerLaser.set(id, { pts, color, on:d.lsOn === true, until:now + 2600, end:now,
            page:d.lsPage || d.pg || 'p1', start:now - (Number.isFinite(d.lsElapsed) ? Math.max(0, d.lsElapsed) : 360) });
        laserFrame();
    }

    // ================= ВЕДУЩИЙ =================
    // «Вести урок»: остальные видят тот же лист и ту же область доски (пока сами не сдвинут вид).
    let following = false, leadSent = '';
    const leadIsMe = () => shared && shared.lead && shared.lead.peer === shared.peerId;
    function leadSend() {
        if (!leadIsMe()) return;
        const vw = { x: Math.round(view.x), y: Math.round(view.y), w: Math.round(W / view.k), h: Math.round(H / view.k), pg: curPage };
        const key = JSON.stringify(vw);
        if (key !== leadSent) { leadSent = key; writePeer({ vw }); }
    }
    function leadApply(p) {
        if (!following || !p || !p.vw || leadIsMe()) return;
        const v = p.vw;
        if (v.pg && v.pg !== curPage && pages.some((x) => x.id === v.pg)) goPage(v.pg, true);
        const k = Math.min(W / v.w, H / v.h);
        view = { k, x: v.x + v.w / 2 - W / 2 / k, y: v.y + v.h / 2 - H / 2 / k };
        $('bdZoom').textContent = Math.round(view.k * 100) + '%';
        render();
    }
    function userMovedView() {
        viewTouched = true;   // сам сдвинул вид — перестаём следовать (до нажатия «Следовать»)
        if (shared && shared.lead && !leadIsMe() && following) { following = false; leadUi(); }
    }
    function leadUi() {
        const b = $('bdLead'); if (!b) return;
        b.hidden = !shared;
        if (!shared) return;
        const L = shared.lead;
        b.classList.toggle('on', !!L && (leadIsMe() || following));
        b.textContent = !L ? 'Вести урок' : leadIsMe() ? 'Вы ведёте · стоп' : (following ? 'Следую за: ' : 'Следовать за: ') + (L.name || 'ведущим');
        b.setAttribute('aria-label', b.textContent);
        b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="13" rx="2"/><path d="M8 21h8m-4-5v5"/>' + (L && (leadIsMe() || following) ? '<rect x="9" y="7" width="6" height="5" fill="currentColor" stroke="none"/>' : '<path d="m10 7 5 3-5 3z" fill="currentColor" stroke="none"/>') + '</svg>';
        b.dataset.tip = !L ? 'Все участники будут видеть ваш лист и вашу область доски' : leadIsMe() ? 'Перестать вести урок' : following ? 'Нажмите, чтобы перестать следовать' : 'Снова видеть то же, что ведущий';
    }
    function leadClick() {
        if (!shared) return;
        const L = shared.lead;
        if (!L) { shared.ref.set({ lead: { peer: shared.peerId, name: shared.me.name }, updatedAt: Date.now() }, { merge: true }).catch(syncError); return; }
        if (leadIsMe() || shared.owner) {
            if (leadIsMe() || confirm('Остановить ведение урока (' + (L.name || 'ведущий') + ')?')) shared.ref.set({ lead: null, updatedAt: Date.now() }, { merge: true }).catch(syncError);
            return;
        }
        following = !following; leadUi();
        if (following) leadApply(shared.peers.get(L.peer));
    }

    // ================= ПРАВА УЧАСТНИКОВ =================
    function modeUi() {
        calculators?.sync();
        const ro = shared && !canEdit();
        boardEl.classList.toggle('readonly', !!ro);
        const b = $('bdRo'); if (b) b.hidden = !ro;
        if (ro && !previewPending && !['select', 'pan', 'laser'].includes(tool)) setTool('laser');
    }
    // ================= КОММЕНТАРИИ И РЕАКЦИИ =================
    // У объекта: cm — [{ a: имя, t: текст, ts }], rx — { '👍': [имена] }. Значок с числом — у объекта;
    // окно — кнопкой 💬 у выделенного или щелчком по значку.
    const REACTS = ['👍', '❤️', '❓', '❗', '✅', '🎉'];
    let cmtBadges = [], cmtOpen = null;
    const myNick = () => (shared ? shared.me.name : myName());
    function drawCmtBadges() {
        cmtBadges = [];
        ctx.save(); ctx.font = '600 11px sans-serif'; ctx.textBaseline = 'middle';
        for (const it of items) {
            if (!inView(it) || (!(it.cm && it.cm.length) && !it.rx)) continue;
            const b = bounds(it), s = toScreen(b.x + b.w, b.y);
            if (s.x < -40 || s.y < -40 || s.x > W + 40 || s.y > H + 40) continue;
            const rx = it.rx ? Object.entries(it.rx).filter(([, v]) => v && v.length).map(([k, v]) => k + v.length).join(' ') : '';
            const label = (it.cm && it.cm.length ? '💬' + it.cm.length + (rx ? ' ' : '') : '') + rx;
            if (!label) continue;
            const w = ctx.measureText(label).width + 12, x = s.x + 4, y = s.y - 24;
            ctx.fillStyle = boardFill(); ctx.strokeStyle = css('--border-strong') || '#999'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, 20, 10) : ctx.rect(x, y, w, 20); ctx.fill(); ctx.stroke();
            ctx.fillStyle = inkColor(); ctx.fillText(label, x + 6, y + 10.5);
            cmtBadges.push({ id: it.id, x, y, w, h: 20 });
        }
        ctx.restore();
    }
    function openCmt(it) {
        cmtOpen = it.id;
        const box = $('bdCmt');
        const rx = it.rx || {}, me = myNick();
        box.innerHTML = '<div class="bd-rx">' + REACTS.map((e) => `<button class="bd-rxb${(rx[e] || []).includes(me) ? ' on' : ''}" data-rx="${e}" title="${esc((rx[e] || []).join(', ') || 'Реакция')}">${e}<small>${(rx[e] || []).length || ''}</small></button>`).join('') + '</div>' +
            '<div class="bd-cmts">' + ((it.cm || []).map((c, i) => `<div class="bd-cm"><b>${esc(c.a)}</b> <small>${esc(new Date(c.ts).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</small>${c.a === me ? ` <button class="bd-link" data-delc="${i}">удалить</button>` : ''}<div>${esc(c.t)}</div></div>`).join('') || '<div class="bd-bnote">Комментариев пока нет</div>') + '</div>' +
            '<div class="bd-cmin"><input id="bdCmtIn" placeholder="Комментарий…" maxlength="500"><button class="mini-btn" id="bdCmtSend">→</button></div>';
        box.hidden = false;
        const b = bounds(it), s = toScreen(b.x + b.w, b.y), br = stage.getBoundingClientRect();
        box.style.left = Math.max(6, Math.min(s.x * uiZ + 10, br.width - box.getBoundingClientRect().width - 6)) + 'px';
        box.style.top = Math.max(6, Math.min(s.y * uiZ, br.height - box.getBoundingClientRect().height - 6)) + 'px';
        zfix(box);
        const send = () => {
            const t = $('bdCmtIn').value.trim(); if (!t) return;
            updItem(it.id, (n) => { n.cm = (n.cm || []).concat({ a: me, t: t.slice(0, 500), ts: Date.now() }); });
        };
        $('bdCmtSend').onclick = send;
        $('bdCmtIn').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') send(); if (e.key === 'Escape') closeCmt(); });
        $('bdCmtIn').focus({ preventScroll: true });
    }
    function closeCmt() { cmtOpen = null; $('bdCmt').hidden = true; }
    function updItem(id, fn) {
        const it = byId(id); if (!it) return;
        const n = clone(it); fn(n);
        if (commit({ mod: [[clone(it), n]] }) === false) return;
        render(); openCmt(byId(id));
    }
    function bindCmt() {
        $('bdCmt').addEventListener('click', (e) => {
            const r = e.target.closest('[data-rx]'), d = e.target.closest('[data-delc]');
            if (r) updItem(cmtOpen, (n) => {
                const me = myNick(), k = r.dataset.rx; n.rx = n.rx || {};
                const l = n.rx[k] || [];
                n.rx[k] = l.includes(me) ? l.filter((x) => x !== me) : l.concat(me);
                if (!n.rx[k].length) delete n.rx[k];
                if (!Object.keys(n.rx).length) delete n.rx;
            });
            if (d) updItem(cmtOpen, (n) => { n.cm.splice(+d.dataset.delc, 1); if (!n.cm.length) delete n.cm; });
        });
        document.addEventListener('pointerdown', (e) => { if (cmtOpen && !e.target.closest('#bdCmt')) setTimeout(() => { if (!$('bdCmt').contains(document.activeElement)) closeCmt(); }, 0); });
    }

    // ================= ЗАКРЕПЛЕНИЕ, СЛОИ, ГРУППЫ =================
    // lk — закреплён (не выделяется и не стирается; открепить — меню «⋯» у выделенного или Ctrl+Shift+L);
    // порядок слоёв — z (Ctrl+] / Ctrl+[ — выше/ниже, с Shift — на самый верх/низ);
    // gr — группа (Ctrl+G — сгруппировать, Ctrl+Shift+G — разгруппировать): выделяется целиком.
    function groupExpand(ids) {
        const grs = new Set(ids.map(byId).filter((i) => i && i.gr).map((i) => i.gr));
        if (!grs.size) return ids;
        return [...new Set(ids.concat(items.filter((i) => i.gr && grs.has(i.gr) && inView(i)).map((i) => i.id)))];
    }
    function setGroup(on) {
        const its = selItems(); if (its.length < (on ? 2 : 1)) return;
        const g = on ? rid(8) : null;
        commit({ mod: its.map((it) => { const n = clone(it); if (g) n.gr = g; else delete n.gr; return [clone(it), n]; }) });
        toast(on ? 'Сгруппировано: ' + its.length : 'Группа разобрана'); render();
    }
    function setLock(on, list) {
        const its = list || selItems(); if (!its.length) return;
        commit({ mod: its.map((it) => { const n = clone(it); if (on) n.lk = 1; else delete n.lk; return [clone(it), n]; }) });
        if (on) sel = [];
        toast(on ? 'Закреплено — не выделяется и не стирается. Открепить: Ctrl+Shift+L' : 'Откреплено'); render();
    }
    function unlockAll() {
        const its = items.filter((i) => i.lk && inView(i));
        if (!its.length) return toast('На листе нет закреплённого');
        setLock(false, its); sel = its.map((i) => i.id); setTool('select'); render();
    }
    function reorder(dir) {
        const its = selItems(); if (!its.length) return;
        const zs = items.filter(inView).map((i) => i.z || 0), mx = Math.max(...zs), mn = Math.min(...zs);
        const pairs = its.map((it, k) => {
            const n = clone(it);
            if (dir === 'top') n.z = mx + 1 + k * 1e-3; else if (dir === 'bottom') n.z = mn - 1 - k * 1e-3;
            else {
                const others = items.filter((i) => inView(i) && !sel.includes(i.id)).map((i) => i.z || 0).sort((a, b) => a - b);
                const z = it.z || 0, nb = dir === 'up' ? others.find((x) => x > z) : others.reverse().find((x) => x < z);
                if (nb === undefined) return null;
                n.z = nb + (dir === 'up' ? 1e-3 : -1e-3) * (k + 1);
            }
            return [clone(it), n];
        }).filter(Boolean);
        if (pairs.length) { commit({ mod: pairs }); sortItems(); render(); }
    }
    // меню «⋯» у выделенного
    function openSelMenu() {
        const its = selItems(); if (!its.length) return;
        const m = $('bdSelMenu'), grouped = its.some((i) => i.gr);
        m.innerHTML = [
            its.length === 1 && its[0].t === 'solid' && canEdit() ? ['edit3', 'Редактировать в 3D', ''] : null,
            its.length === 1 && its[0].t === 'solid' && canEdit() ? ['exact3', 'Точные параметры', ''] : null,
            its.length === 1 && canSection(its[0]) ? ['section', 'Сечение по трём точкам', ''] : null,
            ['top', 'На передний план', 'Ctrl+Shift+]'], ['up', 'Выше', 'Ctrl+]'], ['down', 'Ниже', 'Ctrl+['], ['bottom', 'На задний план', 'Ctrl+Shift+['],
            its.length > 1 ? ['group', 'Сгруппировать', 'Ctrl+G'] : null, grouped ? ['ungroup', 'Разгруппировать', 'Ctrl+Shift+G'] : null,
            ['lock', 'Закрепить', ''], ['cmt', 'Комментарии и реакции', ''], ['dup', 'Дублировать', 'Ctrl+D'],
        ].filter(Boolean).map(([a, n, k]) => `<button class="bd-smi" data-sa="${a}">${n}<small>${k}</small></button>`).join('');
        const s = handles().find(h => h.id === 'more');
        if (!s) return;
        m.hidden = false;
        m.style.left = Math.max(6, Math.min(s.x - 18, W-m.offsetWidth-6)) + 'px';
        m.style.top = Math.max(6, Math.min(s.y + 21, H-m.offsetHeight-6)) + 'px';
    }
    function bindSelMenu() {
        $('bdSelMenu').addEventListener('click', (e) => {
            const b = e.target.closest('[data-sa]'); if (!b) return;
            $('bdSelMenu').hidden = true;
            const a = b.dataset.sa;
            if (a === 'group') setGroup(true); else if (a === 'ungroup') setGroup(false);
            else if (a === 'edit3') editSolid(selOne());
            else if (a === 'exact3' && selOne()?.t === 'solid') openSolidOptions(selOne().kind,selOne());
            else if (a === 'section') startSection();
            else if (a === 'lock') setLock(true);
            else if (a === 'cmt') { const one = selItems()[0]; if (one) openCmt(one); }
            else if (a === 'dup') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', code: 'KeyD', ctrlKey: true }));
            else reorder(a);
        });
        document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#bdSelMenu')) $('bdSelMenu').hidden = true; });
    }
    // ================= ГРАФИК С ПОЛЗУНКАМИ =================
    // Буквы в формуле кроме x (y = a·x² + b) — параметры: под графиком по ползунку на каждый,
    // тянете — график меняется вживую. pr: { a: { v, lo, hi } }.
    let curP = null;
    function fnParams(fns) {
        const set = new Set();
        for (const fn of fns) { const f = compileFn(fn.e); if (f && f.vars) f.vars.forEach((v) => { if (v !== 'x' && v !== 'y') set.add(v); }); }
        return [...set].sort();
    }
    const plotVals = (it) => { const o = {}; for (const k in it.pr || {}) o[k] = it.pr[k].v; return o; };
    function plotSliders(it) {
        const names = Object.keys(it.pr || {}); if (!names.length) return [];
        const rh = Math.max(16, Math.min(40, it.h * .08));
        return names.map((n, i) => {
            const p = it.pr[n], x1 = it.x + it.w * .2, x2 = it.x + it.w * .95, y = it.y + it.h + rh * (i + .8);
            return { n, p, x1, x2, y, rh, kx: x1 + (x2 - x1) * Math.max(0, Math.min(1, (p.v - p.lo) / ((p.hi - p.lo) || 1))) };
        });
    }
    function drawSliders(c, it) {
        const ink = paint(it.c || 'ink');
        for (const s of plotSliders(it)) {
            c.save(); c.globalAlpha = 1;
            c.font = 'italic ' + textFont(s.rh * .55); c.fillStyle = ink; c.textAlign = 'right'; c.textBaseline = 'middle';
            c.fillText(s.n + ' = ' + fmtTick(s.p.v), s.x1 - s.rh * .5, s.y);
            c.strokeStyle = ink; c.globalAlpha = .35; c.lineWidth = s.rh * .12; c.lineCap = 'round';
            c.beginPath(); c.moveTo(s.x1, s.y); c.lineTo(s.x2, s.y); c.stroke();
            c.globalAlpha = 1; c.fillStyle = '#3e8bff';
            c.beginPath(); c.arc(s.kx, s.y, s.rh * .3, 0, Math.PI * 2); c.fill();
            c.restore();
        }
    }
    function sliderAt(w) {
        for (const it of [...items].reverse()) {
            if (it.t !== 'plot' || !inView(it) || !it.pr) continue;
            for (const s of plotSliders(it)) if (Math.abs(w.y - s.y) < s.rh * .55 && w.x > s.x1 - s.rh && w.x < s.x2 + s.rh) return { it, s };
        }
        return null;
    }

    // ================= ШТОРКА =================
    // Непрозрачный прямоугольник поверх доски: закрыть решение и открывать по частям —
    // тяните его край (ручки), щелчок по выделенной шторке — свернуть/развернуть.
    function drawCurtain(c, it) {
        const h = it.fold ? Math.min(it.h, 26 / view.k) : it.h;
        c.fillStyle = boardFill(); c.fillRect(it.x, it.y, it.w, h);
        c.save(); c.beginPath(); c.rect(it.x, it.y, it.w, h); c.clip();
        c.strokeStyle = inkColor(); c.globalAlpha = .1; c.lineWidth = 6 / view.k;
        for (let d = -h; d < it.w; d += 22 / view.k) { c.beginPath(); c.moveTo(it.x + d, it.y + h); c.lineTo(it.x + d + h, it.y); c.stroke(); }
        c.globalAlpha = .55; c.fillStyle = inkColor(); c.font = textFont(13 / view.k); c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(it.fold ? '▼ шторка' : 'Шторка — тяните край, чтобы открыть', it.x + it.w / 2, it.y + Math.min(h / 2, 16 / view.k));
        c.restore();
        c.globalAlpha = .5; c.strokeStyle = inkColor(); c.lineWidth = 1 / view.k; c.strokeRect(it.x, it.y, it.w, h);
    }

    // ================= ЛИНЕЙКА, ТРАНСПОРТИР, ЦИРКУЛЬ =================
    // Координаты опорных точек — на доске. Корпус и ручки — в экранных пикселях,
    // поэтому их можно захватить и при 10%, и при 800%. Деления измеряют сам чертёж.
    const inst = {
        ruler: { on:false, x:0, y:0, a:0, len:600, wd:68 },
        prot: { on:false, x:0, y:0, a:0, r:174, arm:Math.PI/3 }
    };
    let instFront = 'ruler', compass = null, compassDrag = null;
    const rLocal = (o,w) => {
        const q = rotPt(w.x,w.y,o.x,o.y,-o.a);
        return {x:(q.x-o.x)*view.k,y:(q.y-o.y)*view.k};
    };
    const instPoint = (o,x,y) => rotPt(o.x+x/view.k,o.y+y/view.k,o.x,o.y,o.a);
    const instOrder = () => instFront==='ruler' ? ['ruler','prot'] : ['prot','ruler'];
    const degrees = a => String(R2(Math.round(a*1800/Math.PI)/10)).replace('.',',')+'°';
    let instrumentSize='';
    function fitInstruments() {
        const key=W+'|'+H+'|'+view.k;
        if (key===instrumentSize) return;
        instrumentSize=key;
        const r = inst.ruler, p = inst.prot;
        const space = Math.max(140, W-(W>760 ? 158 : 62));
        const unit = PLOT_UNIT*view.k;
        r.step = [.125,.25,.5,1,2,5,10].find(d=>d*unit>=36) || 10;
        const step = r.step*unit;
        r.len = Math.max(2,Math.floor(Math.min(620,space)/step))*step;
        p.r = Math.max(78,Math.min(180,(space-16)/2,H*.34));
        // При изменении масштаба ручки не должны уехать за пределы холста.
        // Перенос вида без зума по-прежнему сохраняет привязку к чертежу.
        for (const o of [r,p]) {
            if (!o.on) continue;
            const center=toScreen(o.x,o.y);
            const corners=o===r ? [[-14,0],[-14,r.wd],[r.len+14,0],[r.len+14,r.wd]] :
                [[-p.r-35,-p.r-35],[p.r+35,-p.r-35],[-p.r-35,36],[p.r+35,36]];
            const pts=corners.map(([x,y])=>rotPt(x,y,0,0,o.a));
            const fit=(axis,max)=>{
                const min=6-Math.min(...pts.map(q=>q[axis])), end=max-6-Math.max(...pts.map(q=>q[axis]));
                return end<min ? (min+end)/2 : Math.max(min,Math.min(end,center[axis]));
            };
            Object.assign(o,toWorld(fit('x',W),fit('y',H)));
        }
    }
    function instKnobs(which) {
        const {ruler:r,prot:p}=inst;
        if (which==='ruler') return {rot:[r.len-10,44],close:[10,44]};
        return {rot:[p.r-23,19],close:[23-p.r,19],arm:[Math.cos(p.arm)*(p.r+23),-Math.sin(p.arm)*(p.r+23)]};
    }
    function instrumentVisibility(o) {
        if (!o.motion) return Number(o.on);
        const t = motionEnabled() ? (performance.now() - o.motion.start) / 210 : 1;
        if (t >= 1) { o.motion = null; return Number(o.on); }
        renderFast();
        return Number(o.on) + (o.motion.from - Number(o.on)) * (1 - t) ** 3;
    }
    function instPalette() {
        return isLight() ?
            {ink:'#162e45',edge:'#416789',paper:'#f8fbff',accent:'#aa4708',on:'#fff',shade:'#b8d5efdc',glass:'#e8f4ffd8',wash:'#cb782633'} :
            {ink:'#e3efff',edge:'#94badd',paper:'#1a2636',accent:'#ffb26b',on:'#261807',shade:'#294664e6',glass:'#172e46dc',wash:'#ffb26b38'};
    }
    function instLine(x,y,u,v) { ctx.moveTo(x,y); ctx.lineTo(u,v); }
    function instDisc(x,y,r,fill,edge,width=1) {
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle=fill; ctx.fill();
        if (edge) { ctx.strokeStyle=edge; ctx.lineWidth=width; ctx.stroke(); }
    }
    function instBadge(x,y,text,p,angle,solid=false) {
        ctx.save(); ctx.translate(x,y); ctx.rotate(-angle);
        ctx.font='600 12px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle';
        const w=Math.max(52,ctx.measureText(text).width+18);
        ctx.beginPath(); ctx.roundRect(-w/2,-11,w,22,10);
        ctx.fillStyle=solid?p.accent:p.paper; ctx.fill();
        ctx.strokeStyle=solid?p.paper:p.edge; ctx.lineWidth=1; ctx.stroke();
        ctx.fillStyle=solid?p.on:p.ink; ctx.fillText(text,0,.4);
        ctx.restore();
    }
    function drawInstrumentKnob(x,y,mode,p,a) {
        ctx.save(); ctx.translate(x,y); ctx.rotate(-a);
        const accent=mode==='arm' || mode==='rot';
        instDisc(0,0,12,accent?p.accent:p.paper,accent?p.paper:p.edge,1.3);
        ctx.strokeStyle=accent?p.on:p.ink; ctx.lineCap=ctx.lineJoin='round'; ctx.lineWidth=1.65;
        ctx.beginPath();
        if (mode==='rot') {
            ctx.arc(0,0,5.5,-Math.PI*.78,Math.PI*.97);
            ctx.moveTo(-5.1,-7); ctx.lineTo(-4.8,-2.7); ctx.lineTo(-.5,-3.3);
        } else if (mode==='close') {
            instLine(-3.7,-3.7,3.7,3.7); instLine(3.7,-3.7,-3.7,3.7);
        } else ctx.arc(0,0,4.4,0,Math.PI*2);
        ctx.stroke(); ctx.restore();
    }
    function drawRuler(r,p) {
        const g=ctx.createLinearGradient(0,0,0,r.wd);
        g.addColorStop(0,p.glass); g.addColorStop(.8,p.shade); g.addColorStop(1,p.glass);
        ctx.beginPath(); ctx.roundRect(-14,0,r.len+28,r.wd,6);
        ctx.fillStyle=g; ctx.fill(); ctx.strokeStyle=p.edge; ctx.lineWidth=1.3; ctx.stroke();
        const unit=PLOT_UNIT*view.k*r.step, n=Math.round(r.len/unit);
        ctx.font='600 11px system-ui'; ctx.fillStyle=p.ink; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.strokeStyle=p.ink; ctx.lineWidth=1; ctx.beginPath();
        for (let i=0;i<=n*10;i++) {
            const x=i*unit/10, h=i%10===0?15:i%5===0?10:5;
            instLine(x,0,x,h); instLine(x,r.wd,x,r.wd-h*.5);
            if (i%10===0) ctx.fillText(String(i/10*r.step).replace('.',','),x,23);
        }
        ctx.stroke();
        const a=Math.atan2(Math.sin(r.a),Math.cos(r.a));
        instBadge(r.len/2,44,degrees(-a),p,Math.cos(a)<0?Math.PI:0);
        if (r.len>190) for (const sign of [-1,1]) {
            for (let j=-1;j<=1;j++) for (const y of [41,47]) instDisc(r.len/2+sign*43+j*6,y,1.45,p.edge);
        }
    }
    function drawProtractor(o,p) {
        const R=o.r, ca=Math.cos(o.arm), sa=-Math.sin(o.arm);
        const g=ctx.createLinearGradient(0,-R,0,35);
        g.addColorStop(0,p.shade); g.addColorStop(.7,p.glass); g.addColorStop(1,p.shade);
        ctx.fillStyle=g; ctx.strokeStyle=p.edge; ctx.lineWidth=1.3;
        ctx.beginPath(); ctx.arc(0,0,R,Math.PI,2*Math.PI);
        ctx.arcTo(R,36,R-8,36,8); ctx.arcTo(-R,36,-R,28,8); ctx.closePath();
        ctx.moveTo(R-42,0); ctx.arc(0,0,R-42,0,-Math.PI,true); ctx.closePath();
        ctx.fill('evenodd'); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,R-42,0,-o.arm,true); ctx.closePath();
        ctx.fillStyle=p.wash; ctx.fill();
        const labelStep=R>=165?10:R>=135?15:30;
        ctx.font='600 11px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillStyle=ctx.strokeStyle=p.ink; ctx.lineWidth=1;
        ctx.beginPath();
        for (let d=0;d<=180;d+=R<135?2:1) {
            const a=-d*Math.PI/180, u=Math.cos(a), v=Math.sin(a);
            const l=d%10===0 || d%labelStep===0 ? 15 : d%5===0 ? 10 : 5;
            instLine(u*R,v*R,u*(R-l),v*(R-l));
            if (d===0 || d===180) ctx.fillText(String(d),u*(R-28),-9);
            else if (d%labelStep===0) {
                ctx.save(); ctx.translate(u*(R-28),v*(R-28)); ctx.rotate(a+Math.PI/2);
                ctx.fillText(String(d),0,0); ctx.restore();
            }
        }
        ctx.stroke();
        ctx.strokeStyle=p.edge; ctx.beginPath(); instLine(-R,0,R,0); instLine(0,-9,0,9); ctx.stroke();
        ctx.strokeStyle=p.accent; ctx.lineWidth=2;
        ctx.beginPath(); ctx.arc(0,0,Math.min(38,R-43),0,-o.arm,true);
        instLine(0,0,ca*(R-42),sa*(R-42)); instLine(ca*(R-16),sa*(R-16),ca*(R+23),sa*(R+23)); ctx.stroke();
        instDisc(0,0,4.5,p.paper,p.accent,2);
        instBadge(0,21,degrees(o.arm),p,Math.cos(o.a)<0?Math.PI:0,true);
    }
    function drawInstruments() {
        if ((!compass && !inst.ruler.on && !inst.prot.on && !inst.ruler.motion && !inst.prot.motion) || sectionDraft || solidEditor) return;
        fitInstruments();
        const p=instPalette();
        ctx.save(); ctx.setTransform(dpr,0,0,dpr,0,0);
        for (const which of instOrder().reverse()) {
            const o=inst[which], opacity=instrumentVisibility(o);
            if (!opacity) continue;
            const pos=toScreen(o.x,o.y);
            ctx.save(); ctx.translate(pos.x,pos.y); ctx.rotate(o.a);
            ctx.globalAlpha=opacity; ctx.scale(.96+.04*opacity,.96+.04*opacity);
            if (which==='ruler') drawRuler(o,p); else drawProtractor(o,p);
            for (const [mode,[x,y]] of Object.entries(instKnobs(which))) drawInstrumentKnob(x,y,mode,p,o.a);
            ctx.restore();
        }
        if (compass) drawCompass(p);
        ctx.restore();
    }
    // Проверяем ручки и корпус в порядке их видимости. Предмет под прозрачным
    // окном транспортира остаётся доступен, а у кромки приоритет имеет перо.
    function instAt(w) {
        if (!inst.ruler.on && !inst.prot.on) return null;
        fitInstruments();
        const radius=coarse?18:13.5;
        for (const which of instOrder()) {
            const o=inst[which]; if (!o.on) continue;
            const q=rLocal(o,w), {x,y}=q;
            for (const [mode,[u,v]] of Object.entries(instKnobs(which))) {
                if (Math.hypot(x-u,y-v)<=radius) return {which,mode};
            }
            const tol=coarse?14:10;
            const draw=['pen','marker','line','arrow'].includes(tool) && !snapAlt;
            let body=false, guide;
            if (which==='ruler') {
                const edge=y>o.wd/2?o.wd:0;
                body=x>=-14 && x<=o.len+14 && y>=0 && y<=o.wd;
                if (draw && x>=-14 && x<=o.len+14 && Math.abs(y-edge)<=tol) {
                    guide={...instPoint(o,x,edge),a:o.a};
                }
            } else {
                const d=Math.hypot(x,y), u=Math.cos(o.arm), v=-Math.sin(o.arm);
                body=y<=0 ? d<=o.r && d>=o.r-42 : y<=36 && Math.abs(x)<=o.r;
                if (draw && d<=tol+3) guide={x:o.x,y:o.y,a:o.a,arm:o.a-o.arm};
                else if (draw && d<=o.r+12) {
                    const t=u*x+v*y, ray=Math.abs(x*v-y*u);
                    if (t>0 && ray<=tol && (ray<Math.abs(y) || Math.abs(y)>tol)) {
                        guide={...instPoint(o,u*t,v*t),a:o.a-o.arm};
                    } else if (Math.abs(y)<=tol) guide={...instPoint(o,x,0),a:o.a};
                }
            }
            if (guide) return {which,mode:'draw',guide};
            if (body) return {which,mode:'move'};
        }
        return null;
    }
    function dragInstrument(d,w,e) {
        const o=inst[d.which], before=d.o0;
        if (d.im==='move') {
            const q=snap({x:before.x+w.x-d.w0.x,y:before.y+w.y-d.w0.y});
            o.x=q.x; o.y=q.y;
        } else if (d.im==='arm') {
            const q=rLocal(o,w);
            let a=q.y>=0 ? (q.x>=0?0:Math.PI) : -Math.atan2(q.y,q.x);
            if (!e.altKey) {
                const step=Math.PI/(e.shiftKey?12:180);
                a=Math.round(a/step)*step;
            }
            o.arm=a;
        } else {
            let a=before.a+Math.atan2(w.y-before.y,w.x-before.x)-d.a0;
            const step=Math.PI/12, nearest=Math.round(a/step)*step;
            if (!e.altKey && (e.shiftKey || Math.abs(a-nearest)<.045)) a=nearest;
            o.a=Math.atan2(Math.sin(a),Math.cos(a));
        }
    }
    function guidePoint(guide,w) {
        // Проецируем на выбранную прямую на протяжении всего жеста, в том числе
        // если палец ушёл в сторону или за край линейки.
        const x=w.x-guide.x, y=w.y-guide.y;
        if (guide.arm!=null) {
            if (Math.hypot(x,y)*view.k<5) return {x:guide.x,y:guide.y};
            const dot=a=>x*Math.cos(a)+y*Math.sin(a);
            if (dot(guide.arm)>Math.abs(dot(guide.a))) guide.a=guide.arm;
            delete guide.arm;
        }
        const u=Math.cos(guide.a), v=Math.sin(guide.a), t=x*u+y*v;
        return {x:guide.x+t*u,y:guide.y+t*v};
    }
    function drawGuided(it,w) {
        const q=guidePoint(it.rul,w);
        if (!it.p) { it.x2=q.x; it.y2=q.y; return; }
        const n=it.p.length;
        if (Math.hypot(q.x-it.p[n-2],q.y-it.p[n-1])*view.k<.1) return;
        it.p.push(q.x,q.y);
        if (it.pr) it.pr.push(it.pr[it.pr.length-1]);
    }
    function instToggle(which) {
        const o=inst[which];
        o.motion=motionEnabled()?{from:instrumentVisibility(o),start:performance.now()}:null;
        o.on=!o.on;
        if (o.on) {
            fitInstruments();
            instFront=which;
            const ruler=which==='ruler', other=inst[ruler?'prot':'ruler'];
            const y=ruler ? (other.on?H*.69:H/2-34) : (other.on?Math.max(o.r+36,H*.39):H/2+(o.r-20)/2);
            Object.assign(o,toWorld((W-(ruler?o.len:0))/2,y),{a:0});
        }
        stage.style.cursor='';
        instUi(); renderFast();
    }

    // Циркуль. При движении вокруг иглы шарнир вращается вместе с ножками,
    // не меняет сторону и не перескакивает при прохождении вертикали.
    const compassHint='Ведите грифель по дуге. Нажмите для окружности. Тяните шарнир, чтобы изменить радиус.';
    function compassGeometry(c) {
        const angle=c.lastA || 0, u=Math.cos(angle), v=Math.sin(angle), r=c.r*view.k;
        const h=Math.hypot(.78*r,38);
        return {r,angle,h,px:r*u,py:r*v,hx:r*u/2+h*v,hy:r*v/2-h*u};
    }
    function drawCompass(p) {
        const c=compass, {r,angle,h,hx,hy}=compassGeometry(c), center=toScreen(c.cx,c.cy);
        ctx.save(); ctx.translate(center.x,center.y);
        if (r>0) {
            ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2);
            ctx.strokeStyle=p.accent; ctx.lineWidth=1.3; ctx.setLineDash([5,5]); ctx.stroke(); ctx.setLineDash([]);
            ctx.save(); ctx.rotate(angle);
            ctx.lineCap=ctx.lineJoin='round';
            for (const x of [0,r]) {
                const dx=x-r/2, L=Math.hypot(dx,h);
                ctx.save(); ctx.translate(r/2,-h); ctx.rotate(Math.atan2(h,dx));
                ctx.strokeStyle=p.ink; ctx.lineWidth=2; ctx.beginPath(); instLine(0,0,L-1,0); ctx.stroke();
                ctx.beginPath(); ctx.roundRect(0,-4,L-10,8,2);
                ctx.fillStyle=x?p.accent:p.shade; ctx.fill();
                ctx.strokeStyle=p.ink; ctx.lineWidth=1.2; ctx.stroke();
                ctx.strokeStyle=p.paper; ctx.beginPath(); instLine(6,-2,L-13,-2); ctx.stroke();
                ctx.restore();
            }
            instDisc(r,0,5,p.accent,p.paper,1.5);
            ctx.restore();
            instDisc(hx,hy,12,p.paper,p.ink,1.4);
            instDisc(hx,hy,6,p.accent,p.ink);
            const label=c.drawing ? degrees(Math.abs(c.sw)) : 'R '+String(R2(c.r/PLOT_UNIT)).replace('.',',');
            instBadge(hx,hy+(hy+center.y<42?26:-26),label,p,0);
        }
        instDisc(0,0,7,p.paper,p.edge,1.6); instDisc(0,0,3,p.ink);
        ctx.restore();
    }
    function compassAt(w,e) {
        if (!compass) return 'radius';
        const c=compass, x=(w.x-c.cx)*view.k,y=(w.y-c.cy)*view.k;
        if (c.phase===1) return 'radius';
        const {r,hx,hy,px,py}=compassGeometry(c), d=coarse?19:14;
        if (Math.hypot(x-hx,y-hy)<d) return 'hinge';
        if (e.shiftKey && Math.hypot(x-px,y-py)<d) return 'radius';
        if (Math.hypot(x,y)<Math.min(d,r*.45)) return 'move';
        return 'arc';
    }
    function compassDown(w,e) {
        const mode=compassAt(w,e);
        compassDrag={id:e.pointerId,mode,w,before:compass && {...compass},moved:false};
        if (!compass) {
            const q=snap(w);
            compass={cx:q.x,cy:q.y,r:0,phase:1};
        } else if (mode==='arc') {
            const a=Math.atan2(w.y-compass.cy,w.x-compass.cx);
            Object.assign(compass,{a0:a,lastA:a,sw:0,drawing:true});
        }
        renderFast();
    }
    function compassMove(w) {
        const c=compass, d=compassDrag;
        if (d && Math.hypot(w.x-d.w.x,w.y-d.w.y)*view.k>=3) d.moved=true;
        if (d?.mode==='move') {
            const q=snap({x:d.before.cx+w.x-d.w.x,y:d.before.cy+w.y-d.w.y});
            c.cx=q.x; c.cy=q.y;
        } else if (d?.mode==='hinge') {
            // Обратное преобразование положения шарнира в раствор циркуля.
            const {hx,hy}=compassGeometry(d.before);
            const x=hx+(w.x-d.w.x)*view.k, y=hy+(w.y-d.w.y)*view.k;
            const r=Math.sqrt(Math.max(100,(x*x+y*y-38*38)/(.25+.78*.78)));
            c.r=r/view.k;
            c.lastA=Math.atan2(y,x)+Math.atan2(Math.hypot(.78*r,38),r/2);
        } else if (d?.mode==='radius' || c.phase===1) {
            const q=snap(w);
            c.r=Math.hypot(q.x-c.cx,q.y-c.cy);
            c.lastA=Math.atan2(q.y-c.cy,q.x-c.cx);
        } else if (c.drawing && Math.hypot(w.x-c.cx,w.y-c.cy)*view.k>4) {
            const a=Math.atan2(w.y-c.cy,w.x-c.cx), delta=a-c.lastA;
            c.sw=Math.max(-2*Math.PI,Math.min(2*Math.PI,c.sw+Math.atan2(Math.sin(delta),Math.cos(delta))));
            c.lastA=a;
        }
        renderFast();
    }
    function compassShape(c,full) {
        const t=full?'circle':'arc';
        const it={t,c:color,w:size,x1:c.cx,y1:c.cy,x2:c.cx+c.r*Math.cos(c.a0),y2:c.cy+c.r*Math.sin(c.a0),...styleFor(t)};
        if (!full) it.sw=c.sw;
        return it;
    }
    function endCompass(e) {
        const c=compass,d=compassDrag;
        if (e.type==='pointerup') {
            const p=localPt(e);
            compassMove(toWorld(p.x,p.y));
        }
        compassDrag=null;
        if (e.type!=='pointerup') compass=d.before;
        else if (d.mode==='radius') {
            if (c.r*view.k>=6 && (d.before || d.moved)) {
                if (c.phase===1) toast(compassHint);
                c.phase=2;
            } else if (d.before?.phase===2) compass=d.before;
            else c.r=0;
        } else if (d.mode==='arc') {
            const full=!d.moved || Math.abs(c.sw)>Math.PI*2-.005;
            if (full || Math.abs(c.sw)*c.r*view.k>=1) {
                commit({add:[{id:rid(12),z:newZ(),...compassShape(c,full)}]});
            }
            delete c.drawing; delete c.a0; delete c.sw;
        }
        snapHint=null;
        render();
    }
    function instUi() {
        const m = $('bdInstrMenu'); if (!m) return;
        m.querySelectorAll('[data-inst]').forEach(b => {
            const on = b.dataset.inst === 'compass' ? tool === 'compass' : inst[b.dataset.inst].on;
            b.classList.toggle('on', on);
            b.setAttribute('aria-pressed', String(on));
        });
        $('bdInstr').classList.toggle('on', inst.ruler.on || inst.prot.on || tool === 'compass');
    }
    function arcBounds(it,pad=0) {
        const a=Math.atan2(it.y2-it.y1,it.x2-it.x1), b=a+Math.max(-2*Math.PI,Math.min(2*Math.PI,it.sw));
        const r=Math.hypot(it.x2-it.x1,it.y2-it.y1);
        const angles=[a,b], step=Math.PI/2;
        for (let i=Math.ceil(Math.min(a,b)/step);i*step<Math.max(a,b);i++) angles.push(i*step);
        const xs=angles.map(t=>it.x1+r*Math.cos(t)), ys=angles.map(t=>it.y1+r*Math.sin(t));
        const x=Math.min(...xs)-pad, y=Math.min(...ys)-pad;
        return {x,y,w:Math.max(...xs)+pad-x,h:Math.max(...ys)+pad-y};
    }
    function drawArc(c, it) {
        const r = Math.hypot(it.x2 - it.x1, it.y2 - it.y1), a0 = Math.atan2(it.y2 - it.y1, it.x2 - it.x1);
        strokeStyled(c, it, (off) => { c.beginPath(); c.arc(it.x1, it.y1, Math.max(.5, r + off), a0, a0 + it.sw, it.sw < 0); c.stroke(); });
    }
    // ================= ПОИСК ПО ДОСКЕ =================
    // Тексты, формулы, подписи точек и вершин, формулы графиков, комментарии — на всех листах.
    function searchIndex(it) {
        const parts = [];
        if (it.text) parts.push(it.text);
        if (it.label) parts.push(it.label);
        if (it.lb) parts.push(it.lb.filter(Boolean).join(' '));
        if (it.labels) parts.push(it.labels.map((l) => l.t).join(' '));
        if (it.fns) parts.push(it.fns.map((f) => 'y=' + f.e).join(' '));
        if (it.latex) parts.push(it.latex);
        if (it.cm) parts.push(it.cm.map((c) => c.t).join(' '));
        return parts.join(' ').replace(/\\(frac|dfrac|sqrt|cdot|left|right)/g, ' ').replace(/[{}$\\]/g, '').replace(/\s+/g, ' ').trim();
    }
    // Координаты совпадения берём из тех же строк, что использует drawText.
    // Подсветка остаётся на экране и не попадает в историю или экспорт.
    let searchMark = null;
    function wordMark(it,query) {
        if (it.t!=='text' || !query) return null;
        const {runs}=historyTextRows(it);
        for (const {g,x,base} of runs) {
            if (g.t!=='s') continue;
            const i=g.v.toLowerCase().indexOf(query);
            if (i<0) continue;
            ctx.save(); ctx.font=textFont(it.s);
            const left=x+ctx.measureText(g.v.slice(0,i)).width;
            const end=x+ctx.measureText(g.v.slice(0,i+query.length)).width;
            ctx.restore();
            return {it,x:left,y:base-.82*it.s,w:end-left,h:it.s,accent:css('--accent')};
        }
        return null;
    }
    function drawSearchMark() {
        const {it,x,y,w,h,accent}=searchMark;
        if (zoomMotion || !sel.includes(it.id) || !inView(it) || it!==byId(it.id) || textEd || drag) return;
        const now=performance.now();
        searchMark.start ??= now;
        const t=motionEnabled() ? Math.min(1,(now-searchMark.start)/295) : 1;
        const len=(w+4/view.k)*(1-(1-t)**3);
        ctx.save();
        itemTransform(ctx,it);
        ctx.fillStyle=accent;
        ctx.globalAlpha=.18;
        ctx.beginPath(); ctx.roundRect(x-2/view.k,y,len,h,3/view.k); ctx.fill();
        ctx.globalAlpha=.92;
        ctx.fillRect(x-2/view.k,y+h,len,2/view.k);
        ctx.restore();
        if (t<1) renderFast();
    }
    function frameContent(selection) {
        if (selection && !cutArea && !sel.length) return toast('Сначала выделите объекты');
        closeMenus();
        closeSearch();
        const list=selection ? selItems().filter(inView) : items.filter(inView);
        if (selection && cutArea) focusBoard(cutArea);
        else if (list.length) focusBoard(groupFrame(list));
        else zoomButton();
    }

    const findPanel=$('bdSearch'), findInput=$('bdSearchIn'), findList=$('bdSearchRes');
    const findBody=findPanel.querySelector('.bd-find-body');
    let matches=[], currentMatch=-1, findResize;
    function closeSearch(restoreFocus=false) {
        if (findPanel.hidden) return;
        findPanel.hidden=true;
        findResize?.cancel();
        matches=[];
        searchMark=null;
        renderFast();
        if (restoreFocus) $('bdSearchBtn').focus({preventScroll:true});
    }
    function openSearch() {
        if (!findPanel.hidden) return closeSearch(true);
        closeMenus();
        findPanel.hidden=false;
        findInput.focus({preventScroll:true});
        findInput.select();
        doSearch();
    }
    function chooseMatch(index,fold=false) {
        const count=matches.length;
        if (fold) findResize?.cancel();
        findBody.inert=fold;
        findInput.setAttribute('aria-expanded',String(!fold && !!count));
        findInput.removeAttribute('aria-activedescendant');
        findList.children[currentMatch]?.setAttribute('aria-selected','false');
        currentMatch=count ? (index+count)%count : -1;
        $('bdSearchCount').textContent=count ? (currentMatch+1)+' / '+count : '';
        if (!count || fold) return;
        if (currentMatch>=findList.childElementCount) moreMatches(currentMatch+1);
        const row=findList.children[currentMatch];
        row.setAttribute('aria-selected','true');
        findInput.setAttribute('aria-activedescendant',row.id);
        row.scrollIntoView({block:'nearest'});
    }
    function visitMatch(index) {
        if (!matches.length) return;
        chooseMatch(index,true);
        const {id,query}=matches[currentMatch], it=byId(id);
        const page=it?.pg || 'p1';
        // На общей доске результат мог исчезнуть во время ввода.
        if (!it || it.hid || !pages.some(p=>p.id===page) || !searchIndex(it).toLowerCase().includes(query)) return doSearch();
        const changed=page!==curPage;
        if (changed) goPage(page);
        setTool('select');
        sel=[it.id];
        searchMark=wordMark(it,query);
        let frame=groupFrame([it]);
        if (searchMark && (frame.w>W*.9 || frame.h>H*.8)) {
            const {x,y,w,h}=searchMark;
            const pos=rotPt(x+w/2,y+h/2,frame.cx,frame.cy,it.rot || 0);
            frame={cx:pos.x,cy:pos.y,w:Math.max(w,h),h:it.rot ? Math.max(w,h) : h};
        }
        focusBoard(frame,true,changed);
        if (matchMedia('(pointer:coarse)').matches) findInput.blur();
        else findInput.focus({preventScroll:true});
    }
    function moreMatches(through=0) {
        const first=findList.childElementCount, end=Math.min(matches.length,Math.max(first+40,through));
        let html='';
        for (let k=first;k<end;k++) {
            const {label,fragment,icon}=matches[k];
            html+='<button type="button" class="bd-sr" id="bdMatch'+k+'" role="option" aria-selected="false" tabindex="-1" data-k="'+k+'">'+
                toolIcon(icon)+'<span><small>'+esc(label)+'</small>'+fragment+'</span></button>';
        }
        if (html) findList.insertAdjacentHTML('beforeend',html);
    }
    function doSearch(event) {
        const query=findInput.value.trim().toLowerCase();
        const resize=event?.type==='input' && !findBody.inert && motionEnabled() && findBody.animate;
        const previous=resize && findBody.offsetHeight;
        findResize?.cancel();
        if (searchMark) { searchMark=null; renderFast(); }
        matches=[]; currentMatch=-1;
        findList.replaceChildren();
        findPanel.querySelector('.bd-find-fit').hidden=!!query;
        $('bdFitSelection').disabled=!sel.length && !cutArea;
        if (query) {
            const names=new Map(pages.map((p,i)=>[p.id,pageName(p,i)]));
            for (const it of items) {
                if (it.hid) continue;
                const text=searchIndex(it), i=text.toLowerCase().indexOf(query);
                const label=names.get(it.pg || 'p1');
                if (i<0 || !label) continue;
                const j=i+query.length;
                const fragment=(i>15 ? '…' : '')+esc(text.slice(Math.max(0,i-15),i))+
                    '<mark>'+esc(text.slice(i,j))+'</mark>'+esc(text.slice(j,j+42))+(j+42<text.length ? '…' : '');
                const icon=it.t==='tex' || it.t==='plot' ? 'formula' : Object.hasOwn(ICONS,it.t) ? it.t : 'shapes';
                matches.push({id:it.id,label,fragment,icon,query});
            }
            if (matches.length) moreMatches();
            else findList.innerHTML='<div class="bd-bnote" role="status">Ничего не найдено</div>';
        }
        $('bdSearchPrev').hidden=$('bdSearchNext').hidden=matches.length<2;
        chooseMatch(0);
        // Меняется высота списка, строка ввода вместе с кареткой остаётся на месте.
        if (previous && previous!==findBody.offsetHeight) {
            findResize=findBody.animate([{height:previous+'px'},{height:findBody.offsetHeight+'px'}],
                {duration:215,easing:'cubic-bezier(.2,.8,.2,1)'});
        }
    }
    function bindSearch() {
        $('bdSearchBtn').onclick=openSearch;
        $('bdSearchClose').onclick=()=>closeSearch(true);
        $('bdSearchPrev').onclick=()=>visitMatch(currentMatch-1);
        $('bdSearchNext').onclick=()=>visitMatch(currentMatch+1);
        $('bdFitPage').onclick=()=>frameContent(false);
        $('bdFitSelection').onclick=()=>frameContent(true);
        findInput.addEventListener('input',doSearch);
        findInput.addEventListener('click',()=>{
            if (findBody.inert) chooseMatch(currentMatch);
        });
        findPanel.addEventListener('keydown',e=>{
            e.stopPropagation();
            if (e.isComposing) return;
            if (e.key==='Escape') { e.preventDefault(); closeSearch(true); return; }
            if (e.target!==findInput) return;
            if ((e.ctrlKey || e.metaKey) && e.code==='KeyF') {
                e.preventDefault(); findInput.select(); doSearch(); return;
            }
            if (!matches.length) return;
            if (e.key==='Enter') {
                e.preventDefault();
                visitMatch(currentMatch+(e.shiftKey ? -1 : findBody.inert ? 1 : 0));
            } else if (e.key==='ArrowDown' || e.key==='ArrowUp') {
                e.preventDefault();
                chooseMatch(currentMatch+(e.key==='ArrowDown' ? 1 : -1));
            }
        });
        findList.addEventListener('scroll',()=>{
            if (findList.scrollHeight-findList.clientHeight-findList.scrollTop<80) moreMatches();
        });
        findList.addEventListener('click',e=>{
            const row=e.target.closest('[data-k]');
            if (row) visitMatch(+row.dataset.k);
        });
        document.addEventListener('pointerdown',e=>{
            if (!findPanel.hidden && !e.target.closest('#bdSearch,#bdSearchBtn')) closeSearch();
        });
    }

    // ================= ЭКСПОРТ В PDF =================
    // Каждый лист — отдельная страница PDF (по границам нарисованного), библиотека jsPDF — лениво с CDN.
    let pdfLib = null;
    function renderPageCanvas(pid) {
        const was = curPage; curPage = pid;
        try {
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            const list = items.filter(inView);
            for (const it of list) { const b = bounds(it); minX = Math.min(minX, b.x); minY = Math.min(minY, b.y); maxX = Math.max(maxX, b.x + b.w); maxY = Math.max(maxY, b.y + b.h); }
            if (minX === Infinity) return null;
            const m = 30, v = { x: minX - m, y: minY - m, k: 1, w: maxX - minX + 2 * m, h: maxY - minY + 2 * m };
            const scale = Math.min(2, 4000 / Math.max(v.w, v.h));
            const c = document.createElement('canvas');
            c.width = Math.ceil(v.w * scale); c.height = Math.ceil(v.h * scale);
            const g = c.getContext('2d');
            g.fillStyle = boardFill(); g.fillRect(0, 0, c.width, c.height);
            g.scale(scale, scale);
            drawBg(g, v.w, v.h, v);
            g.translate(-v.x, -v.y);
            drawList(g, list);
            return c;
        } finally { curPage = was; }
    }
    async function exportPdf() {
        try {
            toast('Готовлю PDF…');
            pdfLib = pdfLib || new Promise((ok, no) => {
                if (window.jspdf) return ok();
                const sc = document.createElement('script');
                sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
                sc.onload = ok; sc.onerror = () => { pdfLib = null; no(new Error('не удалось загрузить библиотеку PDF')); };
                document.head.appendChild(sc);
            });
            await pdfLib;
            if (textEd) closeText();
            if (items.some((i) => i.t === 'text' && hasMath(i.text))) await loadMathJax().catch(() => {});
            let doc = null, hasContent = false;
            for (const p of pages) {
                const c = renderPageCanvas(p.id);
                // Пустой лист остаётся в PDF: порядок и номера листов не меняются.
                const land = c && c.width >= c.height, pw = land ? 297 : 210, ph = land ? 210 : 297;
                if (!doc) doc = new window.jspdf.jsPDF({ orientation: land ? 'l' : 'p', unit: 'mm', format: 'a4' });
                else doc.addPage('a4', land ? 'l' : 'p');
                if (!c) continue;
                hasContent = true;
                const k = Math.min((pw - 20) / c.width, (ph - 20) / c.height), w = c.width * k, h = c.height * k;
                doc.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', (pw - w) / 2, (ph - h) / 2, w, h);
            }
            if (!hasContent) { toast('Доска пустая — нечего сохранять'); return; }
            doc.save((document.title.split(' — ')[0] || 'mathframe-board') + '.pdf');
            toast('PDF готов');
        } catch (e) { toast('PDF: ' + (e && e.message ? e.message : e)); }
    }

    // ================= ФИГУРЫ ОТ РУКИ =================
    // Включено — нарисованное пером распознаётся сразу: прямая → отрезок, замкнутый круг → окружность
    // или эллипс, многоугольник → многоугольник с точками на вершинах. Не похоже — остаётся штрихом.
    function rdp(pts, eps) {
        if (pts.length < 3) return pts;
        let dm = 0, idx = 0;
        const [a, b] = [pts[0], pts[pts.length - 1]];
        for (let i = 1; i < pts.length - 1; i++) { const d = distSeg(pts[i][0], pts[i][1], a[0], a[1], b[0], b[1]); if (d > dm) { dm = d; idx = i; } }
        if (dm <= eps) return [a, b];
        return rdp(pts.slice(0, idx + 1), eps).slice(0, -1).concat(rdp(pts.slice(idx), eps));
    }
    function recogShape(st) {
        const pts = []; for (let i = 0; i < st.p.length; i += 2) pts.push([st.p[i], st.p[i + 1]]);
        if (pts.length < 4) return null;
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity, L = 0;
        pts.forEach(([x, y], i) => { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); if (i) L += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); });
        const diag = Math.hypot(x2 - x1, y2 - y1); if (diag * view.k < 15) return null;
        const a = pts[0], b = pts[pts.length - 1], closed = Math.hypot(a[0] - b[0], a[1] - b[1]) < diag * .2;
        const o = { c: st.c, w: st.w };
        if (!closed) {
            const dev = Math.max(...pts.map((p) => distSeg(p[0], p[1], a[0], a[1], b[0], b[1])));
            if (dev < L * .05) {
                let q1 = snap({ x: a[0], y: a[1] }), q2 = snap({ x: b[0], y: b[1] });
                return [Object.assign({ t: 'line', x1: R2(q1.x), y1: R2(q1.y), x2: R2(q2.x), y2: R2(q2.y) }, o, styleFor('line'))];
            }
            return null;
        }
        const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, rs = pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy)), mr = rs.reduce((s, r) => s + r, 0) / rs.length;
        const sd = Math.sqrt(rs.reduce((s, r) => s + (r - mr) ** 2, 0) / rs.length), ar = (x2 - x1) / ((y2 - y1) || 1);
        // многоугольник: углы по упрощению Рамера — Дугласа — Пекера
        let v = rdp(pts, diag * .08);
        if (Math.hypot(v[0][0] - v[v.length - 1][0], v[0][1] - v[v.length - 1][1]) < diag * .2) v = v.slice(0, -1);
        if (v.length >= 3 && v.length <= 8 && sd / mr > .1) {
            const p = v.flat().map(R2);
            return [Object.assign({ t: 'poly', cl: true, p }, o, styleFor('poly'))].concat(v.map((_, i) => ({ t: 'point', x: p[2 * i], y: p[2 * i + 1], c: st.c, w: st.w })));
        }
        if (sd / mr < .16) {
            if (ar > .8 && ar < 1.25) return [Object.assign({ t: 'circle', nc: 1, x1: R2(cx), y1: R2(cy), x2: R2(cx + mr), y2: R2(cy) }, o, styleFor('circle'))];
            return [Object.assign({ t: 'ellipse', x1: R2(x1), y1: R2(y1), x2: R2(x2), y2: R2(y2) }, o, styleFor('ellipse'))];
        }
        return null;
    }

    // ================= ПОХОЖАЯ ЗАДАЧА =================
    // Кнопка рядом с «Решить»: та же тема и сложность, другие числа. Нейросеть; пример без слов
    // при недоступности нейросети — локально (числа заменяются близкими).
    const simBusy = new Set();
    function localSimilar(t) {
        if (/[а-яё]{3,}/i.test(t)) return null;
        let changed = false;
        const out = t.replace(/(\^\(?)?(\d+(?:\.\d+)?)/g, (m, pow, n) => {
            if (pow) return m;                                  // степени не трогаем
            const v = +n, d = Math.max(1, Math.round(Math.abs(v) * .3)), r = v + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * d));
            changed = true; return String(r === 0 ? v + 1 : Math.abs(r));
        });
        return changed ? out : null;
    }
    async function similarItem(it) {
        if (simBusy.has(it.id)) return;
        simBusy.add(it.id); render();
        try {
            let text = null;
            const src = it.t === 'text' ? textForSolve(it) : null;
            try {
                const body = it.t === 'img' ? { task: 'similar', text: (await aiPost({ task: 'ocr', mode: 'board', image: await imgToJpeg(it.src) })).text } : { task: 'similar', text: it.text };
                text = (await aiPost(body)).text;
            } catch (e) {
                const loc = src && localSimilar(src);
                if (!loc) throw e;
                text = '$' + problemTitle(loc).replace(/^\$|\$$/g, '') + '$';
            }
            await loadMathJax().catch(() => {});
            const b = bounds(it), s = it.t === 'text' ? it.s : Math.max(14, Math.min(28, b.w / 28));
            const n = { id: rid(12), z: newZ(), t: 'text', x: R2(b.x + b.w + 40 / view.k), y: R2(b.y), s, c: it.c && it.t === 'text' ? it.c : 'ink', w: 0, text: 'Похожая задача:\n' + wrapText(text, 60) };
            if (commit({ add: [n] }) !== false) { setTool('select'); sel = [n.id]; render(); }
        } catch (e) { toast('Похожая задача: ' + (e && e.message ? e.message : e)); }
        finally { simBusy.delete(it.id); render(); }
    }
    // ================= ИЗОБРАЖЕНИЯ =================
    // Картинка уменьшается до IMG_MAX_SIDE по большей стороне и перекодируется,
    // пока не влезет в IMG_MAX_BYTES (data URL хранится прямо в объекте).
    function readImage(file) {
        return new Promise((resolve, reject) => {
            if (!file || !/^image\//.test(file.type)) return reject(new Error('Это не изображение'));
            const url = URL.createObjectURL(file);
            const im = new Image();
            im.onload = () => {
                URL.revokeObjectURL(url);
                let side = Math.min(IMG_MAX_SIDE, Math.max(im.naturalWidth, im.naturalHeight));
                const keepPng = file.type === 'image/png' || file.type === 'image/gif' || file.type === 'image/svg+xml';
                let q = 0.88, data, w, h;
                for (let i = 0; i < 12; i++) {
                    const k = side / Math.max(im.naturalWidth, im.naturalHeight);
                    w = Math.max(1, Math.round(im.naturalWidth * k)); h = Math.max(1, Math.round(im.naturalHeight * k));
                    const c = document.createElement('canvas');
                    c.width = w; c.height = h;
                    c.getContext('2d').drawImage(im, 0, 0, w, h);
                    data = c.toDataURL(keepPng && i < 2 ? 'image/png' : 'image/webp', q);
                    if (data.startsWith('data:image/png') && !keepPng) data = c.toDataURL('image/jpeg', q);
                    if (data.length * 0.75 <= IMG_MAX_BYTES) break;
                    if (i >= 2) { side *= 0.8; q = Math.max(0.6, q - 0.06); }
                }
                if (data.length * 0.75 > IMG_MAX_BYTES) return reject(new Error('Изображение слишком большое'));
                resolve({ src: data, w, h });
            };
            im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Не удалось прочитать изображение')); };
            im.src = url;
        });
    }
    async function addImageFile(file, at) {
        try {
            const r = await readImage(file);
            // по умолчанию — не больше 60% видимой области, в центре экрана (или в точке броска)
            const fit = Math.min(1, (W * 0.6) / view.k / r.w, (H * 0.6) / view.k / r.h);
            const w = r.w * fit, h = r.h * fit;
            const c = at || toWorld(W / 2, H / 2);
            const it = { id: rid(12), z: newZ(), t: 'img', x: c.x - w / 2, y: c.y - h / 2, w, h, src: r.src };
            commit({ add: [it] });
            setTool('select'); sel = [it.id]; render();
        } catch (e) { toast(e.message || 'Не удалось добавить изображение'); }
    }

    // ================= УКАЗАТЕЛЬ =================
    function startPinch() {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
    }
    function restoreDragItems(d) {
        if (!d || d.mode === 'marquee' || d.mode === 'inst') return;
        const old = new Map();
        for (const it of d.befores || [d.before]) if (it) old.set(it.id, it);
        for (const group of [d.tgts, d.depB]) if (group) for (const [id, it] of group) if (!old.has(id)) old.set(id, it);
        if (d.remoteItems) for (const [id, it] of d.remoteItems) old.set(id, it);
        if (!old.size) return;
        // Перетаскиваем только локальную копию до отпускания указателя: отмена
        // не должна отправлять старые объекты и затирать изменения участника.
        items = items.filter(it => !old.has(it.id));
        for (const it of old.values()) if (it) items.push(it);
        sortItems();
        sel = sel.filter(id => byId(id));
    }
    function cancelCurrent() {
        endTurn();
        if (compassDrag) { compass=compassDrag.before; compassDrag=null; }
        if (drag?.mode==='inst') { Object.assign(inst[drag.which],drag.o0); stage.style.cursor=''; }
        if (cur && cur.t === 'erase' && cur.erased.length) putItems(cur.erased);
        restoreDragItems(drag);
        cur = null; drag = null; panDrag = null;
        sendDraft(null);
    }
    // ---------- склейка вершин: совпадающие вершины других объектов следуют за перемещаемыми
    function buildGlue(srcs, except) {
        const glue = [], tgts = new Map();
        const eq = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
        const sv = srcs.filter((it) => GEO[it.t]).map((it) => ({ id: it.id, v: getV(it) }));
        if (!sv.length) return { glue, tgts };
        for (const it of items) {
            if (except.has(it.id) || !GEO[it.t] || !inView(it)) continue;
            getV(it).forEach((v, j) => {
                for (const s of sv) s.v.forEach((u, i) => {
                    if (!eq(u, v)) return;
                    if (i === 1 && (byId(s.id) || {}).t === 'circle') return;   // точка радиуса окружности — не склеиваем
                    glue.push({ src: s.id, i, tgt: it.id, j });
                    if (!tgts.has(it.id)) tgts.set(it.id, clone(it));
                });
            });
        }
        return { glue, tgts };
    }
    function setLive(n) { const i = items.findIndex((x) => x.id === n.id); if (i >= 0) items[i] = n; }
    // применить новые версии перемещаемых объектов и подтянуть склеенные вершины
    function applyDrag(news) {
        const byNew = new Map(news.map((n) => [n.id, n]));
        news.forEach(setLive);
        const work = new Map();
        for (const g of drag.glue) {
            const src = byNew.get(g.src); if (!src) continue;
            const v = getV(src)[g.i]; if (!v) continue;
            if (!work.has(g.tgt)) work.set(g.tgt, clone(drag.tgts.get(g.tgt)));
            setV(work.get(g.tgt), g.j, v[0], v[1]);
        }
        work.forEach(setLive);
        // Перемещение подписи меняет отступ. При переносе пары он сохраняется.
        for (const n of news) {
            if (n.dep?.k !== 'caption') continue;
            const p = PT(n.dep.r[0]);
            if (p) n.dep = { ...n.dep, dx: n.x - p[0], dy: n.y - p[1] };
        }
        // зависимые построения — следом, вживую
        if (!drag.depB) drag.depB = new Map();
        depsRun([...byNew.keys(), ...work.keys()], true, (it) => { if (!drag.depB.has(it.id) && !byNew.has(it.id) && !work.has(it.id)) drag.depB.set(it.id, clone(it)); });
        drag.moved = true;
    }
    function startMove(w) {
        const its = selItems(), ids = new Set(its.map((i) => i.id));
        const g = buildGlue(its, ids);
        // опорная вершина (только у геометрии) — ближайшая к месту захвата: она прилипает к точкам;
        // рамка всей группы — к краям и центрам других объектов и к клеткам
        let anchor = null, ad = Infinity;
        for (const it of its) if (GEO[it.t]) for (const [x, y] of getV(it)) { const d = Math.hypot(x - w.x, y - w.y); if (d < ad) { ad = d; anchor = { x, y }; } }
        const gb = its.length ? groupFrame(its) : null;
        drag = { mode: 'move', w0: w, befores: its.map(clone), glue: g.glue, tgts: g.tgts, anchor, ids, b0: gb && { x: gb.cx - gb.w / 2, y: gb.cy - gb.h / 2, w: gb.w, h: gb.h } };
    }
    // новая рамка при растяжении за ручку hid (в системе координат повёрнутой рамки)
    function scaleFrame(f0, hid, w, keep) {
        const q = rotPt(w.x, w.y, f0.cx, f0.cy, -f0.rot), lx = q.x - f0.cx, ly = q.y - f0.cy, MIN = 6 / view.k;
        let l = -f0.w / 2, r = f0.w / 2, t = -f0.h / 2, b = f0.h / 2;
        if (hid.includes('w')) l = Math.min(lx, r - MIN);
        if (hid.includes('e')) r = Math.max(lx, l + MIN);
        if (hid.includes('n')) t = Math.min(ly, b - MIN);
        if (hid.includes('s')) b = Math.max(ly, t + MIN);
        if (keep && hid.length === 2 && f0.w > 0 && f0.h > 0) {
            const k = Math.max((r - l) / f0.w, (b - t) / f0.h);
            if (hid.includes('w')) l = r - f0.w * k; else r = l + f0.w * k;
            if (hid.includes('n')) t = b - f0.h * k; else b = t + f0.h * k;
        }
        const c = rotPt(f0.cx + (l + r) / 2, f0.cy + (t + b) / 2, f0.cx, f0.cy, f0.rot);
        return { cx: c.x, cy: c.y, w: r - l, h: b - t, rot: f0.rot, sx: f0.w ? (r - l) / f0.w : 1, sy: f0.h ? (b - t) / f0.h : 1 };
    }
    // масштаб одного объекта вместе с группой: рамка группы f0 → f1
    function groupApply(b, f0, f1) {
        const sx = f1.sx, sy = f1.sy, X = (x) => f1.cx + (x - f0.cx) * sx, Y = (y) => f1.cy + (y - f0.cy) * sy;
        const n = clone(b);
        if (n.t === 'solid') return n;
        if (n.t === 'plot') {
            const k = Math.min(sx,sy);
            n.w = b.w*k; n.h = b.h*k; n.x = X(b.x+b.w/2)-n.w/2; n.y = Y(b.y+b.h/2)-n.h/2;
            return n;
        }
        if (BOX[n.t]) { n.x = X(b.x); n.y = Y(b.y); n.w = b.w * sx; n.h = b.h * sy; return n; }
        if (n.t === 'rect' || n.t === 'ellipse') { n.x1 = X(b.x1); n.x2 = X(b.x2); n.y1 = Y(b.y1); n.y2 = Y(b.y2); return n; }
        if (n.t === 'text') {
            n.tw = Math.max(24 / view.k, layoutText(b).w * sx);
            if (b.textH) n.textH = b.textH * sy;
            n.x = X(b.x); n.y = Y(b.y); return n;
        }
        return applyFrame(b, f0, f1);
    }
    const KEEP = { img: 1, tex: 1, circle: 1, arc: 1 };
    function applyFrame(b, f0, f1) {
        const n = clone(b);
        if (n.t === 'solid') {
            const k = Math.max(.01, Math.abs(f1.sx - 1) >= Math.abs(f1.sy - 1) ? f1.sx : f1.sy);
            n.scale3 = (b.scale3 || 1) * k;
            solidFit(n);
            n.cx += f1.cx - (n.x + n.w / 2); n.cy += f1.cy - (n.y + n.h / 2);
            return solidFit(n);
        }
        if (n.t === 'plot') {
            const k = Math.abs(f1.sx-1) >= Math.abs(f1.sy-1) ? f1.sx : f1.sy;
            n.w = b.w*k; n.h = b.h*k; n.x = f1.cx-n.w/2; n.y = f1.cy-n.h/2;
            return n;
        }
        if (BOX[n.t]) { n.x = f1.cx - f1.w / 2; n.y = f1.cy - f1.h / 2; n.w = f1.w; n.h = f1.h; return n; }
        if (n.t === 'rect' || n.t === 'ellipse') { n.x1 = f1.cx - f1.w / 2; n.x2 = f1.cx + f1.w / 2; n.y1 = f1.cy - f1.h / 2; n.y2 = f1.cy + f1.h / 2; return n; }
        if (n.t === 'text') {
            n.tw = Math.max(24 / view.k, f1.w);
            const box = layoutText(n);
            n.x = f1.cx - box.w / 2; n.y = f1.cy - box.h / 2;
            return n;
        }
        if (n.t === 'arc') {
            const k=Math.abs(f1.sx-1)>Math.abs(f1.sy-1)?f1.sx:f1.sy;
            return mapPts(b,(x,y)=>({x:f1.cx+(x-f0.cx)*k,y:f1.cy+(y-f0.cy)*k}));
        }
        if (n.t === 'circle') {
            const k = Math.max(f1.sx, f1.sy);
            const c = { x: f1.cx + (b.x1 - f0.cx) * f1.sx, y: f1.cy + (b.y1 - f0.cy) * f1.sy };
            n.x1 = c.x; n.y1 = c.y; n.x2 = c.x + (b.x2 - b.x1) * k; n.y2 = c.y + (b.y2 - b.y1) * k;
            return n;
        }
        return mapPts(b, (x, y) => ({ x: f1.cx + (x - f0.cx) * f1.sx, y: f1.cy + (y - f0.cy) * f1.sy }));
    }

    // пока рисуют — живой фон сайта на паузе (вся мощность — доске); в полноэкранном режиме — всегда
    let bgPauseT = 0;
    let penEraseFrom = null;
    const bgPause = (on) => { clearTimeout(bgPauseT); if (on) document.documentElement.classList.add('mf-bg-pause'); else bgPauseT = setTimeout(() => document.documentElement.classList.remove('mf-bg-pause'), 1500); };
    stage.addEventListener('pointerdown', (e) => {
        previewSnap(null);
        stopZoom();
        viewTouched = true;
        if (e.target !== canvas) return;
        if (historyMotion || pendingEffect || boardEffects.size) stopBoardEffects();
        if (measureMotion) { measureMotion = null; render(); }
        inst.ruler.motion = inst.prot.motion = null;
        coarse = e.pointerType === 'touch';
        // обратный конец стилуса интерактивной доски (кнопка 5) — временный ластик
        if (e.pointerType === 'pen' && e.button === 5 && tool !== 'eraser' && pointers.size === 0) { penEraseFrom = tool; setTool('eraser'); }
        bgPause(true);
        snapAlt = e.altKey;
        const p = localPt(e);
        pointers.set(e.pointerId, p);
        stage.setPointerCapture(e.pointerId);
        if (pointers.size === 2) {
            if (sectionDraft) sectionDraft.press = sectionDraft.hover = null;
            solidEditor?.cancelDrag();
            // второй палец на выделенном объекте — масштаб объекта щипком (без мыши: телефон, доска)
            const one = selOne();
            if (tool === 'select' && one && drag && drag.mode === 'move' && !one.lk && canEdit()) {
                cancelCurrent();
                const [a, b] = [...pointers.values()], f0 = frameOf(one), g = buildGlue([one], new Set([one.id]));
                drag = { mode: 'pinchObj', before: clone(one), f0, d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), c0: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, glue: g.glue, tgts: g.tgts };
                render(); return;
            }
            // второй палец — отменяем начатое действие и переходим в жест
            cancelCurrent(); startPinch(); render();
            return;
        }
        if (pointers.size > 2) return;
        if (solidEditor && !spaceDown && e.button !== 1) {
            if (e.button === 0) solidEditor.down(p,e);
            return;
        }
        if (sectionDraft && !spaceDown && e.button !== 1) {
            if (e.button !== 0) return;
            closeMenus();
            sectionHover(p, e.altKey);
            if (sectionDraft) {
                sectionDraft.press = {id:e.pointerId, index:sectionDraft.over ?? -1, p};
                $('bdSectionBar').focus({preventScroll:true});
            }
            return;
        }
        if (lblEd) closeLabel(true);
        const cb = !textEd && e.button === 0 && cmtBadges.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
        if (cb) { pointers.delete(e.pointerId); const it = byId(cb.id); if (it) openCmt(it); return; }
        if (textEd) { closeText(); if (tool === 'text') return; }
        closeMenus();
        const w = toWorld(p.x, p.y);
        if (tool === 'pan' || spaceDown || e.button === 1) {
            panDrag = { sx: p.x, sy: p.y, vx: view.x, vy: view.y };
            stage.classList.add('drag');
            return;
        }
        if (e.button !== 0 && e.button !== 5) return;
        // ползунок параметра графика
        const sl = sliderAt(w);
        if (sl && canEdit()) { drag = { mode: 'param', before: clone(sl.it), name: sl.s.n, glue: [], tgts: new Map() }; dragTo(w, e); render(); return; }
        // Ручки доступны любым инструментом. Направляющая закрепляется до конца штриха.
        const ia=instAt(w);
        if (ia && ia.mode!=='draw' && (tool!=='compass' || ia.mode!=='move')) {
            if (ia.mode==='close') { instToggle(ia.which); return; }
            instFront=ia.which;
            const o=inst[ia.which];
            drag={mode:'inst',which:ia.which,im:ia.mode,w0:w,o0:{...o},a0:Math.atan2(w.y-o.y,w.x-o.x),glue:[],tgts:new Map()};
            stage.style.cursor='grabbing';
            renderFast(); return;
        }
        if (tool==='compass' && canEdit()) { compassDown(w,e); return; }
        if (geo?.count && canEdit()) {
            geo.press = e.pointerId;
            return;
        }
        if (tool === 'select') {
            const h = handleAt(p.x, p.y), one = selOne();
            if (h === 'del') { deleteSelected(); return; }
            if (cutArea) {
                if (h || (Math.abs(w.x-cutArea.cx) <= cutArea.w/2 && Math.abs(w.y-cutArea.cy) <= cutArea.h/2)) {
                    drag = { mode:'area', hid:h, w0:w, f0:cutArea };
                    return;
                }
                cutArea = null;
            }
            if (h === 'more') { pointers.delete(e.pointerId); setTimeout(openSelMenu, 0); return; }   // после всплытия этого же щелчка (иначе меню сразу закрывалось)
            if (h === 'edit') { editItem(one); return; }
            if (one && h?.startsWith('v3:')) {
                pointers.delete(e.pointerId);
                if (!pointers.size) bgPause(false);
                openSolidVertex(one,+h.slice(3));
                return;
            }
            if (h === 'rot') {
                const its = selItems(), f0 = one ? frameOf(one) : groupFrame(its);
                const g = buildGlue(its, new Set(sel));
                drag = { mode:'rotate', befores:its.map(clone), f0, p0:p,
                    a0:Math.atan2(w.y-f0.cy,w.x-f0.cx), glue:g.glue, tgts:g.tgts };
                startTurn(h,p);
                return;
            }
            if (h && !one && sel.length > 1 && /^(nw|ne|se|sw|n|s|e|w)$/.test(h)) {
                // изменение размера всей выделенной группы
                const its = selItems(), f0 = groupFrame(its);
                const HD = { nw: [-1, -1], ne: [1, -1], se: [1, 1], sw: [-1, 1], n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[h];
                drag = { mode: 'gscale', hid: h, befores: its.map(clone), f0, off: { x: f0.cx + HD[0] * f0.w / 2 - w.x, y: f0.cy + HD[1] * f0.h / 2 - w.y }, glue: [], tgts: new Map() };
                render();
                return;
            }
            if (h && one) {
                const f0 = frameOf(one);
                if (h === 'r3') {
                    drag = { mode: 'rot3', before: clone(one), p0: p, glue: [], tgts: new Map() };
                    startTurn(h,p);
                } else if (h[0] === 'v') {
                    const i = +h.slice(1), v = getV(one)[i];
                    const g = buildGlue([one], new Set([one.id]));
                    const glue = g.glue.filter((x) => x.i === i);
                    drag = { mode: 'vertex', before: clone(one), i, glue, tgts: g.tgts, except: new Set([one.id, ...glue.map((x) => x.tgt)]), v0: v };
                } else {
                    const g = buildGlue([one], new Set([one.id]));
                    const HD = { nw: [-1, -1], ne: [1, -1], se: [1, 1], sw: [-1, 1], n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[h] || [0, 0];
                    const c = rotPt(f0.cx + HD[0] * f0.w / 2, f0.cy + HD[1] * f0.h / 2, f0.cx, f0.cy, f0.rot);
                    drag = { mode: 'scale', hid: h, before: clone(one), f0, off: { x: c.x - w.x, y: c.y - w.y }, glue: g.glue, tgts: g.tgts };
                }
                render();
                return;
            }
            if (partialSelect) {
                // Начинать выделение можно прямо на фото. Повторный захват рамки двигает фрагмент.
                const picked = selItems(), f = picked.length && groupFrame(picked);
                if (f && Math.abs(w.x - f.cx) <= f.w / 2 && Math.abs(w.y - f.cy) <= f.h / 2) {
                    startMove(w);
                } else {
                    sel = [];
                    drag = { mode: 'marquee', partial: true, x0: w.x, y0: w.y, x1: w.x, y1: w.y };
                }
                render(); return;
            }
            const add = e.shiftKey || e.ctrlKey || e.metaKey;
            const it = topHit(w.x, w.y, hitTol(), true) || pointLabelHit(w.x, w.y);
            if (it) {
                if (add) { const g = groupExpand([it.id]); sel = sel.includes(it.id) ? sel.filter((x) => !g.includes(x)) : [...new Set(sel.concat(g))]; render(); return; }
                const was = sel.includes(it.id), alone = was && (sel.length === 1 || (it.gr && sel.every((id) => (byId(id) || {}).gr === it.gr)));
                if (!was) sel = groupExpand([it.id]);
                startMove(w);
                if (was && sel.length > 1) drag.only = it.id;   // щелчок без сдвига — выделить только его
                if (alone && !it.gr && it.t !== 'solid' && it.t !== 'poly') drag.edit = { id: it.id, w };   // щелчок по уже выделенному — правка
            } else {
                if (!add) sel = [];
                drag = { mode: 'marquee', x0: w.x, y0: w.y, x1: w.x, y1: w.y, base: sel.slice() };
            }
            render();
            return;
        }
        if (tool === 'text') {
            const point = [...items].reverse().find(it => it.t === 'point' && hit(it, w.x, w.y, 3 / view.k));
            if (point) { e.preventDefault(); captionAt(point); return; }
            const ex = [...items].reverse().find((it) => it.t === 'text' && hit(it, w.x, w.y, 2));
            openText(ex ? ex.x : w.x, ex ? ex.y : w.y, ex);
            e.preventDefault();
            return;
        }
        if (tool === 'laser') { laserAdd(w); return; }
        if (!canEdit() && tool !== 'select') { toast('Владелец доски включил режим «только просмотр»'); return; }
        if (tool === 'eraser') {
            showEraser(p, true);
            cur = { t: 'erase', erased: [] };
            if (pixelEraser) {
                const path = new Path2D();
                path.moveTo(w.x,w.y);
                cur.brush = { path, start: w, radius: (size*2+4)/view.k, x0:w.x, y0:w.y, x:w.x, y:w.y };
            }
            eraseAt(w.x, w.y);
            return;
        }
        if (tool === 'point') {
            const q = snap(w);
            commit({ add: [{ id: rid(12), z: newZ(), t: 'point', x: q.x, y: q.y, c: color, w: size }] });
            render();
            return;
        }
        if (tool === 'angle' && !geo) {
            // щелчок внутри уже нарисованного угла — только дуга с градусной мерой
            const sa = sideAngleAt(w);
            if (sa) { const it = { id: rid(12), z: newZ(), t: 'angle', arc: 1, c: color, w: size, p: sa }; if (commit({ add: [it] }) !== false) selectMade([it]); return; }
        }
        if (tool === 'poly' || tool === 'angle') { geoClick(snap(w), p); return; }
        if (tool === 'mark') { markAt(w); return; }
        if (tool === 'cons') { consClick(w); return; }
        if (tool === 'extend') { extendAt(w); return; }
        if (['shape','circle','ellipse','rect','curtain'].includes(tool)) {
            const q = tool === 'curtain' ? w : snap(w);
            const t = tool === 'shape' ? 'shapeDraft' : tool === 'curtain' ? 'curtainDraft' : tool;
            placementStart = p;
            cur = { t, c:color, w:size, x1:q.x, y1:q.y, x2:q.x, y2:q.y, ...styleFor(t) };
            if (t === 'shapeDraft') cur.sid = shapeId;
            renderFast();
            return;
        }
        if (tool === 'line' || tool === 'arrow') {
            const q = ia?.guide || snap(w);
            cur = { ...styleFor(tool), t: tool === 'line' && vectorMode ? 'arrow' : tool, c: color, w: size, x1: q.x, y1: q.y, x2: q.x, y2: q.y };
            if (ia?.guide) cur.rul = ia.guide;
            render();
            return;
        }
        if (tool === 'pen') {
            if (hand.on) handHold();
            const rq = ia?.guide;
            cur = { t: 'pen', v: e.pointerType === 'pen' ? 3 : 2, c: color, w: size, th: penCfg.th, tp: penCfg.tp, p: rq ? [rq.x, rq.y] : [w.x, w.y], pr: [penPr(e, .5)], raw: w, lt: e.timeStamp };
            if (rq) { cur.rul = rq; cur.tp = 0; cur.th = 0; }
        } else if (tool === 'marker') {
            const q = ia?.guide || w;
            cur = { t: tool, c: color, w: size * 4, p: [q.x, q.y] };
            if (ia?.guide) cur.rul = ia.guide;
        } else {
            cur = { ...styleFor(tool), t: tool, c: color, w: size, x1: w.x, y1: w.y, x2: w.x, y2: w.y };
        }
        render();
    });
    // нажим: настоящий у стилуса, у мыши/пальца — по скорости (быстрее — тоньше, как у ручки)
    function penPr(e, prev, speed) {
        if (penCfg.st && e.pointerType === 'pen' && e.pressure > 0) return Math.round(e.pressure * 100) / 100;
        if (speed === undefined) return prev;
        const target = Math.max(0, Math.min(1, 1 - speed / 2.2));
        return Math.round((prev + (target - prev) * .35) * 100) / 100;
    }
    function dragTo(w, e) {
        if (drag.mode === 'area') return moveArea(drag,w,e.shiftKey);
        if (drag.mode === 'marquee') {
            drag.x1 = w.x; drag.y1 = w.y;
            if (drag.partial) return;
            const x1 = Math.min(drag.x0, w.x), x2 = Math.max(drag.x0, w.x), y1 = Math.min(drag.y0, w.y), y2 = Math.max(drag.y0, w.y);
            const inR = items.filter((it) => { if (!inView(it) || it.lk) return false; const b = bounds(it); return b.x < x2 && b.x + b.w > x1 && b.y < y2 && b.y + b.h > y1; }).map((i) => i.id);
            sel = groupExpand([...new Set(drag.base.concat(inR))]);
            return;
        }
        if (drag.mode === 'move') {
            let dx = w.x - drag.w0.x, dy = w.y - drag.w0.y;
            drag.guides = [];
            snapHint = null;
            if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
            else {
                const ex = new Set([...drag.ids, ...drag.tgts.keys()]);
                if (drag.anchor) {
                    const q = snap({ x: drag.anchor.x + dx, y: drag.anchor.y + dy }, ex);
                    if (snapHint && snapHint.kind !== 'o' && snapHint.kind !== 'g') { dx = q.x - drag.anchor.x; dy = q.y - drag.anchor.y; }
                    else snapHint = null;
                }
                if (!snapHint && drag.b0) {
                    const a = alignSnap({ x: drag.b0.x + dx, y: drag.b0.y + dy, w: drag.b0.w, h: drag.b0.h }, ex);
                    dx += a.dx; dy += a.dy; drag.guides = a.guides;
                }
            }
            applyDrag(drag.befores.map((b) => moved(b, dx, dy)));
            return;
        }
        const b = drag.before;
        if (drag.mode === 'vertex') {
            let q = snap(w, drag.except);
            if (e.shiftKey && (b.t === 'line' || b.t === 'arrow')) {
                snapHint = null;
                const o = getV(b)[1 - drag.i];
                const a = Math.round(Math.atan2(w.y - o[1], w.x - o[0]) / (Math.PI / 12)) * (Math.PI / 12), L = Math.hypot(w.x - o[0], w.y - o[1]);
                q = { x: o[0] + L * Math.cos(a), y: o[1] + L * Math.sin(a) };
            }
            const n = clone(b); setV(n, drag.i, q.x, q.y);
            applyDrag([n]);
            return;
        }
        if (drag.mode === 'param') {
            const it = byId(b.id); if (!it || !it.pr) return;
            const s = plotSliders(it).find((x) => x.n === drag.name); if (!s) return;
            const p = s.p, t = Math.max(0, Math.min(1, (w.x - s.x1) / (s.x2 - s.x1)));
            const n = clone(it); n.pr[drag.name].v = Math.round((p.lo + t * (p.hi - p.lo)) * 10) / 10;
            applyDrag([n]);
            return;
        }
        if (drag.mode === 'inst') return dragInstrument(drag,w,e);
        if (turnCue && turnCue.end == null) turnCue.p = toScreen(w.x,w.y);
        if (drag.mode === 'rot3') {
            // вращение тела в пространстве: влево-вправо — вокруг вертикали, вверх-вниз — наклон
            const s = toScreen(w.x, w.y), n = clone(b);
            n.yaw = b.yaw + (s.x - drag.p0.x) * .012;
            n.pitch = Math.max(-1.55, Math.min(1.55, b.pitch + (s.y - drag.p0.y) * .012));
            solidFit(n);
            applyDrag([n]);
            return;
        }
        if (drag.mode === 'rotate') {
            const f = drag.f0;
            let a = Math.atan2(w.y - f.cy, w.x - f.cx) - drag.a0;
            if (e.shiftKey) a = Math.round(a / (Math.PI / 12)) * (Math.PI / 12);
            const rotate = (x,y) => rotPt(x,y,f.cx,f.cy,a);
            applyDrag(drag.befores.map(item => {
                if (!ROT[item.t]) return mapPts(item,rotate);
                const center = frameOf(item), next = rotate(center.cx,center.cy);
                const n = moved(item,next.x-center.cx,next.y-center.cy);
                const r = (item.rot || 0) + a;
                n.rot = Math.atan2(Math.sin(r),Math.cos(r));
                if (drag.befores.length === 1 && Math.abs(n.rot)<.02) n.rot=0;
                return n;
            }));
            return;
        }
        if (drag.mode === 'gscale') {
            const f0 = drag.f0, f1 = scaleFrame(f0, drag.hid, { x: w.x + drag.off.x, y: w.y + drag.off.y }, drag.hid.length === 2 && !e.shiftKey);
            applyDrag(drag.befores.map((b) => groupApply(b, f0, f1)));
            return;
        }
        if (drag.mode === 'scale') {
            const keep = b.t !== 'text' && (KEEP[b.t] ? !e.shiftKey : e.shiftKey);
            const f1 = scaleFrame(drag.f0, drag.hid, drag.off ? { x: w.x + drag.off.x, y: w.y + drag.off.y } : w, keep);
            applyDrag([b.t === 'text' ? resizeParagraph(b, drag.f0, drag.hid, f1.w, f1.h) : applyFrame(b, drag.f0, f1)]);
        }
    }
    stage.addEventListener('pointermove', (e) => {
        const p = localPt(e);
        if (tool === 'eraser') {
            if (e.target === canvas || cur?.t === 'erase') showEraser(p, cur?.t === 'erase');
            else eraserCursor.hidden = true;
        }
        snapAlt = e.altKey;
        if (shared) sendCursor(toWorld(p.x, p.y));
        if (geo && !panDrag && !pinch && (e.target === canvas || geo.press === e.pointerId)) {
            const w = toWorld(p.x,p.y);
            if (geo.draft) placementEnd(geo.draft,w,e.shiftKey);
            else { const q = snap(w); geo.hx = q.x; geo.hy = q.y; }
            renderFast();
        }
        if (solidEditor && !pinch && !panDrag) {
            solidEditor.move(p,e,e.target === canvas);
            return;
        }
        if (sectionDraft && !pinch && !panDrag) {
            const press = sectionDraft.press;
            if (press?.id === e.pointerId) {
                if (Math.hypot(p.x-press.p.x,p.y-press.p.y) > 4) press.moved = true;
                sectionHover(p, e.altKey);
            } else if (e.target === canvas && !press) sectionHover(p,e.altKey);
            else if (sectionDraft.hover) { sectionDraft.hover = null; renderFast(); }
            return;
        }
        if (!pointers.has(e.pointerId)) {
            if (e.target===canvas && (inst.ruler.on || inst.prot.on || compass)) {
                const w=toWorld(p.x,p.y), ia=instAt(w);
                if (compass?.phase===1) compassMove(w);
                const action=compass ? compassAt(w,e) : ia?.mode;
                if (action) {
                    previewSnap(null);
                    stage.style.cursor=action==='close'?'pointer':['draw','arc','radius'].includes(action)?'crosshair':'grab';
                    return;
                }
                stage.style.cursor='';
            }
            previewSnap(e.target === canvas && e.pointerType !== 'touch' && !e.buttons ? p : null);
            if (tool === 'select') {
                const h = handleAt(p.x, p.y), w = toWorld(p.x, p.y);
                hoverHandle(h);
                const CUR = { r3: 'grab', nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', rot: 'grab', del: 'pointer', edit: 'pointer' };
                stage.style.cursor = h ? CUR[h] || 'move' : topHit(w.x, w.y, hitTol(), true) ? 'move' : '';
            }
            return;
        }
        pointers.set(e.pointerId, p);
        if (drag && drag.mode === 'pinchObj') {
            if (pointers.size !== 2) return;
            const [a, b] = [...pointers.values()], f0 = drag.f0;
            const k = Math.max(.05, Math.hypot(a.x - b.x, a.y - b.y) / drag.d0);
            const dx = ((a.x + b.x) / 2 - drag.c0.x) / view.k, dy = ((a.y + b.y) / 2 - drag.c0.y) / view.k;
            const f1 = { cx: f0.cx + dx, cy: f0.cy + dy, w: f0.w * k, h: f0.h * k, rot: f0.rot, sx: k, sy: k };
            drag.moved = true;
            applyDrag([applyFrame(drag.before, f0, f1)]);
            render(); return;
        }
        if (pinch && pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            const d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
            view.x -= (cx - pinch.cx) / view.k;
            view.y -= (cy - pinch.cy) / view.k;
            pinch.cx = cx; pinch.cy = cy;
            if (pinch.d > 0) zoomAt(cx, cy, d / pinch.d);
            pinch.d = d;
            return;
        }
        if (panDrag) {
            userMovedView();
            view.x = panDrag.vx - (p.x - panDrag.sx) / view.k;
            view.y = panDrag.vy - (p.y - panDrag.sy) / view.k;
            render();
            return;
        }
        if (drag) { dragTo(toWorld(p.x, p.y), e); (drag.mode === 'inst' || drag.mode === 'marquee') ? renderFast() : render(); return; }
        if (compassDrag?.id===e.pointerId) {
            const samples=e.getCoalescedEvents?.();
            for (const sample of samples?.length ? samples : [e]) {
                const q=localPt(sample);
                compassMove(toWorld(q.x,q.y));
            }
            return;
        }
        if (laser.on) { laserAdd(toWorld(p.x, p.y)); return; }
        if (!cur) return;
        if (cur.t === 'pen' && !cur.rul && cur.v !== 3) {
            // предсказанная точка (Chrome/Edge): рисуется только «хвостом», в штрих не попадает
            let pe = null;
            try { const pr = e.getPredictedEvents ? e.getPredictedEvents() : []; pe = pr.length ? pr[Math.min(pr.length - 1, 1)] : null; } catch (er) {}
            if (pe) { const lp = localPt(pe); cur.pred = toWorld(lp.x, lp.y); } else delete cur.pred;
        }
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const ev of evs.length ? evs : [e]) {
            const lp = localPt(ev), w = toWorld(lp.x, lp.y);
            if (cur.t === 'erase') eraseAt(w.x, w.y);
            else if (cur.rul) drawGuided(cur,w);
            else if (cur.t === 'pen') {
                // стабилизатор: точка «догоняет» курсор, сглаживая дрожание руки
                const n = cur.p.length, lx = cur.p[n - 2], ly = cur.p[n - 1];
                // чем быстрее ведут, тем слабее сглаживание — линия не отстаёт от пера
                const sp = Math.hypot(w.x - lx, w.y - ly) * view.k;
                // Для пера ограничиваем отставание стабилизатора долей пикселя.
                const lag = cur.v === 3 ? Math.min(.82, .65 / (sp * uiZ || 1)) : .82;
                const k = Math.min(1, 1 - penCfg.sm * lag + sp / 40);
                const nx = lx + (w.x - lx) * k, ny = ly + (w.y - ly) * k;
                const dScr = Math.hypot(nx - lx, ny - ly) * view.k;
                cur.raw = w;
                if (dScr > (cur.v === 3 ? .12 / uiZ : .8)) {
                    const dt = Math.max(1, ev.timeStamp - cur.lt);
                    cur.lt = ev.timeStamp;
                    cur.p.push(nx, ny);
                    cur.pr.push(penPr(ev, cur.pr[cur.pr.length - 1], Math.hypot(w.x - lx, w.y - ly) * view.k / dt));
                }
            } else if (cur.p) {
                const n = cur.p.length;
                if (Math.hypot(w.x - cur.p[n - 2], w.y - cur.p[n - 1]) * view.k > 1.2) cur.p.push(w.x, w.y);
            } else if (placing(cur)) {
                placementEnd(cur,w,e.shiftKey);
            } else {
                let x = w.x, y = w.y;
                if (e.shiftKey) {
                    snapHint = null;
                    const a = Math.round(Math.atan2(y - cur.y1, x - cur.x1) / (Math.PI / 12)) * (Math.PI / 12);
                    const L = Math.hypot(x - cur.x1, y - cur.y1);
                    x = cur.x1 + L * Math.cos(a); y = cur.y1 + L * Math.sin(a);
                } else if (cur.t === 'line' || cur.t === 'arrow') {
                    const q = snap(w); x = q.x; y = q.y;
                }
                cur.x2 = x; cur.y2 = y;
            }
        }
        if (cur.t !== 'erase') { renderFast(); sendDraft(cur); }
    });
    function endPointer(e) {
        if (!pointers.has(e.pointerId)) return;
        pointers.delete(e.pointerId);
        if (!pointers.size) bgPause(false);
        snapHint = null;
        if (laser.on) { laserEnd(); return; }
        if (compassDrag?.id===e.pointerId) { endCompass(e); return; }
        if (cur?.rul && e.type!=='pointerup') { cancelCurrent(); renderFast(); return; }
        if (cur?.rul) {
            const p=localPt(e);
            drawGuided(cur,toWorld(p.x,p.y));
        }
        if (solidEditor?.up(localPt(e),e)) return;
        if (sectionDraft?.press?.id === e.pointerId) {
            if (e.type === 'pointerup') {
                sectionHover(localPt(e),e.altKey);
                if (sectionDraft) sectionPick();
            } else { sectionDraft.press = sectionDraft.hover = null; renderFast(); }
            return;
        }
        if (pinch) { if (pointers.size < 2) pinch = null; saveView(); return; }
        if (panDrag) { panDrag = null; stage.classList.remove('drag'); saveView(); return; }
        if (drag) {
            const d = drag;
            if (d.mode === 'rotate' || d.mode === 'rot3') {
                if (e.type !== 'pointerup') { cancelCurrent(); render(); return; }
                const p = localPt(e);
                if (d.moved || Math.hypot(p.x-d.p0.x,p.y-d.p0.y)>1) dragTo(toWorld(p.x,p.y),e);
                endTurn();
            }
            drag = null;
            if (d.mode === 'area') {
                if (e.type === 'pointerup' && d.f0 === cutArea) {
                    const p = localPt(e);
                    moveArea(d,toWorld(p.x,p.y),e.shiftKey);
                    if (d.preview) applyArea(d.parts,d.preview.pieces);
                }
                render(); return;
            }
            if (d.partial) {
                if (e.type === 'pointerup') {
                    const p = localPt(e);
                    selectArea(d, toWorld(p.x, p.y));
                }
                render(); return;
            }
            if (d.mode === 'inst') {
                if (e.type==='pointerup') {
                    const p=localPt(e);
                    dragInstrument(d,toWorld(p.x,p.y),e);
                } else Object.assign(inst[d.which],d.o0);
                stage.style.cursor='';
                snapHint=null; renderFast(); return;
            }
            if (!d.moved && d.remoteItems) restoreDragItems(d);
            if (d.only && !d.moved) sel = [d.only];
            if (d.edit && !d.moved) { const it = byId(d.edit.id); render(); if (it) editItem(it, it.t === 'text' || it.t === 'plot' || it.t === 'tex' ? null : d.edit.w); return; }
            if (d.mode !== 'marquee' && d.moved) {
                const pairs = [];
                for (const b of (d.befores || [d.before])) { const a = byId(b.id); if (a) pairs.push([b, clone(a)]); }
                d.tgts.forEach((b, id) => { const a = byId(id); if (a) pairs.push([b, clone(a)]); });
                if (d.depB) d.depB.forEach((b, id) => { const a = byId(id); if (a && !pairs.some((p) => p[0].id === id)) pairs.push([b, clone(a)]); });
                record({ mod: pairs });
                putItems(pairs.map((x) => x[1]));
            }
            render();
            return;
        }
        if (geo?.press === e.pointerId) {
            delete geo.press;
            if (e.type !== 'pointerup' || !canEdit()) return;
            const p = localPt(e), w = toWorld(p.x,p.y);
            if (geo.draft) {
                placementEnd(geo.draft,w,e.shiftKey);
                const made = placementItems(geo.draft);
                if (made.length) { finishGeo(false); commitPlacement(made); }
            } else geoClick(snap(w),p);
            snapHint = null;
            return;
        }
        if (!cur) return;
        if (cur.t === 'erase') {
            if (e.pointerType === 'touch' || e.type !== 'pointerup') eraserCursor.hidden = true;
            else showEraser(localPt(e), false);
            if (cur.brush && e.type === 'pointerup') {
                const p = localPt(e), w = toWorld(p.x, p.y);
                eraseAt(w.x, w.y);
                editPixels(cur.brush);
            } else if (cur.erased.length) record({ del: cur.erased });
        } else if (placing(cur)) {
            if (e.type === 'pointerup' && canEdit()) {
                const p = localPt(e);
                if (Math.hypot(p.x-placementStart.x,p.y-placementStart.y) < (coarse ? 8 : 4)) {
                    cur.x2 = cur.x1; cur.y2 = cur.y1;
                    beginPlacement(cur);
                } else {
                    placementEnd(cur,toWorld(p.x,p.y),e.shiftKey);
                    commitPlacement(placementItems(cur));
                }
            }
            placementStart = snapHint = null;
        } else {
            if (cur.t === 'pen') {
                // Последние координаты стилуса могут прийти только с pointerup.
                if (cur.v === 3 && !cur.rul && e.type === 'pointerup') {
                    const p = localPt(e);
                    cur.raw = toWorld(p.x, p.y);
                }
                // догоняем последнюю точку и чистим служебные поля
                const n = cur.p.length;
                if (cur.raw && !cur.rul && Math.hypot(cur.raw.x - cur.p[n - 2], cur.raw.y - cur.p[n - 1]) * view.k > (cur.v === 3 ? .01 : .5)) { cur.p.push(cur.raw.x, cur.raw.y); cur.pr.push(cur.pr[cur.pr.length - 1]); }
                delete cur.raw; delete cur.lt; delete cur.pred;
                cur.p = cur.p.map((v) => Math.round(v * 100) / 100);
            }
            const tiny = !cur.p && Math.hypot(cur.x2 - cur.x1, cur.y2 - cur.y1) * view.k < 3;
            delete cur.rul;
            const rec = !tiny && cur.t === 'pen' && !hand.on && bcfg.sr && recogShape(cur);
            if (rec) {
                const made = rec.map((x, i) => Object.assign(x, { id: rid(12), z: newZ() + i * 1e-3 }));
                commit({ add: made });
                cur = null; sendDraft(null); render(); return;
            }
            if (!tiny) {
                const it = Object.assign({ id: rid(12), z: newZ() }, cur, styleFor(cur.t));
                if (commit({ add: [it] }) !== false && SPECIAL[it.t]) selectMade([it]);
                if (it.t === 'pen' && hand.on) handStroke(it.id);
            }
        }
        cur = null;
        sendDraft(null);
        render();
    }
    // колёсико (средняя кнопка) — только сдвиг доски, без автопрокрутки страницы браузером
    stage.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });
    stage.addEventListener('auxclick', (e) => { if (e.button === 1) e.preventDefault(); });
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    const penEraseEnd = () => { if (penEraseFrom && !pointers.size) { const t = penEraseFrom; penEraseFrom = null; setTool(t); } };
    stage.addEventListener('pointerup', penEraseEnd);
    stage.addEventListener('pointercancel', penEraseEnd);
    // долгое касание не должно открывать системное меню / выделение текста
    stage.addEventListener('contextmenu', (e) => { if (e.target === canvas) e.preventDefault(); });
    // Ctrl+колесо (щипок тачпада / сенсорной панели) над доской — масштаб доски, а не страницы; Safari: жесты
    boardEl.addEventListener('wheel', (e) => { if ((e.ctrlKey || e.metaKey) && !stage.contains(e.target)) e.preventDefault(); }, { passive: false });
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.addEventListener(t, (e) => { if (boardEl.contains(e.target)) e.preventDefault(); }, { passive: false }));
    document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && boardEl.contains(e.target)) e.preventDefault(); }, { passive: false });
    stage.addEventListener('wheel', (e) => {
        // Колесо над инструментами прокручивает панель и не меняет масштаб холста.
        const dock = e.target.closest('#bdDock');
        if (dock && !e.deltaX && dock.scrollWidth > dock.clientWidth + 1) {
            e.preventDefault();
            dock.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? dock.clientWidth : 1);
            return;
        }
        if (e.target !== canvas) return;
        e.preventDefault();
        stopZoom();
        userMovedView();
        const p = localPt(e);
        if (e.ctrlKey || e.metaKey || !e.deltaX && Math.abs(e.deltaY) >= 50 && e.deltaMode === 0 && !e.shiftKey) {
            zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)));
        } else {
            const f = e.deltaMode === 1 ? 16 : 1;
            view.x += (e.shiftKey ? e.deltaY : e.deltaX) * f / view.k;
            view.y += (e.shiftKey ? 0 : e.deltaY) * f / view.k;
            render(); saveView();
        }
    }, { passive: false });

    // перетаскивание файла на доску и вставка из буфера обмена
    stage.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); stage.classList.add('drop'); } });
    stage.addEventListener('dragleave', () => stage.classList.remove('drop'));
    stage.addEventListener('drop', (e) => {
        stage.classList.remove('drop');
        const files = [...e.dataTransfer.files].filter((f) => /^image\//.test(f.type));
        if (!files.length) return;
        e.preventDefault();
        const p = localPt(e);
        files.forEach((f, i) => addImageFile(f, toWorld(p.x + i * 30, p.y + i * 30)));
    });
    // ---------- буфер обмена: Ctrl+C / Ctrl+X / Ctrl+V для любых объектов доски.
    // Объекты кладутся в системный буфер текстом «mf-board:[…]» — вставляются и на другой доске,
    // и в другой вкладке; обычный текст из буфера становится текстом на доске, картинка — картинкой.
    const busyInput = () => textEd || lblEd || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)
        || (document.activeElement && document.activeElement.isContentEditable) || !$('bdMathDlg').hidden;
    let clip = null, pasteN = 0;
    function copySel(e) {
        if (busyInput()) return false;
        const its = cutArea ? prepareArea(cutArea)?.pieces : selItems();
        if (!its?.length) return false;
        clip = its.map(clone);
        pasteN = 0;
        try { e.clipboardData.setData('text/plain', 'mf-board:' + JSON.stringify(clip)); e.preventDefault(); } catch (err) {}
        return true;
    }
    document.addEventListener('copy', (e) => { if (copySel(e)) toast(clip.length > 1 ? 'Скопировано объектов: ' + clip.length : 'Скопировано'); });
    document.addEventListener('cut', (e) => { if (copySel(e)) deleteSelected(); });
    function copyAtOffset(list, dx, dy) {
        // Порядок выделения не обязательно совпадает с порядком слоёв.
        const layers = list.slice().sort((a, b) => (a.z || 0) - (b.z || 0));
        const ids = layers.map(() => rid(12));
        const refs = new Map(layers.map((it, i) => [it.id, ids[i]])), groups = new Map();
        const z = items.reduce((top, it) => inView(it) ? Math.max(top, (it.z || 0) + 1e-3) : top, newZ());
        return layers.map((source, i) => {
            const it = moved(source, dx, dy);
            it.id = ids[i];
            it.z = z + i * 1e-3;
            delete it.pg; // commit назначит текущий лист
            if (it.gr) {
                if (!groups.has(it.gr)) groups.set(it.gr, rid(8));
                it.gr = groups.get(it.gr);
            }
            // Если скопированы не все опоры, оставляем построение в его текущем виде.
            if (it.dep) {
                if (Array.isArray(it.dep.r) && it.dep.r.every(id => refs.has(id))) it.dep.r = it.dep.r.map(id => refs.get(id));
                else delete it.dep;
            }
            return it;
        });
    }
    function pasteItems(list) {
        if (!list || !list.length) return;
        pasteN++;
        // рядом с оригиналом, каждая следующая вставка — ещё чуть дальше;
        // если оригинал не виден на экране — в центр экрана
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (const it of list) { const b = bounds(it); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.w); y2 = Math.max(y2, b.y + b.h); }
        const vx1 = view.x, vy1 = view.y, vx2 = view.x + W / view.k, vy2 = view.y + H / view.k;
        let dx = 20 * pasteN / view.k, dy = dx;
        if (x2 < vx1 || x1 > vx2 || y2 < vy1 || y1 > vy2) { const c = toWorld(W / 2, H / 2); dx = c.x - (x1 + x2) / 2; dy = c.y - (y1 + y2) / 2; }
        const copies = copyAtOffset(list, dx, dy);
        if (commit({ add: copies }) === false) return;
        setTool('select'); sel = copies.map((c) => c.id); render();
        if (copies.some((c) => c.t === 'tex' || c.t === 'plot' || (c.t === 'text' && hasMath(c.text)))) loadMathJax().then(() => { layoutCache.clear(); render(); }, () => {});
    }
    document.addEventListener('paste', (e) => {
        if (busyInput()) return;
        const f = [...(e.clipboardData && e.clipboardData.files || [])].find((x) => /^image\//.test(x.type));
        if (f) { e.preventDefault(); addImageFile(f); return; }
        const t = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
        e.preventDefault();
        if (/^mf-board:/.test(t)) {
            let list = null;
            try { list = JSON.parse(t.slice(9)); } catch (err) {}
            if (Array.isArray(list)) { if (JSON.stringify(list) !== JSON.stringify(clip)) { clip = list; pasteN = 0; } pasteItems(list); }
            return;
        }
        if (t.trim()) {
            const c = toWorld(W / 2, H / 2), it = { id: rid(12), z: newZ(), t: 'text', x: c.x, y: c.y, s: defaultTextSize(), c: color, w: 0, text: t.replace(/\s+$/, '').slice(0, 5000) };
            const limit = paragraphLimit(W / 2);
            if (layoutText(it).w > limit) it.tw = limit;
            commit({ add: [it] }); setTool('select'); sel = [it.id]; render();
        } else if (clip) pasteItems(clip);
    });

    // ================= ПАНЕЛЬ =================
    let partialSelect = false, pixelEraser = false;
    let syncProps = () => {};
    // Замеряем только при смене набора свойств. Общие элементы скользят к
    // новым местам из текущего кадра, даже при быстром переключении.
    function propsLayout(panel) {
        const controls = [...panel.children], animations = [];
        let previous = null;
        return visible => {
            const key = visible.join(',');
            if (previous === key) return;
            previous = key;
            const animate = motionEnabled() && panel.animate;
            const from = animate && !panel.hidden && panel.getBoundingClientRect();
            const positions = new Map();
            if (from) for (const el of controls) {
                if (!el.hidden) positions.set(el, el.getBoundingClientRect().left - from.left);
            }
            animations.splice(0).forEach(a => a.cancel());
            const play = (el, frames) => {
                const animation = el.animate(frames, { duration: 230, easing: 'cubic-bezier(.22,.8,.25,1)' });
                animations.push(animation);
                return animation;
            };
            panel.inert = !key;
            if (!key) {
                if (from) play(panel, [{ opacity: 1 }, { opacity: 0, translate: '0 6px' }]).onfinish = () => {
                    if (!previous) panel.hidden = true;
                };
                else panel.hidden = true;
                return;
            }
            panel.hidden = false;
            controls.forEach(el => { el.hidden = !visible.includes(el.id); });
            panel.scrollLeft = 0;
            if (!animate) return;
            if (!from) {
                play(panel, [{ opacity: 0, translate: '0 7px' }, { opacity: 1, translate: '0 0' }]);
                return;
            }
            const to = panel.getBoundingClientRect();
            for (const [el, offset] of positions) {
                if (el.hidden) continue;
                const dx = (offset - (el.getBoundingClientRect().left - to.left)) / uiZ;
                if (Math.abs(dx) > .5) play(el, [{ translate: dx + 'px' }, { translate: '0' }]);
            }
            for (const el of controls) {
                if (!el.hidden && !positions.has(el)) play(el, [{ opacity: 0, scale: '.94' }, { opacity: 1, scale: '1' }]);
            }
            if (Math.abs(from.width - to.width) > .5) play(panel, [
                { width: from.width / uiZ + 'px' }, { width: to.width / uiZ + 'px' }
            ]);
        };
    }

    function setTool(t) {
        snapHint = null;
        cutArea = null;
        if (sectionDraft) endSection(false);
        solidEditor?.close();
        if (t !== 'laser') laserEnd();
        eraserCursor.hidden = true;
        hoverHandle(null);
        if (textEd) closeText();
        if (lblEd) closeLabel(true);
        if (geo) finishGeo(false);
        consPick = [];
        if (t !== 'compass') compass = compassDrag = null;
        tool = t;
        instUi();
        const sb = $('bdShapesBtn');
        if (sb) {
            sb.classList.toggle('on', !!SHAPE_TOOLS[t]);
            const sh = SHAPES.find((x) => x.id === shapeId);
            sb.querySelector('i').innerHTML = t === 'cons' ? consIcon(consKind) : t === 'shape' && sh ? shapeIcon(sh) : SHAPE_TOOLS[t] && ICONS[t] ? toolIcon(t) : toolIcon('shapes');
        }
        if (t !== 'select') sel = [];
        stage.style.cursor = '';
        const tools = $('bdTools');
        [...tools.children].forEach((b, i) => {
            if (b.dataset.tool) b.classList.toggle('on', b.dataset.tool === t);
            const active = b.classList.contains('on');
            b.setAttribute('aria-pressed', String(active));
            if (active) {
                tools.style.setProperty('--bd-current', i);
                // Выбранный с клавиатуры инструмент может быть за краем узкой панели.
                const dock = $('bdDock');
                if (!mobileBoard() && (dock.scrollWidth > dock.clientWidth || dock.scrollHeight > dock.clientHeight)) {
                    b.scrollIntoView({block:'nearest',inline:'nearest',behavior:motionEnabled() ? 'smooth' : 'instant'});
                }
            }
        });
        stage.className = 'bd-stage ' + (t === 'pan' ? 't-pan' : t === 'text' ? 't-text' : t === 'select' ? 't-select' : 't-draw');
        syncMobileBoard();
        render();
    }
    function deleteSelected() {
        if (cutArea) return applyArea(prepareArea(cutArea));
        const its = selItems();
        if (its.length) { commit({ del: its.map(clone) }); sel = []; render(); }
    }
    // Указатель отслеживается только на кнопке. У холста с пером нет
    // дополнительного обработчика перемещения и чтения геометрии.
    function bindButtonMotion() {
        const control = e => e.target.closest?.(':is(.bd,.bd-dlg,.bd-solid-options) :is(.bd-btn,.bd-mi,.bd-smi,.bd-wide,.bd-rxb,.bd-bopen,.mini-btn):not(:disabled)');
        function position(b, e) {
            const r = b.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const axis = n => Math.max(-1, Math.min(1, n*2-1)).toFixed(2);
            b.style.setProperty('--bd-x', axis((e.clientX-r.left)/r.width));
            b.style.setProperty('--bd-y', axis((e.clientY-r.top)/r.height));
        }
        document.addEventListener('pointerover', e => {
            if (e.pointerType === 'touch' || e.buttons || !motionEnabled()) return;
            const b = control(e);
            if (!b || b.contains(e.relatedTarget)) return;
            let frame = 0, last;
            function move(e) {
                last = e;
                if (!frame) frame = requestAnimationFrame(() => {
                    frame = 0;
                    if (motionEnabled()) position(b, last);
                });
            }
            position(b,e);
            b.addEventListener('pointermove', move, {passive:true});
            b.addEventListener('pointerleave', () => {
                b.removeEventListener('pointermove', move);
                cancelAnimationFrame(frame);
            }, {once:true});
        });
        document.addEventListener('click', e => {
            const b = control(e);
            if (!b || !motionEnabled() || !b.animate) return;
            const wide = b.offsetWidth > 65;
            // Даже короткий щелчок успевает продавить кнопку. Точка возврата
            // совпадает с контактом, с клавиатуры движение симметрично.
            if (e.detail) position(b, e);
            const origin = e.detail ? 'var(--bd-contact)' : 'center';
            b.animate([
                { scale:wide ? '.975 .93' : '.90', transformOrigin:origin },
                { scale:wide ? '1.009 1.035' : '1.055', offset:.49, transformOrigin:origin },
                { scale:'1', transformOrigin:origin }
            ], { id:'bd-press', duration:310, easing:'cubic-bezier(.22,.74,.24,1)' });
        }, true);
    }
    // Эти панели привязаны к кнопкам, холст вокруг остаётся доступен.
    // Измеряем внешнюю обёртку: анимация карточки не смещает её якорь.
    function bindPopovers() {
        const top = {bdShareDlg:'bdShare', bdBoardsDlg:'bdBoards', bdMathDlg:'bdGraph'};
        const panels = Object.keys(top).map($);
        function position(panel) {
            if (panel.hidden) return;
            const original = $(top[panel.id]);
            const anchor = mobileBoard() && !original.getBoundingClientRect().width ? (panel.id === 'bdMathDlg' ? $('bdMobileAll') : $('bdMore')) || original : original;
            const rect = anchor.getBoundingClientRect();
            const graph = panel.id === 'bdMathDlg', gap = 7;
            const dock = graph && getComputedStyle($('bdDock')).flexDirection === 'column';
            const bottom = graph && !dock;
            const avail = bottom ? $('bdDock').getBoundingClientRect().top-gap :
                dock ? innerHeight-gap : rect.bottom+gap;
            const room = bottom || dock ? avail-gap : innerHeight-avail-gap;
            const anchorX = dock ? $('bdDock').getBoundingClientRect().right+gap : gap;
            panel.style.setProperty('--room',Math.max(120,room)/uiZ+'px');
            panel.style.setProperty('--span',(innerWidth-anchorX-gap)/uiZ+'px');
            const w = panel.offsetWidth, h = panel.offsetHeight;
            const x = dock ? anchorX : graph ? rect.left+(rect.width-w)/2 :
                anchor.id === 'bdShare' ? rect.right-w : rect.left;
            const y = bottom ? avail-h : dock ? rect.top+rect.height/2-h/2 : avail;
            panel.style.left = Math.max(gap,Math.min(x,innerWidth-w-gap))+'px';
            panel.style.top = Math.max(gap,Math.min(y,innerHeight-h-gap))+'px';
            panel.style.setProperty('--pop-at', dock ? '0% 50%' : bottom ? '50% 100%' :
                anchor.id === 'bdShare' ? '95% 0%' : '12% 0%');
        }
        const close = panel => panel.id === 'bdMathDlg' ? closeMath() : (panel.hidden = true);
        for (const panel of panels) {
            const anchor = $(top[panel.id]);
            document.body.appendChild(panel);
            anchor.setAttribute('aria-haspopup','dialog');
            new ResizeObserver(() => position(panel)).observe(panel);
            new MutationObserver(() => {
                if (panel.hidden) return;
                for (const other of panels) if (panel !== other && !other.hidden) close(other);
                closeMenus();
                position(panel);
            }).observe(panel,{attributes:true,attributeFilter:['hidden']});
        }
        const update = () => panels.forEach(position);
        window.addEventListener('resize',update);
        $('bdBar').addEventListener('scroll',update,{passive:true});
        $('bdDock').addEventListener('scroll',update,{passive:true});
        document.addEventListener('pointerdown',e => {
            for (const panel of panels) {
                if (panel.hidden || panel.contains(e.target) || $(top[panel.id]).contains(e.target)) continue;
                if (!e.target.closest('[popover],dialog[open]')) close(panel);
            }
        },true);
    }
    function bindDisclosures() {
        for (const details of document.querySelectorAll('#bdMoreMenu details, .bd-dlg details')) {
            const summary = details.querySelector('summary');
            let animation, opening;
            summary.addEventListener('click', e => {
                if (!motionEnabled() || !details.animate) return;
                e.preventDefault();
                const from = details.offsetHeight;
                opening = animation ? !opening : !details.open;
                animation?.cancel();
                details.open = true;
                const to = opening ? details.offsetHeight : summary.offsetHeight +
                    parseFloat(getComputedStyle(details).paddingTop) + parseFloat(getComputedStyle(details).borderTopWidth);
                details.style.overflow = 'clip';
                animation = details.animate([{height:from+'px'},{height:to+'px'}],
                    { duration:opening ? 315 : 235, easing:'cubic-bezier(.22,.72,.23,1)' });
                animation.onfinish = () => {
                    details.open = opening;
                    details.style.removeProperty('overflow');
                    if (opening) details.scrollIntoView({block:'nearest',behavior:'smooth'});
                    animation = null;
                };
                if (opening) details.lastElementChild.animate(
                    [{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],
                    { duration:280, easing:'ease-out' }
                );
            });
        }
    }

    function bindPanelHints() {
        // Состояние кнопки совпадает с меню и при закрытии извне или по Escape.
        const panels = {
            bdBoards:'bdBoardsDlg', bdShare:'bdShareDlg', bdSearchBtn:'bdSearch', bdMore:'bdMoreMenu', bdCfg:'bdCfgMenu',
            bdShapesBtn:'bdShapeMenu', bdFig:'bdPresetMenu', bdPenBtn:'bdPenCfg',
            bdLsBtn:'bdLsMenu', bdPageLbl:'bdPageMenu', bdInstr:'bdInstrMenu', bdGraph:'bdMathDlg'
        };
        for (const [id, panelId] of Object.entries(panels)) {
            const b = $(id), panel = $(panelId);
            const sync = () => b.setAttribute('aria-expanded', String(!panel.hidden));
            b.setAttribute('aria-controls', panelId);
            new MutationObserver(sync).observe(panel, { attributes:true, attributeFilter:['hidden'] });
            sync();
        }
        // Одна подсказка на все панели. При смене инструмента она не отбирает
        // фокус, а клавишу показывает отдельно от описания.
        const tip = document.createElement('div');
        tip.className = 'bd-tooltip';
        tip.setAttribute('aria-hidden', 'true');
        document.body.append(tip);
        let timer = 0;
        function hide() {
            clearTimeout(timer);
            tip.classList.remove('show');
        }
        function show(b) {
            hide();
            if (!b.dataset.tip || b.getAttribute('aria-expanded') === 'true') return;
            timer = setTimeout(() => {
                if (!b.getClientRects().length) return;
                const text = b.dataset.tip, key = text.match(/\(((?:Ctrl\+)?[A-Z])\)/);
                tip.textContent = key ? text.replace(' ' + key[0], '') : text;
                if (key) {
                    const kbd = document.createElement('kbd');
                    kbd.textContent = key[1];
                    tip.append(kbd);
                }
                const r = b.getBoundingClientRect();
                const side = b.closest('.bd-dock') && getComputedStyle($('bdDock')).flexDirection === 'column';
                const below = b.closest('.bd-bar');
                const left = side ? r.right + 15 : r.left + (r.width - tip.offsetWidth) / 2;
                const top = side ? r.top + (r.height - tip.offsetHeight) / 2
                    : below ? r.bottom + 12 : r.top - tip.offsetHeight - 12;
                tip.style.left = Math.max(6, Math.min(innerWidth-tip.offsetWidth-6, left)) + 'px';
                tip.style.top = Math.max(6, Math.min(innerHeight-tip.offsetHeight-6, top)) + 'px';
                tip.style.setProperty('--tip-x', side ? '-5px' : '0');
                tip.style.setProperty('--tip-y', side ? '0' : below ? '-5px' : '5px');
                tip.classList.add('show');
            }, 380);
        }
        boardEl.querySelectorAll(':is(.bd-bar,.bd-pages,.bd-dock,.bd-props) .bd-btn').forEach(b => {
            if (b.title) {
                b.dataset.tip = b.title;
                b.setAttribute('aria-description', b.title);
                b.removeAttribute('title');
            }
            b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(b); });
            b.addEventListener('pointerleave', hide);
            b.addEventListener('focus', () => { if (b.matches(':focus-visible')) show(b); });
            b.addEventListener('blur', hide);
        });
        document.addEventListener('pointerdown', hide, true);
        document.addEventListener('keydown', hide, true);
        window.addEventListener('blur', hide);
        boardEl.addEventListener('scroll', hide, true);
    }
    // Компактная мобильная панель. Дубликаты — только представление основных
    // действий: их обработчики, история, ACL, настройки и состояние не копируются.
    const mobileIcon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
    const mobileSource = key => key.startsWith('tool:') ? $('bdTools').querySelector(`[data-tool="${key.slice(5)}"]`) : $(key);
    const mobileIcons = {
        all: mobileIcon('<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>'),
        measure: mobileIcon('<path d="m3 15 12-12 6 6L9 21 3 15ZM7 11l3 3m1-7 3 3m1-7 3 3"/>'),
        rotate: mobileIcon('<path d="M20 7a9 9 0 1 0 1 9M20 3v5h-5"/><path d="m12 8 4 2.5V15L12 17.5 8 15v-4.5L12 8Z"/>'),
        props: mobileIcon('<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="var(--pnl)"/><circle cx="15" cy="17" r="2" fill="var(--pnl)"/>'),
        close: mobileIcon('<path d="m6 6 12 12M18 6 6 18"/>')
    };
    // Visual order follows the responsive toolbar's original desktop buttons.
    // Keep the native index on desktop; map only the moving mobile highlight.
    const MOBILE_TOOL_COLUMN = Object.freeze({select:0,pen:1,marker:2,eraser:3,line:4,point:5,text:7,pan:8});
    function syncMobileBoard() {
        const all = $('bdMobileAll');
        if (!all) return;
        if (!mobileBoard()) {
            if (all.dataset.mobileSynced || all.classList.contains('on')) {
                delete all.dataset.mobileSynced;
                all.classList.remove('on');
                const tools=$('bdTools'), native=[...tools.children].findIndex(b=>b!==all&&b.classList.contains('on'));
                if(native>=0)tools.style.setProperty('--bd-current',native);
            }
            return;
        }
        all.dataset.mobileSynced='true';
        const setAttr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v);};
        const setText=(el,v)=>{if(el.textContent!==v)el.textContent=v;};
        const setHidden=(el,v)=>{if(el.hidden!==!!v)el.hidden=!!v;};
        const setOn = (id,on) => { const x=$(id); x.classList.toggle('on',!!on); setAttr(x,'aria-pressed',String(!!on)); };
        const primary = Object.hasOwn(MOBILE_TOOL_COLUMN,tool) || !!SHAPE_TOOLS[tool];
        const column=SHAPE_TOOLS[tool]?6:(MOBILE_TOOL_COLUMN[tool]??9);
        const mobileIndex=String(column), dock=$('bdTools');
        if(dock.style.getPropertyValue('--bd-mobile-current')!==mobileIndex)dock.style.setProperty('--bd-mobile-current',mobileIndex);
        all.classList.toggle('on',!primary);
        if(all.hasAttribute('aria-pressed'))all.removeAttribute('aria-pressed');
        const iconKey=primary||!ICONS[tool]?'all':tool;
        if(all.dataset.iconKey!==iconKey){all.dataset.iconKey=iconKey;all.firstElementChild.remove();all.insertAdjacentHTML('afterbegin',iconKey==='all'?mobileIcons.all:toolIcon(iconKey));}
        setText($('bdMobileAllName'),primary ? 'Все' : (TOOLS.find(t => t[0]===tool)?.[1] || 'Все').split(' ')[0]);
        const open = stage.classList.contains('bd-mobile-props-open');
        const props = $('bdMobileProps');
        setHidden(props,$('bdProps').hidden);
        setAttr(props,'aria-expanded',String(open&&!props.hidden));
        setOn('bdMobileProps',open&&!props.hidden);
        setOn('bdMobileMeasure',bcfg.ms);
        const rotate = $('bdMobileRotate');
        setHidden(rotate,!(canEdit() && tool==='select' && sel.length===1 && selItems()[0]?.t==='solid' && !sectionDraft && !solidEditor));
        setText($('bdMobileZoom'),$('bdZoom').textContent);
        const openMenu = [$('bdMobileToolsMenu'),$('bdMoreMenu')].filter(m=>m&&!m.hidden);
        const status=$('bdMobileCollabStatus');
        if(status&&!$('bdMoreMenu').hidden){const peers=$('bdPeople').children.length;const content=($('bdRo').hidden?'':'Только просмотр · ')+(peers?'Участников: '+peers:'');setText(status,content.replace(/ · $/,''));setHidden(status,!content);}
        for (const b of openMenu.flatMap(m=>[...m.querySelectorAll('[data-mobile-source]')])) {
            const src=mobileSource(b.dataset.mobileSource); if(!src)continue;
            if(b.disabled!==!!src.disabled)b.disabled=!!src.disabled;
            setHidden(b,src.hidden);
            const isActive=src.classList.contains('on') || src.getAttribute('aria-pressed')==='true';
            b.classList.toggle('on',isActive);
            if (src.hasAttribute('aria-pressed')) setAttr(b,'aria-pressed',String(isActive));
        }
    }
    function bindMobileBoard() {
        const tools=$('bdTools'), menus=$('bdMoreMenu');
        for(const [key,label] of [['tool:select','Выбор'],['tool:pen','Перо'],['tool:marker','Маркер'],['tool:eraser','Ластик'],['tool:line','Отрезок'],['tool:point','Точка'],['bdShapesBtn','Фигуры'],['tool:text','Текст'],['tool:pan','Рука']]) {
            const b=mobileSource(key), span=document.createElement('span'); span.className='bd-mobile-label'; span.textContent=label; b.append(span);
        }
        const all=document.createElement('button');
        all.type='button'; all.id='bdMobileAll'; all.className='bd-btn bd-mobile-only'; all.setAttribute('aria-label','Все инструменты');
        all.setAttribute('aria-controls','bdMobileToolsMenu'); all.setAttribute('aria-expanded','false');
        all.innerHTML=mobileIcons.all+'<span class="bd-mobile-label" id="bdMobileAllName">Все</span>'; tools.append(all);
        const panel=document.createElement('div'); panel.className='bd-menu bd-mobile-only'; panel.id='bdMobileToolsMenu'; panel.hidden=true;
        panel.setAttribute('role','group');panel.setAttribute('aria-label','Все инструменты');
        const groups=[
            ['Рисование',[['tool:select','Выбор'],['tool:pen','Перо'],['tool:marker','Маркер'],['tool:eraser','Ластик'],['tool:pan','Рука'],['tool:laser','Указка']]],
            ['Математика',[['tool:line','Отрезок'],['tool:point','Точка'],['bdShapesBtn','Фигуры'],['bdGraph','Графики'],['bdFig','Заготовки'],['bdInstr','Инструменты'],['bdSr','Фигуры от руки'],['bdHand','Распознавание']]],
            ['Вставка',[['tool:text','Текст / ƒx'],['bdImg','Изображение']]]
        ];
        function proxy(key,label,wide=false){
            const src=mobileSource(key), b=document.createElement('button'); b.type='button'; b.className=wide?'bd-btn bd-wide':'bd-mi'; b.dataset.mobileSource=key;
            const icon=src?.querySelector('svg'); if(icon) b.append(icon.cloneNode(true)); else b.insertAdjacentHTML('beforeend',key==='bdShapesBtn'?toolIcon('shapes'):mobileIcons.all);
            const span=document.createElement('span'); span.textContent=label; b.append(span); b.setAttribute('aria-label',label);
            b.onclick=()=>{ if(!src||src.disabled||src.hidden)return; closeMenus(); stage.classList.remove('bd-mobile-props-open'); src.click(); syncMobileBoard(); };
            return b;
        }
        panel.innerHTML='<div class="bd-mobile-heading"><strong>Все инструменты</strong><button class="bd-btn" type="button" aria-label="Закрыть инструменты">'+mobileIcons.close+'</button></div>';
        panel.querySelector('button').onclick=()=>{closeMenus();all.focus({preventScroll:true});};
        for(const [name,entries] of groups){const sec=document.createElement('section');sec.className='bd-msec';const h=document.createElement('h4');h.textContent=name;const grid=document.createElement('div');grid.className='bd-mgrid';entries.forEach(([k,l])=>grid.append(proxy(k,l)));sec.append(h,grid);panel.append(sec);}
        boardEl.append(panel);
        all.onclick=()=>{toggleMenu(panel.id,all);syncMobileBoard();};
        new MutationObserver(()=>all.setAttribute('aria-expanded',String(!panel.hidden))).observe(panel,{attributes:true,attributeFilter:['hidden']});
        const more=document.createElement('div');more.className='bd-mobile-only bd-msec';more.id='bdMobileBoardActions';
        more.innerHTML='<h4>Быстрые действия</h4><p id="bdMobileCollabStatus" hidden></p><div class="bd-mobile-links"></div>';
        const links=more.lastElementChild;
        for(const [k,l] of [['bdSearchBtn','Поиск'],['bdImg','Изображение'],['bdShare','Поделиться'],['bdFull','Во весь экран / выход'],['bdLead','Вести урок'],['bdPresent','Презентация'],['bdZoomOut','Отдалить'],['bdZoomIn','Приблизить'],['bdPagePrev','Предыдущий лист'],['bdPageNext','Следующий лист']])links.append(proxy(k,l));
        menus.prepend(more);
        const view=document.createElement('div');view.className='bd-pages bd-mobile-only';view.id='bdMobileView';view.setAttribute('role','group');view.setAttribute('aria-label','Вид и свойства');
        const add=(id,label,icon,click)=>{const b=document.createElement('button');b.type='button';b.className='bd-btn';b.id=id;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=icon;b.onclick=click;view.append(b);return b;};
        add('bdMobileProps','Свойства инструмента',mobileIcons.props,()=>{closeMenus();stage.classList.toggle('bd-mobile-props-open');syncMobileBoard();});
        add('bdMobileMeasure','Измерения на лету',mobileIcons.measure,()=>{ const input=$('bdCfgMenu').querySelector('[data-cfg="ms"]'); if(input&&!input.disabled)input.click(); syncMobileBoard(); });
        add('bdMobileRotate','Повернуть 3D',mobileIcons.rotate,()=>{ if(canEdit() && tool==='select' && selItems().length===1 && selItems()[0].t==='solid')applyToSel(n=>{n.yaw=(n.yaw||0)+Math.PI/5; solidFit(n);},true); });
        add('bdMobileZoom','Масштаб: сбросить или открыть настройки','100%',()=> $('bdZoom').click());
        stage.append(view);
        // Смена инструмента не оставляет раскрытую панель поверх следующего действия.
        tools.addEventListener('click',e=>{if(e.target.closest('[data-tool]'))stage.classList.remove('bd-mobile-props-open');});
        const reset=()=>{closeMenus();stage.classList.remove('bd-mobile-props-open');applyUiZ();syncMobileBoard();render();};
        mobileBoardQuery.addEventListener('change',reset);
        const sync=()=>syncMobileBoard();
        new MutationObserver(sync).observe($('bdZoom'),{childList:true,characterData:true,subtree:true});
        new MutationObserver(sync).observe($('bdLead'),{attributes:true,attributeFilter:['hidden','class','disabled']});
        syncMobileBoard();
    }

    function buildBar() {
        $('bdPixelEraser').onclick = () => {
            pixelEraser = !pixelEraser;
            $('bdPixelEraser').classList.toggle('on', pixelEraser);
            $('bdPixelEraser').setAttribute('aria-pressed', String(pixelEraser));
            if (pixelEraser) toast('Ластик стирает пиксели, в том числе на фото. Ctrl+Z отменяет стирание.');
        };
        $('bdPartial').onclick = () => {
            cutArea = null;
            partialSelect = !partialSelect;
            $('bdPartial').classList.toggle('on', partialSelect);
            $('bdPartial').setAttribute('aria-pressed', String(partialSelect));
            sel = []; render();
            if (partialSelect) toast('Обведите область и перетащите её. До перемещения объекты останутся целыми.');
        };
        $('bdTools').innerHTML = TOOLS.map(([id, title]) =>
            `<button class="bd-btn" data-tool="${id}" title="${title}" aria-label="${title}">${toolIcon(id)}</button>`).join('');
        $('bdTools').insertAdjacentHTML('beforeend',
            '<button class="bd-btn bd-shbtn" id="bdShapesBtn" title="Фигуры: плоские фигуры и точные 3D-построения" aria-label="Фигуры"><i></i><b>▾</b></button>');
        $('bdTools').addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); });
        $('bdVector').onclick = () => {
            if (tool === 'line') { vectorMode = !vectorMode; renderFast(); }
            else if (tool === 'select' && sel.length === 1) applyToSel(n => {
                if (n.t === 'line' || n.t === 'arrow') n.t = n.t === 'line' ? 'arrow' : 'line';
            });
        };
        buildMenus();

        $('bdColors').innerHTML = COLORS.map((c) =>
            `<button class="bd-sw${c === 'contrast' ? ' bd-sw-x' : ''}" data-c="${c}" title="${c === 'ink' ? 'Основной: белый на тёмной теме, чёрный на светлой' : c === 'contrast' ? 'Контрастный: сам подстраивается под фон и всё, что под линией' : c}" aria-label="Цвет ${c === 'ink' ? 'основной' : c === 'contrast' ? 'контрастный' : c}">${c === 'contrast' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="white" stroke="#64748b" stroke-width="1.5"/><path d="M12 1a11 11 0 0 0 0 22Z" fill="#111827"/></svg>' : ''}</button>`).join('') +
            '<label class="bd-sw bd-palette" title="Свой цвет"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1.5 1.5 0 0 1 .8-2.8H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3Z"/><circle cx="7" cy="10" r="1.5" fill="#3e8bff" stroke="none"/><circle cx="11" cy="7" r="1.5" fill="#e5484d" stroke="none"/><circle cx="16" cy="9" r="1.5" fill="#30a46c" stroke="none"/></svg><input type="color" id="bdPick" aria-label="Свой цвет"></label>';
        const colorable = it => !['img', 'curtain', 'plot'].includes(it.t);
        const palette = $('bdColors'), picker = $('bdPick');
        const ring = document.createElement('span');
        ring.className = 'bd-color-ring';
        ring.setAttribute('aria-hidden', 'true');
        let ringMotion;
        // Кольцо живёт в выбранной кнопке и следует за ней при прокрутке
        // и перестройке панели. При быстром выборе продолжаем с текущего кадра.
        function placeRing(target, confirm) {
            if (target === ring.parentElement && !confirm) return;
            const animate = confirm && motionEnabled() && ring.animate && target;
            const from = animate && ring.isConnected && ring.getBoundingClientRect();
            ringMotion?.cancel();
            if (!target) { ring.remove(); return; }
            target.append(ring);
            if (!animate) return;
            const to = target.getBoundingClientRect();
            const dx = from ? (from.left+from.width/2-to.left-to.width/2)/uiZ : 0;
            const stretch = Math.min(.54, Math.abs(dx)/180);
            ringMotion = ring.animate([
                { transform:'translateX('+dx+'px)' },
                { transform:'translateX('+(dx*.53)+'px) scale('+(1+stretch)+',.88)', offset:.31 },
                { transform:'translateX('+(-Math.sign(dx)*1.5)+'px) scale(.93,1.05)', offset:.67 },
                { transform:'scale(1.055)', offset:.83 },
                { transform:'none' }
            ], { id:'bd-color', duration:235+stretch*110, easing:'cubic-bezier(.25,.68,.29,1)' });
        }
        const paintSw = (value, confirm = false) => {
            let target;
            for (const b of palette.querySelectorAll('[data-c]')) {
                if (b.dataset.c !== 'contrast') b.style.background = paint(b.dataset.c);
                const active = b.dataset.c === value;
                if (active) target = b;
                b.classList.toggle('on', active);
                b.setAttribute('aria-pressed', String(active));
            }
            const custom = !!value && !COLORS.includes(value);
            picker.parentElement.classList.toggle('on', custom);
            if (custom) {
                target = picker.parentElement;
                picker.value = value;
                target.style.setProperty('--swatch',picker.value);
            }
            placeRing(target, confirm);
            sample.style.color = tool === 'eraser' || !value || value === 'contrast' ? 'var(--text-primary)' : paint(value);
        };
        const setColor = value => {
            color = value;
            paintSw(color, true);
            if (textEd) { textEd.col = color; textEd.refresh(); }
            else {
                applyToSel(n => { if (colorable(n)) n.c = color; });
                if (!$('bdSizes').hidden) showSample(ring.parentElement);
            }
        };
        $('bdColors').addEventListener('click', e => {
            const b = e.target.closest('[data-c]');
            if (b) setColor(b.dataset.c);
        });
        $('bdPick').addEventListener('change', e => setColor(e.target.value));
        window.addEventListener('mf-board-theme', () => syncProps(true));

        $('bdSizes').innerHTML = SIZES.map((s) =>
            `<button class="bd-btn bd-size" data-s="${s}" title="Толщина ${s}" aria-label="Толщина ${s}"><i style="width:${Math.min(4 + s, 18)}px;height:${Math.min(4 + s, 18)}px"></i></button>`).join('');
        $('bdSizes').insertAdjacentHTML('beforeend',
            '<label class="bd-range-w"><input type="range" id="bdSizeR" aria-label="Толщина" min="1" max="40" step="1"><b id="bdSizeV"></b></label>' +
            '<button class="bd-btn bd-lsbtn" id="bdLsBtn" title="Вид линии: сплошная, пунктир, точки, штрихпунктир, двойная" aria-label="Вид линии"></button>');
        const panel = $('bdProps');
        // Кегль хранится в единицах доски: приближение не меняет значение в поле.
        const font = $('bdFontSize');
        const setFont = value => {
            if (!Number.isFinite(value)) return syncProps(true);
            const s = Math.min(+font.max, Math.max(+font.min, value));
            if (textEd) {
                if (!textEd.existing) textSize = s;
                textEd.s = s;
                textEd.refresh();
            } else if (tool === 'text') textSize = s;
            else applyToSel(n => {
                if (n.t !== 'text' || n.lk) return;
                n.s = s;
                const limit = paragraphLimit(toScreen(n.x, n.y).x);
                if (!n.tw && layoutText(n).w > limit) n.tw = limit;
            });
            syncProps(true);
        };
        // Не теряем каретку при нажатии на палитру и кнопки размера.
        panel.addEventListener('pointerdown', e => {
            if (textEd && e.target.closest('#bdTextSize button, #bdColors button')) e.preventDefault();
        });
        $('bdTextSize').addEventListener('click', e => {
            const step = e.target.closest('[data-step]')?.dataset.step;
            if (step) setFont((font.valueAsNumber || defaultTextSize()) + Number(step));
        });
        font.addEventListener('change', () => setFont(font.valueAsNumber));
        font.addEventListener('keydown', e => {
            e.stopPropagation();
            if (e.key !== 'Enter' && e.key !== 'Escape') return;
            e.preventDefault();
            if (e.key === 'Escape') syncProps(true);
            if (textEd) textEd.ed.focus({ preventScroll: true });
            else font.blur();
        });
        bindSection(panel);
        panel.append($('bdLsBtn'));
        panel.addEventListener('wheel', e => {
            if (e.ctrlKey || e.metaKey || e.deltaX || panel.scrollWidth <= panel.clientWidth) return;
            e.preventDefault();
            panel.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? panel.clientWidth : 1);
        }, { passive: false });
        const layout = propsLayout(panel);
        const range = $('bdSizeR'), sample = document.createElement('div');
        sample.id = 'bdStrokePreview';
        sample.setAttribute('aria-hidden', 'true');
        sample.innerHTML = '<svg viewBox="0 0 124 56" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><path/><polyline/></svg>';
        panel.after(sample);
        const sampleStroke = sample.querySelector('path'), head = sample.querySelector('polyline');
        const ratio = () => (range.valueAsNumber - 1) / 39;
        let sampleTimer, sampleRaf, sampleAnchor, holding = false;
        function hideSample() {
            clearTimeout(sampleTimer); cancelAnimationFrame(sampleRaf); sampleRaf = 0;
            sample.classList.remove('show','glide'); range.classList.remove('preview');
        }
        // Масштабируем образец целиком, сохраняя отношение толщины, длины
        // штриха и просвета даже для самой широкой двойной линии.
        function samplePath() {
            const active = tool === 'select' ? selItems().find(it => STYLED[it.t] || ['point','pen','marker'].includes(it.t)) : null;
            const kind = active?.t || (tool === 'line' && vectorMode ? 'arrow' : tool);
            const w = range.valueAsNumber;
            const ls = $('bdLsBtn').hidden || (active && !STYLED[kind]) ? 'solid' : $('bdLsMenu').querySelector('.on[data-ls]')?.dataset.ls || 'solid';
            const dl = $('bdLsDl').valueAsNumber / 100;
            const dash = dashFor({ls,dl,w});
            const period = dash.reduce((a,b) => a+b, 0);
            let d, width=w, scale=1;
            head.removeAttribute('points');
            if (kind === 'marker') {
                width=w*4;
                scale=Math.min(1,36/width);
                d='M-47 4 Q0 -3 47 -4';
            } else if (kind === 'pen') {
                d='M-38 6 C-13 6 -19 -8 3 -5 S25 7 38 -6';
            } else if (kind === 'point' || kind === 'eraser') {
                width=kind === 'point' ? pointRadius(w)*2 : w*4+8;
                scale=Math.min(1,40/width);
                d='M0 0h.01';
            } else {
                const off = ls === 'double' ? Math.max(1.5,w*.9)*dl : 0;
                if (off) width=Math.max(1,w*.5);
                scale=Math.min(1,38/(2*off+width),period ? 65/period : 1);
                if (kind === 'arrow') scale=Math.min(scale,14/w);
                const x=51-width*scale/2;
                d=off ? 'M'+(-x)+' '+(-off*scale)+'H'+x+' M'+(-x)+' '+off*scale+'H'+x : 'M'+(-x)+' 0H'+x;
                if (kind === 'arrow') {
                    const h=Math.min(15, (8+w*3)*scale*.44);
                    const tip=62+x;
                    head.setAttribute('points',[tip-2*h,28-h,tip,28,tip-2*h,28+h].join(' '));
                    head.setAttribute('stroke-width',w*scale);
                }
            }
            sample.dataset.kind=kind;
            sampleStroke.setAttribute('d', d);
            sampleStroke.setAttribute('transform', 'translate(62 28)');
            sampleStroke.setAttribute('stroke-width', width*scale);
            sampleStroke.setAttribute('stroke-linecap',kind === 'marker' ? 'butt' : 'round');
            sampleStroke.setAttribute('stroke-opacity',kind === 'marker' ? '.35' : '1');
            sampleStroke.setAttribute('stroke-dasharray',dash.length ? dash.map(v=>v*scale).join(' ') : 'none');
        }
        function showSample(anchor = range) {
            sampleAnchor = anchor;
            clearTimeout(sampleTimer);
            if (!holding) sampleTimer = setTimeout(hideSample, 750);
            if (sampleRaf) return;
            sampleRaf = requestAnimationFrame(() => {
                sampleRaf = 0;
                const r = sampleAnchor.getBoundingClientRect(), box = stage.getBoundingClientRect();
                const bar = panel.getBoundingClientRect(), menu = $('bdLsMenu');
                const dock = $('bdDock').getBoundingClientRect();
                const inMenu = menu.contains(sampleAnchor);
                if (!r.width || (!inMenu && (r.right <= bar.left || r.left >= bar.right))) return hideSample();
                const half = sample.offsetWidth/2, height = sample.offsetHeight;
                const center = sampleAnchor === range ? r.left + 7*uiZ + (r.width-14*uiZ)*ratio() : r.left+r.width/2;
                const clampX = x => Math.max(half+6, Math.min(box.width/uiZ-half-6, x));
                const top = dock.width > dock.height ? Math.min(bar.top,dock.top) : bar.top;
                let x = clampX((center-box.left)/uiZ), bottom = (box.bottom-top)/uiZ+9;
                if (!menu.hidden) {
                    const m = menu.getBoundingClientRect();
                    const left = (m.left-box.left)/uiZ, right = (m.right-box.left)/uiZ;
                    if (left > 2*half+18) x=left-half-10;
                    else if (right+2*half+18 < box.width/uiZ) x=right+half+10;
                    else {
                        bottom=(box.bottom-m.top)/uiZ+8;
                        if (bottom+height > box.height/uiZ) return hideSample();
                    }
                }
                sample.classList.toggle('glide', sample.classList.contains('show') && !inMenu && sampleAnchor !== range);
                sample.style.left = x+'px';
                sample.style.bottom = bottom+'px';
                samplePath();
                sample.classList.add('show');
                range.classList.toggle('preview',sampleAnchor === range);
            });
        }
        $('bdVector').addEventListener('click', e => showSample(e.currentTarget));
        canvas.addEventListener('pointerdown', hideSample);
        panel.addEventListener('scroll', hideSample);
        window.addEventListener('resize', hideSample);
        range.addEventListener('pointerdown', e => {
            if (e.button !== 0) return;
            range.setPointerCapture(e.pointerId);
            holding = true; showSample();
        });
        range.addEventListener('lostpointercapture', () => { holding = false; showSample(); });
        const syncSize = (value = size) => {
            range.value = value ?? size;
            range.style.setProperty('--progress', (ratio() * 100) + '%');
            $('bdSizeV').textContent = value == null ? '—' : +value.toFixed(1);
            for (const x of $('bdSizes').querySelectorAll('.bd-size')) {
                const on = +x.dataset.s === value;
                x.classList.toggle('on', on);
                x.setAttribute('aria-pressed', String(on));
            }
        };
        // толщина: и для новых линий, и для выделенных объектов
        const applySize = () => applyToSel((n) => {
            if (n.t === 'solid') n.pointW = size;
            if (n.t === 'vec' || n.t === 'solid') n.lw = 1.5 + size * .5;
            else if (n.t === 'marker') n.w = size * 4;
            else if (STYLED[n.t] || n.t === 'pen' || n.t === 'point' || n.t === 'angle') n.w = size;
        });
        $('bdSizes').addEventListener('click', (e) => {
            const b = e.target.closest('[data-s]'); if (!b) return;
            size = +b.dataset.s; syncSize(); showSample(b); applySize();
        });
        range.addEventListener('input', () => { size = range.valueAsNumber; syncSize(); showSample(); });
        range.addEventListener('change', applySize);
        syncSize();
        // вид линии
        const LS = [['solid', 'Сплошная'], ['dash', 'Пунктир'], ['long', 'Длинный штрих'], ['dot', 'Точки'], ['dashdot', 'Штрихпунктир'], ['double', 'Двойная']];
        const lsSvg = (v) => {
            const d = { solid: '', dash: ' stroke-dasharray="5 3"', long: ' stroke-dasharray="9 3"', dot: ' stroke-dasharray=".1 3.2" stroke-linecap="round"', dashdot: ' stroke-dasharray="7 2.5 .1 2.5" stroke-linecap="round"' }[v];
            return v === 'double' ? '<svg viewBox="0 0 28 12"><path d="M2 4h24M2 8h24" stroke="currentColor" stroke-width="1.5"/></svg>'
                : `<svg viewBox="0 0 28 12"><path d="M2 6h24" stroke="currentColor" stroke-width="2.2"${d}/></svg>`;
        };
        $('bdLsMenu').innerHTML = '<div class="bd-ls">' + LS.map(([v, n]) => `<button class="bd-mi bd-lsi" data-ls="${v}" title="${n}">${lsSvg(v)}<span>${n}</span></button>`).join('') + '</div>' +
            '<label class="bd-lsdl">Длина штриха / расстояние <input type="range" id="bdLsDl" min="40" max="300" step="10"></label>';
        const syncLs = (style = lineStyle.ls, dl = lineStyle.dl) => {
            $('bdLsBtn').innerHTML = lsSvg(style || 'solid');
            $('bdLsMenu').querySelectorAll('[data-ls]').forEach(b => {
                const active = b.dataset.ls === (style || 'solid');
                b.classList.toggle('on',active);
                b.setAttribute('aria-pressed',String(active));
            });
            $('bdLsDl').value = Math.round(dl * 100);
        };
        const applyLs = () => applyToSel((n) => { if (STYLED[n.t]) Object.assign(n, styleFor(n.t)); if (STYLED[n.t] && lineStyle.ls === 'solid') { delete n.ls; delete n.dl; } });
        $('bdLsBtn').onclick = () => { hideSample(); toggleMenu('bdLsMenu', $('bdLsBtn')); };
        $('bdLsMenu').addEventListener('click', (e) => {
            const b = e.target.closest('[data-ls]'); if (!b) return;
            lineStyle.ls = b.dataset.ls; lineStyle.dl = +$('bdLsDl').value / 100; lsSet('mf-board-ls', lineStyle); syncLs(); applyLs(); showSample(b);
        });
        $('bdLsDl').addEventListener('input', e => {
            lineStyle.dl = e.target.valueAsNumber / 100;
            lsSet('mf-board-ls', lineStyle);
            showSample(e.target);
        });
        $('bdLsDl').addEventListener('change', () => {
            applyToSel(n => { if (STYLED[n.t] && n.ls) n.dl = lineStyle.dl; });
        });

        // Берём только те свойства, которые меняют хотя бы один выделенный
        // объект. Разные значения в группе показываем без активного образца.
        let last = '';
        const common = (list, read) => {
            const first = read(list[0]);
            return list.every(it => read(it) === first) ? first : null;
        };
        const strokeSize = it => {
            if (it.t === 'solid') return solidPointWidth(it);
            if (it.t === 'vec') return Math.max(1, ((it.lw || 2) - 1.5) * 2);
            return it.t === 'marker' ? it.w / 4 : it.w;
        };
        syncProps = (force = false) => {
            if (sectionDraft || solidEditor || !canEdit()) { layout([]); last = ''; return; }
            const select = tool === 'select' && !textEd, selected = select ? selItems() : [];
            const line = selected.length === 1 && selected[0];
            const vector = tool === 'line' || line?.t === 'line' || line?.t === 'arrow';
            const colored = selected.filter(colorable);
            const sized = selected.filter(it => STYLED[it.t] || ['solid','vec','angle','pen','marker','point'].includes(it.t));
            const styled = selected.filter(it => STYLED[it.t]);
            const visible = [];
            if (tool === 'pen') visible.push('bdPenBtn');
            if (tool === 'eraser') visible.push('bdPixelEraser');
            if (canSection(line)) visible.push('bdSection');
            if (select) visible.push('bdPartial');
            if (vector) visible.push('bdVector');
            const draw = !['pan','laser','curtain','extend','eraser','select'].includes(tool);
            const texts = selected.filter(it => it.t === 'text');
            const hasText = textEd || tool === 'text' || texts.length;
            if (hasText) visible.push('bdTextSize');
            if (textEd || draw || colored.length) visible.push('bdColors');
            if ((draw && tool !== 'text') || tool === 'eraser' || sized.length) visible.push('bdSizes');
            const dash = STYLED[tool] || styled.length || tool === 'compass' ||
                (tool === 'shape' && !IS_3D[shapeId]) || (tool === 'cons' && !['mid','int'].includes(consKind));
            if (dash) visible.push('bdLsBtn');
            layout(visible);
            const c = textEd?.col ?? (colored.length ? common(colored, it => it.c) : color);
            const fs = hasText && (textEd?.s ?? (texts.length ? common(texts, it => it.s) : defaultTextSize()));
            const n = sized.length ? common(sized, strokeSize) : size;
            const ls = styled.length ? common(styled, it => it.ls || 'solid') : lineStyle.ls;
            const dl = styled.length ? styled[0].dl || 1 : lineStyle.dl;
            const arrow = select ? line?.t === 'arrow' : vectorMode;
            const key = [tool, c, n, ls, dl, arrow, fs].join('|');
            if (!force && key === last) return;
            if (!last.startsWith(tool + '|')) hideSample();
            last = key;
            if (tool !== 'pen') $('bdPenCfg').hidden = true;
            if (!dash) $('bdLsMenu').hidden = true;
            $('bdVector').setAttribute('aria-pressed', String(arrow));
            if (hasText) font.value = fs == null ? '' : +fs.toFixed(2);
            paintSw(c); syncSize(n); syncLs(ls, dl);
        };
        syncProps();

        $('bdBg').value = bg;
        $('bdBg').addEventListener('change', (e) => setBg(e.target.value));
        $('bdUndo').onclick = doUndo;
        $('bdRedo').onclick = doRedo;
        $('bdClear').onclick = () => { closeMenus(); clearBoard(true); };
        $('bdZoomIn').onclick = () => zoomButton(1.25);
        $('bdZoomOut').onclick = () => zoomButton(0.8);
        $('bdZoom').onclick = () => zoomButton();
        $('bdImg').onclick = () => $('bdFile').click();
        $('bdFile').onchange = (e) => { [...e.target.files].forEach((f, i) => addImageFile(f, i ? toWorld(W / 2 + i * 30, H / 2 + i * 30) : null)); e.target.value = ''; };
        $('bdSave').onclick = exportPng;
        $('bdFull').onclick = toggleFull;
        $('bdShare').onclick = () => { if ($('bdShareDlg').hidden) share(); else $('bdShareDlg').hidden = true; };
        $('bdGraph').onclick = () => $('bdMathDlg').hidden ? openMath('g') : closeMath();
        calculators = window.MFBoardCalculators?.({
            stage, allowed:calcAllowed, canEdit, motionEnabled, read:calculatorInput, insert:calculatorResult, toast, closeMenus
        });
        $('bdLeave').onclick = () => goLocal(lsGet(CUR, ''));
        bindPages();
        $('bdInstrMenu').innerHTML = '<h4>Чертёжные инструменты</h4><div class="bd-mgrid">' +
            menuItem('ruler', 'Линейка', toolIcon('ruler'), 'data-inst="ruler"') +
            menuItem('prot', 'Транспортир', toolIcon('prot'), 'data-inst="prot"') +
            menuItem('compass', 'Циркуль', toolIcon('compass'), 'data-inst="compass"') + '</div>' +
            '<p class="bd-mnote">Перемещайте за корпус, поворачивайте за ручку. Рисуйте вдоль обеих кромок линейки и луча транспортира. Alt отключает привязку.</p>';
        $('bdInstrMenu').addEventListener('click', (e) => {
            const b = e.target.closest('[data-inst]'); if (!b) return;
            closeMenus();
            if (b.dataset.inst === 'compass') {
                setTool(tool === 'compass' ? 'select' : 'compass');
                if (tool === 'compass') toast('Задайте радиус перетаскиванием или двумя нажатиями.');
            } else instToggle(b.dataset.inst);
            instUi();
        });
        $('bdMore').onclick = () => { toggleMenu('bdMoreMenu', $('bdMore')); syncMobileBoard(); };
        $('bdMoreMenu').addEventListener('click', (e) => { if (e.target.closest('.bd-wide')) closeMenus(); });
        bindSearch();
        $('bdPdf').onclick = exportPdf;
        $('bdSr').onclick = () => { bcfg.sr = !bcfg.sr; lsSet('mf-board-cfg', bcfg); $('bdSr').classList.toggle('on', bcfg.sr); if (bcfg.sr && tool !== 'pen') setTool('pen'); toast(bcfg.sr ? 'Фигуры от руки: рисуйте пером — прямые, круги и многоугольники станут ровными' : 'Фигуры от руки выключены'); };
        $('bdSr').classList.toggle('on', bcfg.sr);
        $('bdCfgMenu').addEventListener('input', () => $('bdSr').classList.toggle('on', !!bcfg.sr));
        $('bdInstr').onclick = () => { toggleMenu('bdInstrMenu', $('bdInstr')); instUi(); };
        bindCmt();
        bindSelMenu();
        bindBoards();
        bindPanelHints();
        bindButtonMotion();
    }

    function toggleFull(temporary = false) {
        stopZoom();
        closeMenus();
        const top = boardEl.getBoundingClientRect().top;
        const on = !boardEl.classList.contains('full');
        boardEl.classList.toggle('full', on);
        if (temporary !== true) try { sessionStorage.setItem('mf-board-full', on ? '1' : '0'); } catch (e) {}
        // шапка сайта (fixed, свой z-index) перекрывала панель доски — и кнопку выхода
        document.documentElement.classList.toggle('bd-fs', on);
        const button = $('bdFull');
        button.classList.toggle('on', on);
        button.setAttribute('aria-pressed', String(on));
        button.setAttribute('aria-label', on ? 'Выйти из полноэкранного режима' : 'Во весь экран');
        button.dataset.tip = button.getAttribute('aria-label') + ' (F)';
        document.body.style.overflow = on ? 'hidden' : '';
        resize();
        // Смещаем только панели. Холст сразу получает реальные размеры ввода.
        if (motionEnabled() && button.animate) {
            const dy = (top - boardEl.getBoundingClientRect().top) / uiZ;
            for (const panel of [$('bdBar'), $('bdDock')]) {
                const y = panel.id === 'bdBar' ? dy : dy / 2;
                panel.animate([{ translate:'0 ' + y + 'px', opacity:.65 }, { translate:'0 0', opacity:1 }],
                    { duration:260, easing:'cubic-bezier(.2,.8,.2,1)' });
            }
        }
    }

    // PNG по границам нарисованного (с полями), а если пусто — текущий вид.
    function exportPng() {
        if (textEd) closeText();
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const it of items) {
            if (!inView(it)) continue;
            const b = bounds(it);
            minX = Math.min(minX, b.x); minY = Math.min(minY, b.y);
            maxX = Math.max(maxX, b.x + b.w); maxY = Math.max(maxY, b.y + b.h);
        }
        let v;
        if (minX === Infinity) { v = { x: view.x, y: view.y, k: 1, w: W / view.k, h: H / view.k }; }
        else { const m = 30; v = { x: minX - m, y: minY - m, k: 1, w: maxX - minX + 2 * m, h: maxY - minY + 2 * m }; }
        const scale = Math.min(2, 8000 / Math.max(v.w, v.h));
        const c = document.createElement('canvas');
        c.width = Math.ceil(v.w * scale); c.height = Math.ceil(v.h * scale);
        const g = c.getContext('2d');
        g.fillStyle = boardFill();
        g.fillRect(0, 0, c.width, c.height);
        g.scale(scale, scale);
        drawBg(g, v.w, v.h, v);
        g.translate(-v.x, -v.y);
        drawList(g, items.filter(inView));
        c.toBlob((b) => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(b);
            a.download = 'mathframe-board-' + new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-') + '.png';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        });
    }

    let toastT = 0;
    function toast(msg) {
        const t = $('bdToast');
        t.textContent = msg; t.classList.add('show');
        clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 4000);
    }

    // ================= УПРАВЛЕНИЕ ДОСКАМИ =================
    const fmtDate = (t) => { try { return new Date(t).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
    const goLocal = (id) => { location.href = location.pathname + '?l=' + id; };
    const goCloud = (id) => { location.href = location.pathname + '?b=' + id; };
    const I_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
    const I_DEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>';
    function boardRow(b, kind, isCur, canEdit) {
        return `<li class="bd-brow${isCur ? ' cur' : ''}" data-id="${b.id}" data-kind="${kind}">
            <button class="bd-bopen" data-act="open"><b>${esc(b.name || 'Без названия')}</b><small>${isCur ? 'открыта сейчас' : b.updated ? 'изменена ' + fmtDate(b.updated) : ''}</small></button>
            ${canEdit ? `<button class="bd-btn" data-act="ren" title="Переименовать" aria-label="Переименовать">${I_EDIT}</button>` : ''}
            <button class="bd-btn" data-act="del" title="${kind === 'recent' ? 'Убрать из списка' : 'Удалить'}" aria-label="Удалить">${kind === 'recent' ? '×' : I_DEL}</button></li>`;
    }
    let cloudCache = [];
    async function openBoards() {
        const dlg = $('bdBoardsDlg');
        dlg.hidden = false;
        const loc = localList().slice().sort((a, b) => b.updated - a.updated);
        $('bdLocalList').innerHTML = loc.map((b) => boardRow(b, 'local', !shared && b.id === localId, true)).join('');
        $('bdCloudList').innerHTML = '<li class="bd-bnote">Загрузка…</li>';
        $('bdRecentList').innerHTML = '';
        $('bdCloudCount').textContent = '';
        let au;
        try { au = await waitUser(); } catch (e) { $('bdCloudList').innerHTML = '<li class="bd-bnote">Сервер недоступен</li>'; return; }
        if (!au.user) {
            $('bdCloudList').innerHTML = '<li class="bd-bnote">Общие доски хранятся на сервере — <button class="bd-link" data-act="login">войдите</button>, чтобы создавать их и рисовать вместе.</li>';
            return;
        }
        const admin = await adminOf(au.user);
        try {
            const snap = await au.db.collection('boards').where('owner', '==', au.user.uid).get();
            cloudCache = snap.docs.map((d) => Object.assign({ id: d.id }, d.data())).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        } catch (e) { cloudCache = []; }
        $('bdCloudCount').textContent = admin ? 'без ограничений' : cloudCache.length + ' из ' + CLOUD_MAX_BOARDS;
        $('bdCloudList').innerHTML = cloudCache.length
            ? cloudCache.map((b) => boardRow({ id: b.id, name: b.name || 'Общая доска', updated: b.updatedAt }, 'cloud', shared && shared.id === b.id, true)).join('')
            : '<li class="bd-bnote">Пока нет — создайте новую или нажмите «Поделиться» на личной доске.</li>';
        const own = new Set(cloudCache.map((b) => b.id));
        const rec = lsGet(RECENT, []).filter((r) => !own.has(r.id) && !r.own);
        $('bdRecentWrap').hidden = !rec.length;
        $('bdRecentList').innerHTML = rec.map((r) => boardRow({ id: r.id, name: r.name, updated: r.t }, 'recent', shared && shared.id === r.id, false)).join('');
    }
    async function boardAction(act, id, kind) {
        if (act === 'login') { $('bdBoardsDlg').hidden = true; needLogin(' '); return; }
        if (act === 'open') return kind === 'local' ? goLocal(id) : goCloud(id);
        if (kind === 'recent' && act === 'del') { lsSet(RECENT, lsGet(RECENT, []).filter((r) => r.id !== id)); return openBoards(); }
        if (kind === 'local') {
            const list = localList(), b = list.find((x) => x.id === id); if (!b) return;
            if (act === 'ren') {
                const n = prompt('Название доски', b.name); if (!n || !n.trim()) return;
                b.name = n.trim().slice(0, 80); lsSet(IDX, list);
                if (id === localId && !shared) setTitle(b.name);
            } else if (act === 'del') {
                if (!confirm('Удалить доску «' + b.name + '»? Это нельзя отменить.')) return;
                if (id === localId) { clearTimeout(saveT); saveT = 0; }
                try { localStorage.removeItem('mf-board-page-' + id); } catch (e) {}
                await idbDel(id).catch(() => {});
                lsSet(IDX, list.filter((x) => x.id !== id));
                if (id === localId && !shared) { const rest = localList(); return rest.length ? goLocal(rest[0].id) : newLocal().then(goLocal); }
            }
            return openBoards();
        }
        // общая доска (только своя)
        const db = await waitFirebase(), ref = db.collection('boards').doc(id), b = cloudCache.find((x) => x.id === id);
        try {
            if (act === 'ren') {
                const n = prompt('Название доски', b ? b.name || '' : ''); if (!n || !n.trim()) return;
                await ref.update({ name: n.trim().slice(0, 80), updatedAt: Date.now() });
            } else if (act === 'del') {
                if (!confirm('Удалить общую доску «' + (b && b.name || 'Общая доска') + '» у всех участников? Это нельзя отменить.')) return;
                for (const sub of ['items', 'peers']) {
                    const snap = await ref.collection(sub).get();
                    for (let i = 0; i < snap.docs.length; i += 400) {
                        const bt = db.batch(); snap.docs.slice(i, i + 400).forEach((d) => bt.delete(d.ref)); await bt.commit();
                    }
                }
                await ref.delete();
                lsSet(RECENT, lsGet(RECENT, []).filter((r) => r.id !== id));
                if (shared && shared.id === id) return goLocal(lsGet(CUR, ''));
            }
        } catch (e) { syncError(e); }
        openBoards();
    }
    function bindBoards() {
        $('bdBoards').onclick = () => { if ($('bdBoardsDlg').hidden) openBoards(); else $('bdBoardsDlg').hidden = true; };
        $('bdBoardsDlg').addEventListener('click', (e) => {
            if (e.target === $('bdBoardsDlg') || e.target.closest('[data-close]')) { $('bdBoardsDlg').hidden = true; return; }
            const a = e.target.closest('[data-act]'); if (!a) return;
            const li = a.closest('[data-id]');
            boardAction(a.dataset.act, li && li.dataset.id, li && li.dataset.kind);
        });
        $('bdNewLocal').onclick = () => newLocal().then(goLocal);
        $('bdNewCloud').onclick = async () => {
            $('bdNewCloud').disabled = true;
            try { const id = await createCloud('Общая доска ' + (cloudCache.length + 1), false); if (id) goCloud(id); }
            catch (e) { syncError(e); } finally { $('bdNewCloud').disabled = false; }
        };
        $('bdClearCur').onclick = () => { $('bdBoardsDlg').hidden = true; clearBoard(); };
    }
    if ($('bdJoinBtn')) {
        const join = () => {
            const v = $('bdJoinLink').value.trim(), m = v.match(/[?&]b=([A-Za-z0-9]+)/) || v.match(/^([A-Za-z0-9]{10,})$/);
            if (!m) return toast('Не похоже на ссылку на общую доску');
            location.href = location.pathname + '?b=' + m[1];
        };
        $('bdJoinBtn').onclick = join;
        $('bdJoinLink').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') join(); });
    }
    function clearBoard(pageOnly = false) {
        if (!canEdit()) return toast('Владелец доски включил режим «только просмотр»');
        if (textEd) closeText();
        if (lblEd) closeLabel(true);
        const contents = pageOnly ? items.filter(it => (it.pg || 'p1') === curPage) : items;
        if (!contents.length) return toast(pageOnly ? 'Лист уже пуст' : 'Доска уже пустая');
        const what = pageOnly ? 'текущий лист' : 'все листы доски';
        if (!confirm('Очистить ' + what + (shared ? ' у всех участников' : '') + '? Действие можно отменить.')) return;
        if (sectionDraft) endSection(false);
        solidEditor?.close();
        if (geo) finishGeo(false);
        cancelHand();
        consPick = [];
        cutArea = null;
        commit({ del: contents.map(clone), originPage: curPage });
        render();
    }

    // ================= СОВМЕСТНАЯ РАБОТА =================
    function waitFirebase() {
        return new Promise((resolve, reject) => {
            let n = 0;
            (function tick() {
                if (window.firebase && firebase.apps && firebase.apps.length && typeof ensureFirestore === 'function') {
                    return ensureFirestore().then(() => resolve(firebase.firestore()), reject);
                }
                if (++n > 100) return reject(new Error('Firebase недоступен'));
                setTimeout(tick, 100);
            })();
        });
    }
    function syncError(err) {
        console.error('[board]', err);
        if (err && err.code === 'permission-denied' && shared) clearSharedPreview(shared.id);
        setStatus('error', err && err.code === 'permission-denied'
            ? 'Нет доступа к общей доске (правила Firestore)'
            : 'Ошибка синхронизации — изменения могут не дойти');
    }
    function setStatus(kind, text) {
        const s = $('bdStatus');
        if (s.dataset.kind !== kind) s.dataset.kind = kind;
        if (s.textContent !== text) s.textContent = text;
    }

    function sharedStatus(session) {
        if (shared !== session) return;
        const hasPending = !!(session.pending || session.pendingItems || session.pendingBoard);
        if (hasPending !== !!session.warnAttached) {
            session.warnAttached = hasPending;
            if (hasPending) window.addEventListener('beforeunload', warnPendingWrites);
            else window.removeEventListener('beforeunload', warnPendingWrites);
        }
        if (session.listenError) return setStatus('error', session.listenError);
        if (session.writeError) return setStatus('error', session.writeError);
        if (navigator.onLine === false || !session.server.board || !session.server.items) {
            return setStatus('wait', hasPending ? 'Нет связи с сервером · изменения ожидают отправки'
                : items.length ? 'Сохранённая копия · обновление…' : 'Подключаюсь…');
        }
        if (hasPending) return setStatus('wait', 'Отправляю изменения…');
        setStatus('ok', 'Общая доска');
    }
    function warnPendingWrites(event) {
        // SDK хранит ожидающие записи в этой вкладке. Не теряем их молча при перезагрузке.
        event.preventDefault(); event.returnValue = true;
    }
    function writeItems(values, applyWrite) {
        if (!values.length) return;
        const session = shared, ref = session.ref.collection('items');
        // В одной записи Firestore не больше 500 операций; на доске может быть до 5000 объектов.
        session.writeError = '';
        for (let i = 0; i < values.length; i += 400) {
            session.pending++;
            const write = async () => {
                const b = session.db.batch();
                values.slice(i, i + 400).forEach((value) => applyWrite(b, ref, value));
                await b.commit();
            };
            write().catch((err) => {
                console.error('[board] write', err);
                session.writeError = err && err.code === 'permission-denied'
                    ? 'Изменения отклонены · нет права редактирования'
                    : 'Не удалось отправить все изменения';
            }).finally(() => {
                session.pending--;
                if (shared === session && session.server.board && session.server.items && !session.pending && !session.pendingItems && !session.pendingBoard) cacheShared();
                sharedStatus(session);
            });
        }
        sharedStatus(session);
    }

    // Текущий пользователь (дожидаемся, пока Firebase восстановит вход)
    function waitUser() {
        return waitFirebase().then((db) => new Promise((ok) => {
            const un = firebase.auth().onAuthStateChanged((u) => { un(); ok(u); });
        }).then((u) => ({ db, user: u })));
    }
    const adminOf = (u) => (u && typeof mfIsAdmin === 'function' ? mfIsAdmin(u).catch(() => false) : Promise.resolve(false));
    function needLogin(msg) {
        toast(msg || 'Общие доски хранятся на сервере — войдите в аккаунт');
        if (typeof window.openAuthModal === 'function') window.openAuthModal();
    }
    // Новая общая доска (копия текущего содержимого, если copy) — с проверкой лимита досок
    async function createCloud(name, copy) {
        const { db, user } = await waitUser();
        if (!user) { needLogin(); return null; }
        if (!(await adminOf(user))) {
            const mine = await db.collection('boards').where('owner', '==', user.uid).get();
            if (mine.size >= CLOUD_MAX_BOARDS) { toast('Можно создать не больше ' + CLOUD_MAX_BOARDS + ' общих досок — удалите ненужные в «Доски»'); return null; }
            if (copy && (items.length > CLOUD_MAX_ITEMS || items.reduce((a, it) => a + sizeOf(it), 0) > CLOUD_MAX_BYTES)) {
                toast('Доска слишком большая для общей (лимит ' + (CLOUD_MAX_BYTES >> 20) + ' МБ, ' + CLOUD_MAX_ITEMS + ' объектов)'); return null;
            }
        }
        const id = rid(20), ref = db.collection('boards').doc(id);
        await ref.set({ bg: copy ? bg : 'cells', name: String(name || 'Общая доска').slice(0, 80), createdAt: Date.now(), updatedAt: Date.now(), owner: user.uid });
        if (copy) {
            for (let i = 0; i < items.length; i += 400) {
                const b = db.batch();
                items.slice(i, i + 400).forEach((it) => b.set(ref.collection('items').doc(it.id), it));
                await b.commit();
            }
        }
        return id;
    }
    async function share() {
        if (shared) return showShare();
        $('bdShare').disabled = true;
        setStatus('wait', 'Создаю общую доску…');
        try {
            const cur = localList().find((b) => b.id === localId);
            const id = await createCloud(cur ? cur.name : 'Общая доска', true);
            if (!id) { setStatus('', ''); return; }
            const db = await waitFirebase();
            history.pushState(null, '', location.pathname + '?b=' + id);
            await joinShared(id, db);
            showShare();
        } catch (e) {
            syncError(e);
            if (!shared) setStatus('', '');
        } finally { $('bdShare').disabled = false; }
    }
    function showShare() {
        // в приложении адрес mf:// никому не открыть — даём ссылку на сайт; её же можно вставить в «Доски → Открыть по ссылке»
        const url = (DESK ? 'https://math-frame.vercel.app/board/' : location.origin + location.pathname) + '?b=' + shared.id;
        $('bdLink').value = url;
        $('bdShareDlg').hidden = false;
        $('bdLink').select();
        const copy = () => navigator.clipboard && navigator.clipboard.writeText(url).then(() => {
            $('bdCopy').textContent = 'Скопировано';
            setTimeout(() => { $('bdCopy').textContent = 'Копировать'; }, 1800);
        }).catch(() => $('bdLink').select());
        $('bdCopy').onclick = copy;
        copy();
        showQr(url);
    }
    // QR-код ссылки: библиотека грузится лениво при первом открытии диалога
    let qrLib = null;
    function showQr(url) {
        const box = $('bdQr');
        box.innerHTML = '';
        qrLib = qrLib || new Promise((ok, fail) => {
            if (window.qrcode) return ok();
            const s = document.createElement('script');
            s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
            s.onload = ok; s.onerror = () => { qrLib = null; fail(); };
            document.head.appendChild(s);
        });
        qrLib.then(() => {
            const qr = window.qrcode(0, 'M');
            qr.addData(url); qr.make();
            box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
        }).catch(() => {});
    }

    function myName() {
        const u = window.firebase && firebase.auth && firebase.auth().currentUser;
        if (u && (u.displayName || u.email)) return u.displayName || u.email.split('@')[0];
        let n = '';
        try { n = localStorage.getItem('mf-board-name') || ''; } catch (e) {}
        if (!n) { n = 'Гость ' + Math.floor(100 + Math.random() * 900); try { localStorage.setItem('mf-board-name', n); } catch (e) {} }
        return n;
    }
    const fresh = (p) => Date.now() - (p.t || 0) < PEER_TTL;

    async function joinShared(id, db) {
        const au = await waitUser();
        db = db || au.db;
        if (!au.user) {
            clearSharedPreview(id);
            setStatus('error', 'Общая доска — войдите в аккаунт, чтобы открыть её');
            needLogin('Чтобы рисовать на общей доске, войдите в аккаунт');
            firebase.auth().onAuthStateChanged((u) => { if (u) location.reload(); });
            return;
        }
        const noLimit = await adminOf(au.user);
        const ref = db.collection('boards').doc(id);
        let peerId;
        // Новое подключение не должно автоматически становиться прежним ведущим.
        peerId = rid(12);
        const me = { name: myName(), color: PEER_COLORS[Math.floor(Math.random() * PEER_COLORS.length)] };
        const session = shared = {
            id, db, ref, peerId, peerRef: ref.collection('peers').doc(peerId), peers: new Map(),
            cursorMotion: new Map(), unsub: [], me, noLimit, owner: false,
            server: { board: false, items: false }, serverSeen: { board: false, items: false }, pending: 0
        };
        const status = () => sharedStatus(session);
        const listenError = (err) => {
            if (shared !== session) return;
            session.listenError = err && err.code === 'permission-denied'
                ? 'Нет доступа к общей доске (правила Firestore)'
                : 'Доска не синхронизируется · обновите страницу';
            previewPending = true;
            syncError(err); modeUi(); status();
        };
        window.addEventListener('online', status);
        window.addEventListener('offline', status);
        undo = []; redo = []; syncHistory();
        previewPending = true;
        boardEl.classList.add('is-shared');
        modeUi();
        setStatus('wait', previewPending && items.length ? 'Сохранённая копия · подключение…' : 'Подключаюсь…');

        const refreshPreviewState = () => {
            const blocked = !session.serverSeen.board || !session.serverSeen.items;
            if (blocked === previewPending || session.listenError) return;
            previewPending = blocked;
            modeUi();
            if (!blocked) restoreContentView();
        };
        function redrawPresence() {
            if (shared !== session) return;
            updatePeople();
            const hidden = bcfg.drafts ? [...new Set([...session.peers.values()]
                .filter(p => p.draft && p.draft.eid && fresh(p) && (p.pg || 'p1') === curPage)
                .map(p => p.draft.eid))].sort().join(',') : '';
            if (hidden !== session.hidKey) { session.hidKey = hidden; render(); }
            else renderFast();
        }
        function startPresence() {
            writePeer({ name: me.name, color: me.color, x: null, y: null, draft: null, pg: curPage, ls: null, vw: null });
            session.beat = setInterval(() => { writePeer({ t: Date.now() }); redrawPresence(); }, 15000);
        }
        // Подписываемся сразу, без одноразового get(), который может завершиться
        // ошибкой офлайн и не дать доске подключиться при восстановлении сети.
        shared.unsub.push(ref.onSnapshot({ includeMetadataChanges: true }, (d) => {
            if (shared !== session) return;
            session.server.board = !(d.metadata && d.metadata.fromCache);
            session.pendingBoard = !!(d.metadata && d.metadata.hasPendingWrites);
            const firstServer = session.server.board && !session.serverSeen.board;
            const data = d.data();
            if (!data && session.server.board) {
                session.listenError = session.serverSeen.board ? 'Доску удалили' : 'Доска не найдена — проверьте ссылку';
                clearSharedPreview(id); modeUi(); status(); return;
            }
            if (firstServer) {
                session.serverSeen.board = true;
                session.owner = data.owner === au.user.uid;
                session.noSolve = !!data.noSolve;
                session.noSketch = !!data.noSketch;
                session.noCalc = !!data.noCalc;
                session.mode = data.mode === 'view' ? 'view' : 'edit';
                session.lead = data.lead || null;
                session.name = data.name || 'Общая доска';
                setTitle(session.name); modeUi(); leadUi();
                const rec = lsGet(RECENT, []).filter(r => r.id !== id);
                rec.unshift({ id, name: session.name, own: session.owner, t: Date.now() });
                lsSet(RECENT, rec.slice(0, 30));
            }
            if (!session.serverSeen.board) { status(); return; }
            if (data && data.bg && data.bg !== bg) { bg = data.bg; $('bdBg').value = bg; render(); }
            if (data && data.name && data.name !== shared.name) { shared.name = data.name; setTitle(data.name); }
            // владелец может выключить «Решить» для участников
            if (data && Array.isArray(data.pages) && data.pages.length && JSON.stringify(data.pages) !== JSON.stringify(pages)) {
                pages = data.pages;
                if (!pages.some((p) => p.id === curPage)) { curPage = '#'; goPage(pages[0].id, true); }
                pageBar(); render();
            }
            if (data) {
                const L = data.lead || null;
                if (JSON.stringify(L) !== JSON.stringify(shared.lead || null)) {
                    shared.lead = L; following = false; leadSent = '';
                    if (L && L.peer !== shared.peerId) { toast((L.name || 'Участник') + ' ведёт урок — нажмите кнопку урока, чтобы следовать'); leadApply(shared.peers.get(L.peer)); }
                    leadUi();
                }
                const m = data.mode === 'view' ? 'view' : 'edit';
                if (m !== shared.mode) { shared.mode = m; modeUi(); syncOwnerCfg(); if (!shared.owner) toast(m === 'view' ? 'Владелец включил режим «только просмотр»' : 'Владелец разрешил рисовать'); }
            }
            if (session.server.board && session.server.items && !session.pendingBoard && !session.pendingItems && !session.pending) cacheShared();
            if (data && !!data.noSolve !== !!shared.noSolve) { shared.noSolve = !!data.noSolve; syncOwnerCfg(); render(); }
            if (data && !!data.noSketch !== !!shared.noSketch) { shared.noSketch = !!data.noSketch; syncOwnerCfg(); render(); }
            if (data && !!data.noCalc !== !!shared.noCalc) { shared.noCalc = !!data.noCalc; syncOwnerCfg(); }
            if (firstServer) startPresence();
            refreshPreviewState();
            status();
        }, listenError));
        shared.unsub.push(ref.collection('items').onSnapshot({ includeMetadataChanges: true }, (snap) => {
            if (shared !== session) return;
            session.server.items = !(snap.metadata && snap.metadata.fromCache);
            session.pendingItems = !!(snap.metadata && snap.metadata.hasPendingWrites);
            const firstServer = session.server.items && !session.serverSeen.items;
            if (session.server.items) session.serverSeen.items = true;
            // Пустой стартовый кэш SDK не заменяет сохранённую копию. После первого
            // серверного снимка Firestore также отражает локальные и ожидающие записи.
            if (session.serverSeen.items && (firstServer || snap.docChanges().length)) {
                const active = new Set();
                if (drag && drag.mode !== 'marquee') {
                    for (const it of drag.befores || [drag.before]) if (it) active.add(it.id);
                    for (const group of [drag.tgts, drag.depB]) if (group) for (const id of group.keys()) active.add(id);
                }
                const local = new Map(items.filter(it => active.has(it.id)).map(it => [it.id, it]));
                const remote = new Map([...active].map(id => [id, null]));
                items = snap.docs.map(doc => {
                    const it = { ...doc.data(), id: doc.id };
                    if (active.has(doc.id)) remote.set(doc.id, it);
                    return local.get(doc.id) || it;
                });
                if (drag && active.size) drag.remoteItems = remote;
                const ids = new Set(items.map(it => it.id));
                sel = sel.filter(id => ids.has(id));
                sortItems(); render();
            }
            refreshPreviewState();
            if (session.server.board && session.server.items && !session.pendingItems && !session.pendingBoard && !session.pending) cacheShared();
            status();
        }, listenError));
        shared.unsub.push(ref.collection('peers').onSnapshot((snap) => {
            if (shared !== session) return;
            snap.docChanges().forEach((ch) => {
                if (ch.doc.id === peerId) return;
                if (ch.type === 'removed') {
                    shared.peers.delete(ch.doc.id); shared.cursorMotion.delete(ch.doc.id); peerLaser.delete(ch.doc.id); return;
                }
                const d = ch.doc.data(), old = shared.peers.get(ch.doc.id);
                if (d.draft) d.draft.__d = 1;
                updateCursorMotion(session, ch.doc.id, d, old);
                shared.peers.set(ch.doc.id, d);
                if (d.ls && (old ? old.lsT !== d.lsT : Date.now() - d.lsT < 1200)) receiveLaser(ch.doc.id, d);
                if (shared.lead && shared.lead.peer === ch.doc.id && d.vw && (!old || JSON.stringify(old.vw) !== JSON.stringify(d.vw))) leadApply(d);
            });
            redrawPresence();
        }, () => {}));

        const bye = (event) => {
            if (event.persisted || shared !== session || !session.serverSeen.board) return;
            clearTimeout(peerTimer); clearInterval(session.beat); peerTimer = 0; peerPending = null; session.peerClosed = true;
            session.peerRef.delete().catch(() => {});
        };
        window.addEventListener('pagehide', bye);
        // имя появляется после входа в аккаунт — обновим, когда auth готов
        if (window.firebase && firebase.auth) firebase.auth().onAuthStateChanged(() => {
            const n = myName(); if (shared && n !== shared.me.name) { shared.me.name = n; writePeer({ name: n }); }
        });
        render();
    }

    // Запись своего «присутствия»: не чаще раза в 120 мс, последнее значение не теряется.
    let peerPending = null, peerTimer = 0, peerLast = 0;
    function writePeer(patch) {
        const session = shared;
        if (!session || session.peerClosed || !session.serverSeen.board) return;
        peerPending = Object.assign(peerPending || {}, patch);
        if (peerTimer || session.peerInFlight) return;
        const wait = Math.max(0, 120 - (Date.now() - peerLast));
        peerTimer = setTimeout(() => {
            peerTimer = 0;
            if (shared !== session || session.peerClosed) return;
            peerLast = Date.now(); session.peerInFlight = true;
            const data = Object.assign({ t: peerLast }, peerPending);
            if (data.lsT) Object.assign(data, laserPacket(), { lsT:peerLast });
            peerPending = null;
            session.peerRef.set(data, { merge: true }).catch(() => {}).finally(() => {
                session.peerInFlight = false;
                // Присутствие не копит очередь старых координат во время сетевого сбоя.
                if (shared === session && peerPending) writePeer({ t: Date.now() });
            });
        }, wait);
    }
    function sendCursor(w) { writePeer({ x: Math.round(w.x), y: Math.round(w.y), pg: curPage }); }
    function sendDraft(it) {
        if (!shared) return;
        // длинный штрих в черновике обрезаем — он всё равно придёт целиком после отпускания
        // не чаще ~7 раз в секунду и только хвост штриха — иначе длинная линия тормозит
        const now = Date.now();
        if (it && now - (sendDraft.t || 0) < 140) return;
        sendDraft.t = it ? now : 0;
        let d = null;
        if (it) { d = Object.assign({}, it); delete d.raw; delete d.lt; if (d.p && d.p.length > 600) { d.p = d.p.slice(-600); if (d.pr) d.pr = d.pr.slice(-300); } }
        writePeer({ draft: d });
    }
    function updatePeople() {
        const list = [...shared.peers.values()].filter(fresh);
        const el = $('bdPeople');
        // курсоры участников обновляют список много раз в секунду — перерисовываем
        // значки только при реальном изменении, иначе они мигают
        const html = [shared.me, ...list].slice(0, 8).map((p, i) =>
            `<span class="bd-ava" style="background:${p.color}" title="${esc(p.name)}${i ? '' : ' (вы)'}">${esc(String(p.name || '?').trim()[0] || '?').toUpperCase()}</span>`).join('') +
            (list.length > 7 ? `<span class="bd-ava more">+${list.length - 7}</span>` : '');
        if (el._html !== html) el.innerHTML = el._html = html;
        el.title = (list.length + 1) + ' на доске';
    }
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    function cursorAt(m, now) {
        const t = Math.min(1, Math.max(0, (now - m.at) / m.ms));
        return { x: m.x0 + (m.x1 - m.x0) * t, y: m.y0 + (m.y1 - m.y0) * t, moving: t < 1 };
    }
    function updateCursorMotion(session, id, next, prev) {
        const map = session.cursorMotion;
        if (!Number.isFinite(next.x) || !Number.isFinite(next.y)) { map.delete(id); return; }
        if (!prev || !fresh(prev) || (prev.pg || 'p1') !== (next.pg || 'p1') ||
            !Number.isFinite(prev.x) || !Number.isFinite(prev.y)) { map.delete(id); return; }
        if (prev.x === next.x && prev.y === next.y) return;
        const now = performance.now(), m = map.get(id), from = m ? cursorAt(m, now) : prev;
        map.set(id, { x0: from.x, y0: from.y, x1: next.x, y1: next.y, at: now, ms: 120 });
    }
    function drawPeers() {
        if (!bcfg.cur) return;
        ctx.font = '600 11px sans-serif'; ctx.textBaseline = 'top';
        const now = performance.now();
        let moving = false;
        for (const [id, p] of shared.peers) {
            if (!fresh(p) || p.x == null || (p.pg || 'p1') !== curPage || peerLaser.get(id)?.on) continue;
            const m = shared.cursorMotion.get(id), pos = m ? cursorAt(m, now) : p;
            if (pos.moving) moving = true;
            else if (m) shared.cursorMotion.delete(id);
            const sx = (pos.x - view.x) * view.k, sy = (pos.y - view.y) * view.k;
            if (sx < -20 || sy < -20 || sx > W + 20 || sy > H + 20) continue;
            ctx.fillStyle = p.color || '#3e8bff';
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 4, sy + 15); ctx.lineTo(sx + 7.5, sy + 9); ctx.lineTo(sx + 14, sy + 8); ctx.closePath(); ctx.fill();
            if (!bcfg.names) continue;
            const name = String(p.name || '').slice(0, 24);
            const tw = ctx.measureText(name).width;
            ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx + 10, sy + 16, tw + 10, 17, 5) : ctx.rect(sx + 10, sy + 16, tw + 10, 17); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.fillText(name, sx + 15, sy + 19);
        }
        if (moving) renderFast();
    }

    // ================= КЛАВИАТУРА =================
    document.addEventListener('keydown', (e) => {
        if (e.altKey || e.code === 'Space' || e.key === 'Escape') previewSnap(null);
        if (!$('bdShareDlg').hidden) { if (e.key === 'Escape') { $('bdShareDlg').hidden = true; $('bdShare').focus(); } return; }
        if (!$('bdMathDlg').hidden) { if (e.key === 'Escape') { closeMath(); $('bdGraph').focus(); } return; }
        if (!$('bdBoardsDlg').hidden) { if (e.key === 'Escape') { $('bdBoardsDlg').hidden = true; $('bdBoards').focus(); } return; }
        if (e.key === 'Escape') {
            if (!findPanel.hidden) return closeSearch(true);
            const menu = boardEl.querySelector('.bd-menu:not([hidden])');
            if (menu) {
                closeMenus();
                const anchor = boardEl.querySelector('[aria-controls="' + menu.id + '"]');
                (anchor || $('bdShapesBtn')).focus({ preventScroll:true });
                return;
            }
        }
        if (textEd || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)) return;
        if (sectionDraft && sectionKeys(e)) return;
        if (cutArea && !e.ctrlKey && !e.metaKey && !e.altKey) {
            if (e.key === 'Escape') { cutArea = null; if (drag?.mode === 'area') drag = null; render(); return; }
            if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); return; }
            if (/^Arrow/.test(e.key)) {
                e.preventDefault();
                const st = (e.shiftKey ? 10 : 1)/view.k;
                const dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0;
                const dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0;
                const parts = prepareArea(cutArea);
                applyArea(parts,parts?.pieces.map(it => moved(it,dx,dy)));
                return;
            }
        }
        if (tool === 'cons' && (e.key === 'Backspace' || e.key === 'Escape')) {
            e.preventDefault();
            if (e.key === 'Escape') setTool('select');
            else { consPick.pop(); consHint(); renderFast(); }
            return;
        }
        if (geo && e.key === 'Backspace') { e.preventDefault(); undoVertex(); return; }
        if (solidEditor && solidEditor.key(e)) return;
        const k = e.key.toLowerCase();
        if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'я')) { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
        if ((e.ctrlKey || e.metaKey) && (k === 'y' || k === 'н')) { e.preventDefault(); doRedo(); return; }
        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyF') { e.preventDefault(); openSearch(); return; }
        if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && (e.code==='Digit1' || e.code==='Digit2')) {
            e.preventDefault();
            if (!e.repeat) frameContent(e.code==='Digit2');
            return;
        }
        if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyG')) { e.preventDefault(); setGroup(!e.shiftKey); return; }
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyL') { e.preventDefault(); unlockAll(); return; }
        if ((e.ctrlKey || e.metaKey) && (e.code === 'BracketRight' || e.code === 'BracketLeft')) { e.preventDefault(); reorder(e.code === 'BracketRight' ? (e.shiftKey ? 'top' : 'up') : (e.shiftKey ? 'bottom' : 'down')); return; }
        if ((e.ctrlKey || e.metaKey) && (k === 'a' || k === 'ф')) { e.preventDefault(); setTool('select'); sel = items.filter((i) => inView(i) && !i.lk).map((i) => i.id); render(); return; }
        if ((e.ctrlKey || e.metaKey) && (k === 'd' || k === 'в') && sel.length) {
            // копия выделенного со сдвигом
            e.preventDefault();
            const d = 20 / view.k, copies = copyAtOffset(selItems(), d, d);
            if (commit({ add: copies }) !== false) { sel = copies.map((c) => c.id); render(); }
            return;
        }
        if (sel.length && /^Arrow/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            const st = (e.shiftKey ? 10 : 1) / view.k, dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0, dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0;
            const its = selItems();
            commit({ mod: its.map(it => {
                const n = moved(it, dx, dy);
                if (n.dep?.k === 'caption' && !sel.includes(n.dep.r[0])) {
                    n.dep.dx += dx; n.dep.dy += dy;
                }
                return [clone(it), n];
            }) }); render();
            return;
        }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if ((e.key === 'Delete' || e.key === 'Backspace') && sel.length) { e.preventDefault(); deleteSelected(); return; }
        if (!presentation && e.code === 'Space') { spaceDown = true; stage.classList.add('t-pan'); e.preventDefault(); return; }
        if (e.code === 'KeyF') { if (presentation) present(false); else toggleFull(); return; }
        if (e.code === 'KeyI') { $('bdFile').click(); return; }
        if (geo && e.key === 'Enter') { e.preventDefault(); if (!geo.count) finishGeo(true,false); return; }
        if (boardEl.classList.contains('present')) {
            const i = pageIdx();
            if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); if (i < pages.length - 1) goPage(pages[i + 1].id); return; }
            if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); if (i > 0) goPage(pages[i - 1].id); return; }
            if (e.key === 'Escape') { present(false); return; }
        }
        if (e.key === 'Escape' && compass) { compass = compassDrag = snapHint = null; stage.style.cursor=''; renderFast(); return; }
        if (e.key === 'Escape') {
            if (!$('bdMathDlg').hidden) { closeMath(); return; }
            if (drag?.mode === 'rotate' || drag?.mode === 'rot3' || placing(cur)) { cancelCurrent(); render(); return; }
            if (geo) { finishGeo(false); return; }
            if (!$('bdShareDlg').hidden) { $('bdShareDlg').hidden = true; return; }
            if (sel.length) { sel = []; render(); return; }
            if (boardEl.classList.contains('full')) { toggleFull(); return; }
        }
        const t = TOOLS.find((x) => 'Key' + x[2].toUpperCase() === e.code);
        if (t) setTool(t[0]);
        const ex = Object.keys(EXTRA_KEYS).find((x) => 'Key' + x.toUpperCase() === e.code);
        if (ex) { if (EXTRA_KEYS[ex] === 'shape') shapeId = 'prect'; setTool(EXTRA_KEYS[ex]); }
    });
    document.addEventListener('keyup', (e) => {
        if (e.code === 'Space' && spaceDown) { spaceDown = false; if (tool !== 'pan') stage.classList.remove('t-pan'); }
    });
    $('bdShareDlg').addEventListener('click', (e) => { if (e.target === $('bdShareDlg') || e.target.closest('[data-close]')) $('bdShareDlg').hidden = true; });

    function welcomeBoard() {
        const key = 'mf-board-welcome-v1';
        if (lsGet(key, false)) return;
        const card = $('bdWelcome'), next = $('bdWelcomeNext'), copy = $('bdWelcomeCopy');
        const steps = [
            ['bdShapesBtn','Фигуры и построения','Чтобы построить многоугольник, выберите фигуру и отметьте вершины по очереди.'],
            ['bdSearchBtn','Поиск по всей доске','Введите часть записи и выберите результат. Доска откроет нужный лист.'],
            ['bdPageLbl','Листы с миниатюрами','Нажмите на номер листа, чтобы увидеть миниатюры и изменить порядок листов.']
        ];
        let index = 0, target = null;
        const controller = new AbortController();
        const options = { capture:true, signal:controller.signal };
        function close() {
            if (controller.signal.aborted) return;
            controller.abort();
            target?.classList.remove('bd-tour-target');
            card.inert = true;
            if (motionEnabled() && card.animate) {
                const end = card.animate([{opacity:1,translate:'0 0'}, {opacity:0,translate:'0 -6px'}],
                    {duration:155,easing:'ease-out'});
                end.onfinish = end.oncancel = () => { card.hidden = true; };
            } else card.hidden = true;
        }
        next.onclick = () => {
            if (index === steps.length) return close();
            const [id,title,body] = steps[index++];
            target?.classList.remove('bd-tour-target');
            target = $(id);
            target.classList.add('bd-tour-target');
            target.scrollIntoView({block:'nearest',inline:'nearest',behavior:motionEnabled() ? 'smooth' : 'instant'});
            $('bdWelcomeTitle').textContent = title;
            copy.querySelector('p').textContent = body;
            $('bdWelcomeCount').textContent = index+' из '+steps.length;
            next.firstElementChild.textContent = index < steps.length ? 'Дальше' : 'Готово';
            if (motionEnabled() && copy.animate) copy.animate([
                {opacity:.25,translate:'6px 0'}, {opacity:1,translate:'0 0'}
            ],{duration:220,easing:'ease-out'});
        };
        $('bdWelcomeClose').onclick = close;
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') { e.stopPropagation(); close(); }
            else if (card.contains(e.target)) e.stopPropagation();
            else if (!['Tab','Shift','Alt','Control','Meta'].includes(e.key)) close();
        },options);
        function dismissOutside(e) {
            if (!card.contains(e.target) && boardEl.contains(e.target) && !e.target.closest('[data-mf-consent-slot]')) close();
        }
        document.addEventListener('pointerdown', dismissOutside, options);
        document.addEventListener('wheel', dismissOutside, {...options, passive:true});
        card.hidden = false;
        lsSet(key, true);
    }

    // смена темы — перерисовать «основной» цвет и фон
    new MutationObserver(() => {
        if (!motionEnabled()) stopBoardEffects();
        render(); window.dispatchEvent(new Event('mf-board-theme'));
    })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('popstate', () => location.reload());

    // окна — прямо в <body>: внутри <main> (свой z-index) их перекрывала шапка сайта
    bindPopovers();
    bindDisclosures();
    const sharedId = (params.get('b') || '').replace(/[^A-Za-z0-9]/g, '');
    (async () => {
    if (!sharedId) await loadLocal(params.get('l')).catch(() => {});
    else await previewShared(sharedId);
    buildBar();
    bindMobileBoard();
    try { if (sessionStorage.getItem('mf-board-full') === '1') toggleFull(); } catch (e) {}
    setTool('pen');
    syncHistory();
    $('bdZoom').textContent = Math.round(view.k * 100) + '%';
    new ResizeObserver(resize).observe(stage);
    applyUiZ();
    resize();
    restoreContentView();
    welcomeBoard();
    window.addEventListener('resize', applyUiZ);
    if (sharedId) joinShared(sharedId).catch(e => { if (e && e.code === 'permission-denied') clearSharedPreview(sharedId); syncError(e); });
    if (items.some((i) => i.t === 'tex' || i.t === 'plot')) loadMathJax().then(render, () => {});
    })();
})();
