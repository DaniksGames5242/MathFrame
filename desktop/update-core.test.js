'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const {
  APP, FILES, FEED, buildOf, manifestFrom, assetFor, allowedUrl, releaseFetch, feedData, downloadAsset, replaceAppImage, flushTrustedBoard,
}=require('./update-core');
const owner = crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const attacker = crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const key = owner.publicKey.export({format:'pem',type:'spki'});
const appImage = body=>Buffer.concat([Buffer.from([0x7f,0x45,0x4c,0x46,2,1,1,0,0x41,0x49,2]),Buffer.from(body)]);
const data = appImage('new board executable contents');
const hash = crypto.createHash('sha256').update(data).digest('hex');
const entry = {name:FILES['linux-appimage'],size:data.length,sha256:hash};
const payload = {schema:1,app:APP,tag:'board-build-123-1',build:123,version:'1.0.123',assets:{'linux-appimage':entry}};
const src = 'https://github.com/DaniksGames5242/MathFrame/releases/download/board-build-123-1/' + entry.name;
function envelope(object = payload, s = owner.privateKey) {
  const b = Buffer.from(JSON.stringify(object));
  return Buffer.from(JSON.stringify({payload:b.toString('base64'),signature:crypto.sign('RSA-SHA256',b,s).toString('base64')}));
}
async function tmp(run){
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'board-update-test-'));
 try { await run(root); } finally { await fs.rm(root,{recursive:true,force:true}); }
}

