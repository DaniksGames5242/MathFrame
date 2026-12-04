// Run copy-site.js first. Dependencies: puppeteer-core and Chromium, or
// point MFA_BROWSER_PACKAGE_JSON at an existing Puppeteer + @sparticuz/chromium install.
// The Firebase providers are mocked before any script executes; no credentials or real requests.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const at = createRequire(process.env.MFA_BROWSER_PACKAGE_JSON || __filename);
const load = async (x) => (await import(pathToFileURL(at.resolve(x)).href)).default;
const build = path.resolve(__dirname, '../app');
const html = path.join(build, 'board/index.html');

(async () => {
    const source = await fs.readFile(html, 'utf8');
    assert.match(source, /MF_DESKTOP=true/);
    assert.match(source, /href="\/assets\/css\/desk-auth\.css"/);
    assert.match(source, /src="\/assets\/js\/desk-collab\.js"/);
    assert.doesNotMatch(source, /src="\/assets\/js\/(auth|common)\.js"/);
    const allowed = new Map([
        ['/board/', [html, 'text/html']],
        ['/assets/js/desk-provider.js', [path.join(build, 'assets/js/desk-provider.js'), 'text/javascript']],
        ['/assets/js/desk-collab.js', [path.join(build, 'assets/js/desk-collab.js'), 'text/javascript']],
        ['/assets/css/desk-auth.css', [path.join(build, 'assets/css/desk-auth.css'), 'text/css']],
        ['/assets/css/common.css', [path.join(build, 'assets/css/common.css'), 'text/css']],
    ]);
    const srv = http.createServer(async (req, res) => {
        const f = allowed.get(new URL(req.url, 'http://localhost').pathname);
        if (!f) { res.writeHead(204); return res.end(); }
        try { const buffer = await fs.readFile(f[0]); res.writeHead(200, { 'content-type': f[1] }); res.end(buffer); }
        catch (_) { res.writeHead(404); res.end(); }
    });
    await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
    const local = 'http://127.0.0.1:' + srv.address().port;
    const puppeteer = await load('puppeteer-core');
    const chromium = process.env.PUPPETEER_EXECUTABLE_PATH ? null : await load('@sparticuz/chromium');
    const browser = await puppeteer.launch({
        args: chromium ? chromium.args : ['--no-sandbox'],
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || await chromium.executablePath(),
        headless: 'shell'
    });
    const text = (page, selector) => page.$eval(selector, (el) => el.textContent);
    const info = (page) => page.evaluate(() => JSON.parse(sessionStorage.getItem('mock-calls') || '[]'));
    const outcome = (page, kind) => page.evaluate((k) => window.mockFinish(k), kind);
    const title = '#dcTitle';
    const waitMsg = (page, pattern) => page.waitForFunction(
        (pat) => new RegExp(pat).test(document.querySelector('.dc-message')?.textContent || ''), {}, pattern
    );
    async function setup({ mobile = false, reduce = false, signedIn = false, restoreOnLoad = false, noSdk = false } = {}) {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.setViewport(mobile ? { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } :
            { width: 1180, height: 820 });
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }]);
        await page.setRequestInterception(true);
        page.on('request', (request) => request.url().startsWith(local + '/') ? request.continue() : request.abort());
        await page.evaluateOnNewDocument(({ mobile, signedIn, restoreOnLoad, noSdk }) => {
            if (mobile) window.MFAndroid = { save() { throw new Error('test should not save a file'); } };
            if (noSdk) return;
            let pending = null, listener;
            const restored = sessionStorage.getItem('mock-account');
            const account = restored === null ? (signedIn ? { email: 'demo@example.test' } : null) :
                JSON.parse(restored);
            const api = {
                currentUser: account,
                onAuthStateChanged(fn) {
                    listener = fn;
                    if (restored !== null || restoreOnLoad) queueMicrotask(() => listener(api.currentUser));
                    return () => {};
                },
                signInWithEmailAndPassword(...args) { return queue('login', args); },
                createUserWithEmailAndPassword(...args) { return queue('register', args); },
                sendPasswordResetEmail(...args) { return queue('reset', args); },
                signOut() { return queue('logout', []); },
            };
            function queue(action, args) {
                const calls = JSON.parse(sessionStorage.getItem('mock-calls') || '[]');
                sessionStorage.setItem('mock-calls', JSON.stringify([...calls, [action, ...args]]));
                return new Promise((resolve, reject) => { pending = { action, resolve, reject, args }; });
            }
            window.mockRestore = () => listener(api.currentUser);
            window.mockFinish = (kind) => {
                if (!pending) throw new Error('No mocked auth call');
                const { action, args, resolve, reject } = pending; pending = null;
                if (kind !== 'success') { reject({ code: kind, message: 'Untrusted SDK detail' }); return; }
                if (action !== 'reset') {
                    api.currentUser = action === 'logout' ? null : { email: args[0] };
                    sessionStorage.setItem('mock-account', JSON.stringify(api.currentUser));
                    listener(api.currentUser);
                }
                resolve(true);
            };
            window.firebase = { apps: [], initializeApp(config) { this.apps.push(config); }, auth: () => api, firestore: () => ({}) };
        }, { mobile, signedIn, restoreOnLoad, noSdk });
        await page.goto(local + '/board/', { waitUntil: 'load' });
        await page.waitForFunction(() => typeof window.openAuthModal === 'function');
        await page.click('#bdProfile');
        await page.waitForSelector('.dc-modal.dc-open');
        return { page, errors };
    }
    try {
        const { page: desktop, errors } = await setup();
        assert.match(await text(desktop, '#dc-loading'), /Проверяем вход/);
        await desktop.evaluate(() => window.mockRestore());
        await desktop.waitForFunction(() => document.activeElement?.id === 'dcLoginEmail');
        assert.equal(await desktop.$eval('main', (el) => el.inert), true);
        await desktop.focus('#dc-login button[data-provider="apple.com"]');
        await desktop.keyboard.press('Tab');
        assert.equal(await desktop.evaluate(() => document.activeElement.classList.contains('dc-close')), true);
        await desktop.keyboard.down('Shift'); await desktop.keyboard.press('Tab'); await desktop.keyboard.up('Shift');
        assert.equal(await desktop.evaluate(() => document.activeElement.matches('#dc-login button[data-provider="apple.com"]')), true);
        await desktop.evaluate(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
        await desktop.type('#dcLoginEmail', 'demo@example.test');
        await desktop.type('#dcLoginPassword', 'fixture-secret');
        await desktop.click('[data-action=login] button[type=submit]');
        await waitMsg(desktop, 'Для входа нужен интернет');
        assert.equal((await info(desktop)).length, 0, 'offline form must not call Firebase');
        await desktop.evaluate(() => {
            delete navigator.onLine;
            document.getElementById('dcLoginEmail').value = '';
            document.getElementById('dcLoginPassword').value = '';
        });
        await desktop.click('[data-action=login] button[type=submit]');
        await waitMsg(desktop, 'корректную электронную почту');
        assert.equal((await info(desktop)).length, 0, 'invalid form must not call Firebase');
        await desktop.type('#dcLoginEmail', 'demo@example.test');
        await desktop.type('#dcLoginPassword', 'fixture-secret');
        await desktop.click('[data-dc-reveal=dcLoginPassword]');
        assert.equal(await desktop.$eval('#dcLoginPassword', (el) => el.type), 'text');
        await desktop.click('[data-dc-reveal=dcLoginPassword]');
        await desktop.focus('#dcLoginPassword');
        await desktop.keyboard.press('Enter');
        await waitMsg(desktop, 'Выполняется вход');
        await desktop.keyboard.press('Enter');
        assert.deepEqual(await info(desktop), [['login', 'demo@example.test', 'fixture-secret']]);
        assert.equal(await desktop.$eval('form[data-action=login] button[type=submit]', (el) => el.disabled), true);
        await outcome(desktop, 'auth/wrong-password');
        await waitMsg(desktop, 'Проверьте почту и пароль');
        assert.doesNotMatch(await text(desktop, '.dc-message'), /Untrusted SDK detail/);
        await desktop.click('[data-action-link=reset]');
        assert.equal(await text(desktop, title), 'Сброс пароля');
        assert.equal(await desktop.$eval('#dcResetEmail', (el) => el.value), 'demo@example.test');
        await desktop.focus('#dcResetEmail');
        await desktop.keyboard.press('Enter');
        await waitMsg(desktop, 'Отправляется письмо');
        await outcome(desktop, 'auth/user-not-found');
        await waitMsg(desktop, 'Если с этой почтой связан аккаунт');
        await desktop.click('[data-action-link=back]');
        await desktop.focus('#dcTabLogin');
        await desktop.keyboard.press('ArrowRight');
        assert.equal(await desktop.$eval('#dcTabRegister', (el) => el.getAttribute('aria-selected')), 'true');
        await desktop.type('#dcRegEmail', 'new@example.test');
        await desktop.type('#dcRegPassword', 'short');
        await desktop.click('[data-action=register] button[type=submit]');
        await waitMsg(desktop, 'не меньше 6 символов');
        assert.equal((await info(desktop)).length, 2);
        await desktop.keyboard.press('Escape');
        await desktop.waitForFunction(() => document.querySelector('.dc-modal').hidden);
        assert.equal(await desktop.evaluate(() => document.activeElement.id), 'bdProfile');
        assert.equal(await desktop.$eval('main', (el) => el.inert), false);
        await desktop.click('#bdProfile');
        assert.equal(await desktop.$eval('#dcLoginPassword', (el) => el.value), '', 'close clears passwords');
        await desktop.type('#dcLoginPassword', 'fixture-secret');
        await desktop.click('[data-action=login] button[type=submit]');
        await outcome(desktop, 'success');
        await desktop.waitForFunction(() => document.getElementById('bdProfile')?.hasAttribute('data-signed-in') &&
            !document.querySelector('.dc-modal'));
        await desktop.click('#bdProfile');
        assert.equal(await text(desktop, '#dcIdentity'), 'demo@example.test');
        await desktop.click('[data-action=logout] button');
        await waitMsg(desktop, 'Выполняется выход');
        await outcome(desktop, 'auth/network-request-failed');
        await waitMsg(desktop, 'Проверьте интернет');
        assert.equal(await text(desktop, '#dcIdentity'), 'demo@example.test');
        await desktop.click('[data-action=logout] button');
        await outcome(desktop, 'success');
        await desktop.waitForFunction(() => document.getElementById('bdProfile') &&
            !document.getElementById('bdProfile').hasAttribute('data-signed-in') && !document.querySelector('.dc-modal'));
        assert.deepEqual(errors, []);
        await desktop.close();
        console.log('PASS desktop restore, keyboard, validation, deduplication, reset, login, profile and logout');

        const { page: android, errors: mobileErrors } = await setup({ mobile: true, reduce: true, restoreOnLoad: true });
        assert.equal(await android.evaluate(() => window.MF_ANDROID), true);
        assert.equal(await android.$eval('.dc-card', (el) => getComputedStyle(el).transitionDuration), '0s');
        const fit = await android.$eval('.dc-card', (el) => { const r = el.getBoundingClientRect(); return r.width <= innerWidth && r.height <= innerHeight; });
        assert.equal(fit, true);
        await android.click('#dcTabRegister');
        const wraps = await android.$eval('.dc-card', (el) => el.scrollWidth <= el.clientWidth + 1);
        assert.equal(wraps, true);
        await android.type('#dcRegEmail', 'new@example.test');
        await android.type('#dcRegPassword', 'fixture-secret');
        await android.click('[data-action=register] button[type=submit]');
        await waitMsg(android, 'Создаётся аккаунт');
        await outcome(android, 'success');
        await android.waitForFunction(() => document.getElementById('bdProfile')?.hasAttribute('data-signed-in') &&
            !document.querySelector('.dc-modal'));
        await android.click('#bdProfile');
        assert.equal(await text(android, '#dcIdentity'), 'new@example.test');
        assert.deepEqual(mobileErrors, []);
        await android.close();
        console.log('PASS Android-like viewport, bridge flag, reduced motion, layout and registration');

        const { page: offline, errors: offlineErrors } = await setup({ noSdk: true, mobile: true, reduce: true });
        assert.match(await text(offline, '#dc-unavailable'), /недоступен.*Личные доски/);
        await offline.click('.dc-close');
        await offline.waitForFunction(() => document.querySelector('.dc-modal').hidden);
        assert.equal(await offline.$eval('main', (el) => el.inert), false);
        assert.deepEqual(offlineErrors, []);
        await offline.close();
        console.log('PASS missing Firebase retains local-board access with an inline explanation');
    } finally { await browser.close(); await new Promise((ok) => srv.close(ok)); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
