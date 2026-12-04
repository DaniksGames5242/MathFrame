import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Product pages are replayed from this checkout; analytics and auth never reach the network.
// To use an existing test toolchain, pass MFA_BROWSER_HOME=/path/to/npm/project.
const resolve = process.env.MFA_BROWSER_HOME
    ? createRequire(path.join(process.env.MFA_BROWSER_HOME, 'package.json')).resolve
    : createRequire(import.meta.url).resolve;
const { default: chromium } = await import(pathToFileURL(resolve('@sparticuz/chromium')));
const { default: puppeteer } = await import(pathToFileURL(resolve('puppeteer-core')));
const fixtures = process.env.MFA_CDN_FIXTURES;
const repo = fileURLToPath(new URL('../..', import.meta.url));
const origin = 'http://mathframe-ux.test';
const files = { '/': '/pages/home.html', '/spravochnik/': '/pages/spravochnik.html' };
const mime = { html: 'text/html; charset=utf-8', js: 'application/javascript', mjs: 'application/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp' };
const browser = await puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: 'shell' });
const profiles = [[1366, 900], [390, 844], [320, 640]]
    .filter(([width]) => !process.env.MFA_VIEWPORT_WIDTH || Number(process.env.MFA_VIEWPORT_WIDTH) === width);
assert.ok(profiles.length, 'Unknown MFA_VIEWPORT_WIDTH');
const cta = '.hero-actions .btn-primary';
const banner = '#mf-consent';
const nav = '#app-nav';
const trigger = '#nav-toggle';

