'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const RELEASE = 'https://github.com/DaniksGames5242/MathFrame/releases/download';
const FEED = RELEASE + '/desktop-latest/board-updates.json';
const APP = 'ru.mathframe.board';
const MAX_MANIFEST = 64 * 1024;
const MAX_BINARY = 512 * 1024 * 1024;
const FILES = Object.freeze({
  'linux-appimage': 'MathFrame-Board-linux.AppImage',
  'linux-deb': 'MathFrame-Board-linux.deb',
  'windows-nsis': 'MathFrame-Board-windows-setup.exe',
  'windows-portable': 'MathFrame-Board-windows-portable.exe',
  android: 'MathFrame-Board-android.apk',
});
const RELEASE_ASSET_HOSTS = new Set([
  'github.com', 'release-assets.githubusercontent.com', 'objects.githubusercontent.com',
]);

function assert(ok, message) { if (!ok) throw new Error(message); }
function buildOf(version) {
  const match = /^1\.0\.(0|[1-9]\d{0,8})$/.exec(version);
  return match ? Number(match[1]) : null;
}
function pemKey(pem) {
  const key = crypto.createPublicKey(pem);
  assert(key.asymmetricKeyType === 'rsa' && key.asymmetricKeyDetails.modulusLength >= 2048,
    'Некорректный доверенный ключ обновлений');
  return key;
}
function canonicalB64(s, max) {
  assert(typeof s === 'string' && s.length > 0 && s.length <= max &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(s) && s.length % 4 === 0, 'Некорректная подпись обновления');
  const bytes = Buffer.from(s, 'base64');
  assert(bytes.toString('base64') === s, 'Некорректная подпись обновления');
  return bytes;
}
function manifestFrom(bytes, publicKey) {
  assert(bytes.length <= MAX_MANIFEST, 'Слишком большой манифест обновлений');
  const envelope = JSON.parse(bytes.toString('utf8'));
  const payload = canonicalB64(envelope.payload, MAX_MANIFEST);
  const signature = canonicalB64(envelope.signature, 4096);
  assert(crypto.verify('RSA-SHA256', payload, pemKey(publicKey), signature), 'Подпись манифеста обновления не совпала');
  const data = JSON.parse(payload.toString('utf8'));
  const build = data.build;
  assert(data.schema === 1 && data.app === APP && Number.isSafeInteger(build) &&
    build > 0 && buildOf(data.version) === build &&
    typeof data.tag === 'string' && new RegExp('^board-build-' + build + '-[1-9]\\d{0,5}$').test(data.tag),
    'Манифест относится к другой версии или приложению');
  assert(data.assets && typeof data.assets === 'object' && !Array.isArray(data.assets), 'Нет списка файлов обновления');
  for (const [type, binary] of Object.entries(data.assets)) {
    assert(Object.hasOwn(FILES, type) && binary && binary.name === FILES[type] &&
      Number.isSafeInteger(binary.size) && binary.size > 0 && binary.size <= MAX_BINARY &&
      typeof binary.sha256 === 'string' && /^[a-f0-9]{64}$/.test(binary.sha256), 'Некорректный файл обновления');
  }
  return data;
}

function assetFor(data, runtimeBuild, target) {
  assert(Number.isSafeInteger(runtimeBuild) && runtimeBuild >= 0, 'Не удалось определить установленную версию');
  if (data.build <= runtimeBuild || !Object.hasOwn(data.assets, target)) return null;
  return { ...data.assets[target], url: RELEASE + '/' + data.tag + '/' + FILES[target] };
}

function allowedUrl(value) {
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
    !url.hash && RELEASE_ASSET_HOSTS.has(url.hostname) &&
    (url.hostname !== 'github.com' || url.pathname.startsWith('/DaniksGames5242/MathFrame/releases/download/'));
}

async function releaseFetch(url, fetcher = fetch, timeout = 30_000) {
  assert(allowedUrl(url), 'Недоверенный адрес обновления');
  const signal = AbortSignal.timeout(timeout);
  for (let hop = 0; hop < 6; hop++) {
    const response = await fetcher(url, {redirect:'manual', signal, cache:'no-store', credentials:'omit'});
    if (response.status < 300 || response.status >= 400) {
      assert(response.ok && response.body, 'Сервис обновления временно недоступен');
      return response.body;
    }
    const location = response.headers.get('location');
    if (response.body) await response.body.cancel().catch(() => {});
    assert(location, 'Некорректная переадресация обновления');
    url = new URL(location,url).href;
    assert(allowedUrl(url), 'Недоверенный адрес обновления');
  }
  throw new Error('Слишком много переадресаций обновления');
}

async function feedData(publicKey, fetcher = fetch) {
  const body = await releaseFetch(FEED, fetcher);
  let length = 0;
  const chunks = [];
  for await (const chunk of body) {
    length += chunk.length;
    assert(length <= MAX_MANIFEST, 'Слишком большой манифест обновлений');
    chunks.push(chunk);
  }
  return manifestFrom(Buffer.concat(chunks), publicKey);
}

