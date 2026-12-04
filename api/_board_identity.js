'use strict';
const crypto = require('node:crypto');
const certURL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let certs = null, busy = null;

async function signingCertificates() {
  if (certs && certs.until > Date.now()) return certs.keys;
  if (busy) return busy;
  busy = (async()=>{
    const r=await fetch(certURL,{redirect:'error',signal:AbortSignal.timeout(6000)});
    if(!r.ok) throw new Error('Verifier unavailable');
    const keys=await r.json();
    const ttl=Number(/(?:^|,|\s)max-age=(\d+)/i.exec(r.headers.get('cache-control')||'')?.[1]||0);
    certs={keys,until:Date.now()+Math.min(86400,ttl)*1000};
    return keys;
  })();
  try { return await busy; } finally { busy=null; }
}

function makeVerifier({project,loadKeys=signingCertificates,now=Date.now}) {
  return async function verify(token,provider,createdAt) {
    if(typeof token!=='string'||token.length>12000||!(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token))) return null;
    const [h,p,s]=token.split('.');
    let head, payload;
    try {
      head=JSON.parse(Buffer.from(h,'base64url').toString('utf8'));
      payload=JSON.parse(Buffer.from(p,'base64url').toString('utf8'));
    }catch {return null;}
    const clock=Math.floor(now()/1000);
    if(!head||!payload||head.alg!=='RS256'||typeof head.kid!=='string'||!/^[a-zA-Z0-9_-]{5,96}$/.test(head.kid)||
       payload.aud!==project||payload.iss!=='https://securetoken.google.com/'+project||
       typeof payload.sub!=='string'||!payload.sub||payload.sub.length>128||
       !Number.isInteger(payload.exp)||payload.exp<=clock||
       !Number.isInteger(payload.iat)||payload.iat>clock+30||
       !Number.isInteger(payload.auth_time)||payload.auth_time>clock+30||payload.auth_time<Math.floor(createdAt/1000)-30||
       payload.firebase?.sign_in_provider!==provider) return null;
    const keys=await loadKeys();
    if(!keys||!Object.hasOwn(keys,head.kid)||typeof keys[head.kid]!=='string') return null;
    try {
      if(!crypto.verify('RSA-SHA256',Buffer.from(h+'.'+p),keys[head.kid],Buffer.from(s,'base64url'))) return null;
    } catch {return null;}
    return {uid:payload.sub,authTime:payload.auth_time};
  };
}
function makeAccountGuard(lookup) {
  return async (uid,authTime) => {
    if(!Number.isInteger(authTime)||authTime<=0)return false;
    const account=await lookup(uid); // failures propagate; mint fails closed
    if(!account||account.localId!==uid||account.disabled===true)return false;
    const since=account.validSince === undefined ? 0 : Number(account.validSince);
    return Number.isSafeInteger(since)&&since>=0&&since<=authTime;
  };
}
module.exports={makeVerifier,makeAccountGuard};
