// Run from the repository root with CHROMIUM_PATH set to system Chromium.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const text = 'Постройте треугольник ABC, в котором угол A прямой. Найдите BC.';
const points = { A: [0, 0], B: [3, 0], C: [0, 4] };
const segments = [['A', 'B'], ['B', 'C'], ['C', 'A']];

// Exercise authentication and the real handler with a mock geometry provider.
async function checkApi() {
    let output, prompt;
    const chat = { _internal: {
        bearerToken: req => req.token, identify: async () => ({ uid: 'user', role: 'user' }),
        loadAiSettings: async () => ({}), checkRateLimitShared: async () => ({ ok: true }),
        getConfig: () => ({ providerId: 'ngrok', keys: ['test'], provider: { kind: 'openai', base: '/' } }),
    }};
    const modules = { './chat': chat, './_classify': { classify: async () => ({ kind: 'geometry' }) },
        './_ai': { TASK_MODELS: { geometry: () => 'geometry' }, freeModel: () => null } };
    const env = {
        module: {}, require: name => modules[name], AbortSignal, process: { env: {} },
        fetch: async (url, opts) => {
            const payload = JSON.parse(opts.body);
            assert.equal(payload.model, 'geometry');
            prompt = payload.messages[0].content;
            return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(output) } }] }) };
        },
    };
    vm.runInNewContext(fs.readFileSync('api/ai-task.js', 'utf8'), env);
    const post = async token => {
        const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(data) { this.data = data; } };
        await env.module.exports({ method: 'POST', token, body: { task: 'sketch', text } }, res);
        return res;
    };
    assert.equal((await post(null)).code, 401);
    output = { points, segments: [['A', 'X']] };
    assert.equal((await post('test')).code, 502);
    output = { points, segments, steps: ['forbidden'], answer: '5' };
    const result = await post('test');
    assert.equal(result.code, 200);
    assert.match(prompt, /Не решай задачу/);
    const payload = JSON.parse(JSON.stringify(result.data));
    assert.deepEqual(payload, { sketch: { points, segments, circles: [], dashed: [] } });
    return payload;
}

(async () => {
    const payload = await checkApi();
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport: { width: 1100, height: 830 } });
        const errors = [], requests = [];
        page.on('pageerror', err => errors.push(err.message));
        await page.route('**/*', route => {
            const url = new URL(route.request().url());
            if (url.hostname !== 'mathframe.test') return route.abort();
            if (url.pathname === '/api/ai-task') {
                const body = route.request().postDataJSON();
                requests.push(body);
                return route.fulfill({ json: body.task === 'ocr' ? { text } : payload });
            }
            const file = path.join(process.cwd(), url.pathname);
            if (url.pathname === '/assets/js/board.js') {
                const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get', `
                    window.boardSketch = {
                        ready: () => W > 100 && localId,
                        select: (obj) => {
                            const pos = toWorld(360, 140);
                            if (obj.t === 'img') obj.src = document.createElement('canvas').toDataURL();
                            items = [{...pos, ...obj, id:'problem', z:1, c:'ink'}];
                            selectMade(items);
                        },
                        buttons: () => solveBtns,
                        objects: () => items,
                        undo: doUndo,
                        visibleFor: flags => {
                            const old = shared;
                            shared = flags;
                            drawSolveBtns();
                            shared = old;
                            return solveBtns.map(b => b.action);
                        },
                    };
                    const sharedId = (params.get`);
                return route.fulfill({ contentType: 'application/javascript', body });
            }
            return fs.existsSync(file) && fs.statSync(file).isFile() ? route.fulfill({ path: file }) : route.abort();
        });
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(() => window.boardSketch?.ready());
        const stage = await page.locator('#bdStage').boundingBox();
        for (const obj of [{ t: 'text', s: 14, w: 0, text }, { t: 'img', w: 180, h: 90 }]) {
            await page.evaluate(o => window.boardSketch.select(o), obj);
            await page.waitForFunction(() => window.boardSketch.buttons().length === 3);
            const button = await page.evaluate(() => window.boardSketch.buttons().find(b => b.action === 'sketch'));
            await page.mouse.click(stage.x + button.x + button.w/2, stage.y + button.y + button.h/2);
            await page.waitForFunction(() => window.boardSketch.objects().length > 1, null, { timeout: 5000 });
            const items = await page.evaluate(() => window.boardSketch.objects().slice(1));
            assert.equal(items.filter(o => o.t === 'line').length, 3);
            assert.deepEqual(items.filter(o => o.t === 'text').map(o => o.text), ['A', 'B', 'C']);
            for (const label of items.filter(o => o.t === 'text')) {
                assert.equal(label.dep.k, 'caption');
                assert.ok(items.some(o => o.id === label.dep.r[0] && o.t === 'point'));
            }
            await page.evaluate(() => window.boardSketch.undo());
            assert.equal(await page.evaluate(() => window.boardSketch.objects().length), 1);
        }
        assert.deepEqual(requests.map(r => r.task), ['sketch', 'ocr', 'sketch']);
        assert.equal(requests[1].mode, 'geometry');
        assert.equal(requests[2].text, text);
        await page.evaluate(() => window.boardSketch.select({ t: 'text', s: 14, w: 0, text: 'Условие' }));
        const visible = flags => page.evaluate(f => window.boardSketch.visibleFor(f), flags);
        assert.deepEqual(await visible({ noSolve: true }), ['sketch']);
        assert.deepEqual(await visible({ noSketch: true }), ['solve', 'similar']);
        assert.deepEqual(await visible({ mode: 'view' }), []);
        assert.deepEqual(await visible({ owner: true, noSketch: true, noSolve: true }), ['solve', 'similar', 'sketch']);
        assert.deepEqual(errors.filter(e => e !== 'firebase is not defined'), []);
        console.log('Board sketches passed for text, photo, permissions, attached captions, and undo');
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
