'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { app, dialog, shell } = require('electron');
const { buildOf, feedData, assetFor, downloadAsset, replaceAppImage, flushTrustedBoard } = require('./update-core');

function platformTarget() {
  if (process.arch !== 'x64') return null;
  if (process.platform === 'linux') return process.env.APPIMAGE ? 'linux-appimage' : 'linux-deb';
  if (process.platform === 'win32') return process.env.PORTABLE_EXECUTABLE_FILE ? 'windows-portable' : 'windows-nsis';
  return null;
}

async function windowsPublisherMatches(file) {
  if(process.platform !== 'win32') return false;
  const expected = (await fs.readFile(path.join(__dirname,'windows-signer.sha256'),'utf8').catch(()=> '')).trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(expected) || !path.isAbsolute(process.env.SystemRoot || '')) return false;
  const cmd = path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
  const ps = "$s=Get-AuthenticodeSignature -LiteralPath $env:MF_BOARD_INSTALLER; " +
    "if($s.Status -ne 'Valid' -or $null -eq $s.SignerCertificate){exit 1}; " +
    "$h=[System.Security.Cryptography.SHA256]::Create().ComputeHash($s.SignerCertificate.RawData); " +
    "[BitConverter]::ToString($h).Replace('-','')";
  try {
    const {stdout} = await require('node:util').promisify(require('node:child_process').execFile)(cmd,
      ['-NoLogo','-NoProfile','-NonInteractive','-Command',ps],
      {env:{...process.env,MF_BOARD_INSTALLER:file},windowsHide:true,timeout:20_000,maxBuffer:16384});
    return stdout.trim().toLowerCase() === expected;
  } catch { return false; }
}

let busy = false;
let appliedBuild = 0;
function createBoardUpdater(win) {
  function box(options) {
    if (win.isDestroyed()) return Promise.resolve({response:1});
    return dialog.showMessageBox(win, {title:'Обновление доски', ...options});
  }
  async function check(manual = false) {
    if (busy) return;
    if (!app.isPackaged || !platformTarget()) {
      if (manual) await box({message:'Для этой сборки автоматические обновления недоступны.'});
      return;
    }
    busy = true;
    let confirmed = false;
    try {
      const key = await fs.readFile(path.join(__dirname,'update-public.pem'),'utf8').catch(() => null);
      if (!key) {
        if (manual) await box({message:'В этой сборке не настроен доверенный источник обновлений.'});
        return;
      }
      const target = platformTarget();
      const manifest = await feedData(key);
      const current = buildOf(app.getVersion());
      const asset = assetFor(manifest,current === null ? NaN : Math.max(current,appliedBuild),target);
      if (!asset) {
        const message = appliedBuild !== 0 && manifest.build === appliedBuild
          ? 'Обновление уже установлено и откроется при следующем запуске.'
          : manifest.build > current ? 'Для этого формата нет проверенного обновления.' : 'Установлена актуальная версия доски.';
        if (manual) await box({message});
        return;
      }
      const details = {
        'linux-appimage':'Доска скачает и проверит файл. Если текущий AppImage можно заменить, изменения вступят в силу при следующем запуске. Иначе откроется папка с проверенным файлом.',
        'linux-deb':'Доска скачает и проверит пакет, затем передаст его системному установщику. Возможно, потребуется ваше подтверждение.',
        'windows-nsis':'Доска скачает и проверит установщик. Если подпись издателя подтверждена Windows, откроется установка. Иначе откроется папка с файлом; не обходите предупреждения Windows.',
        'windows-portable':'Доска скачает и проверит новую переносную версию. Закройте текущую доску, затем замените старый .exe проверенным файлом.',
      };
      const answer = await box({
        message:'Доступна проверенная версия ' + manifest.version,
        detail:details[target] + ' Локальные доски не удаляются.',
        buttons:[target === 'linux-appimage' ? 'Обновить' : 'Скачать обновление','Позже'],
        defaultId:0, cancelId:1,
      });
      if (answer.response !== 0 || win.isDestroyed()) return;
      confirmed = true;
      const cache = path.join(app.getPath('userData'),'board-update-downloads');
      await fs.mkdir(cache,{recursive:true, mode:0o700});
      const dir = await fs.mkdtemp(path.join(cache,'verified-'));
      const destination = path.join(dir,asset.name);
      try { await downloadAsset(asset,destination); }
      catch (error) { await fs.rm(dir,{recursive:true,force:true}); throw error; }
      if (!await flushTrustedBoard(win)) {
        await fs.rm(dir,{recursive:true,force:true}).catch(()=>{});
        await box({type:'warning',message:'Установка отложена: доска ещё не сохранилась.',
          detail:'Текущая версия не изменена. Проверьте сохранение или синхронизацию, затем повторите обновление.'});
        return;
      }
      if (target === 'linux-appimage') {
        let candidate;
        let done = false;
        try {
          candidate = await fs.mkdtemp(path.join(path.dirname(process.env.APPIMAGE),'.mathframe-update-'));
          await replaceAppImage(process.env.APPIMAGE,destination,candidate,asset.sha256);
          done = true;
        } catch { /* On restricted disks, use the verified copy. */ }
        finally { if (candidate) await fs.rm(candidate,{recursive:true,force:true}).catch(()=>{}); }
        if (done) {
          appliedBuild = manifest.build;
          await fs.rm(dir,{recursive:true,force:true}).catch(()=>{});
          await box({message:'Обновление установлено. Новая версия откроется при следующем запуске.',detail:'Текущая доска не перезапускается принудительно.'});
          return;
        }
        await fs.chmod(destination,0o700);
      }
      if (target === 'linux-deb' && await shell.openPath(destination) === '') return;
      if (target === 'windows-nsis' && await windowsPublisherMatches(destination) &&
          await shell.openPath(destination) === '') return;
      shell.showItemInFolder(destination);
      await box({message:'Проверенный файл обновления загружен.',detail:details[target]});
    } catch (error) {
      if (manual || confirmed) await box({type:'warning',message:'Не удалось проверить или скачать обновление.',
        detail:'Текущая версия и локальные доски не изменены. Проверьте сеть и повторите позже. ' + (error.message || '')});
    } finally { busy = false; }
  }
  const timer = setTimeout(()=>void check(),6500);
  win.once('closed',()=>clearTimeout(timer));
  win.webContents.on('before-input-event',(event,input)=>{
    if (input.type==='keyDown' && (input.control||input.meta) && input.shift && !input.isAutoRepeat && input.key.toLowerCase()==='u') {
      event.preventDefault(); void check(true);
    }
  });
  return {check};
}

module.exports = {createBoardUpdater};
