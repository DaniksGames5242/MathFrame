'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const {createReadStream} = require('node:fs');
const path = require('node:path');
const {APP, FILES, MAX_BINARY, manifestFrom, pemKey, buildOf} = require('../update-core');

async function main() {
  const [dir, run, attempt] = process.argv.slice(2);
  if (!dir || !/^[1-9]\d{0,8}$/.test(run || '') || !/^[1-9]\d{0,5}$/.test(attempt || '')) throw new Error('Invalid release version');
  const build = Number(run);
  const version = '1.0.' + run;
  if (buildOf(version) !== build) throw new Error('Invalid release version');
  const key = crypto.createPrivateKey(process.env.BOARD_UPDATE_PRIVATE_KEY_PEM || '');
  const publicKey = pemKey(process.env.BOARD_UPDATE_PUBLIC_KEY_PEM || '');
  if (!crypto.createPublicKey(key).export({format:'der',type:'spki'}).equals(publicKey.export({format:'der',type:'spki'}))) throw new Error('Public key does not match release signing key');
  const assets = {};
  for (const [platform,name] of Object.entries(FILES)) {
    const file = path.join(dir,name);
    const stat = await fs.stat(file).catch(e=>{ if(e.code==='ENOENT') return null; throw e; });
    if (!stat && platform === 'android') continue;
    if (!stat || !stat.isFile() || stat.size <= 0 || stat.size > MAX_BINARY) throw new Error('Missing or invalid asset ' + name);
    const sha = crypto.createHash('sha256');
    for await (const chunk of createReadStream(file)) sha.update(chunk);
    assets[platform] = {name,size:stat.size,sha256:sha.digest('hex')};
  }
  const payload = Buffer.from(JSON.stringify({schema:1,app:APP,tag:'board-build-'+run+'-'+attempt,build,version,assets}));
  const signature = crypto.sign('RSA-SHA256',payload,key);
  const raw = Buffer.from(JSON.stringify({payload:payload.toString('base64'),signature:signature.toString('base64')})+'\n');
  manifestFrom(raw,process.env.BOARD_UPDATE_PUBLIC_KEY_PEM);
  await fs.writeFile(path.join(dir,'board-updates.json'),raw,{mode:0o600,flag:'wx'});
}
main().catch(e=>{ console.error(e.message); process.exitCode = 1; });
