'use strict';
const crypto=require('node:crypto');
const firestore=require('./_fs');
const {makeVerifier,makeAccountGuard}=require('./_board_identity');
const SITE='https://math-frame.vercel.app';
const APPS=new Set(['mf://board','https://appassets.androidplatform.net']);
const PROVIDERS=new Set(['google.com','apple.com']);
const SESSIONS='boardSignIn';
const LIMITS='boardSignInRate';
const TTL=5*60*1000;
const MATCH=/^[A-Za-z0-9_-]{43}$/;
const fresh=()=>crypto.randomBytes(32).toString('base64url');
const digest=v=>crypto.createHash('sha256').update(v).digest('base64url');
const matches=(a,b)=>typeof a==='string'&&MATCH.test(a)&&typeof b==='string'&&MATCH.test(b)&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));

function makeHandler({store=firestore,verify=makeVerifier({project:firestore.PROJECT}),now=Date.now,accountAllowed=makeAccountGuard(firestore.lookupFirebaseLoginAccount),mint=uid=>firestore.signFirebaseLogin(uid),configured=()=>process.env.BOARD_PROVIDER_AUTH_ENABLED==='1' && firestore.PROJECT==='mathframe-ff436' && firestore.canSignForProject()}={}) {
  // Best-effort worker cap before any pairing lookup, including invalid IDs.
  // Durable start/complete limits and per-pairing CAS are enforced separately.
  const minuteBuckets=new Map();
  function readBudget(ip){
    const minute=Math.floor(now()/60000), v=minuteBuckets.get(ip);
    if(v?.minute===minute){
      if(v.n>=1200)return false;
      v.n++;return true;
    }
    if(minuteBuckets.size>=1024)minuteBuckets.delete(minuteBuckets.keys().next().value);
    minuteBuckets.set(ip,{minute,n:1});return true;
  }
  async function throttle(ip,kind,limit) {
    const hour=Math.floor(now()/3600000);
    const key=digest(ip+'|'+kind+'|'+hour);
    const path=LIMITS+'/'+key;
    for(let i=0;i<4;i++){
      const old=await store.versionedDoc(path);
      const n=old?.data.count||0;
      if(n>=limit)return false;
      const data={count:n+1,expiresAt:new store.Ts(new Date((hour+2)*3600000))};
      if(old){if(await store.replaceIfVersion(path,old.version,data))return true;}
      else try{await store.createDoc(LIMITS,key,data);return true;}catch(e){if(e.status!==409&&e.code!=='ALREADY_EXISTS')throw e;}
    }
    return false;
  }

  return async function boardAuth(req,res) {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Vary','Origin');
    res.setHeader('X-Content-Type-Options','nosniff');
    const origin=req.headers.origin;
    const app=APPS.has(origin);
    // Some user agents omit Origin on same-origin POST. Never accept 'null',
    // and require both a same-origin browser fetch and the exact handoff page.
    const sameSite=origin===SITE || (!origin && req.headers['sec-fetch-site']==='same-origin' &&
      req.headers.referer===SITE+'/board-sign-in/');
    if(!app&&!sameSite)return res.status(403).json({error:'origin'});
    if(origin)res.setHeader('Access-Control-Allow-Origin',origin);
    if(req.method==='OPTIONS'){
      res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers','Content-Type');
      return res.status(204).end();
    }
    if(req.method!=='POST'||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return res.status(415).json({error:'request'});
    if(!configured())return res.status(503).json({error:'unavailable'});
    let b;
    try {
      const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body);
      if(typeof raw!=='string'||Buffer.byteLength(raw)>16000) throw Error();
      b=JSON.parse(raw);
      if(!b||Array.isArray(b)||typeof b!=='object')throw Error();
    } catch {return res.status(400).json({error:'request'});}
    const ip=String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim().slice(0,64);
    if(!readBudget(ip))return res.status(429).json({error:'rate'});
    const expired=(value)=>!value||typeof value.expires!=='number'||value.expires<=now();
    try {
      if(b.action==='start'&&app){
        if(!PROVIDERS.has(b.provider)||typeof b.challenge!=='string'||!MATCH.test(b.challenge))return res.status(400).json({error:'request'});
        if(!await throttle(ip,'start',24))return res.status(429).json({error:'rate'});
        const id=fresh(), browserProof=fresh(), createdAt=now(), expires=createdAt+TTL;
        await store.createDoc(SESSIONS,id,{challenge:b.challenge,browserHash:digest(browserProof),provider:b.provider,
          createdAt,expires,expiresAt:new store.Ts(new Date(expires)),appOrigin:origin,phase:'pending'});
        return res.status(200).json({id,browserProof,expires});
      }
      if(typeof b.id!=='string'||!MATCH.test(b.id))return res.status(400).json({error:'request'});
      const path=SESSIONS+'/'+b.id;
      if(b.action==='complete'&&!app){
        if(typeof b.browserProof!=='string'||!MATCH.test(b.browserProof)||typeof b.idToken!=='string')return res.status(400).json({error:'request'});
        if(!await throttle(ip,'complete',36))return res.status(429).json({error:'rate'});
        const old=await store.versionedDoc(path), value=old?.data;
        if(expired(value)||value.phase!=='pending'||!matches(value.browserHash,digest(b.browserProof)))return res.status(410).json({error:'expired'});
        const identity=await verify(b.idToken,value.provider,value.createdAt);
        if(!identity)return res.status(401).json({error:'identity'});
        // The app may poll while the provider's signing key is being loaded.
        // A poll updates lastPoll but cannot replace the verified pairing.
        for(let i=0;i<5;i++){
          const latest=i?await store.versionedDoc(path):old, v=latest?.data;
          if(expired(v)||v.phase!=='pending'||v.provider!==value.provider||
             v.createdAt!==value.createdAt||!matches(v.browserHash,digest(b.browserProof)))break;
          const {browserHash,...rest}=v;
          delete rest.id;
          const ok=await store.replaceIfVersion(path,latest.version,{...rest,expiresAt:new store.Ts(new Date(v.expires)),phase:'ready',redeemUntil:Math.min(v.expires,now()+60000),uid:identity.uid,authTime:identity.authTime});
          if(ok)return res.status(200).json({status:'ready'});
        }
        return res.status(410).json({error:'expired'});
      }
      if((b.action==='poll'||b.action==='cancel')&&app){
        if(typeof b.verifier!=='string'||!MATCH.test(b.verifier))return res.status(400).json({error:'request'});
        const old=await store.versionedDoc(path), value=old?.data;
        if(expired(value)||value.appOrigin!==origin||!matches(value.challenge,digest(b.verifier)))return res.status(410).json({error:'expired'});
        // Limit polling on the particular verified pairing, not by shared school/NAT IP.
        if(b.action==='poll' && (value.lastPoll||0)>now()-1600)return res.status(429).json({error:'slow'});
        if(b.action==='poll'&&value.phase==='pending'){
          const rest={...value,lastPoll:now(),expiresAt:new store.Ts(new Date(value.expires))};
          delete rest.id;
          if(!await store.replaceIfVersion(path,old.version,rest))return res.status(429).json({error:'slow'});
          return res.status(200).json({status:'pending'});
        }
        if(b.action==='cancel'){
          for(let i=0;i<4;i++){
            const latest=i?await store.versionedDoc(path):old, v=latest?.data;
            if(expired(v)||v.appOrigin!==origin||!matches(v.challenge,digest(b.verifier))||
               !['ready','pending'].includes(v.phase))return res.status(410).json({error:'expired'});
            const ok=await store.replaceIfVersion(path,latest.version,{phase:'cancelled',expires:v.expires,expiresAt:new store.Ts(new Date(v.expires))});
            if(ok)return res.status(200).json({status:'cancelled'});
          }
          return res.status(429).json({error:'slow'});
        }
        if(value.phase!=='ready'||value.redeemUntil<=now())return res.status(410).json({error:'expired'});
        if(!await accountAllowed(value.uid,value.authTime))return res.status(401).json({error:'identity'});
        if(value.redeemUntil<=now())return res.status(410).json({error:'expired'});
        const ok=await store.replaceIfVersion(path,old.version,{phase:'used',expires:value.expires,expiresAt:new store.Ts(new Date(value.expires))});
        if(!ok)return res.status(429).json({error:'slow'});
        return res.status(200).json({status:'ready',customToken:mint(value.uid)});
      }
      return res.status(400).json({error:'request'});
    }catch {
      // No credentials, identifiers or remote error payloads in output or logs.
      return res.status(503).json({error:'unavailable'});
    }
  };
}
module.exports=makeHandler();
module.exports.makeHandler=makeHandler;
