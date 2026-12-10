# Google и Apple: вход в приложение «MathFrame — Доска»

Кнопки в приложении запускают OAuth в системном браузере. Google/Apple не открываются внутри Electron или Android WebView. Обе версии приложения получают собственный сеанс Firebase того же проекта; почта, регистрация, сброс и выход остаются прежними.

## Что происходит

1. Приложение генерирует секрет-проверку 256 бит; на сервер посылает только SHA-256. Сервер создаёт пяти­минутную связку. Состояние, короткий код и отдельное браузерное доказательство привязаны к выбранному провайдеру.
2. Системный браузер открывает точный путь `https://math-frame.vercel.app/board-sign-in/`. Во фрагменте передаются идентификатор и одноразовое браузерное доказательство; страница удаляет его синхронно **до** подключения Firebase SDK. Это доказательство само не позволяет забрать сеанс. Код на странице должен совпадать с кодом в приложении. Только по явному нажатию открывается OAuth; браузерная аутентификация изолирована и без постоянного хранения.
3. Firebase ID token передаётся серверу только в HTTPS POST. Сервер проверяет RS256, доверенные ключи Firebase, issuer/audience проекта, провайдер и свежий `auth_time`. В Firestore сохраняются UID и `auth_time`, не токен.
4. Только приложение с исходной проверкой может забрать сеанс. Перед выдачей сервер с отдельным scope Identity Toolkit проверяет UID, disabled и `validSince` в том же проекте. Firestore `currentDocument.updateTime` обеспечивает одноразовое получение. Краткоживущий custom token отдаётся только в POST-ответе, а Firebase SDK приложения создаёт локальный сеанс. Никаких ID/refresh/OAuth/custom токенов или секрета приложения в URL, журналах или данных связки.
5. По истечении срока, отмене или закрытию процесса следует начать заново. Не осуществляется автоматическая привязка почтового и стороннего провайдера: конфликт обрабатывается правилами Firebase.

## Чек-лист владельца до включения

- **Не включать автоматически.** По умолчанию endpoint отвечает unavailable, а вход по почте остаётся доступным. После проверок ниже задать `BOARD_PROVIDER_AUTH_ENABLED=1` для согласованного развертывания. Не вставлять ключи в исходники, тесты, клиент, настройки Android или переписку.
- Проверить в Firebase Authentication именно проекта `mathframe-ff436`: включены Google и Apple; единственный используемый web-origin `math-frame.vercel.app` разрешён в Firebase Authorized domains. У Apple нужны корректные Service ID, Team ID, Key ID и закрытый ключ в настройках сервиса; в Apple/Google оставить только существующие разрешённые Firebase callback/домены. **Не разрешать локальные origins для Firebase OAuth**, не добавлять wildcard, не разрешать previews. Если Google/Apple уже настроены для сайта, подтвердить каждый с отдельным тестовым аккаунтом.
- Для серверной среды существующий `FIREBASE_SERVICE_ACCOUNT` того же проекта должен поддерживать серверный Firestore CRUD, подпись Firebase custom token и минимальное право `firebaseauth.users.get` для управляемого lookup. Чужой проект, отсутствующий/неработающий доверенный ключ или сбой Identity Toolkit блокируют выдачу сеанса. Реальное наличие/права не подтверждались и не изменялись.
- Развернуть Firestore rules и проверить server-only `boardSignIn` и `boardSignInRate` (клиентский доступ полностью запрещён). В консоли создать **две Firestore TTL-политики** на поля timestamp `expiresAt` для обеих collection groups, дождаться активности. Приложение блокирует просроченные записи сразу; TTL отвечает за последующее удаление. У TTL есть отдельные требования по биллингу/операциям — решение принимает владелец. При публичном выпуске добавить платформенный лимит/WAF на `/api/board-auth/` в дополнение к встроенным квотам, следить за ошибками/нагрузкой без логирования тела.
- Проверить на деплое заголовки `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, запрет встраивания и noindex на handoff-странице. Android делает только точные HTTPS POST/OPTIONS к API через CORS с `https://appassets.androidplatform.net`. Electron делает точный same-origin POST через ограниченный `mf://board/` proxy. Другие origins, app-assets-поддомены, сторонние handler пути, wildcard и `null` не разрешать.
- Перед выпуском: на Windows/Linux/Android войти Google и Apple последовательностью «в браузер → сверить код → подтвердить → вернуться» с тестовыми аккаунтами; подтвердить UID, совместную доску и восстановление после перезапуска; проверить отказ/закрытие/истечение срока, уже открытый браузерный аккаунт и регистрацию/сброс по почте. Если на любом целевом устройстве не передаётся сеанс, оставить флаг выключенным, а не публиковать работающие только внешне кнопки.

## Локальные проверки (без провайдеров, живых аккаунтов и Firebase)

```bash
node --test tests/board-provider-auth.cjs
node tools/check-vercel.mjs
MFA_BROWSER_PACKAGE_JSON=/path/to/npm/package.json node tests/board-sign-in-browser.cjs
node desktop/scripts/copy-site.js
MFA_BROWSER_PACKAGE_JSON=/path/to/npm/package.json node desktop/tests/desk-auth-browser.cjs
```

Реальные провайдеры, IAM/TTL и нативные сеансы Windows/Linux/Android этими фикстурами не подтверждены. Приложение использует Firebase JS в упаковке; сайтовые попапы выполняются только во внешнем браузере. Тесты проверяют этот контракт, а не публикуют APK/EXE/AppImage.

Справка: [OAuth для нативных приложений, RFC 8252](https://www.rfc-editor.org/rfc/rfc8252.html), [Firebase Google](https://firebase.google.com/docs/auth/web/google-signin), [Firebase Apple](https://firebase.google.com/docs/auth/web/apple), [Firebase ID token](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [управляемый Identity Toolkit lookup](https://docs.cloud.google.com/identity-platform/docs/reference/rest/v1/projects.accounts/lookup), [Firestore TTL](https://firebase.google.com/docs/firestore/ttl), [безопасность Electron](https://www.electronjs.org/docs/latest/tutorial/security/), [Android ACTION_VIEW](https://developer.android.com/guide/components/intents-common).
