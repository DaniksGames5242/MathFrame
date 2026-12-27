// Точка на доске — кандидат на ответ. Проверку выполняет проигрыватель отдельно.
import { evaluate, formatNumber, formula } from './math.mjs';

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const coord = (n, scale = 10) => clamp(Math.round(n * scale) / scale, -50, 50) || 0;
const num = n => formatNumber(n, document.documentElement.lang);
const pair = ({ x, y }) => `(${num(x)}${document.documentElement.lang === 'en' ? ',' : ';'} ${num(y)})`;
const same = (a, b) => a?.x === b?.x && a?.y === b?.y;
const offset = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const inBounds = (n, limit) => n >= 0 && n <= limit;
const rect = (left, top, width, height) => ({ left, top, right: left + width, bottom: top + height });
const overlaps = (a, b, gap = 0) => a.left < b.right + gap && b.left < a.right + gap &&
  a.top < b.bottom + gap && b.top < a.bottom + gap;

function node(tag, attrs, value) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (value !== undefined) el.textContent = value;
  return el;
}

const path = (cls, d) => node('path', { class: cls, d });
const text = (cls, x, y, value) => node('text', { class: cls, x, y }, value);

function projection(w, h, { x, y, zoom }) {
  // При исходном масштабе по короткой стороне видны числа от −5 до 5.
  const unit = Math.min(w, h) / 12 * zoom;
  const X = n => w / 2 + (n - x) * unit;
  const Y = n => h / 2 - (n - y) * unit;
  const screen = p => ({ x: X(p.x), y: Y(p.y) });
  const world = p => ({ x: x + (p.x - w / 2) / unit, y: y - (p.y - h / 2) / unit });
  return { w, h, unit, X, Y, screen, world };
}

// Квадратичная кривая Безье точно описывает параболу, включая саму вершину.
// Ограничение видимого отрезка удерживает контрольную точку вблизи экрана.
function parabola({ w, h, unit, X, Y }, params) {
  const { a } = params, cx = X(params.h), cy = Y(params.k);
  if (!a) return `M0 ${cy}H${w}`;
  const height = a > 0 ? cy + 6 : h - cy + 6;
  if (height <= 0) return '';
  const span = Math.sqrt(height * unit / Math.abs(a));
  const left = Math.max(-6, cx - span), right = Math.min(w + 6, cx + span);
  if (left >= right) return '';
  const control = (x, y) => cy - a / unit * (x - cx) * (y - cx);
  return `M${left} ${control(left, left)}Q${(left + right) / 2} ${control(left, right)} ${right} ${control(right, right)}`;
}

// Диапазон значений на отрезке учитывает и почти вертикальные ветви.
function touchesCurve(view, params, left, top, right, bottom) {
  const a = view.world({ x: left, y: top }), b = view.world({ x: right, y: bottom });
  const values = [evaluate(params, a.x), evaluate(params, b.x)];
  if (params.h >= a.x && params.h <= b.x) values.push(params.k);
  return a.y >= Math.min(...values) && b.y <= Math.max(...values);
}