async function downloadAsset(asset, destination, fetcher = fetch) {
  const body = await releaseFetch(asset.url, fetcher, 20 * 60_000);
  const digest = crypto.createHash('sha256');
  let length = 0;
  const handle = await fs.open(destination, 'wx', 0o600);
  try {
    try {
      for await (const chunk of body) {
        length += chunk.length;
        assert(length <= asset.size, 'Размер файла обновления не совпал');
        digest.update(chunk);
        await handle.writeFile(chunk);
      }
      assert(length === asset.size && digest.digest('hex') === asset.sha256,
        'Контрольная сумма файла обновления не совпала');
      await handle.sync();
    } finally { await handle.close(); }
  } catch (error) {
    await fs.rm(destination, {force:true});
    throw error;
  }
}

// Replace only the executable named by the genuine AppImage runtime, on the same filesystem.
// The original file survives every failure before the atomic rename.
async function replaceAppImage(installed, verified, candidateDir, verifyHash) {
  assert(path.isAbsolute(installed) && path.resolve(installed) === installed, 'Не удалось определить файл AppImage');
  const stat = await fs.lstat(installed);
  assert(stat.isFile() && !stat.isSymbolicLink() && typeof process.getuid === 'function' &&
    stat.uid === process.getuid() && (stat.mode & 0o022) === 0 && (stat.mode & 0o100) !== 0 &&
    (stat.mode & 0o7000) === 0 && await fs.realpath(installed) === installed,
    'AppImage нужен обычный исполняемый файл владельца в доступной для записи папке');
  for (const file of [installed, verified]) {
    const fd = await fs.open(file,'r');
    try {
      const header = Buffer.alloc(11);
      const {bytesRead} = await fd.read(header,0,header.length,0);
      assert(bytesRead === header.length && header.subarray(0,4).equals(Buffer.from([0x7f,0x45,0x4c,0x46])) &&
        header[8] === 0x41 && header[9] === 0x49 && header[10] === 2, 'Файл не является AppImage второго типа');
    } finally { await fd.close(); }
  }
  const parent = path.dirname(installed);
  const parentStat = await fs.lstat(parent);
  const stageStat = await fs.lstat(candidateDir);
  assert(parentStat.isDirectory() && parentStat.uid === process.getuid() &&
    (parentStat.mode & 0o022) === 0 && await fs.realpath(parent) === parent &&
    stageStat.isDirectory() && stageStat.uid === process.getuid() && (stageStat.mode & 0o077) === 0 &&
    path.dirname(candidateDir) === parent && await fs.realpath(candidateDir) === candidateDir,
    'Нельзя безопасно заменить AppImage в этой папке: доступна запись другим пользователям или отличается владелец');
  const staging = path.join(candidateDir, FILES['linux-appimage']);
  await fs.copyFile(verified, staging, require('node:fs').constants.COPYFILE_EXCL);
  const digest = crypto.createHash('sha256');
  for await (const chunk of require('node:fs').createReadStream(staging)) digest.update(chunk);
  assert(digest.digest('hex') === verifyHash, 'Скопированный AppImage не прошёл проверку');
  await fs.chmod(staging, stat.mode & 0o755);
  const stagedFile = await fs.open(staging, 'r');
  try { await stagedFile.sync(); } finally { await stagedFile.close(); }
  const now = await fs.lstat(installed);
  assert(now.dev === stat.dev && now.ino === stat.ino && now.uid === stat.uid &&
    now.mode === stat.mode && now.size === stat.size && now.mtimeMs === stat.mtimeMs, 'Исходный AppImage изменился во время обновления');
  await fs.rename(staging, installed);
}

async function flushTrustedBoard(win, timeout = 8000) {
  if (win.isDestroyed()) return false;
  try {
    const u = new URL(win.webContents.getURL());
    if (u.protocol !== 'mf:' || u.hostname !== 'board' || u.username || u.password || u.port ||
        !['/board/','/board/index.html'].includes(u.pathname)) return false;
    let timer;
    try {
      return (await Promise.race([
        win.webContents.executeJavaScript("(async()=>{if(location.protocol!=='mf:'||location.host!=='board'||!['/board/','/board/index.html'].includes(location.pathname))return false;return typeof window.MFBoardFlushForUpdate==='function'&&await window.MFBoardFlushForUpdate()===true;})()"),
        new Promise(resolve=>{ timer=setTimeout(()=>resolve(false),timeout); }),
      ])) === true;
    } finally { clearTimeout(timer); }
  } catch { return false; }
}

module.exports = {APP, FILES, FEED, MAX_BINARY, buildOf, manifestFrom, assetFor, allowedUrl,
  releaseFetch, feedData, downloadAsset, replaceAppImage, flushTrustedBoard, pemKey};
