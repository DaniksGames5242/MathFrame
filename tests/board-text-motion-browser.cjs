// CHROMIUM_PATH=/usr/bin/chromium node tests/board-text-motion-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
        page.setDefaultTimeout(12000);
        const errors = [];
        page.on('pageerror', err => { if (err.message !== 'firebase is not defined') errors.push(err.message); });
        await page.addInitScript(() => localStorage.setItem('mf-consent', 'no'));
        await page.route('**/*', route => {
            const url = new URL(route.request().url());
            if (url.host !== 'mathframe.test') return route.abort();
            const file = path.join(__dirname, '..', url.pathname);
            if (!fs.statSync(file, { throwIfNoEntry:false })?.isFile()) return route.fulfill({ status:404 });
            if (url.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
            const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get', `
                window.textMotion = {
                    ready: () => W > 100 && !previewPending,
                    setup() {
                        bcfg.ui = '1.5'; applyUiZ(); view = { x: -40, y: -70, k: 1.5 }; render();
                        return [uiZ, view.k];
                    },
                    draft: () => serializeEd(textEd.ed),
                    all: () => items,
                    events: []
                };
                new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(n => {
                    if (!n.classList?.contains('bd-glyph-motion')) return;
                    textMotion.events.push({
                        kind: n.dataset.kind, glyph: n.textContent,
                        duration: n.getAnimations()[0]?.effect.getTiming().duration,
                        inFrame: !!r.target.closest('.bd-text-frame'),
                        draft: textEd && textMotion.draft().text
                    });
                }))).observe(stage, { childList: true, subtree: true });
                const sharedId = (params.get`);
            return route.fulfill({ contentType:'application/javascript', body });
        });
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(() => window.textMotion?.ready());
        assert.deepEqual(await page.evaluate(() => textMotion.setup()), [1.5, 1.5]);
        const key = page.keyboard;
        const el = selector => page.locator(selector);
        const draft = () => page.evaluate(() => textMotion.draft());
        const all = () => page.evaluate(() => textMotion.all());
        const events = () => page.evaluate(() => textMotion.events.splice(0));
        const canvas = await el('#bdCanvas').boundingBox();
        await el('[data-tool=text]').click();
        const open = async () => {
            await page.mouse.click(canvas.x + 580, canvas.y + 270);
            await el('.bd-text').waitFor();
        };
        const finish = async () => {
            await key.press('Control+Enter');
            await el('.bd-text-frame').waitFor({ state:'detached' });
            assert.equal(await el('.bd-glyph-motion').count(), 0);
            assert.equal(await page.evaluate(() => CSS.highlights.has('bd-typing')), false);
        };
        const checkFormulaButton = async () => {
            await el('.bd-fxbtn svg').waitFor();
            const geometry = await page.evaluate(() => {
                const b = document.querySelector('.bd-fxbtn').getBoundingClientRect();
                const grips = [...document.querySelectorAll('.bd-text-grip')].map(g => g.getBoundingClientRect());
                const xs = grips.map(g => g.left + g.width / 2), ys = grips.map(g => g.top + g.height / 2);
                // The grip centres mark the visible frame, outside the contenteditable box.
                const dx = Math.max(Math.min(...xs) - b.right, b.left - Math.max(...xs));
                const dy = Math.max(Math.min(...ys) - b.bottom, b.top - Math.max(...ys));
                const overlap = grips.some(g => g.left < b.right && g.right > b.left && g.top < b.bottom && g.bottom > b.top);
                return { grips:grips.length, overlap, gap:Math.hypot(Math.max(0,dx),Math.max(0,dy)), outside:Math.max(dx,dy) >= -1 };
            });
            assert.equal(geometry.grips, 8);
            assert.ok(geometry.outside && !geometry.overlap && geometry.gap <= 12 * 1.5, JSON.stringify(geometry));
        };
        const editMiddle = async animated => {
            await events();
            await key.type('ABCD');
            assert.deepEqual(await draft(), { text:'ABCD', fx:[] });
            await key.press('ArrowLeft'); await key.press('ArrowLeft');
            await key.press('Backspace');
            assert.deepEqual(await draft(), { text:'ACD', fx:[] });
            // Read the observer log, not a transient element that can finish before the next browser round trip.
            await page.waitForFunction(() => !document.querySelector('.bd-glyph-motion'), null, { timeout:1500 });
            const log = await events();
            if (animated) {
                assert.ok(log.every(e => e.inFrame && e.duration > 0 && e.duration <= 170), JSON.stringify(log));
                assert.ok(log.some(e => e.kind === 'in' && e.glyph === 'D' && e.draft === 'ABCD'), JSON.stringify(log));
                assert.ok(log.some(e => e.kind === 'out' && e.glyph === 'B' && e.draft === 'ACD'), JSON.stringify(log));
            } else assert.deepEqual(log, []);
            await key.press('Control+z');
            assert.deepEqual(await draft(), { text:'ABCD', fx:[] });
            await key.press('Home'); await key.press('ArrowRight'); await key.press('Delete');
            assert.deepEqual(await draft(), { text:'ACD', fx:[] });
        };

        await open();
        await checkFormulaButton();
        await editMiddle(true);
        await checkFormulaButton();
        await key.press('End');
        await el('.bd-fxbtn').click();
        await el('.bd-chip .mfld:focus').waitFor();
        await key.press('x'); await key.press('Enter');
        await el('.bd-text:focus').waitFor();
        const mixed = await draft();
        assert.equal(mixed.text, 'ACD$x$');
        assert.equal(mixed.fx.length, 1);
        assert.ok(JSON.parse(mixed.fx[0]));
        await finish();
        const [saved] = await all();
        assert.equal(saved.text, mixed.text);
        assert.deepEqual(saved.fx, mixed.fx);
        assert.doesNotMatch(JSON.stringify(saved), /bd-glyph-motion|\u200b/);
        await el('#bdUndo').click();
        assert.deepEqual(await all(), []);
        await el('#bdRedo').click();
        assert.deepEqual(await all(), [saved]);
        await el('#bdUndo').click();

        // The left tool dock takes up the usual button position.
        for (const y of [26,210]) {
            await page.mouse.click(canvas.x+122,canvas.y+y);
            await checkFormulaButton();
            const btn = await el('.bd-fxbtn').boundingBox();
            assert.ok(y===26 ? btn.y>canvas.y+y : btn.y+btn.height<canvas.y+y);
            await finish();
        }
        await page.emulateMedia({ reducedMotion:'reduce' });
        await open();
        await editMiddle(false);
        await finish();
        assert.deepEqual(await events(), []);
        const [plain] = await all();
        assert.equal(plain.text, 'ACD');
        assert.equal(plain.fx, undefined);
        assert.deepEqual(errors, []);
        console.log('Board text motion: formula placement and entry at 150%, glyphs, mid-word deletion, native and board undo, reduced motion passed.');
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
