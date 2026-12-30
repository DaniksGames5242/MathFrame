'use strict';
// Наложение над обычным холстом доски. Для построений используем те же координаты,
// проекцию и историю, что и у исходной фигуры. Во время жеста меняется только preview.
window.MFBoardSolidEditor = function ({
    stage, ctx, current, modelFor, solidProj, refitSolid, customSolidModel, refreshSection,
    sectionScreen, sectionHit, visibleSolidEdges, rotPt, frameOf, toScreen, toWorld,
    openSolidOptions, openSolidVertex, clone, render, renderFast, isLight, boardFill,
    viewport, close, section, save
}) {
    const tools = {
        point:['Точка','<circle cx="10" cy="14" r="4"/><path d="M17 3v8m-4-4h8"/>'],
        segment:['Отрезок','<circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="5" r="2.5"/><path d="m7 17 10-10"/>'],
        face:['Грань','<path d="m5 17 6-12m2 0 6 12M6 19h12"/><circle cx="12" cy="4" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="19" r="2"/>'],
        rotate:['Поворот','<path d="M10 5 5 9 2 4M5 9a9 9 0 1 1 0 7"/><path d="m9 10 4-2 4 2v5l-4 2-4-2z"/>'],
        remove:['Удалить','<path d="M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 5v5m4-5v5"/>'],
        section:['Сечение','<path d="m4 10V6l8-4 8 4v4M4 14v4l8 4 8-4v-4M4 6l8 4 8-4M12 10v12"/><path d="M2 14l5-4h15l-5 4Z" fill="currentColor" fill-opacity=".4"/>'],
        exact:['Параметры','<path d="m3 15 12-12 6 6L9 21zM7 11l3 3m0-6 2 2m1-5 3 3"/>'],
        snap:['Привязка к рёбрам','<path d="M3 3h6v10a3 3 0 0 0 6 0V3h6v10a9 9 0 0 1-18 0ZM3 8h6m6 0h6"/>'],
        coords:['Координаты точки','<path d="M6 3H3v18h3m12 0h3V3h-3M8 8l8 8M8 16l8-8"/>']
    };
    const button = name => {
        const [title,path] = tools[name];
        return '<button type="button" class="bd-btn" data-3d="'+name+'" title="'+title+'" aria-label="'+title+'">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg><span>'+title+'</span></button>';
    };
    const bar = document.createElement('div');
    bar.id = 'bdSolidEditor';
    bar.tabIndex = -1;
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','Редактирование в 3D');
    bar.innerHTML =
        '<div class="bd3-tools">'+['point','segment','face','rotate','remove','section','exact'].map(button).join('')+
        '<button type="button" class="bd-btn" data-3d="done">Готово</button></div>'+
        '<div class="bd3-work">'+
        '<div class="bd3-planes" role="group" aria-label="Рабочая плоскость">'+
        ['XY','XZ','YZ'].map((plane,i)=>'<button type="button" class="bd-btn" data-plane="'+(2-i)+'">'+plane+'</button>').join('')+
        '</div><label class="bd3-depth"><b></b><input type="range"><output></output></label>'+
        button('snap')+button('coords')+'</div><div class="bd3-hint" role="status"></div>';
    stage.append(bar);
    const get = name => bar.querySelector('[data-3d="'+name+'"]');
    const hint = bar.querySelector('.bd3-hint'), range = bar.querySelector('input'), work = bar.querySelector('.bd3-work');
    const axes = it => [it.sx,it.sy,it.sz];
    const fmt = n => String(+n.toPrecision(4));
    const fixed = m => m.fixed ?? m.v.length;
    const rows = it => (it.topology3 || '').split(/[;\n]/).filter(s=>s.trim()).map(s=>s.trim().split(/[\s,]+/).map(x=>Number(x)-1));
    let mode = 'point', magnet = true, axis, depth = 0, selected = -1, picks = [];
    let hover = null, drag = null, preview = null, sliderBase = null, last = null;
    const initial = current(), center = toScreen(initial.x+initial.w/2,initial.y+initial.h/2);
    bar.classList.toggle('bd3-low', center.y < viewport().height*.36);
    function done() { bar.remove(); close(); }
    function cancelDrag() {
        drag = preview = hover = sliderBase = null;
        render();
    }

    // R = Rx(pitch) Ry(yaw). Строки R задают направления вправо, вверх и к
    // наблюдателю в координатах модели. Пересекаем зрительный луч с рабочей плоскостью.
    function basis(it) {
        const cy=Math.cos(it.yaw), sy=Math.sin(it.yaw), cp=Math.cos(it.pitch), sp=Math.sin(it.pitch);
        return [[cy,0,sy],[sy*sp,cp,-cy*sp],[-sy*cp,sp,cy*cp]];
    }
    function facing(it) {
        const dots = basis(it)[2].map(Math.abs);
        return dots.indexOf(Math.max(...dots));
    }
    function fromScreen(it, p, offset) {
        const f = frameOf(it), w = toWorld(p.x,p.y);
        const q = rotPt(w.x,w.y,f.cx,f.cy,-f.rot);
        const x = (q.x-it.cx)/(it.scale3||1), y = (it.cy-q.y)/(it.scale3||1);
        const [u,v,n] = basis(it);
        if (Math.abs(n[axis]) < .055) return null;
        const t = (offset-x*u[axis]-y*v[axis])/n[axis];
        return axes(it).map((s,i)=>(x*u[i]+y*v[i]+t*n[i])/s);
    }
    function toPixel(it, point) {
        const [u,v] = basis(it), f = frameOf(it);
        const dot = e => point.reduce((sum,x,i)=>sum+x*e[i],0)*(it.scale3||1);
        const q = rotPt(it.cx+dot(u),it.cy-dot(v),f.cx,f.cy,f.rot);
        const p = toScreen(q.x,q.y);
        return [p.x,p.y];
    }
    const coords = (it,p) => axes(it).map((s,i)=>s*p[i]);
    function changed(it, points, topology, removed = -1) {
        const next = clone(it);
        next.vertices3 = points.map(p=>p.join(' ')).join('\n');
        next.topology3 = topology.map(row=>row.map(i=>i+1).join(' ')).join('\n');
        if (removed >= 0) {
            next.lb?.splice(removed,1);
            const shift = i => {
                if (i===removed) throw new Error('Точка задаёт сечение. Сначала измените сечение.');
                return i>removed ? i-1 : i;
            };
            for (const q of next.section3 || []) { q.a=shift(q.a); q.b=shift(q.b); }
            if (next.plane3text?.startsWith('@')) {
                next.plane3text = '@ '+next.plane3text.slice(1).trim().split(/\s+/).map(x=>shift(Number(x)-1)+1).join(' ');
            }
        }
        const m = customSolidModel(next.vertices3,next.topology3,next.kind==='custom'?'':next.kind);
        refreshSection(next,m);
        if (next.plane3 && !solidProj(next).section.length) throw new Error('Плоскость сечения не пересекает грани.');
        return refitSolid(it,next);
    }
    function movePoint(it,i,xyz) {
        const m = modelFor(it), start = fixed(m), points = m.v.slice(start);
        if (i<start || !m.v[i]) return null;
        points[i-start] = xyz;
        return changed(it,points,rows(it));
    }
    function write(it,next,index = -1) {
        if (!next || it !== current() || !save(it,next)) return false;
        selected = index;
        picks = [];
        sync();
        return true;
    }
    function build(it,list) {
        const m = modelFor(it), start = fixed(m), points = m.v.slice(start), topology = rows(it);
        const ids = list.map(({id,point})=>{
            if (id!=null) return id;
            const i = points.findIndex(v=>Math.hypot(...v.map((x,j)=>x-point[j])) < 1e-9);
            return i<0 ? start+points.push(point)-1 : start+i;
        });
        if (new Set(ids).size < ids.length) throw new Error('Укажите разные точки.');
        const [a,b] = ids;
        if (ids.length===2 && m.edges.some(e=>e.hard && (e.a===a && e.b===b || e.a===b && e.b===a))) {
            throw new Error('Такой отрезок уже есть.');
        }
        if (ids.length===3 && m.f.some(face=>face.i.length===3 && ids.every(i=>face.i.includes(i)))) {
            throw new Error('Такая грань уже есть.');
        }
        if (ids.length>1) topology.push(ids);
        write(it,changed(it,points,topology),ids.length===1 ? a : -1);
    }
    function remove(it,hit) {
        if (!hit) throw new Error('Нажмите на добавленную точку или отрезок.');
        const m = modelFor(it), start = fixed(m), points = m.v.slice(start);
        let topology = rows(it);
        const id = hit.id ?? -1;
        if (id>=0) {
            if (id<start) throw new Error('Исходные вершины тела защищены.');
            if (it.kind==='custom' && points.length===1) throw new Error('В чертеже должна остаться хотя бы одна точка.');
            points.splice(id-start,1);
            topology = topology.filter(row=>!row.includes(id)).map(row=>row.map(i=>i>id ? i-1 : i));
        } else {
            const {a,b} = hit.edge;
            const match = row => row.some((k,i)=> {
                const j=row[(i+1)%row.length];
                return k===a && j===b || k===b && j===a;
            });
            let i = topology.findIndex(row=>row.length===2 && match(row));
            if (i<0) i = topology.findIndex(match);
            if (i<0) throw new Error('Можно удалять только добавленные построения.');
            topology.splice(i,1);
        }
        write(it,changed(it,points,topology,id));
    }
    function status(error) {
        const messages = {
            point:selected<0 ? 'Поставьте точку в пространстве или перетащите её' : 'Перетащите точку или измените её глубину ползунком',
            segment:picks.length ? 'Укажите конец отрезка' : 'Укажите начало отрезка',
            face:'Выберите три точки грани · '+picks.length+' / 3',
            rotate:'Тяните по холсту, чтобы повернуть фигуру',
            remove:'Нажмите на точку, отрезок или ребро грани для удаления'
        };
        hint.classList.toggle('is-error',!!error);
        hint.textContent = error || messages[mode];
    }
    function sync() {
        const it = current();
        if (!it) return done();
        const m = modelFor(it);
        last = it;
        cancelDrag();
        if (!m.v[selected] || selected < fixed(m) || mode!=='point') selected = -1;
        if (selected>=0) depth = coords(it,m.v[selected])[axis];
        for (const name of ['point','segment','face','remove','rotate']) get(name).setAttribute('aria-pressed',String(mode===name));
        get('snap').setAttribute('aria-pressed',String(magnet));
        get('coords').hidden = selected<0;
        get('section').disabled = !m.f.length;
        work.hidden = mode==='rotate' || mode==='remove';
        bar.querySelectorAll('[data-plane]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.plane===axis)));
        const extent = Math.max(.001, Math.abs(depth), ...m.v.map(p=>Math.abs(p[axis])*axes(it)[axis]));
        const max = Math.max(extent, 2*Math.max(it.w,it.h)/((it.scale3||1)*3));
        range.max = max; range.min = -max; range.step='any'; range.value=depth;
        const name = 'XYZ'[axis];
        range.setAttribute('aria-label',(selected<0?'Положение плоскости по ':'Координата выбранной точки по ')+name);
        work.querySelector('b').textContent = name;
        work.querySelector('output').value = fmt(depth);
        status();
        stage.style.cursor = mode==='rotate'?'grab':'crosshair';
    }
    function setPlane(i) {
        if (i===axis) return;
        axis = i; depth=0;
        sync();
        if (Math.abs(basis(current())[2][axis])<.055) status('Плоскость видна с ребра. Поверните фигуру или смените плоскость.');
    }
    bar.addEventListener('click',e=>{
        const b = e.target.closest('button');
        const it = current();
        if (!it || !b) return;
        if (b.dataset.plane != null) return setPlane(+b.dataset.plane);
        const name = b.getAttribute('data-3d');
        if (name==='done') return done();
        if (name==='section') return section(it);
        if (name==='coords') return openSolidVertex(it,selected);
        if (name==='exact') return openSolidOptions(it.kind,it);
        if (name==='snap') magnet=!magnet;
        else {
            if (mode==='rotate') { axis = facing(it); depth=0; }
            mode = name; selected=-1; picks=[];
        }
        sync();
    });
    range.onkeydown = e => {
        if (e.key==='Escape' || e.ctrlKey || e.metaKey) bar.focus({preventScroll:true});
    };
    range.oninput = () => {
        let v = +range.value;
        if (Math.abs(v) < +range.max*.012) v = 0;
        depth = v;
        work.querySelector('output').value = fmt(depth);
        if (selected>=0) {
            const it = sliderBase ||= current();
            if (!it || it!==current()) return;
            const p = modelFor(it).v[selected].slice();
            p[axis] = depth/axes(it)[axis];
            try { preview=movePoint(it,selected,p); status(); }
            catch(err) { preview=null; status(err.message); }
        }
        render();
    };
    range.onchange = () => {
        if (preview && sliderBase===current()) write(sliderBase,preview,selected);
        else if (sliderBase && current()) {
            depth = coords(current(),modelFor(current()).v[selected])[axis];
            range.value = depth; work.querySelector('output').value = fmt(depth);
        }
        sliderBase = preview = null;
    };
    function pick(it,p,alt,moving=-1) {
        const {m,front} = solidProj(it), screen = sectionScreen(it);
        let id, distance = viewport().coarse ? 16 : 9;
        // На круглых телах не даём выбрать внутренние вершины треугольной сетки.
        const first = /^(cyl|cone|sph)$/.test(it.kind) ? fixed(m) : 0;
        for (let i=first;i<screen.length;i++) {
            if (i===moving) continue;
            const d = Math.hypot(screen[i][0]-p.x,screen[i][1]-p.y);
            if (d<distance) { id=i; distance=d; }
        }
        if (id!=null && moving<0 && !alt) return {id,point:m.v[id]};
        if ((magnet && !alt) || mode==='remove') {
            const edges = visibleSolidEdges(m,front).filter(e=>e.a!==moving && e.b!==moving);
            const edge = sectionHit({edges},screen,p,false);
            if (edge) {
                const {a,b,t}=edge;
                if ((t===0 || t===1) && moving<0) {
                    const i=t===0?a:b;
                    return {id:i,point:m.v[i]};
                }
                return {edge,point:m.v[a].map((x,i)=>x+t*(m.v[b][i]-x))};
            }
        }
        if (mode==='remove') return null;
        const point = fromScreen(it,p,moving>=0 ? coords(it,m.v[moving])[axis] : depth);
        return point && {point};
    }
    function down(p,e) {
        const it = current();
        if (!it) return done();
        bar.focus({preventScroll:true});
        const hit = mode==='rotate' ? null : pick(it,p,e.altKey);
        drag = {p, id:e.pointerId, it, hit, moved:false};
        hover = hit;
        if (mode==='rotate') stage.style.cursor='grabbing';
        renderFast();
    }
    function move(p,e,onCanvas) {
        const it = current();
        if (!it) return done();
        if (!drag) {
            hover = onCanvas && mode!=='rotate' ? pick(it,p,e.altKey) : null;
            stage.style.cursor = mode==='rotate'?'grab':mode==='point' && hover?.id>=fixed(modelFor(it))?'move':'crosshair';
            renderFast();
            return;
        }
        if (drag.id!==e.pointerId || drag.it!==it) return;
        const x=p.x-drag.p.x, y=p.y-drag.p.y;
        if (!drag.moved && Math.hypot(x,y)<4) return;
        drag.moved = true;
        if (mode==='rotate') {
            const next = clone(it);
            next.yaw += x*.012;
            next.pitch = Math.max(-1.55,Math.min(1.55,it.pitch+y*.012));
            preview = refitSolid(it,next);
            render();
        } else {
            const moving = mode==='point' && drag.hit?.id>=fixed(modelFor(it)) ? drag.hit.id : -1;
            hover = pick(it,p,e.altKey,moving);
            if (moving>=0) {
                selected = moving;
                try { preview=hover && movePoint(it,moving,hover.point); status(); }
                catch(err) { preview=null; status(err.message); }
                render();
            } else renderFast();
        }
    }
    function up(p,e) {
        if (!drag || drag.id!==e.pointerId) return false;
        const {it,hit} = drag;
        if (e.type!=='pointerup' || current()!==it) { cancelDrag(); return true; }
        move(p,e,true);
        const {moved} = drag, next=preview, end = moved ? hover : hit;
        cancelDrag();
        try {
            if (mode==='rotate') {
                stage.style.cursor='grab';
                if (next) write(it,next);
            } else if (mode==='remove') remove(it,end);
            else if (mode==='point' && hit?.id!=null) {
                if (hit.id < fixed(modelFor(it))) status('Это вершина исходного тела. Размеры задаются в параметрах.');
                else if (moved && next) write(it,next,hit.id);
                else if (!moved) { selected = selected===hit.id ? -1 : hit.id; sync(); }
            } else if (!end) status('Плоскость видна с ребра. Выберите другую плоскость.');
            else if (mode==='point') build(it,[end]);
            else {
                const list = moved && hit && mode==='segment' && !picks.length ? [hit,end] : [...picks,end];
                if (list.length===(mode==='segment'?2:3)) build(it,list);
                else { picks=list; status(); }
            }
        } catch(err) { status(err.message); }
        return true;
    }
    function undoPending() {
        if (!picks.length) return false;
        picks.pop(); status(); renderFast();
        return true;
    }
    function key(e) {
        if (e.ctrlKey || e.metaKey || e.altKey || e.key==='Tab') return false;
        if (e.key==='Escape') {
            if (drag) cancelDrag();
            else if (picks.length || selected>=0) { picks=[]; selected=-1; sync(); }
            else done();
        } else if (e.key==='Backspace' || e.key==='Delete') {
            if (!undoPending() && selected>=0 && current()) {
                try { remove(current(),{id:selected}); } catch(err) { status(err.message); }
            }
        } else if (e.key.startsWith('Arrow') && current()) {
            const it = current(), next = clone(it);
            next.yaw += e.key==='ArrowRight' ? .09 : e.key==='ArrowLeft' ? -.09 : 0;
            next.pitch = Math.max(-1.55,Math.min(1.55,it.pitch+(e.key==='ArrowDown' ? .09 : e.key==='ArrowUp' ? -.09 : 0)));
            write(it,refitSolid(it,next),selected);
        } else return false;
        e.preventDefault();
        return true;
    }
    function drawGrid(it) {
        const [u,v] = [0,1,2].filter(i=>i!==axis);
        const size = Math.max(it.w,it.h)/((it.scale3||1)*1.5);
        const project = (x,y) => {
            const p=[0,0,0]; p[axis]=depth; p[u]=x; p[v]=y;
            return toPixel(it,p);
        };
        const points=[project(-size,-size),project(-size,size),project(size,size),project(size,-size)];
        ctx.save();
        ctx.beginPath();
        points.forEach(([x,y])=>ctx.lineTo(x,y));
        ctx.closePath();
        ctx.globalAlpha=.045;
        ctx.fill();
        ctx.lineWidth=1;
        ctx.globalAlpha=.22;
        ctx.beginPath();
        for (let j=-4; j<=4; j++) {
            const x=j*size/4;
            ctx.moveTo(...project(x,-size)); ctx.lineTo(...project(x,size));
            ctx.moveTo(...project(-size,x)); ctx.lineTo(...project(size,x));
        }
        ctx.stroke();
        ctx.globalAlpha=1;
        ctx.font='600 12px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle';
        for (const i of [u,v]) {
            const p=project(i===u?size*1.1:0,i===v?size*1.1:0);
            ctx.strokeStyle=boardFill(); ctx.lineWidth=3;
            ctx.strokeText('XYZ'[i],...p); ctx.fillText('XYZ'[i],...p);
        }
        ctx.restore();
    }
    function draw() {
        const base = current();
        if (!base) return done();
        // При отмене, точном редактировании или изменении чертежа соавтором
        // больше не опираемся на старую нумерацию и исходные координаты.
        if (last!==base) { picks=[]; selected=-1; sync(); }
        const it = preview || base, m = modelFor(it), screen=sectionScreen(it);
        const accent = mode==='remove'?'#e5484d':isLight()?'#ae4b00':'#ffb869';
        ctx.save();
        ctx.strokeStyle=ctx.fillStyle=accent;
        if (!work.hidden && Math.abs(basis(it)[2][axis])>=.055) drawGrid(it);
        const dot = ([x,y],r,solid) => {
            ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI);
            ctx.lineWidth=1.8;
            ctx.fillStyle=solid?accent:boardFill(); ctx.strokeStyle=solid?boardFill():accent;
            ctx.fill(); ctx.stroke();
        };
        for (let i=fixed(m); i<screen.length; i++) dot(screen[i],i===selected?7:4.5,i===selected);
        if (hover?.edge && !preview) {
            const {a,b} = hover.edge;
            ctx.beginPath(); ctx.moveTo(...screen[a]); ctx.lineTo(...screen[b]);
            ctx.lineWidth=4; ctx.strokeStyle=accent; ctx.stroke();
        }
        const pending = drag?.moved && drag.hit && mode==='segment' && !picks.length ? [drag.hit] : picks;
        const path = (hover?[...pending,hover]:pending).map(hit=>toPixel(it,coords(it,hit.point)));
        if (path.length>1) {
            ctx.beginPath();
            path.forEach(([x,y])=>ctx.lineTo(x,y));
            if (mode==='face' && path.length===3) {
                ctx.closePath(); ctx.fillStyle=accent; ctx.globalAlpha=.18; ctx.fill(); ctx.globalAlpha=1;
            }
            ctx.setLineDash([6,4]); ctx.lineWidth=2; ctx.strokeStyle=accent; ctx.stroke(); ctx.setLineDash([]);
        }
        for (const p of path) dot(p,6,true);
        const point = hover?.point || m.v[selected];
        if (point && mode!=='remove') {
            const xyz=coords(it,point), [x,y]=toPixel(it,xyz);
            const q=xyz.slice(); q[axis]=depth;
            ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(...toPixel(it,q));
            ctx.lineWidth=1.5; ctx.strokeStyle=accent; ctx.setLineDash([4,3]); ctx.stroke(); ctx.setLineDash([]);
            const label=xyz.map((n,i)=>'XYZ'[i]+' '+fmt(Math.abs(n)<1e-10?0:n)).join('   ');
            ctx.font='600 12px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle';
            const w=ctx.measureText(label).width+18, tx=Math.max(w/2+3,Math.min(x,viewport().width-w/2-3)), ty=y<45?y+28:y-28;
            ctx.fillStyle=boardFill(); ctx.lineWidth=1;
            ctx.beginPath(); ctx.roundRect(tx-w/2,ty-12,w,24,7); ctx.fill(); ctx.stroke();
            ctx.fillStyle=accent; ctx.fillText(label,tx,ty);
        }
        ctx.restore();
    }
    axis=facing(initial);
    sync();
    bar.focus({preventScroll:true});
    return {down, move, up, key, draw, cancelDrag, undoPending, close:done, get preview() { return preview; }};
};
