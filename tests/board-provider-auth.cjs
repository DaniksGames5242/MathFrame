'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {makeHandler}=require('../api/board-auth.js');
const {makeVerifier,makeAccountGuard}=require('../api/_board_identity.js');
const Client=require('../desktop/scripts/desk-provider.js');
const project='test-project';
const site='https://math-frame.vercel.app', electron='mf://board', android='https://appassets.androidplatform.net';
const toHash=s=>crypto.createHash('sha256').update(s).digest('base64url');
const keys=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const other=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const cert=keys.publicKey.export({type:'spki',format:'pem'});
class Ts {constructor(date){this.date=date;}}
function memoryStore(){
  const db=new Map();
  let version=0;
  const clone=x=>structuredClone(x);
  return {Ts,db,
    async versionedDoc(k){return db.has(k)?clone(db.get(k)):null;},
    async createDoc(collection,id,data){const k=collection+'/'+id;if(db.has(k))throw Object.assign(Error(),{status:409});db.set(k,{data:clone(data),version:++version});},
    async replaceIfVersion(k,old,data){if(db.get(k)?.version!==old)return false;db.set(k,{data:clone(data),version:++version});return true;}
  };
}
function harness(){
  let clock=Date.now();
  const now=()=>clock,advance=(ms)=>{clock+=ms;};
  const store=memoryStore();
  let account={localId:'fixture-user',disabled:false,validSince:'0'}, lookupAvailable=true;
  const verify=makeVerifier({project,now,loadKeys:async()=>({key123:cert})});
  const accountAllowed=makeAccountGuard(async()=>{if(!lookupAvailable)throw Error('fixture unavailable');return account;});
  const mintCount=[];
  const handler=makeHandler({store,verify,now,accountAllowed,mint:uid=>{mintCount.push(uid);return 'dummy.payload.signature';},configured:()=>true});
  function issue(provider, overrides={}, signer=keys.privateKey) {
    const epoch=Math.floor(now()/1000);
    const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
    const text=b64({alg:'RS256',kid:'key123'})+'.'+b64({iss:'https://securetoken.google.com/'+project,aud:project,sub:'fixture-user',auth_time:epoch,exp:epoch+900,iat:epoch,
      firebase:{sign_in_provider:provider},...overrides});
    return text+'.'+crypto.sign('RSA-SHA256',Buffer.from(text),signer).toString('base64url');
  }
  async function req(origin,body,method='POST',networkHeaders={}){
    const out={status:200,headers:{},body:null};
    const res={setHeader(k,v){out.headers[k]=v;},status(n){out.status=n;return this;},end(){return this;},json(b){out.body=b;return this;}};
    await handler({method,headers:{origin,'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.1',...networkHeaders},body},res);
    return out;
  }
  async function start(origin=electron,provider='google.com'){
    const verifier=crypto.randomBytes(32).toString('base64url');
    const r=await req(origin,{action:'start',provider,challenge:toHash(verifier)});
    assert.equal(r.status,200);
    return {...r.body,verifier,provider};
  }
  return {req,issue,start,advance,now,mintCount,store,disableUser(){account.disabled=true;},revokeUser(){account.validSince=String(Math.floor(now()/1000)+1);},blockLookup(){lookupAvailable=false;}};
}
const complete=(x,idToken)=>({action:'complete',id:x.id,browserProof:x.browserProof,idToken});
const from=(x,action='poll')=>({action,id:x.id,verifier:x.verifier});

