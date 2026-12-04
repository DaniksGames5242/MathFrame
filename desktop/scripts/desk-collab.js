// The desktop and Android packs use the same local board screen. The web site's
// Provider sign-in uses the system browser and a one-time handoff back to the same Firebase project.
(function () {
    'use strict';
    let auth = null, account = null, ready = false, fault = false;
    let ui, mode = 'login', previousMode = 'login', open = false, busy = false, changingAccount = false;
    let restoreFocus, hideTimer, restoreTimer, background = [];
    let providerAttempt = null;
    const site = 'https://math-frame.vercel.app';
    const credentials = 'Не удалось войти. Проверьте почту и пароль.';
    const errors = {
        'auth/invalid-email': 'Проверьте адрес электронной почты.',
        'auth/user-not-found': credentials,
        'auth/wrong-password': credentials,
        'auth/invalid-credential': credentials,
        'auth/invalid-login-credentials': credentials,
        'auth/email-already-in-use': 'Эта почта уже зарегистрирована. Откройте вкладку «Войти».',
        'auth/weak-password': 'Пароль должен содержать не меньше 6 символов.',
        'auth/network-request-failed': 'Не удалось подключиться. Проверьте интернет и повторите.',
        'auth/too-many-requests': 'Слишком много попыток. Подождите и попробуйте снова.',
    };
    const resetMessage = 'Если с этой почтой связан аккаунт, вы получите письмо для сброса пароля.';
    const offline = 'Для входа нужен интернет. Личные доски по-прежнему доступны.';
    const unavailable = 'Сервис входа недоступен. Проверьте интернет и перезапустите приложение.';
    const motionOff = () => document.documentElement.classList.contains('mf-perf') ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.ensureFirestore = function () {
        return auth && window.firebase && typeof window.firebase.firestore === 'function'
            ? Promise.resolve() : Promise.reject(new Error('Firebase недоступен'));
    };
    window.openAuthModal = function () { show(); };

    try {
        const sdk = window.firebase;
        if (!sdk || typeof sdk.auth !== 'function') throw new Error('SDK unavailable');
        if (!sdk.apps.length) sdk.initializeApp({
            apiKey: 'AIzaSyBaxewKo6Aoi5nTOcjkZfvg0IyKssWR5us',
            authDomain: 'mathframe-ff436.firebaseapp.com',
            projectId: 'mathframe-ff436',
            storageBucket: 'mathframe-ff436.firebasestorage.app',
            messagingSenderId: '470778322895',
            appId: '1:470778322895:web:7180eccc946e907bcbbcba',
        });
        auth = sdk.auth();
        auth.languageCode = 'ru';
        auth.onAuthStateChanged((user) => {
            account = user;
            fault = false;
            ready = true;
            clearTimeout(restoreTimer);
            if (open && !busy && (mode === 'loading' || mode === 'unavailable')) {
                render(user ? 'profile' : 'login', true);
            }
            updateTrigger();
        }, () => {
            fault = true;
            clearTimeout(restoreTimer);
            if (open && !busy) render('unavailable', true);
        });
    } catch (_) { fault = true; }

    function updateTrigger() {
        const el = document.getElementById('bdProfile');
        if (!el) return;
        const label = ready && account ? 'Профиль' : 'Вход в аккаунт';
        el.title = label;
        el.setAttribute('aria-label', label);
        el.setAttribute('aria-haspopup', 'dialog');
        el.setAttribute('aria-controls', 'dcDialog');
        el.setAttribute('aria-expanded', String(open));
        el.toggleAttribute('data-signed-in', Boolean(ready && account));
    }
    function pane(id) { return ui.root.querySelector('#dc-' + id); }
    function announce(text, kind) {
        ui.msg.textContent = text || '';
        ui.msg.dataset.kind = kind || '';
    }
    function initialFocus(ignoreCoarse = false) {
        const coarse = !ignoreCoarse && window.matchMedia('(pointer: coarse)').matches;
        const first = !coarse && pane(mode).querySelector('input[type=email]:not(:disabled)');
        (first || ui.title).focus({ preventScroll: true });
    }
    function render(next, focus = false) {
        mode = next;
        const authTabs = next === 'login' || next === 'register';
        ui.tabs.hidden = !authTabs;
        for (const tab of ui.tabButtons) {
            const selected = tab.dataset.mode === next;
            tab.setAttribute('aria-selected', String(selected));
            tab.tabIndex = selected ? 0 : -1;
        }
        for (const panel of ui.panels) panel.hidden = panel.id !== 'dc-' + next;
        ui.title.textContent = { loading: 'Вход', unavailable: 'Вход', login: 'Вход',
            register: 'Создать аккаунт', reset: 'Сброс пароля', profile: 'Профиль' }[next];
        ui.desc.textContent = next === 'profile'
            ? 'Аккаунт для совместной работы на доске.'
            : 'Общие доски доступны с аккаунтом MathFrame.';
        const panel = pane(next);
        panel.classList.remove('dc-enter');
        if (!motionOff()) { void panel.offsetWidth; panel.classList.add('dc-enter'); }
        if (next === 'profile') ui.identity.textContent =
            (account && (account.email || account.displayName)) || 'Аккаунт MathFrame';
        announce();
        if (focus) initialFocus();
    }
    function show() {
        mount();
        if (open) return;
        clearTimeout(hideTimer);
        open = true;
        restoreFocus = document.activeElement;
        background = Array.from(document.querySelectorAll('body > main, body > header, body > footer'))
            .filter((element) => !element.inert);
        background.forEach((element) => { element.inert = true; });
        document.documentElement.classList.add('dc-modal-open');
        ui.root.hidden = false;
        ui.root.inert = false;
        ui.root.setAttribute('aria-hidden', 'false');
        if (!busy) render(fault || !auth ? 'unavailable' : !ready ? 'loading' : account ? 'profile' : 'login');
        void ui.root.offsetWidth;
        ui.root.classList.add('dc-open');
        initialFocus();
        updateTrigger();
        if (mode === 'loading') {
            clearTimeout(restoreTimer);
            restoreTimer = setTimeout(() => {
                if (open && mode === 'loading' && !ready) render('unavailable', true);
            }, 8000);
        }
    }
    function resetPasswords() {
        ui.root.querySelectorAll('[data-dc-password]').forEach((input) => { input.value = ''; input.type = 'password'; });
        ui.root.querySelectorAll('[data-dc-reveal]').forEach((button) => {
            button.setAttribute('aria-pressed', 'false');
            button.setAttribute('aria-label', 'Показать пароль');
        });
    }
    function close() {
        if (!open || changingAccount) return;
        if (providerAttempt) providerAttempt.abort();
        open = false;
        clearTimeout(restoreTimer);
        resetPasswords();
        background.forEach((element) => { element.inert = false; });
        background = [];
        document.documentElement.classList.remove('dc-modal-open');
        const trigger = restoreFocus && restoreFocus !== document.body && restoreFocus.isConnected
            ? restoreFocus : document.getElementById('bdProfile');
        if (trigger) trigger.focus({ preventScroll: true });
        ui.root.classList.remove('dc-open');
        ui.root.inert = true;
        ui.root.setAttribute('aria-hidden', 'true');
        hideTimer = setTimeout(() => { if (!open) ui.root.hidden = true; }, motionOff() ? 0 : 210);
        updateTrigger();
    }
    function setBusy(button, value, label) {
        busy = value;
        ui.card.setAttribute('aria-busy', String(value));
        for (const control of ui.root.querySelectorAll('button:not(.dc-close), input')) control.disabled = value;
        button.classList.toggle('dc-wait', value);
        if (value) { announce(label, 'progress'); if (open) ui.msg.focus({ preventScroll: true }); }
        else if (open && document.activeElement === ui.msg) button.focus({ preventScroll: true });
    }
    async function perform(form) {
        if (busy || changingAccount || !auth || !ready || fault) return;
        const action = form.dataset.action;
        const email = form.querySelector('input[type=email]');
        const password = form.querySelector('[data-dc-password]');
        const button = form.querySelector('button[type=submit]');
        if (email) {
            email.value = email.value.trim();
            email.removeAttribute('aria-invalid');
            if (!email.checkValidity()) { announce('Введите корректную электронную почту.', 'error'); email.setAttribute('aria-invalid', 'true'); email.focus(); return; }
        }
        if (password) {
            password.removeAttribute('aria-invalid');
            const tooShort = action === 'register' && password.value.length < 6;
            if (!password.value || tooShort) {
                announce(tooShort ? errors['auth/weak-password'] : 'Введите пароль.', 'error');
                password.setAttribute('aria-invalid', 'true'); password.focus(); return;
            }
        }
        if (action !== 'logout' && navigator.onLine === false) { announce(offline, 'error'); return; }
        const label = { login: 'Выполняется вход…', register: 'Создаётся аккаунт…',
            reset: 'Отправляется письмо…', logout: 'Выполняется выход…' }[action];
        const address = email && email.value, secret = password && password.value;
        setBusy(button, true, label);
        try {
            if (action === 'reset') {
                try { await auth.sendPasswordResetEmail(address); }
                catch (err) { if (!err || err.code !== 'auth/user-not-found') throw err; }
                announce(resetMessage, 'success');
            } else {
                if (action === 'logout') await auth.signOut();
                if (action === 'login') await auth.signInWithEmailAndPassword(address, secret);
                if (action === 'register') await auth.createUserWithEmailAndPassword(address, secret);
                changingAccount = true;
                resetPasswords();
                announce(action === 'logout' ? 'Вы вышли. Доска обновляется…' : 'Готово. Доска обновляется…', 'success');
                // Preserve the established board reconnection on account changes.
                setTimeout(() => window.location.reload(), open && !motionOff() ? 180 : 0);
            }
        } catch (error) {
            const fallback = { login: 'Не удалось войти. Попробуйте ещё раз.',
                register: 'Не удалось создать аккаунт. Попробуйте ещё раз.',
                reset: 'Не удалось отправить письмо. Попробуйте ещё раз.',
                logout: 'Не удалось выйти. Попробуйте ещё раз.' }[action];
            announce(errors[error && error.code] || fallback, 'error');
        } finally {
            if (!changingAccount) setBusy(button, false);
        }
    }
    async function performProvider(button) {
        if (busy || changingAccount || !auth || !ready || fault) return;
        if (navigator.onLine === false) { announce(offline, 'error'); return; }
        if (!window.MFBoardProvider) { announce(unavailable, 'error'); return; }
        const attempt = new AbortController();
        providerAttempt = attempt;
        setBusy(button, true, 'Открываем системный браузер…');
        try {
            await window.MFBoardProvider.create().signIn(auth, button.dataset.provider, {
                signal:attempt.signal,
                onOpened:code=>announce('Подтвердите вход в браузере. Код сеанса: '+code+'. Чтобы отменить, закройте это окно.', 'progress'),
                onCommitting:()=>{ changingAccount=true; announce('Завершаем вход в приложение…', 'progress'); }
            });
            changingAccount = true;
            resetPasswords();
            announce('Готово. Доска обновляется…', 'success');
            setTimeout(() => window.location.reload(), open && !motionOff() ? 180 : 0);
        } catch (error) {
            changingAccount = false;
            const byCode = {
                expired: 'Время подтверждения истекло. Начните вход заново.',
                rate: 'Слишком много попыток. Попробуйте позже или войдите по почте.',
                browser: 'Не удалось открыть системный браузер. Проверьте браузер по умолчанию.',
                network: 'Не удалось подключиться. Проверьте интернет и попробуйте ещё раз.'
            };
            if (!attempt.signal.aborted) announce(byCode[error?.code] || 'Вход через этот сервис сейчас недоступен. Попробуйте войти по почте.', 'error');
        } finally {
            providerAttempt = null;
            if (!changingAccount) setBusy(button, false);
        }
    }

    function keydown(event) {
        if (!open) return;
        event.stopPropagation();
        if (event.key === 'Escape') { event.preventDefault(); close(); return; }
        const tab = event.target.closest('[role=tab]');
        if (tab && !busy && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
            event.preventDefault();
            const which = event.key === 'Home' ? 0 : event.key === 'End' ? 1 :
                tab === ui.tabButtons[0] ? 1 : 0;
            const next = ui.tabButtons[which];
            render(next.dataset.mode); next.focus(); return;
        }
        if (event.key !== 'Tab') return;
        const canFocus = Array.from(ui.root.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href]'))
            .filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
        const first = canFocus[0], last = canFocus[canFocus.length - 1];
        const active = document.activeElement;
        if (!canFocus.length || !canFocus.includes(active) || (event.shiftKey ? active === first : active === last)) {
            event.preventDefault();
            (canFocus.length ? (event.shiftKey ? last : first) : ui.title).focus();
        }
    }

    function mount() {
        if (ui) return;
        const root = document.createElement('div');
        root.className = 'dc-modal';
        root.hidden = true;
        root.inert = true;
        root.setAttribute('aria-hidden', 'true');
        const emailField = (id) => '<label class="dc-field" for="' + id + '"><span>Электронная почта</span>' +
            '<input required id="' + id + '" type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="you@mail.ru"></label>';
        const passField = (id, auto) => '<div class="dc-field"><label for="' + id + '">Пароль</label>' +
            '<span class="dc-password"><input data-dc-password required id="' + id + '" type="password" autocomplete="' + auto + '">' +
            '<button type="button" class="dc-eye" data-dc-reveal="' + id + '" aria-label="Показать пароль" aria-pressed="false">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></span></div>';
        const web = '<a class="dc-link" href="' + site + '/board/" target="_blank" rel="noopener noreferrer">Открыть веб-доску</a>';
        root.innerHTML = '<section class="dc-card" id="dcDialog" role="dialog" aria-modal="true" aria-labelledby="dcTitle" aria-describedby="dcDesc">' +
            '<header class="dc-head"><h2 id="dcTitle" tabindex="-1">Вход</h2><button class="dc-close" type="button" aria-label="Закрыть">×</button></header>' +
            '<p class="dc-desc" id="dcDesc"></p>' +
            '<div class="dc-tabs" role="tablist" aria-label="Вход или регистрация">' +
            '<button type="button" role="tab" id="dcTabLogin" aria-controls="dc-login" data-mode="login">Войти</button>' +
            '<button type="button" role="tab" id="dcTabRegister" aria-controls="dc-register" data-mode="register">Регистрация</button></div>' +
            '<p class="dc-message" role="status" tabindex="-1" aria-live="polite" aria-atomic="true"></p>' +
            '<section id="dc-loading" data-pane><p class="dc-note" role="status"><span class="dc-spinner" aria-hidden="true"></span>Проверяем вход…</p></section>' +
            '<section id="dc-unavailable" data-pane><p class="dc-note">' + unavailable +
            ' Личные доски работают без входа.</p>' + web + '</section>' +
            '<section id="dc-login" data-pane role="tabpanel" aria-labelledby="dcTabLogin"><form data-action="login" novalidate>' +
            emailField('dcLoginEmail') + passField('dcLoginPassword', 'current-password') +
            '<button class="dc-primary" type="submit">Войти</button><button type="button" class="dc-link" data-action-link="reset">Забыли пароль?</button></form>' +
            '<div class="dc-providers" aria-label="Другие способы входа"><button type="button" data-provider="google.com">Через Google</button><button type="button" data-provider="apple.com">Через Apple</button></div>' +
            '<p class="dc-note">Для входа через Google или Apple откроется системный браузер. После подтверждения вход продолжится здесь.</p></section>' +
            '<section id="dc-register" data-pane role="tabpanel" aria-labelledby="dcTabRegister"><form data-action="register" novalidate>' +
            emailField('dcRegEmail') + passField('dcRegPassword', 'new-password') +
            '<p class="dc-note">Пароль: не меньше 6 символов.</p><button class="dc-primary" type="submit">Создать аккаунт</button></form>' +
            '<p class="dc-note">Регистрируясь, вы принимаете <a href="' + site + '/terms/" target="_blank" rel="noopener noreferrer">условия использования</a>' +
            ' и <a href="' + site + '/privacy/" target="_blank" rel="noopener noreferrer">политику конфиденциальности</a>.</p></section>' +
            '<section id="dc-reset" data-pane><form data-action="reset" novalidate>' + emailField('dcResetEmail') +
            '<button class="dc-primary" type="submit">Отправить письмо</button><button type="button" class="dc-link" data-action-link="back">Назад ко входу</button></form></section>' +
            '<section id="dc-profile" data-pane><p class="dc-identity" id="dcIdentity"></p><form data-action="logout">' +
            '<button class="dc-primary" type="submit">Выйти из аккаунта</button></form></section></section>';
        document.body.appendChild(root);
        ui = { root, panels: root.querySelectorAll('[data-pane]'), card: root.querySelector('.dc-card'),
            tabs: root.querySelector('.dc-tabs'), title: root.querySelector('#dcTitle'), desc: root.querySelector('#dcDesc'),
            tabButtons: Array.from(root.querySelectorAll('[role=tab]')), msg: root.querySelector('.dc-message'),
            identity: root.querySelector('#dcIdentity') };
        root.addEventListener('keydown', keydown);
        root.addEventListener('input', (event) => {
            event.target.removeAttribute('aria-invalid');
            if (ui.msg.dataset.kind === 'error') announce();
        });
        root.addEventListener('submit', (event) => { event.preventDefault(); perform(event.target); });
        root.addEventListener('click', (event) => {
            if (event.target === root || event.target.closest('.dc-close')) { close(); return; }
            if (busy || changingAccount) return;
            const provider = event.target.closest('[data-provider]');
            if (provider) { performProvider(provider); return; }
            const tab = event.target.closest('[role=tab]');
            if (tab) { render(tab.dataset.mode); return; }
            const control = event.target.closest('[data-action-link], [data-dc-reveal]');
            if (!control) return;
            const link = control.dataset.actionLink;
            if (link === 'reset') {
                previousMode = mode;
                root.querySelector('#dcResetEmail').value = root.querySelector('#dcLoginEmail').value;
                render('reset'); initialFocus(true);
            } else if (link === 'back') {
                root.querySelector('#dcLoginEmail').value = root.querySelector('#dcResetEmail').value;
                render(previousMode); initialFocus(true);
            } else {
                const input = root.querySelector('#' + control.dataset.dcReveal);
                const visible = input.type === 'password';
                input.type = visible ? 'text' : 'password';
                control.setAttribute('aria-pressed', String(visible));
                control.setAttribute('aria-label', visible ? 'Скрыть пароль' : 'Показать пароль');
            }
        });
    }
    function bind() {
        const button = document.getElementById('bdProfile');
        if (!button) return;
        updateTrigger();
        button.addEventListener('click', show);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
    else bind();
})();