function grid(view, lit) {
  const { w, h, unit, X, Y } = view;
  const ox = X(0), oy = Y(0);
  const onX = inBounds(oy, h), onY = inBounds(ox, w);
  // Для дробных чисел нужно больше места. При отдалении сохраняем деления
  // без подписей, чтобы всё ещё можно было выбрать нечётное число.
  const step = [0.1, 0.2, 0.5, 1, 2, 5, 10].find(n => n * unit >= (n < 1 ? 36 : 21)) || 10;
  const spacing = Math.min(step, unit >= 100 ? 0.1 : unit >= 48 ? 0.5 : 1);
  const every = Math.round(step / spacing);
  const labels = [];
  let major = '', minor = '', ticksX = '', ticksY = '';
  const xText = clamp(ox < 48 ? ox + 9 : ox - 9, 6, w - 6);
  const ordinate = 'lp-number ' + (ox < 48 ? 'lp-left' : 'lp-right');
  // Между ближайшими подписями по x и y должно оставаться место для строки.
  const gap = clamp(unit * step - 14.25, 7, 16);
  const yText = clamp(oy > h - 26 ? oy - gap : oy + gap, 12, h - 12);
  // Координаты в пикселях известны заранее. Не измеряем DOM при каждом жесте.
  function label(cls, x, y, value, anchor = 0.5) {
    const axis = cls.includes('lp-axis-name');
    const width = axis ? 12 : value.length * 7.3, height = axis ? 20 : 14;
    const area = rect(x - width * anchor, y - height / 2, width, height);
    if (area.left < 1 || area.right > w - 1 || labels.some(b => overlaps(area, b))) return;
    labels.push({ ...area, node: text(cls, x, y, value) });
  }
  const axisClass = id => lit.has(id) ? 'lp-axis lp-lit' : 'lp-axis';
  if (onX) label(axisClass('axisX') + ' lp-axis-name', w - 15, oy < 26 ? oy + 16 : oy - 16, 'x');
  if (onY) label(axisClass('axisY') + ' lp-axis-name', ox > w - 26 ? ox - 16 : ox + 16, 15, 'y');
  if (ox > 30 && ox < w - 30 && oy > 30 && oy < h - 30) {
    label('lp-number', ox < 48 ? ox - 10 : ox + 10, oy - 11, '0');
  }
  for (let i = Math.ceil(-ox / (unit * spacing)); ; i++) {
    const x = X(i * spacing);
    if (x > w) break;
    if (!i) continue;
    if (Number.isInteger(i * spacing)) major += `M${x} 0V${h}`;
    else minor += `M${x} 0V${h}`;
    if (x < 13 || x > w - (onX ? 17 : 14)) continue;
    if (onX) ticksX += `M${x} ${oy - 3}v6`;
    if (i % every) continue;
    const value = num(i * spacing);
    if (value.length * 7 + 3 > unit * step && (i / every) % 2) continue;
    label('lp-number', x, yText, value);
  }
  for (let i = Math.ceil((oy - h) / (unit * spacing)); ; i++) {
    const y = Y(i * spacing);
    if (y < 0) break;
    if (!i) continue;
    if (Number.isInteger(i * spacing)) major += `M0 ${y}H${w}`;
    else minor += `M0 ${y}H${w}`;
    if (y < (onY ? 17 : 12) || y > h - 12) continue;
    if (onY) ticksY += `M${ox - 3} ${y}h6`;
    if (i % every === 0) label(ordinate, xText, y, num(i * spacing), ox < 48 ? 0 : 1);
  }
  const nodes = [path('lp-minor', minor), path('lp-grid', major)];
  if (onX) {
    nodes.push(path(axisClass('axisX'), `M0 ${oy}H${w - 6}m-7 -4l7 4 -7 4${ticksX}`));
  }
  if (onY) {
    nodes.push(path(axisClass('axisY'), `M${ox} ${h}V6m-4 7l4 -7 4 7${ticksY}`));
  }
  return { nodes, labels };
}