test('verified build, exact artifact, no rollback and missing platform gracefully',()=>{
 const m=manifestFrom(envelope(),key);
 assert.deepEqual(assetFor(m,122,'linux-appimage'),{...entry,url:src});
 assert.equal(assetFor(m,123,'linux-appimage'),null);
 assert.equal(assetFor(m,124,'linux-appimage'),null);
 assert.equal(assetFor(m,122,'windows-nsis'),null);
 assert.equal(buildOf('1.0.123'),123);
 assert.equal(buildOf('1.0.0'),0);
 assert.equal(buildOf('1.0.023'),null);
 assert.throws(()=>assetFor(m,NaN,'linux-appimage'));
});
test('wrong signer and altered signed payload fail closed',()=>{
 assert.throws(()=>manifestFrom(envelope(payload,attacker.privateKey),key),/Подпись/);
 const changed=JSON.parse(envelope());
 changed.payload=Buffer.from(JSON.stringify({...payload,build:999})).toString('base64');
 assert.throws(()=>manifestFrom(Buffer.from(JSON.stringify(changed)),key),/Подпись/);
 assert.throws(()=>manifestFrom(envelope(),null));
});
test('even correctly signed malformed payload is rejected',()=>{
 for (const p of [{...payload,app:'imposter'},{...payload,build:999},{...payload,tag:'desktop-latest'},
  {...payload,assets:{'linux-appimage':{...entry,name:'../../evil'}}},
  {...payload,assets:{'linux-appimage':{...entry,size:0}}},
  {...payload,assets:{'linux-appimage':{...entry,size:1e9}}},
  {...payload,assets:{'linux-appimage':{...entry,sha256:'fake'}}}]) {
    assert.throws(()=>manifestFrom(envelope(p),key));
 }
});
test('only allowlisted HTTPS redirects, verifies signed manifest after redirect',async()=>{
 const good='https://release-assets.githubusercontent.com/asset?signature=temporary';
 let count=0;
 const r=await feedData(key,async url=>{
   assert.equal(url,count===0?FEED:good);
   return count++===0 ? new Response('',{status:302,headers:{location:good}}) : new Response(envelope());
 });
 assert.equal(r.build,123);
 await assert.rejects(releaseFetch(FEED,async()=>new Response('',{status:302,headers:{location:'https://evil.example/asset'}})),/Недоверенный/);
 assert.equal(allowedUrl('http://github.com/DaniksGames5242/MathFrame/releases/download/a/b'),false);
 assert.equal(allowedUrl('https://github.com/other/repo/releases/download/a/b'),false);
 assert.equal(allowedUrl('https://github.com@evil.example/a'),false);
 await assert.rejects(feedData(key,async()=>{throw new Error('offline');}),/offline/);
});
test('check hard manifest cap while streaming',async()=>{
 await assert.rejects(feedData(key,async()=>new Response(Buffer.alloc(100_000))),/Слишком большой/);
});
test('streamed file verified and no poisoned file on invalid hash, truncation or excess',()=>tmp(async(root)=>{
 const dst=path.join(root,'candidate');
 await downloadAsset({...entry,url:src},dst,async()=>new Response(data));
 assert.deepEqual(await fs.readFile(dst),data);
 await fs.rm(dst);
 for (const bad of [Buffer.from('x'.repeat(data.length)),data.subarray(0,data.length-1),Buffer.concat([data,Buffer.from('x')])]) {
   await assert.rejects(downloadAsset({...entry,url:src},dst,async()=>new Response(bad)),/не совпал/);
   await assert.rejects(fs.access(dst),/ENOENT/);
 }
}));
test('AppImage replacement is atomic and does not alter drawings', {skip: process.platform!=='linux'},()=>tmp(async(root)=>{
 const installed=path.join(root,'current.AppImage'); const blob=path.join(root,'blob');
 const profile=path.join(root,'profile'); await fs.mkdir(profile);
 const drawings=path.join(profile,'IndexedDB'); await fs.writeFile(drawings,'local drawings');
 await fs.writeFile(installed,appImage('old application'),{mode:0o755});
 await fs.writeFile(blob,data);
 const dir=await fs.mkdtemp(path.join(root,'.update-'));
 await replaceAppImage(installed,blob,dir,hash);
 assert.deepEqual(await fs.readFile(installed),data);
 assert.equal(await fs.readFile(drawings,'utf8'),'local drawings');
 assert.equal((await fs.stat(installed)).mode & 0o777,0o755);
}));
test('non-user-safe candidate and bad digest do not overwrite original', {skip: process.platform!=='linux'},()=>tmp(async(root)=>{
 const installed=path.join(root,'current.AppImage'), symlink=path.join(root,'shortcut.AppImage'), blob=path.join(root,'blob');
 await fs.writeFile(installed,appImage('old executable'),{mode:0o755});
 await fs.symlink(installed,symlink);
 await fs.writeFile(blob, data);
 const dir=await fs.mkdtemp(path.join(root,'.update-'));
 await assert.rejects(replaceAppImage(symlink,blob,dir,hash),/обычный/);
 await assert.rejects(replaceAppImage(installed,blob,dir,'f'.repeat(64)),/не прошёл/);
 assert.deepEqual(await fs.readFile(installed),appImage('old executable'));
}));
test('release builder signs actual fixture artifacts and omits unavailable Android',()=>tmp(async(root)=>{
 const {execFileSync}=require('node:child_process');
 for(const [type,name] of Object.entries(FILES)) if(type!=='android') await fs.writeFile(path.join(root,name),data);
 const script=path.join(__dirname,'scripts/sign-board-release.js');
 const env={...process.env,BOARD_UPDATE_PRIVATE_KEY_PEM:owner.privateKey.export({format:'pem',type:'pkcs8'}),BOARD_UPDATE_PUBLIC_KEY_PEM:key};
 execFileSync(process.execPath,[script,root,'345','2'],{env});
 const manifest=manifestFrom(await fs.readFile(path.join(root,'board-updates.json')),key);
 assert.equal(manifest.tag,'board-build-345-2');
 assert.equal(Object.keys(manifest.assets).length,4);
 assert.equal(manifest.assets.android,undefined);
 assert.ok(Object.values(manifest.assets).every(x=>x.sha256===hash));
 const wrong={...env,BOARD_UPDATE_PUBLIC_KEY_PEM:attacker.publicKey.export({format:'pem',type:'spki'})};
 assert.throws(()=>execFileSync(process.execPath,[script,root,'345','2'],{env:wrong,stdio:'pipe'}),/not match/);
}));
test('trusted board gate refuses wrong document, non-true save result, failure and timeout',async()=>{
 const docs=[];
 const fixture=(url,callback)=>({isDestroyed:()=>false,webContents:{getURL:()=>url,executeJavaScript:(script)=>{docs.push(script);return callback();}}});
 assert.equal(await flushTrustedBoard(fixture('https://mathframe.ru/board/',async()=>true)),false);
 assert.equal(await flushTrustedBoard(fixture('mf://wrong/board/',async()=>true)),false);
 assert.equal(await flushTrustedBoard(fixture('mf://board/board/third-party',async()=>true)),false);
 assert.equal(docs.length,0);
 assert.equal(await flushTrustedBoard(fixture('mf://board/board/?b=test',async()=>true)),true);
 assert.equal(await flushTrustedBoard(fixture('mf://board/board/',async()=>'true')),false);
 assert.equal(await flushTrustedBoard(fixture('mf://board/board/',async()=>{throw Error('still pending');})),false);
 assert.equal(await flushTrustedBoard(fixture('mf://board/board/',async()=>new Promise(()=>{})),5),false);
 assert.match(docs[0],/MFBoardFlushForUpdate/);
});
test('AppImage in group/world-writable directory remains unchanged', {skip: process.platform!=='linux'},()=>tmp(async(root)=>{
 const installed=path.join(root,'current.AppImage'); const blob=path.join(root,'blob');
 await fs.writeFile(installed,appImage('old'),{mode:0o755});
 await fs.writeFile(blob,data);
 const dir=await fs.mkdtemp(path.join(root,'.update-'));
 for (const unsafe of [0o770,0o707]) {
   await fs.chmod(root,unsafe);
   await assert.rejects(replaceAppImage(installed,blob,dir,hash),/доступна запись другим пользователям/);
   assert.deepEqual(await fs.readFile(installed),appImage('old'));
 }
 await fs.chmod(root,0o700);
}));
test('release promotion verifies both signatures and strictly increases signed build',()=>{
 const {classifyPromotion}=require('./scripts/verify-board-promotion');
 const candidate=envelope();
 const prior=envelope({...payload,build:122,version:'1.0.122',tag:'board-build-122-1'});
 const args={candidate,prior,expectedBuild:'123',expectedAttempt:'1',publicKey:key};
 assert.equal(classifyPromotion(args),true);
 assert.equal(classifyPromotion({...args,prior:null}),true);
 assert.equal(classifyPromotion({...args,prior:candidate}),false);
 assert.equal(classifyPromotion({...args,prior:envelope({...payload,build:124,version:'1.0.124',tag:'board-build-124-1'})}),false);
 assert.throws(()=>classifyPromotion({...args,prior:envelope(payload,attacker.privateKey)}),/Подпись/);
 assert.throws(()=>classifyPromotion({...args,candidate:envelope(payload,attacker.privateKey)}),/Подпись/);
 assert.throws(()=>classifyPromotion({...args,expectedAttempt:'2'}),/does not match/);
});
test('unsigned, non-main, stale, and invalid stable channels cannot perform a release write', {skip: process.platform!=='linux'},()=>tmp(async(root)=>{
 const {spawnSync}=require('node:child_process');
 const checkout=path.resolve(__dirname,'..');
 const fake=path.join(root,'gh'), log=path.join(root,'calls');
 await fs.writeFile(fake,[
 '#!/usr/bin/env bash',
 'printf "%s\\n" "$*" >> "$GH_LOG"',
 'if [[ "$1" == api && "$2" == */git/ref/heads/main ]]; then',
 '  if [[ "$SCENARIO" == old-head || ("$SCENARIO" == moved && -f "$GH_LOG.created") ]]; then printf "%040d\\n" 2; else printf "%040d\\n" 1; fi; exit 0',
 'fi',
 'if [[ "$1" == api && "$2" == */releases/tags/desktop-latest ]]; then',
 '  if [[ "$SCENARIO" == api-fail ]]; then echo "gh: timeout" >&2; exit 1; fi',
 '  if [[ "$SCENARIO" == bootstrap ]]; then echo "gh: Not Found (HTTP 404)" >&2; exit 1; fi',
 '  echo 1; exit 0',
 'fi',
 'if [[ "$1 $2" == "release download" ]]; then cp "$GH_PREVIOUS" "$7/board-updates.json"; exit $?; fi',
 'if [[ "$1 $2" == "release create" && "$3" == board-build-* ]]; then touch "$GH_LOG.created"; fi',
 'exit 0',
 ].join('\n'),{mode:0o700});
 let n=0;
 const prior=path.join(root,'previous');
 const old=envelope({...payload,build:122,version:'1.0.122',tag:'board-build-122-1'});
 for (const scenario of ['no-key','branch','old-head','stale','wrong-signer','api-fail','moved','valid','bootstrap']) {
   const dir=path.join(root,'binary-'+ ++n); await fs.mkdir(dir);
   for(const [type,name] of Object.entries(FILES)) if(type!=='android') await fs.writeFile(path.join(dir,name),data);
   await fs.writeFile(prior,scenario==='stale'?envelope():scenario==='wrong-signer'?envelope(payload,attacker.privateKey):old);
   await fs.rm(log,{force:true}); await fs.rm(log+'.created',{force:true});
   const env={...process.env,PATH:root+':'+process.env.PATH,GH_LOG:log,GH_PREVIOUS:prior,SCENARIO:scenario,
    GITHUB_REF:scenario==='branch'?'refs/heads/feature':'refs/heads/main',GITHUB_REPOSITORY:'owner/repo',
    GITHUB_SHA:'1'.padStart(40,'0'),GITHUB_RUN_NUMBER:'123',GITHUB_RUN_ATTEMPT:'1',
    BOARD_UPDATE_PRIVATE_KEY_PEM:scenario==='no-key'?'':owner.privateKey.export({format:'pem',type:'pkcs8'}),
    BOARD_UPDATE_PUBLIC_KEY_PEM:scenario==='no-key'?'':key};
   const result=spawnSync('bash',['desktop/scripts/publish-board-release.sh',dir],{cwd:checkout,env,encoding:'utf8'});
   const trace=await fs.readFile(log,'utf8').catch(()=> '');
   assert.equal(result.status,['wrong-signer','api-fail'].includes(scenario)?1:0,scenario+' '+result.stdout+result.stderr+trace);
   if (scenario==='valid' || scenario==='bootstrap') {
     assert.match(trace,/release create board-build-123-1/);
     assert.match(trace,/release upload desktop-latest .*board-updates.json/);
   } else {
     assert.doesNotMatch(trace,/release (upload|edit) desktop-latest/);
     if (scenario!=='moved') assert.doesNotMatch(trace,/release create/);
   }
   if (scenario==='branch' || scenario==='no-key') assert.equal(trace,'');
 }
}));
test('Android updater keeps final modal gate between durable staging and required system confirmation',async()=>{
 const source=await fs.readFile(path.join(__dirname,'android/app/src/main/java/ru/mathframe/board/BoardUpdater.java'),'utf8');
 const flows=source.slice(source.indexOf('private void begin'),source.indexOf('private boolean flushBoard'));
 assert.match(flows,/USER_ACTION_REQUIRED/);
 assert.doesNotMatch(flows,/USER_ACTION_NOT_REQUIRED/);
 const markers=['session.fsync(out)','if (!flushBoard(id))','session.commit(callback.getIntentSender())'];
 assert.ok(markers.every((x,i)=>flows.indexOf(x)>=0 && (!i||flows.indexOf(markers[i-1])<flows.indexOf(x))));
 assert.match(source,/if \(!lockBoard\(id\)\).*f.done.countDown/);
 assert.match(source,/updater.lockedSession == id[\s\S]+?startActivity\(confirmation\)/);
 assert.match(source,/clearSession\(context, id\);\s+if \(updater != null\) updater.unlockBoard\(id\);/);
 assert.match(source,/onActivityResumed[\s\S]+?canRequestPackageInstalls\(\)[\s\S]+?check\(true\)/);
});
