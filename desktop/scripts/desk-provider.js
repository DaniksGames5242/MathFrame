/* Shared by Electron and Android. Only the system browser receives the pairing URL. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MFBoardProvider=api;
})(typeof globalThis==='object'?globalThis:this,()=>{
  'use strict';
  const site='https://math-frame.vercel.app';
  const route='/api/board-auth/';
  const token=/^[A-Za-z0-9_-]{43}$/;
  const providers=new Set(['google.com','apple.com']);
  const pause=(ms,signal)=>new Promise((resolve,reject)=>{
    if(signal?.aborted){reject(Object.assign(Error(),{code:'cancelled'}));return;}
    const t=setTimeout(done,ms);
    function done(){signal?.removeEventListener('abort',cancel);resolve();}
    function cancel(){clearTimeout(t);reject(Object.assign(Error(),{code:'cancelled'}));}
    signal?.addEventListener('abort',cancel,{once:true});
  });
  const b64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  function failure(code){return Object.assign(new Error('Provider handoff failed'),{code});}
  function create({readFetch=(...a)=>fetch(...a), origin=()=>location.origin, random=()=>crypto.getRandomValues(new Uint8Array(32)),
    isElectron=()=>globalThis.location?.protocol==='mf:'&&globalThis.location?.hostname==='board',
    sha=async bytes=>new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
    open=url=>{
      if(typeof window.MFAndroid?.openProviderBrowser==='function'){
        if(window.MFAndroid.openProviderBrowser(url)!==true)throw failure('browser');
      }else window.location.assign(url);
    },
    wait=pause, clock=Date.now}={}) {
    async function post(body,outer){
      const controller=new AbortController();
      const abort=()=>controller.abort();
      if(outer?.aborted)throw failure('cancelled');
      outer?.addEventListener('abort',abort,{once:true});
      const t=setTimeout(abort,12000);
      try{
        const current=origin(), electron=current==='mf://board'||isElectron();
        if(!electron&&current!=='https://appassets.androidplatform.net')throw failure('origin');
        // Electron retains its same-origin proxy. Android serves local /api/*
        // offline; only its exact appassets origin may call the HTTPS endpoint.
        const r=await readFetch(electron?'mf://board'+route:site+route,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal,
          headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
        if(r.status===429)return {slow:true};
        if(!r.ok)throw failure(r.status===410?'expired':'service');
        return await r.json();
      }catch(e){if(outer?.aborted)throw failure('cancelled');throw e?.code?e:failure('network');}
      finally{clearTimeout(t);outer?.removeEventListener('abort',abort);}
    }

    async function signIn(auth,provider,{signal,onOpened=()=>{},onCommitting=()=>{}}={}) {
      if(!providers.has(provider)||typeof auth?.signInWithCustomToken!=='function')throw failure('unavailable');
      const verifier=b64url(random());
      const challenge=b64url(await sha(new TextEncoder().encode(verifier)));
      const handoff=await post({action:'start',provider,challenge},signal);
      if(handoff.slow)throw failure('rate');
      if(!token.test(handoff.id||'')||!token.test(handoff.browserProof||'')||!Number.isFinite(handoff.expires))throw failure('service');
      const id=handoff.id;
      let consumed=false;
      try{
        const dest=new URL('/board-sign-in/',site);
        // Private browser pairing proof in the fragment, removed synchronously by
        // the website. No ID, custom, OAuth, refresh token or app verifier in URL.
        dest.hash=new URLSearchParams({session:id,proof:handoff.browserProof,provider}).toString();
        open(dest.href);
        onOpened(id.slice(0,6).toUpperCase());
        const deadline=Math.min(handoff.expires,clock()+300000);
        while(clock()<deadline){
          await wait(2400,signal);
          if(clock()>=deadline)break;
          let result;
          try {result=await post({action:'poll',id,verifier},signal);}
          catch(e){if(e?.code==='network')continue;throw e;}
          if(result.slow||result.status==='pending')continue;
          if(result.status!=='ready'||typeof result.customToken!=='string'||result.customToken.length>4096||
             !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(result.customToken))throw failure('service');
          if(signal?.aborted)throw failure('cancelled');
          consumed=true;
          onCommitting();
          return await auth.signInWithCustomToken(result.customToken);
        }
        throw failure('expired');
      }finally{
        if(!consumed)post({action:'cancel',id,verifier}).catch(()=>{});
      }
    }
    return Object.freeze({signIn});
  }
  return Object.freeze({create});
});