function marks(view, state, lit, cursor, labels) {
  const { w, h, X, Y, screen } = view;
  const { fact } = state;
  const p = fact?.params || state.params, point = fact?.params ? null : state.point;
  const vertex = { x: p.h, y: p.k };
  const result = state.lastAnswer?.result;
  // В задании на f(x) кадр «точка» показывает подстановку. Обычный выбор
  // объекта до проверки не должен выдавать значение функции.
  const explaining = state.assisted && state.player?.text && !state.selection && !fact;
  const value = state.task?.kind === 'value' && lit.has('point') && (result?.correct || explaining)
    ? { x: state.task.x, y: evaluate(p, state.task.x) } : null;
  const checked = fact?.point || value || (p.a && lit.has('vertex') ? vertex : null);
  const vx = X(p.h), vy = Y(p.k);
  const guides = [], nodes = [];
  const occupied = [checked, point, cursor].filter(Boolean).map(screen)
    .filter(({ x, y }) => inBounds(x, w) && inBounds(y, h))
    .map(({ x, y }) => rect(x - 8, y - 8, 16, 16));

  function badge(x, y, label, cls, below = false) {
    const width = label.length * 7.3 + 16;
    // Подпись не должна закрыть соседнюю точку. Из свободных мест выбираем
    // то, где меньше риск закрыть сам график или деления осей.
    let best;
    outer: for (const dy of below ? [12, -36, -12] : [-36, 12, -12]) {
      for (const dx of [16, -width - 16, -width / 2]) {
        const left = clamp(x + dx, 3, w - width - 3), top = clamp(y + dy, 3, h - 27);
        const area = rect(left, top, width, 24), { right, bottom } = area;
        if (occupied.some(b => overlaps(area, b, 3))) continue;
        const score = 2 * (left < X(0) && right > X(0)) + 2 * (top < Y(0) && bottom > Y(0))
          + touchesCurve(view, p, left, top, right, bottom) + labels.reduce((n, b) => n + overlaps(area, b), 0);
        if (!best || score < best.score) best = { ...area, score };
        if (score === 0) break outer;
      }
    }
    if (!best) return;
    const { left, top } = best;
    occupied.push(best);
    nodes.push(node('rect', { class: 'lp-label ' + cls, x: left, y: top, width, height: 24, rx: 6 }));
    nodes.push(text('lp-coords', left + width / 2, top + 12, label));
  }

  function mark({ x, y }, cls, label, shared) {
    if (!inBounds(x, w) || !inBounds(y, h)) return;
    guides.push(path('lp-guide ' + cls, `M${X(0)} ${y}H${x}V${Y(0)}`));
    nodes.push(node('circle', { class: 'lp-ring ' + cls, cx: x, cy: y, r: 10 }));
    nodes.push(node('circle', { class: 'lp-dot ' + (shared ? 'lp-point' : cls), cx: x, cy: y, r: 5.5 }));
    badge(x, y, label, cls, y > Y(0));
  }

  // Стрелка сдвига отличается от подсветки всей оси даже при одном цвете.
  function shift(x, y) {
    const dx = x - X(0), dy = y - Y(0);
    if (!dx && !dy) return;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const length = Math.min(9, Math.hypot(dx, dy) * 0.6);
    const arrow = path('lp-shift lp-focus', `M0 0h${Math.hypot(dx, dy)}m${-length} -5l${length} 5 ${-length} 5`);
    arrow.setAttribute('transform', `translate(${X(0)} ${Y(0)}) rotate(${angle})`);
    guides.push(arrow);
  }
  if (p.a && lit.has('h')) shift(vx, Y(0));
  if (lit.has('k')) shift(X(0), vy);
  if (checked) mark(screen(checked), 'lp-focus', pair(checked), same(checked, point));
  if (point && !same(point, checked)) mark(screen(point), 'lp-point', pair(point));
  if (p.a && lit.has('symmetry') && inBounds(vx, w)) {
    guides.push(path('lp-guide lp-focus lp-symmetry', `M${vx} 0V${h}`));
    badge(vx, 4, 'x = ' + num(p.h), 'lp-focus', true);
  }
  if (cursor && !same(point, cursor) && !same(checked, cursor)) {
    const { x, y } = screen(cursor);
    if (inBounds(x, w) && inBounds(y, h)) {
      nodes.push(path('lp-cross lp-point', `M${x - 7} ${y}h14M${x} ${y - 7}v14`));
      badge(x, y, pair(cursor), 'lp-point');
    }
  }
  return { guides, nodes, occupied };
}

function hit(view, params, pos, radius) {
  const { x, y } = view.world(pos), r = radius / view.unit;
  if (params.a && Math.hypot(x - params.h, y - params.k) <= r) return 'vertex';
  if (touchesCurve(view, params, pos.x - radius, pos.y - radius, pos.x + radius, pos.y + radius)) return 'curve';
  if (Math.abs(y) <= r) return 'axisX';
  if (Math.abs(x) <= r) return 'axisY';
  return null;
}

