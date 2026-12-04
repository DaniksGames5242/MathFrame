const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/board.js'), 'utf8');
const between = (a, b) => {
    const start = source.indexOf(a), end = source.indexOf(b, start + a.length);
    assert(start >= 0 && end > start);
    return source.slice(start, end);
};
const code = [
    between('    function sharedStatus(', '    // Текущий пользователь'),
    between('    async function joinShared(', '    // Запись своего'),
    between('    function cursorAt(', '    function drawPeers('),
].join('\n');

const tick = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
const doc = (id, fields) => ({ id, data: () => fields });
const snapshot = (docs, { fromCache = false, hasPendingWrites = false, count = 1 } = {}) =>
    ({ docs, metadata: { fromCache, hasPendingWrites }, docChanges: () => new Array(count) });

async function client() {
    const handlers = {}, calls = { batches: [], render: 0, now: 0 }, listeners = new Set();
    const bd = { owner: 'owner', name: 'test board' };
    const online = { onLine: true };
    const ref = {
        get: async () => ({ exists: true, data: () => bd }),
        onSnapshot: (opts, cb, err) => { handlers.board = cb; handlers.boardError = err; },
        collection: (key) => ({
            doc: (id) => id,
            onSnapshot: (opts, cb, err) => {
                handlers[key] = typeof opts === 'function' ? opts : cb; handlers[key + 'Error'] = err;
            },
        }),
    };
    const db = {
        collection: () => ({ doc: () => ref }),
        batch: () => {
            const ids = [];
            return { delete: (id) => ids.push(id), commit: () => new Promise((resolve, reject) => {
                calls.batches.push({ ids, resolve, reject });
            }) };
        },
    };
    const c = {
        console: { error() {} }, Date, performance: { now: () => calls.now },
        navigator: online, window: {
            addEventListener(name) { listeners.add(name); },
            removeEventListener(name) { listeners.delete(name); },
        }, setInterval() {},
        waitUser: async () => ({ db, user: { uid: 'owner' } }), adminOf: async () => false,
        myName: () => 'test', rid: () => 'peer', PEER_COLORS: ['#000'],
        boardEl: { classList: { add() {} } }, modeUi() {}, leadUi() {}, pageBar() {},
        bcfg: { drafts: true }, peerLaser: new Map(), updatePeople() {},
        syncHistory() {}, setTitle() {}, lsGet: () => [], lsSet() {}, RECENT: 'recent',
        setStatus: (kind, label) => { calls.status = { kind, label }; },
        cacheShared() {}, restoreContentView() {}, sortItems() {},
        render: () => calls.render++, renderFast() {},
        clearSharedPreview: () => { c.items = []; c.previewPending = true; },
        syncError() {}, writePeer() {}, fresh: p => Date.now() - p.t < 30000,
        shared: null, items: [{ id: 'preview' }], curPage: 'p1', pages: [{ id: 'p1' }],
        previewPending: true, drag: null, textEd: null, sel: [], undo: [], redo: [],
    };
    vm.createContext(c);
    vm.runInContext(code, c);
    await c.joinShared('room', db);
    return { c, handlers, calls, online, listeners, bd };
}

(async () => {
    const a = await client(), b = await client();
    const boardUpdate = (x, metadata = {}) => x.handlers.board({ data: () => x.bd, metadata });
    for (const x of [a, b]) {
        x.handlers.items(snapshot([], { fromCache: true, count: 0 }));
        assert.equal(x.c.items[0].id, 'preview', 'the initial empty SDK cache must not erase the saved preview');
        x.handlers.items(snapshot([doc('stroke', { x: 1 })], { count: 0 }));
        assert.equal(x.c.items[0].id, 'stroke', 'the first server snapshot replaces the preview even if its diff is empty');
        assert.equal(x.calls.status.kind, 'wait', 'an items snapshot alone does not confirm the connection');
        boardUpdate(x);
        assert.equal(x.calls.status.kind, 'ok');
    }
    b.online.onLine = false;
    b.handlers.items(snapshot([doc('stroke', { x: 1 })], { fromCache: true, count: 0 }));
    assert.equal(b.calls.status.kind, 'wait');
    a.handlers.items(snapshot([doc('stroke', { x: 2 }), doc('new', { x: 3 })]));
    assert.equal(a.c.items.length, 2);
    assert.equal(b.c.items[0].x, 1);
    b.online.onLine = true;
    b.handlers.items(snapshot([doc('new', { x: 3 })]));
    assert.equal(b.c.items.length, 1, 'an updated server snapshot applies addition and deletion after reconnect');
    assert.equal(b.c.items[0].id, 'new');
    const rendered = b.calls.render;
    b.handlers.items(snapshot([doc('new', { x: 3 })], { count: 0 }));
    assert.equal(b.calls.render, rendered, 'metadata-only snapshots do not redraw the board');

    a.c.writeItems(Array.from({ length: 1001 }, (_, i) => i), (batch, ref, id) => batch.delete(ref.doc(id)));
    assert.deepEqual(a.calls.batches.map(x => x.ids.length), [400, 400, 201]);
    assert.equal(a.calls.status.kind, 'wait');
    assert(a.listeners.has('beforeunload'));
    a.calls.batches.forEach(x => x.resolve());
    await tick();
    assert.equal(a.calls.status.kind, 'ok');
    assert(!a.listeners.has('beforeunload'));
    a.c.writeItems([1], (batch, ref, id) => batch.delete(ref.doc(id)));
    a.calls.batches.at(-1).reject({ code: 'permission-denied' });
    await tick();
    assert.equal(a.calls.status.kind, 'error');
    a.handlers.items(snapshot([doc('stroke', { x: 2 })], { count: 0 }));
    assert.equal(a.calls.status.kind, 'error', 'a snapshot acknowledgement must not conceal a rejected write');

    const peer = (x, pg = 'p1') => ({ x, y: 0, pg, t: Date.now() });
    const m = b.c.shared.cursorMotion;
    const peerEvent = (type, value) => b.handlers.peers({ docChanges: () => [{ type, doc: doc('p', value) }] });
    peerEvent('added', peer(0));
    peerEvent('modified', peer(120));
    assert.equal(b.c.cursorAt(m.get('p'), 60).x, 60);
    b.calls.now = 60;
    peerEvent('modified', peer(180));
    assert.equal(b.c.cursorAt(m.get('p'), 60).x, 60, 'retargeting a running cursor animation does not jump');
    assert.equal(b.c.cursorAt(m.get('p'), 180).x, 180);
    peerEvent('modified', peer(180, 'p2'));
    assert(!m.has('p'), 'switching pages does not animate from the old page');
    peerEvent('modified', peer(240, 'p2'));
    assert(m.has('p'));
    peerEvent('removed');
    assert(!m.has('p'), 'leaving clears animation state');
    console.log('Board collaboration: shared snapshot state, reconnect, batching, status, and cursor interpolation passed.');
})().catch(err => { console.error(err); process.exitCode = 1; });
