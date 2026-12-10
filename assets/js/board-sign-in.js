/* Runs before any other script on this page. Pairing data is memory-only. */
(function(){
  'use strict';
  const p=new URLSearchParams(location.hash.slice(1));
  const id=p.get('session'), browserProof=p.get('proof'), providerId=p.get('provider');
  if(location.hash)history.replaceState(null,'',location.pathname);
  const check=/^[A-Za-z0-9_-]{43}$/;
  document.addEventListener('DOMContentLoaded',async()=>{
    const button=document.getElementById('provider'), status=document.getElementById('status');
    const label=providerId==='apple.com'?'Apple':providerId==='google.com'?'Google':'';
    if(location.origin!=='https://math-frame.vercel.app'||!id||!browserProof||!check.test(id)||!check.test(browserProof)||!label){
      status.textContent='Ссылка недействительна. Начните вход заново в приложении.';return;
    }
    const pair=document.getElementById('pair-code');
    pair.textContent='Код сеанса: '+id.slice(0,6).toUpperCase()+'. Сверьте его с кодом в приложении.';
    pair.hidden=false;
    let auth, provider;
    try {
      if(!window.firebase||typeof firebase.auth!=='function')throw Error();
      const app=firebase.initializeApp({
        apiKey:'AIzaSyBaxewKo6Aoi5nTOcjkZfvg0IyKssWR5us',
        authDomain:'mathframe-ff436.firebaseapp.com',
        projectId:'mathframe-ff436',
        appId:'1:470778322895:web:7180eccc946e907bcbbcba',
      },'boardProviderHandoff');
      auth=app.auth();
      await auth.setPersistence(firebase.auth.Auth.Persistence.NONE);
      provider=providerId==='google.com'?new firebase.auth.GoogleAuthProvider():new firebase.auth.OAuthProvider('apple.com');
      if(providerId==='google.com')provider.setCustomParameters({prompt:'select_account'});
      else { provider.addScope('email');provider.addScope('name'); }
    }catch {
      status.textContent='Не удалось подготовить вход. Проверьте подключение и начните вход заново в приложении.';return;
    }
    button.textContent='Продолжить с '+label;
    button.hidden=false;
    button.onclick=async()=>{
      button.disabled=true;
      status.textContent='';
      try{
        const result=await auth.signInWithPopup(provider);
        const idToken=await result.user.getIdToken(true);
        const r=await fetch('/api/board-auth/',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'same-origin',
          headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'complete',id,browserProof,idToken})});
        if(!r.ok)throw Object.assign(Error(),{code:r.status===410?'expired':'service'});
        button.hidden=true;
        status.textContent='Вход подтверждён. Вернитесь в приложение «Доска»; эту вкладку можно закрыть.';
      }catch(e){
        button.hidden=['expired','service'].includes(e?.code);
        status.textContent=e?.code==='expired'?'Время подтверждения истекло. Начните вход заново в приложении.':
          e?.code==='auth/popup-blocked'?'Разрешите всплывающее окно для MathFrame и нажмите кнопку ещё раз.':
          ['auth/operation-not-allowed','auth/unauthorized-domain','auth/invalid-oauth-client-id'].includes(e?.code)
            ?'Этот способ входа пока недоступен. В приложении можно войти по почте.':
          e?.code==='auth/account-exists-with-different-credential'
            ?'Для этой почты уже выбран другой способ входа. Войдите им.'
            :'Не удалось подтвердить вход. Попробуйте ещё раз или вернитесь в приложение.';
      }finally{button.disabled=false;auth.signOut().catch(()=>{});}
    };
  });
})();