export function mountPlot(host, dispatch) {
  const en = document.documentElement.lang === 'en';
  const svg = node('svg', {
    class: 'lesson-plot', role: 'application', tabindex: 0, 'data-i18n-skip': '',
    'aria-description': en
      ? 'Arrow keys move by 1. Hold Shift for tenths. Enter selects. Plus and minus zoom. Home resets the view.'
      : 'Стрелки перемещают курсор на единицу, с Shift — на десятую. Enter выбирает точку. Плюс и минус меняют масштаб. Home возвращает исходный вид.',
  });
  const layer = () => node('g', { 'aria-hidden': 'true' });
  const backdrop = layer(), traces = layer(), labels = layer(), overlay = layer();
  const curve = path('lp-curve', '');
  const example = path('lp-curve lp-example', '');
  const status = document.createElement('span');
  status.className = 'lp-status';
  status.setAttribute('role', 'status');
  status.setAttribute('data-i18n-skip', '');
  svg.append(backdrop, curve, example, traces, labels, overlay);
  host.replaceChildren(svg, status);

  let state, view, lit, gridKey, gridLabels = [], cursor = null, gesture = null;
  const pointers = new Map();
  function paintMarks() {
    const dragging = gesture?.marker && gesture.dragging && cursor;
    const m = marks(view, dragging ? { ...state, point: cursor } : state, lit, dragging ? null : cursor, gridLabels);
    // Если отметка всё же попала на число, убираем только эту подпись до ухода курсора.
    for (const label of gridLabels) {
      const visibility = m.occupied.some(b => overlaps(label, b, 1)) ? 'hidden' : '';
      if (label.node.style.visibility !== visibility) label.node.style.visibility = visibility;
    }
    traces.replaceChildren(...m.guides);
    overlay.replaceChildren(...m.nodes);
  }
  const solved = () => !!state.lastAnswer?.result.correct;
  const targeting = () => !solved() && ['axis', 'vertex'].includes(state.task?.kind);
  const nearMarker = (pos, radius) => state.point && !state.fact?.params
    && offset(view.screen(state.point), pos) <= radius;

  function objectAt(pos, radius) {
    // Во время реплики можно прервать её нажатием на объект. После паузы
    // клик снова ставит черновик ответа, в том числе прямо на кривую.
    if (targeting() && state.player?.status !== 'playing') return null;
    if (nearMarker(pos, radius)) return 'point';
    const obj = hit(view, state.params, pos, radius);
    if (!obj && lit.has('symmetry') && state.params.a && Math.abs(view.X(state.params.h) - pos.x) <= radius) {
      return 'symmetry';
    }
    return obj;
  }

  function render(next) {
    // Условие или ответ могли смениться, пока ученик ещё держит палец на доске.
    if (state && (next.task?.id !== state.task?.id || next.attempts !== state.attempts ||
        next.formula !== state.formula || next.exploring !== state.exploring || !same(next.point, state.point))) {
      cancelGesture();
    }
    state = next;
    svg.classList.toggle('lp-solved', solved());
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const { params, camera, fact } = state;
    view = projection(w, h, camera);
    // Во время ответа видны объекты реплики. Прежнее выделение остаётся
    // в состоянии плеера, но не должно подменять объекты контрпримера.
    lit = new Set(state.highlights);
    const key = [w, h, camera.x, camera.y, camera.zoom, lit.has('axisX'), lit.has('axisY')].join();
    if (key !== gridKey) {
      gridKey = key;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const g = grid(view, lit);
      backdrop.replaceChildren(...g.nodes);
      gridLabels = g.labels;
      labels.replaceChildren(...gridLabels.map(b => b.node));
    }
    const lang = document.documentElement.lang;
    const label = (en ? 'Graph of ' : 'График ') + formula(params, lang);
    svg.setAttribute('aria-label', fact?.params
      ? label + (en ? '. Counterexample ' : '. Контрпример ') + formula(fact.params, lang)
      : label);
    curve.setAttribute('d', parabola(view, params));
    curve.classList.toggle('lp-lit', !fact?.params && (lit.has('curve') || lit.has('formula') || lit.has('a')));
    curve.classList.toggle('lp-muted', Boolean(fact?.params));
    example.setAttribute('d', fact?.params ? parabola(view, fact.params) : '');
    paintMarks();
  }

  function position(e) {
    const rect = svg.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * view.w / rect.width, y: (e.clientY - rect.top) * view.h / rect.height };
  }

  function candidate(pos) {
    const p = view.world(pos), { params, task } = state;
    // У всех узлов одинаковая область попадания. К правильному ответу отдельно не притягиваем.
    const step = !targeting() ? 0.1 : [1, 0.5, 0.1].find(s =>
      task.kind === 'axis' ? Number.isInteger(params.h / s)
        : Number.isInteger(params.h / s) && Number.isInteger(params.k / s)) || 0.1;
    return { x: coord(Math.round(p.x / step) * step), y: task?.kind === 'axis' ? 0 : coord(Math.round(p.y / step) * step) };
  }

  function aim(world, pos, zoom) {
    // Сохраняем координату под указателем при масштабировании и панорамировании.
    zoom = clamp(zoom, 0.5, 5);
    const unit = Math.min(view.w, view.h) / 12 * zoom;
    const x = clamp(world.x - (pos.x - view.w / 2) / unit, -20, 20);
    const y = clamp(world.y + (pos.y - view.h / 2) / unit, -20, 20);
    dispatch({ type: 'camera', camera: { x, y, zoom } });
  }

  function pointerDown(e) {
    if (!view || e.button !== 0 || pointers.size >= 2) return;
    const pos = position(e);
    svg.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, pos);
    cursor = null;
    paintMarks();
    if (pointers.size === 2) {
      const [a, b] = pointers.values();
      gesture = { world: view.world(mid(a, b)), distance: Math.max(1, offset(a, b)), zoom: state.camera.zoom };
    } else {
      const radius = e.pointerType === 'touch' ? 14 : 8;
      gesture = {
        start: pos, world: view.world(pos), radius,
        marker: !solved() && nearMarker(pos, radius),
      };
    }
  }

  function pointerMove(e) {
    if (!view) return;
    const pos = position(e);
    if (!pointers.has(e.pointerId)) {
      if (pointers.size || e.pointerType === 'touch' || e.buttons) return;
      const object = objectAt(pos, 8);
      svg.classList.toggle('lp-over-object', Boolean(object));
      cursor = object || solved() ? null : candidate(pos);
      paintMarks();
      return;
    }
    pointers.set(e.pointerId, pos);
    if (pointers.size === 2) {
      const [a, b] = pointers.values();
      aim(gesture.world, mid(a, b), gesture.zoom * offset(a, b) / gesture.distance);
    } else if (gesture.dragging || offset(gesture.start, pos) > gesture.radius / 2) {
      gesture.dragging = true;
      if (gesture.marker) {
        cursor = candidate(pos);
        paintMarks();
      } else {
        svg.classList.add('lp-panning');
        aim(gesture.world, pos, state.camera.zoom);
      }
    }
  }

  function cancelGesture() {
    for (const id of pointers.keys()) {
      if (svg.hasPointerCapture(id)) svg.releasePointerCapture(id);
    }
    pointers.clear();
    cursor = gesture = null;
    svg.classList.remove('lp-panning', 'lp-over-object');
  }

  function cancelPreview() {
    const redraw = !!cursor;
    cancelGesture();
    if (redraw) paintMarks();
  }

  function pointerEnd(e) {
    if (!pointers.has(e.pointerId)) return;
    if (e.type !== 'pointerup') return cancelPreview();
    pointers.delete(e.pointerId);
    if (pointers.size) {
      const [pos] = pointers.values();
      gesture = { world: view.world(pos), dragging: true };
      return;
    }
    svg.classList.remove('lp-panning', 'lp-over-object');
    const last = gesture;
    gesture = null;
    cursor = null;
    paintMarks();
    if (last.dragging && !last.marker) return;
    const pos = position(e);
    const object = !last.dragging && objectAt(pos, last.radius);
    if (object) dispatch({ type: 'select', object });
    else if (!solved()) dispatch({ type: 'point', point: candidate(pos) });
  }

  function keydown(e) {
    if (!view || e.altKey || e.ctrlKey || e.metaKey) return;
    const { key } = e, { camera, point } = state;
    const center = { x: view.w / 2, y: view.h / 2 };
    const p = cursor || point || { x: coord(camera.x), y: coord(camera.y) };
    if (key.startsWith('Arrow')) {
      const step = e.shiftKey ? 0.1 : 1;
      const dx = (key === 'ArrowRight') - (key === 'ArrowLeft');
      const dy = (key === 'ArrowUp') - (key === 'ArrowDown');
      const next = {
        x: coord(p.x + dx * step, 1000),
        y: state.task?.kind === 'axis' ? 0 : coord(p.y + dy * step, 1000),
      };
      const pos = view.screen(next);
      if (!inBounds(pos.x, view.w) || !inBounds(pos.y, view.h)) aim(next, center, camera.zoom);
      cursor = next;
      paintMarks();
      status.textContent = pair(next);
    } else if (key === 'Enter' || key === ' ') {
      const object = objectAt(view.screen(p), 5);
      if (object) dispatch({ type: 'select', object });
      else if (!solved()) dispatch({ type: 'point', point: state.task?.kind === 'axis' ? { x: p.x, y: 0 } : p });
    } else if (key === 'Home') {
      cursor = null;
      dispatch({ type: 'camera', camera: { x: 0, y: 0, zoom: 1 } });
    } else if (['=', '+', '-'].includes(key)) {
      aim(view.world(center), center, camera.zoom * (key === '-' ? 0.8 : 1.25));
    } else if (key === 'Escape') {
      cancelPreview();
    } else return;
    e.preventDefault();
  }

  svg.addEventListener('keydown', keydown);
  svg.addEventListener('pointerdown', pointerDown);
  svg.addEventListener('pointermove', pointerMove);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) svg.addEventListener(type, pointerEnd);
  svg.addEventListener('pointerleave', () => { if (!pointers.size) cancelPreview(); });
  svg.addEventListener('blur', cancelPreview);
  window.addEventListener('blur', cancelPreview);
  svg.addEventListener('wheel', e => {
    if (!view || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    cursor = null;
    const pos = position(e);
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? view.h : 1);
    aim(view.world(pos), pos, state.camera.zoom * Math.exp(-delta / 300));
  }, { passive: false });
  const observer = new ResizeObserver(() => { if (state) render(state); });
  observer.observe(svg);
  function destroy() {
    window.removeEventListener('blur', cancelPreview);
    cancelGesture();
    observer.disconnect();
    svg.remove();
    status.remove();
  }
  return { render, destroy };
}