try {
    for (const [width, height] of profiles) {
        const mobile = width <= 768;
        const context = await browser.createBrowserContext();
        const page = await context.newPage();
        const out = { width, height, analyticsRequests: 0 };
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.setViewport({ width, height, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
        await page.setRequestInterception(true);
        page.on('request', async r => {
            const url = new URL(r.url());
            if (url.protocol === 'data:' || url.protocol === 'blob:') return r.continue();
            if (url.hostname === 'mc.yandex.ru') {
                out.analyticsRequests++;
                return r.respond({ status: 200, contentType: 'application/javascript', body: '/* analytics blocked by test */' });
            }
            if (url.origin !== origin || r.method() !== 'GET') {
                if (fixtures && url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
                    const fixture = createHash('sha256').update(r.url()).digest('hex');
                    try {
                        return r.respond({ status: 200, contentType: 'application/javascript', body: await readFile(path.join(fixtures, fixture)) });
                    } catch { /* No network fallback. */ }
                }
                return r.abort();
            }
            if (url.pathname === '/api/config' || url.pathname === '/api/config/') {
                return r.respond({ status: 200, contentType: 'application/json', body: '{}' });
            }
            if (!fixtures && url.pathname === '/assets/js/auth.js') {
                return r.respond({ status: 200, contentType: 'application/javascript', body: '/* Auth is disabled in this offline fixture. */' });
            }
            const asset = files[url.pathname] || url.pathname;
            try {
                let body = await readFile(path.join(repo, asset));
                if (asset === '/assets/js/analytics.js') body = Buffer.concat([body, Buffer.from('\n;window.__mfaAnalyticsFixtureLoaded = true;')]);
                return r.respond({ status: 200, contentType: mime[path.extname(asset).slice(1)] || 'application/octet-stream', body });
            } catch {
                return r.respond({ status: 404, contentType: 'text/plain', body: 'Fixture has no such asset' });
            }
        });
        const open = () => page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
        const act = method => page.keyboard.press(method);
        const focusIs = s => page.$eval(s, e => document.activeElement === e);
        const choose = async value => {
            const selector = banner + ' [data-v="' + value + '"]';
            if (mobile) await page.tap(selector);
            else await page.click(selector);
            await page.waitForFunction(() => !document.querySelector('#mf-consent'));
        };
        await open();
        await page.waitForSelector(banner);
        await page.waitForSelector(cta, { visible: true });
        out.geometry = await page.$eval(cta, e => {
            const r = e.getBoundingClientRect(), b = document.querySelector('#mf-consent').getBoundingClientRect();
            const topHit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return {
                primaryHit: e.contains(topHit), fullyOnScreen: r.top >= 0 && r.bottom <= innerHeight,
                ctaTop: Math.round(r.top), ctaBottom: Math.round(r.bottom),
                noticeTop: Math.round(b.top), intersects: b.top < r.bottom && b.bottom > r.top && b.left < r.right && b.right > r.left,
            };
        });
        assert(out.geometry.primaryHit && out.geometry.fullyOnScreen && !out.geometry.intersects, JSON.stringify(out));
        assert.equal(out.analyticsRequests, 0, 'Pending opinion must not load analytics');
        if (mobile) {
            assert.equal(await page.$eval(nav, e => e.inert), true);
            await page.focus('#app-header .logo-container');
            for (let i = 0; i < 10; i++) {
                await act('Tab');
                assert(!(await page.$eval(nav, e => e.contains(document.activeElement))), 'Closed link received Tab');
                if (await focusIs(trigger)) break;
            }
            assert(await focusIs(trigger), 'Tab reaches menu trigger');
            await act('Enter');
            assert.equal(await page.$eval(trigger, e => e.getAttribute('aria-expanded')), 'true');
            await act('Tab');
            assert(await focusIs(nav + ' a:first-child'), 'Open menu first link follows disclosure');
            await act('Tab');
            assert(await focusIs(nav + ' a:nth-child(2)'), 'Tab advances through open links');
            await act('Escape');
            assert(await focusIs(trigger), 'Escape returns focus to trigger');
            assert.equal(await page.$eval(nav, e => e.inert), true);
            assert.equal(await page.$eval(trigger, e => e.getAttribute('aria-expanded')), 'false');
            await page.keyboard.down('Shift');
            try { await act('Tab'); }
            finally { await page.keyboard.up('Shift'); }
            assert(!(await page.$eval(nav, e => e.contains(document.activeElement))), 'Closed link received Shift+Tab');
            await page.tap(trigger);
            assert.equal(await page.$eval(nav, e => e.inert), false, 'Tap opens menu');
            await page.tap(trigger);
            assert.equal(await page.$eval(nav, e => e.inert), true, 'Second tap closes');
        } else {
            assert.equal(await page.$eval(nav, e => e.inert), false);
            await page.focus('#app-header .logo-container');
            await act('Tab');
            assert(await focusIs(nav + ' a:first-child'), 'Desktop links follow logo');
            await act('Escape');
            assert(await focusIs(nav + ' a:first-child'), 'Escape does not affect desktop menu');
            await page.setViewport({ width: 390, height: 844 });
            await page.waitForFunction(() => document.querySelector('#app-nav').inert);
            assert(await focusIs(trigger), 'Viewport change restores focus from hidden link');
            await page.setViewport({ width, height });
            await page.waitForFunction(() => !document.querySelector('#app-nav').inert);
        }

        // Real activation (not a synthetic .click()), before a decision has been made.
        if (mobile) await page.tap(cta);
        else await page.click(cta);
        await page.waitForFunction(() => location.pathname === '/spravochnik/');
        assert.equal(await page.evaluate(() => localStorage.getItem('mf-consent')), null);
        await page.goBack({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector(banner);
        assert.equal(out.analyticsRequests, 0);
        await choose('no');
        assert.equal(await page.evaluate(() => localStorage.getItem('mf-consent')), 'no');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.__mfaAnalyticsFixtureLoaded === true);
        assert.equal(await page.$(banner), null, 'Decline survives reload');
        assert.equal(out.analyticsRequests, 0, 'Decline must not load analytics');

        await page.evaluate(() => localStorage.removeItem('mf-consent'));
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector(banner);
        await choose('yes');
        await page.waitForFunction(() => window.__mfMetrika === true);
        assert.equal(await page.evaluate(() => localStorage.getItem('mf-consent')), 'yes');
        assert.equal(out.analyticsRequests, 1, 'Analytics starts once after acceptance');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.__mfMetrika === true);
        assert.equal(await page.$(banner), null, 'Acceptance survives reload');
        assert.equal(errors.length, 0, errors.join('\n'));
        console.log(JSON.stringify({ ...out, passed: true }));
        await context.close();
    }
} finally {
    await browser.close();
}
