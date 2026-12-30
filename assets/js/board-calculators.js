// Каждый сервис открывается в своём документе. Горячие клавиши и поля
// формул привязаны к этому окну, остальная часть доски доступна для письма.
(() => {
    'use strict';
    const services = [
        ['basic', '±', 'Обычный', 288, 415], ['calc', 'x²', 'Алгебра', 366, 455],
        ['geo', '△', 'Геометрия', 373, 443], ['conv', '⇄', 'Конвертор', 337, 395],
        ['plot', 'ƒ', 'Графики', 380, 458], ['more', '∑', 'Другие', 380, 436]
    ];
    const svg = d => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    const normalize = s => s.replace(/−/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3');
    function importInput(doc, source) {
        const input = normalize(source.trim()).replace(/=\s*$/, '');
        const basic = doc.getElementById('work').basic;
        if (basic) return basic.input(input.replace(/(\d),(?=\d)/g,'$1.').replace(/\s/g,''));
        const field = doc.querySelector('.mfld')?.__mfField;
        if (field) {
            field.setExpr(input);
            field.host.scrollIntoView({block:'nearest'});
            return true;
        }
        const el = doc.querySelector('.gp-input, .conv-input, .f input[type=text], .more-textarea');
        if (!el) return false;
        el.value = source;
        el.dispatchEvent(new doc.defaultView.Event('input', { bubbles:true }));
        el.scrollIntoView({block:'nearest'});
        return true;
    }

    // У KaTeX в DOM двойное представление ответа. Сохраняем исходную
    // формулу, чтобы дроби и корни остались редактируемыми и на доске.
    function outputText(node) {
        const copy = node.cloneNode(true);
        for (const k of copy.querySelectorAll('.katex')) {
            const tex = k.querySelector('annotation')?.textContent.trim();
            k.replaceWith(tex ? (/^[\d.,+\- ]+$/.test(tex) ? tex : '$' + tex + '$') : k.textContent);
        }
        for (const btn of copy.querySelectorAll('button,.err,.hint')) btn.remove();
        for (const line of copy.querySelectorAll('br,div,li,dt,dd')) line.after('\n');
        return copy.textContent.trim().replace(/\s*\n\s*/g,'\n');
    }
    function result(doc, id) {
        const root = doc.getElementById('work');
        if (id === 'basic') return { text:root.basic.result() };
        if (id === 'plot') {
            const f = root.querySelector('.mfld').__mfField;
            const plot = (f.systemRows() || [f.expr()]).map(s=>s.replace(/^\s*(?:y|f\(x\))\s*=\s*/, '').trim());
            return {plot};
        }
        const selected = doc.getSelection()?.toString().trim();
        if (selected) return { text:selected };
        const answers = [...root.querySelectorAll('.gp-answer-val,.alg-answer-big,.conv-output')].filter(e => e.getClientRects().length);
        if (answers.length) return { text:answers.map(outputText).join('\n') };
        const pairs = [...root.querySelectorAll('dl.kv dt')].filter(t=>t.nextElementSibling);
        if (pairs.length) return { text:pairs.map(t=>outputText(t)+' = '+outputText(t.nextElementSibling)).join('\n') };
        return { text:[...root.querySelectorAll('.out,.matrix-out')].map(outputText).join('\n').trim() };
    }

    window.MFBoardCalculators = ({ stage, read, insert, toast, closeMenus, allowed, canEdit, motionEnabled }) => {
        const launcher = document.getElementById('bdCalculators'), windows = new Map();
        const list = launcher.querySelector('.bd-calc-list');
        function theme() {
            for (const { frame } of windows.values()) {
                const html = frame.contentDocument?.documentElement;
                if (html) for (const name of ['light','mf-perf','mf-no-motion'])
                    html.classList.toggle(name, document.documentElement.classList.contains(name));
            }
        }
        function sync() {
            launcher.hidden = !allowed();
            for (const win of windows.values()) {
                if (launcher.hidden) win.close(true);
                else win.send.disabled = !canEdit();
            }
        }
        function honorMotion() {
            if (motionEnabled()) return;
            for (const box of stage.querySelectorAll('.bd-calc-window'))
                for (const a of box.getAnimations()) if (a.id.startsWith('bd-calc-')) a.finish();
        }
        window.addEventListener('mf-board-theme', () => { theme(); honorMotion(); });
        matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', honorMotion);
        new ResizeObserver(() => windows.forEach(win => win.place())).observe(stage);
        for (const def of services) {
            const [id, glyph, title] = def;
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'bd-btn'; b.dataset.calc = id;
            b.innerHTML = '<i aria-hidden="true">' + glyph + '</i>' + title;
            b.addEventListener('click', () => {
                if (!allowed()) return;
                closeMenus();
                if (windows.has(id)) windows.get(id).restore();
                else open(def);
            });
            list.append(b);
        }

        function open([id, glyph, title, width, height]) {
            const box = document.createElement('section');
            box.className = 'bd-calc-window';
            box.dataset.service = id;
            box.setAttribute('role','dialog');
            box.setAttribute('aria-label','Калькулятор · ' + title);
            box.innerHTML =
                '<header><div class="bd-calc-move" tabindex="0" aria-label="Переместить окно стрелками"><i>' + glyph + '</i>' + title + '</div>' +
                '<button class="bd-btn" data-fold></button>' +
                '<button class="bd-btn" data-close title="Закрыть" aria-label="Закрыть">' + svg('M6 6l12 12M18 6 6 18') + '</button></header>' +
                '<iframe title="' + title + '"></iframe>' +
                '<footer><button class="bd-btn" data-get disabled title="Взять выделенный текст или формулу">' + svg('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4') + 'С доски</button>' +
                '<button class="bd-btn" data-send disabled title="Вставить результат">' + svg('M12 16V4M7 9l5-5 5 5M4 16v4h16v-4') + 'На доску</button>' +
                '<button class="bd-btn bd-calc-grip" title="Изменить размер" aria-label="Изменить размер стрелками">' + svg('M5 19 19 5M12 19l7-7') + '</button></footer>';
            const find = s => box.querySelector(s), frame = find('iframe'), move = find('.bd-calc-move');
            const get = find('[data-get]'), send = find('[data-send]'), fold = find('[data-fold]');
            const offset = (windows.size % 5) * 29;
            const state = {x:stage.clientWidth - width - 18 - offset, y:16 + offset, width, height};
            const small = () => stage.clientWidth <= 640;
            function place() {
                const w = stage.clientWidth, h = stage.clientHeight;
                const maxH = h - (small() ? 121 : 72);
                const width = Math.min(w-12, Math.max(236, state.width));
                const height = box.classList.contains('folded') ? 40 : Math.min(Math.max(175,maxH),h-12, Math.max(182,state.height));
                const x = Math.max(6, Math.min(state.x,w-width-6));
                const y = Math.max(6, Math.min(state.y,h-height-6));
                Object.assign(box.style, {left:x+'px', top:y+'px', width:width+'px', height:height+'px'});
            }
            function raise() {
                for (const win of windows.values()) win.box.classList.toggle('front', win.box === box);
            }
            // Обрезаем целиком отрисованный документ — без пересчёта
            // вёрстки калькулятора и потери прокрутки на каждом кадре.
            let folded, folding;
            function collapse(on) {
                if (folded === on) return;
                const animate = folded != null && motionEnabled() && box.animate;
                const start = folding && getComputedStyle(box).clipPath;
                folding?.cancel();
                folded = on;
                fold.innerHTML = svg(on ? 'M5 5h14v14H5Z' : 'M5 12h14');
                fold.title = on ? 'Развернуть' : 'Свернуть';
                fold.setAttribute('aria-label',fold.title);
                fold.setAttribute('aria-expanded',String(!on));
                frame.inert = find('footer').inert = on;
                const finish = () => {
                    folding = null;
                    box.classList.toggle('folded', on);
                    place();
                };
                if (!animate) return finish();
                const y = box.offsetTop;
                box.classList.remove('folded');
                place();
                const short = 'inset(0 0 '+Math.max(0,box.offsetHeight-40)+'px 0 round 17px)';
                const full = 'inset(0 0 0 0 round 17px)';
                folding = box.animate([
                    { clipPath:start || (on ? full : short), translate:'0 '+(y-box.offsetTop)+'px' },
                    { clipPath:on ? short : full, translate:'0 0' }
                ],{id:'bd-calc-fold',duration:on ? 245 : 305,easing:'cubic-bezier(.27,.75,.19,1)'});
                folding.onfinish = finish;
            }
            function close(immediate = false) {
                windows.delete(id);
                box.inert = true;
                if (immediate === true || !motionEnabled() || !box.animate) return box.remove();
                if (folding) { box.style.clipPath = getComputedStyle(box).clipPath; folding.cancel(); }
                const exit = box.animate([
                    { opacity:1, scale:'1', translate:'0 0' },
                    { opacity:.84, scale:'.98', translate:'0 -3px', offset:.29 },
                    { opacity:0, scale:'.83', translate:'8px -15px' }
                ],{id:'bd-calc-close',duration:225,easing:'cubic-bezier(.44,.03,.52,.99)',fill:'forwards'});
                exit.onfinish = exit.oncancel = () => box.remove();
            }
            function restore() { raise(); collapse(false); frame.focus(); }
            function handle(grip, edge) {
                const geometry = () => ({x:box.offsetLeft,y:box.offsetTop,width:box.offsetWidth,height:box.offsetHeight});
                function change(from, dx, dy) {
                    if (!edge) { state.x = from.x+dx; state.y = from.y+dy; }
                    else {
                        Object.assign(state, from);
                        if (edge.includes('e')) state.width = Math.min(stage.clientWidth-from.x-6, from.width+dx);
                        if (edge.includes('s')) state.height = Math.min(stage.clientHeight-from.y-6, from.height+dy);
                        if (edge === 'w') {
                            state.x = Math.max(6, Math.min(from.x+dx, from.x+from.width-236));
                            state.width += from.x-state.x;
                        }
                        if (edge === 'n') {
                            state.y = Math.max(6, Math.min(from.y+dy, from.y+from.height-182));
                            state.height += from.y-state.y;
                        }
                    }
                    place();
                }
                let drag;
                grip.onpointerdown = e => {
                    if (e.button || !e.isPrimary) return;
                    grip.setPointerCapture(e.pointerId);
                    drag = { from:geometry(), x:e.clientX, y:e.clientY };
                    box.classList.add('adjusting');
                };
                grip.onpointermove = e => {
                    if (drag && grip.hasPointerCapture(e.pointerId)) change(drag.from,e.clientX-drag.x,e.clientY-drag.y);
                };
                grip.onlostpointercapture = () => { drag = null; box.classList.remove('adjusting'); };
                grip.onkeydown = e => {
                    const d = {ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
                    if (d) { change(geometry(), ...d); e.preventDefault(); }
                };
            }
            handle(move);
            handle(find('.bd-calc-grip'), 'se');
            for (const edge of ['n','s','e','w']) {
                const zone = document.createElement('span');
                zone.dataset.edge = edge;
                zone.setAttribute('aria-hidden','true');
                handle(zone, edge);
                box.append(zone);
            }
            fold.onclick = () => collapse(!folded);
            find('[data-close]').onclick = () => close();
            box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
            box.addEventListener('pointerdown', raise);
            box.addEventListener('focusin', raise);
            get.onclick = () => {
                if (!allowed()) return;
                const input = read();
                if (!input) return toast('Выделите на доске текст, формулу или график');
                if (!importInput(frame.contentDocument, input)) return toast('Проверьте выражение или выберите другой калькулятор');
                frame.focus();
            };
            send.onclick = () => {
                if (!allowed() || !canEdit()) return;
                const value = result(frame.contentDocument,id);
                if (!value.plot && (!value.text || value.text === '—')) return toast('Сначала получите результат или выделите его текст');
                if (insert(value, box) || (small() && value.plot)) collapse(true);
            };
            frame.onload = () => {
                if (!frame.contentDocument?.querySelector('#work .panel')) return toast('Не удалось загрузить калькулятор');
                frame.contentDocument.addEventListener('pointerdown', () => { raise(); closeMenus(); }, true);
                frame.contentWindow.addEventListener('focus', raise);
                get.disabled = false;
                send.disabled = !canEdit();
                theme();
                if (box.classList.contains('front')) frame.focus();
            };
            frame.src = '/assets/board-calculator.html#'+id;
            windows.set(id, {box, frame, send, close, restore, place});
            stage.append(box);
            raise(); collapse(false);
        }
        sync();
        return {sync};
    };
})();