test('feature disabled returns 503 before touching pair storage',async()=>{
  const handler=makeHandler({store:{},configured:()=>false});
  let n=0;
  await handler({method:'POST',headers:{origin:electron,'content-type':'application/json'},body:{}},{
    setHeader(){},status(status){n=status;return this;},json(){}
  });
  assert.equal(n,503);
});
test('exact CORS preflight, rejects origins/auth state split',async()=>{
  const h=harness();
  assert.equal((await h.req('null',{},'OPTIONS')).status,403);
  assert.equal((await h.req('https://other.invalid',{},'OPTIONS')).status,403);
  assert.equal((await h.req(undefined,{},'POST',{'sec-fetch-site':'same-origin',referer:'https://other.invalid/board-sign-in/'})).status,403);
  assert.equal((await h.req(undefined,{},'POST',{'sec-fetch-site':'same-origin',referer:site+'/board-sign-in/'})).status,400);
  assert.equal((await h.req(android,{},'OPTIONS')).headers['Access-Control-Allow-Origin'],android);
  assert.equal((await h.req(electron,{},'OPTIONS')).headers['Access-Control-Allow-Origin'],electron);
  assert.equal((await h.req(site,{action:'start',provider:'apple.com',challenge:'a'.repeat(43)})).status,400);
  assert.equal((await h.req(electron,{},'GET')).status,415);
});
test('wrong proof, wrong verifier, stale and project-mismatched identification fail',async()=>{
  const h=harness(), x=await h.start();
  const good=h.issue(x.provider);
  assert.equal((await h.req(site,{...complete(x,good),browserProof:'z'.repeat(43)})).status,410);
  assert.equal((await h.req(electron,{...from(x),verifier:'b'.repeat(43)})).status,410);
  assert.equal((await h.req(android,from(x))).status,410);
  for(const token of [h.issue('apple.com'),h.issue(x.provider,{aud:'other'}),h.issue(x.provider,{iss:'https://securetoken.google.com/other'}),
    h.issue(x.provider,{auth_time:Math.floor(h.now()/1000)-90}),h.issue(x.provider,{exp:0}),h.issue(x.provider,{},other.privateKey)]){
    assert.equal((await h.req(site,complete(x,token))).status,401);
  }
  assert.equal((await h.req(site,complete(x,good))).status,200);
});
test('only one concurrent claimant receives custom session; no ID token stored',async()=>{
  const h=harness(), x=await h.start(android,'apple.com');
  const [a,b]=await Promise.all([h.req(site,complete(x,h.issue(x.provider))),h.req(site,complete(x,h.issue(x.provider)))]);
  assert.equal([a,b].filter(r=>r.status===200).length,1);
  const ready=await h.store.versionedDoc('boardSignIn/'+x.id);
  assert.equal(ready.data.uid,'fixture-user');
  assert(!Object.hasOwn(ready.data,'idToken')); assert(!Object.hasOwn(ready.data,'browserHash'));
  const reply=await Promise.all([h.req(android,from(x)),h.req(android,from(x)),h.req(android,from(x))]);
  assert.equal(reply.filter(r=>r.body?.customToken).length,1);
  assert.deepEqual(h.mintCount,['fixture-user']);
  assert.equal((await h.req(android,from(x))).status,410);
});
test('pending poll throttles, expires and cancelled attempts cannot be resumed',async()=>{
  const h=harness(), x=await h.start();
  assert.equal((await h.req(electron,from(x))).body.status,'pending');
  assert.equal((await h.req(electron,from(x))).status,429);
  assert.equal((await h.req(electron,from(x,'cancel'))).body.status,'cancelled');
  assert.equal((await h.req(site,complete(x,h.issue(x.provider)))).status,410);
  const y=await h.start();
  h.advance(300001);
  assert.equal((await h.req(site,complete(y,h.issue(y.provider)))).status,410);
  assert.equal((await h.req(electron,from(y))).status,410);
});
test('rejects disabled/revoked identity and expires a completed handoff after a minute',async()=>{
  const h=harness(), x=await h.start();
  assert.equal((await h.req(site,complete(x,h.issue(x.provider)))).status,200);
  h.disableUser(); // disabled between browser and app: fail before mint
  assert.equal((await h.req(electron,from(x))).status,401);
  assert.equal(h.mintCount.length,0);
  const revoked=harness(), z=await revoked.start();
  assert.equal((await revoked.req(site,complete(z,revoked.issue(z.provider)))).status,200);
  revoked.revokeUser();
  assert.equal((await revoked.req(electron,from(z))).status,401);
  assert.equal(revoked.mintCount.length,0);
  const blocked=harness(), w=await blocked.start();
  assert.equal((await blocked.req(site,complete(w,blocked.issue(w.provider)))).status,200);
  blocked.blockLookup();
  assert.equal((await blocked.req(electron,from(w))).status,503);
  assert.equal(blocked.mintCount.length,0);
  const active=harness(), y=await active.start();
  assert.equal((await active.req(site,complete(y,active.issue(y.provider)))).status,200);
  active.advance(60001);
  assert.equal((await active.req(electron,from(y))).status,410);
  assert.equal(active.mintCount.length,0);
});
test('atomic start rate cap does not depend on process memory',async()=>{
  const h=harness(), data={action:'start',provider:'google.com',challenge:toHash('vector')};
  for(let i=0;i<24;i++)assert.equal((await h.req(electron,data)).status,200);
  assert.equal((await h.req(electron,data)).status,429);
});

for(const [origin,provider] of [[electron,'google.com'],[android,'apple.com']])test(origin+' completes '+provider+' with verifier proof and signs into app SDK',async()=>{
  const h=harness();
  let url, signed, opened;
  const readFetch=async(dest,request)=>{
    assert.equal(dest,(origin===electron?electron:site)+'/api/board-auth/');
    const body=JSON.parse(request.body);
    const result=await h.req(origin,body);
    return {status:result.status,ok:result.status===200,json:async()=>result.body};
  };
  const sdk={signInWithCustomToken:t=>{signed=t;return Promise.resolve({user:{uid:'fixture-user'}});}};
  const client=Client.create({origin:()=>origin,readFetch,open:s=>{url=new URL(s);},sha:async b=>crypto.createHash('sha256').update(b).digest(),
    clock:h.now,wait:async()=>{
      h.advance(2500);
      const q=new URLSearchParams(url.hash.slice(1));
      const x={id:q.get('session'),browserProof:q.get('proof')};
      assert.equal((await h.req(site,complete(x,h.issue(provider)))).status,200);
    }});
  assert.equal((await client.signIn(sdk,provider,{onOpened:c=>{opened=c;}})).user.uid,'fixture-user');
  assert.equal(url.origin,site);
  assert.equal(url.pathname,'/board-sign-in/');
  assert.equal(url.search,'');
  assert.equal(new URLSearchParams(url.hash.slice(1)).get('provider'),provider);
  assert(!url.hash.includes('verifier')&&!url.hash.includes('Token'));
  assert.equal(opened.length,6);
  assert.equal(signed,'dummy.payload.signature');
  assert.deepEqual(h.mintCount,['fixture-user']);
});
