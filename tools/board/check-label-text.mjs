// Run with node tools/board/check-label-text.mjs from the repository.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const board = readFileSync(new URL('../../assets/js/board.js', import.meta.url), 'utf8');
function source(name) {
    const start = board.indexOf('    function ' + name + '(');
    assert.ok(start >= 0, 'Cannot find ' + name);
    const end = board.indexOf('\n    }\n', start);
    assert.ok(end >= 0, 'Cannot find end of ' + name);
    return board.slice(start, end + '\n    }'.length);
}

const items = [
    { id: 'near', t: 'point', x: 10, y: 10, w: 2, label: 'A' },
    { id: 'far', t: 'point', x: 530, y: 20, w: 2, label: 'A' },
    { id: 'other', t: 'point', x: 20, y: 20, w: 2, label: 'B', pg: 'p2' },
    { id: 'hidden', t: 'point', x: 40, y: 20, w: 2, label: 'B', hid: true },
];
const env = {
    items,
    inView: (it) => !it.hid && (it.pg || 'p1') === 'p1',
    SHAPES: [{id: 'prect', v: [0,1,1,1,1,0,0,0]}, {id:'inscr'}, {id:'circ'}],
    R2: n => n, styleFor: () => ({}),
    view: { k: 1 },
    ctx: { save() {}, restore() {}, measureText: () => ({ width: 12 }) },
    textFont: (size) => size + 'px serif',
    ZW: '\u200b',
};
const api = runInNewContext([
    'incircle', 'polygonItems', 'buildShapeItems', 'pointLabelHit', 'serializeEd',
].map(source).join('\n') + '\n({buildShapeItems,pointLabelHit,serializeEd})', env);
for (const id of ['prect','inscr','circ']) {
    const made = api.buildShapeItems(id, 0, 0, 60, 60, {w: 3,c:'ink'});
    assert.equal(made.filter(it => it.t === 'point').length, id === 'circ' ? 1 : 4);
    assert.ok(made.every(it => !it.lb && !it.label));
}
assert.equal(api.pointLabelHit(22, 0).id, 'near');
assert.equal(api.pointLabelHit(22, 30), null);

const text = (data) => ({ nodeType: 3, data });
const tree = { t: 'row', k: [{ t: 'ch', v: 'x' }] };
const math = {
    classList: { contains: (name) => name === 'bd-chip' },
    __initialTree: JSON.stringify(tree),
    __initialLatex: '\\mathsf{x}',
    __f: { getTree: () => tree, isEmpty: () => false, latex: () => 'x' },
};
const raw = {
    classList: { contains: (name) => name === 'bd-chip' },
    __latex: '\\frac{1}{3}',
};
const result = api.serializeEd({
    childNodes: [text('При $y'), text('=1$ '), math, text('\u200b'), raw, { nodeName: 'BR' }, text('текст')],
});
assert.equal(result.text, 'При $y=1$ $\\mathsf{x}$$\\frac{1}{3}$\nтекст');
assert.deepEqual([...result.fx], ['', JSON.stringify(tree), '']);
math.__f.getTree = () => ({ t: 'row', k: [] });
assert.equal(api.serializeEd({ childNodes: [math] }).text, '$x$');

const closeSource = source('closeText');
function close({ current, existing, edited }) {
    const operations = [];
    const editor = { remove() {} };
    runInNewContext(closeSource + '\ncloseText()', {
        textEd: { ed: editor, frame: editor, wx: 0, wy: 0, s: 12, col: 'ink', existing },
        shared: null, hideFxKb() {}, serializeEd: () => ({ text: edited, fx: [] }),
        hasMath: () => false, byId: () => current, clone: structuredClone,
        commit: (op) => operations.push(op), render() {},
    });
    return operations;
}
const existing = { id: 'T', text: 'original', x: 5, c: 'ink' };
const current = { ...existing, x: 18, c: 'red', text: 'other editor' };
assert.equal(close({ existing, current, edited: 'original' }).length, 0);
assert.equal(close({ existing, current: null, edited: 'mine' }).length, 0);
const [[before, after]] = close({ existing, current, edited: 'mine' })[0].mod;
assert.deepEqual(JSON.parse(JSON.stringify(before)), current);
assert.deepEqual(JSON.parse(JSON.stringify(after)), { ...current, text: 'mine' });
console.log('Board checks passed: unlabelled figures, legacy label hit, mixed formulas and edit conflicts.');
