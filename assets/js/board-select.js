// Сохраняем сам <select> для форм, программных изменений и доступности.
// Подменяется только раскрытый список. Делегирование работает и в новых окнах.
(() => {
    'use strict';
    const control = el => el instanceof HTMLSelectElement && !el.multiple && el.size <= 1;
    let active;
    const clamp = (x, min, max) => Math.max(min, Math.min(max,x));

    function open(select) {
        if (select.matches(':disabled') || !select.options.length) return;
        const list = document.createElement('div');
        list.id = 'bdOptions';
        list.className = 'bd-options';
        list.setAttribute('role','listbox');
        list.setAttribute('aria-label',select.getAttribute('aria-label') || select.labels?.[0]?.firstChild?.textContent?.trim() || 'Варианты');
        // В модальном dialog посторонние элементы страницы недоступны.
        const host = select.closest('dialog,.bd-dlg') || document.body;
        if (list.showPopover) list.setAttribute('popover','manual');
        host.append(list);
        select.setAttribute('aria-expanded','true');
        select.setAttribute('aria-controls',list.id);
        select.focus({preventScroll:true});
        let current, index, enabled, frame, lastRect, search = '', lastKey = 0;
        function close() {
            if (active?.select !== select) return;
            active = null;
            cancelAnimationFrame(frame);
            observer.disconnect();
            list.remove();
            for (const attr of ['aria-expanded','aria-controls','aria-activedescendant']) select.removeAttribute(attr);
        }
        function point(i, reveal = true) {
            if (!enabled.includes(i)) return;
            if (current) current.classList.remove('current');
            index = i; current = list.querySelector('[data-index="'+i+'"]');
            current.classList.add('current');
            select.setAttribute('aria-activedescendant',current.id);
            if (!reveal) return;
            if (current.offsetTop < list.scrollTop) list.scrollTop = current.offsetTop - 5;
            else if (current.offsetTop + current.offsetHeight > list.scrollTop + list.clientHeight)
                list.scrollTop = current.offsetTop + current.offsetHeight - list.clientHeight + 5;
        }
        function commit(i) {
            if (!enabled.includes(i)) return;
            close();
            if (select.selectedIndex === i) return;
            select.selectedIndex = i;
            select.dispatchEvent(new Event('input',{bubbles:true}));
            select.dispatchEvent(new Event('change',{bubbles:true}));
        }
        function position(r) {
            const z = list.currentCSSZoom || 1;
            const size = (select.currentCSSZoom || 1) / z;
            const above = innerHeight-r.bottom < Math.min(325*size*z, r.top);
            const room = (above ? r.top : innerHeight-r.bottom) - 12;
            const x = clamp(r.left, 6, innerWidth-list.offsetWidth*z-6);
            list.style.maxHeight = Math.min(324*size, Math.max(50,room/z))+'px';
            list.style.left = x/z+'px';
            list.style.top = (above ? r.top-6-list.offsetHeight*z : r.bottom+6)/z+'px';
            list.style.transformOrigin = above ? 'bottom' : 'top';
            lastRect = r;
        }
        function render() {
            if (!control(select) || !select.options.length || select.matches(':disabled')) return close();
            const r = select.getBoundingClientRect(), z = list.currentCSSZoom || 1;
            const size = (select.currentCSSZoom || 1) / z;
            list.style.fontSize = 13*size+'px';
            list.style.maxWidth = Math.min((innerWidth-12)/z, Math.max(300*size,r.width/z))+'px';
            list.style.minWidth = Math.min((innerWidth-12)/z, Math.max(154*size,r.width/z))+'px';
            list.replaceChildren();
            enabled = [];
            let group;
            for (const opt of select.options) {
                if (opt.hidden || opt.parentElement.hidden) continue;
                if (opt.parentElement !== group && opt.parentElement.tagName === 'OPTGROUP') {
                    group = opt.parentElement;
                    const label = document.createElement('strong');
                    label.textContent = group.label;
                    list.append(label);
                }
                const row = document.createElement('div');
                row.setAttribute('role','option');
                row.dataset.index = opt.index;
                row.id = 'bdChoice'+opt.index;
                row.textContent = opt.label;
                row.setAttribute('aria-selected',String(opt.selected));
                if (opt.matches(':disabled')) row.setAttribute('aria-disabled','true');
                else enabled.push(opt.index);
                list.append(row);
            }
            if (!enabled.length) return close();
            position(r);
            active.selected = select.selectedIndex;
            point(enabled.includes(active.selected) ? active.selected : enabled[0]);
        }
        function key(e) {
            const k = e.key;
            if (k === 'Tab') return close();
            if (e.metaKey || e.ctrlKey) return;
            e.preventDefault(); e.stopPropagation();
            if (k === 'Escape') return close();
            if (k === 'Enter' || k === ' ' || (k === 'ArrowUp' && e.altKey)) return commit(index);
            const n = enabled.indexOf(index);
            const target = {Home:0,End:enabled.length-1,ArrowDown:n+1,ArrowUp:n-1,PageDown:n+6,PageUp:n-6}[k];
            if (target != null) return point(enabled[clamp(target,0,enabled.length-1)]);
            if (k.length !== 1) return;
            search = (e.timeStamp - lastKey < 600 ? search : '') + k.toLowerCase();
            lastKey = e.timeStamp;
            const next = enabled.slice(n+1).concat(enabled.slice(0,n+1));
            const match = next.find(i=>select.options[i].label.toLowerCase().startsWith(search));
            if (match != null) point(match);
        }

        // selectedIndex и value можно менять без событий и без мутаций DOM.
        // Следим только за одним открытым списком до его закрытия.
        function sync() {
            if (active?.select !== select) return;
            const r = select.getBoundingClientRect();
            if (!r.width || !r.height || select.closest('[hidden]') || select.matches(':disabled') || !control(select)) return close();
            if (select.selectedIndex !== active.selected) render();
            else if (r.x !== lastRect.x || r.y !== lastRect.y) position(r);
            if (active?.select === select) frame = requestAnimationFrame(sync);
        }
        const observer = new MutationObserver(render);
        observer.observe(select, {childList:true,subtree:true,characterData:true,attributes:true,
            attributeFilter:['selected','label','disabled','hidden','value','multiple','size']});
        list.onmousedown = e => e.preventDefault();
        list.onpointermove = e => {
            if (e.pointerType === 'mouse' && e.target.dataset.index != null) point(+e.target.dataset.index,false);
        };
        list.onclick = e => { if (e.target.dataset.index != null) commit(+e.target.dataset.index); };
        active = {select, list, close, key};
        list.showPopover?.();
        render(); sync();
    }
    document.addEventListener('pointerdown', e => {
        if (active && !active.list.contains(e.target) && active.select !== e.target) active.close();
        if (e.button === 0 && control(e.target)) e.preventDefault();
    }, true);
    document.addEventListener('mousedown', e => { if (e.button === 0 && control(e.target)) e.preventDefault(); },true);
    document.addEventListener('click', e => {
        if (!control(e.target)) return;
        e.preventDefault();
        const was = active?.select === e.target;
        active?.close();
        if (!was) open(e.target);
    },true);
    document.addEventListener('keydown', e => {
        if (active) return active.key(e);
        if (!control(e.target)) return;
        if (['Enter',' ','F4','ArrowDown','ArrowUp'].includes(e.key)) {
            e.preventDefault(); e.stopPropagation(); open(e.target);
            if (!e.altKey && e.key.startsWith('Arrow')) active?.key(e);
        }
    },true);
    document.addEventListener('focusin', e => {
        if (active && active.select !== e.target && !active.list.contains(e.target)) active.close();
    },true);
    window.addEventListener('blur', () => active?.close());
    window.addEventListener('resize', () => active?.close());
})();
