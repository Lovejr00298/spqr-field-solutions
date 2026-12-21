(() => {
  const engine='https://engine.proverifyfield.com/reviewer';
  let code='';
  try{
    const url=new URL(location.href),fromLink=(url.searchParams.get('reviewer')||'').trim();
    if(fromLink&&fromLink.length<=200){localStorage.setItem('sqpr-reviewer-code',fromLink);url.searchParams.delete('reviewer');history.replaceState(null,'',url.pathname+url.search+url.hash);}
    code=localStorage.getItem('sqpr-reviewer-code')||'';
  }catch{}
  const sandbox=code?engine+'?code='+encodeURIComponent(code):engine;
  document.querySelectorAll('[data-sandbox]').forEach(a=>{a.href=sandbox;a.referrerPolicy='no-referrer';});
  const drawer=document.getElementById('app-directory');
  const opener=document.getElementById('open-app-directory');
  if (!drawer || !opener) return;
  opener.addEventListener('click',()=>drawer.showModal());
  drawer.addEventListener('click',event=>{
    if(event.target.closest('[data-directory-inquiry]')) drawer.close();
    else if(event.target===drawer){
      const r=drawer.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) drawer.close();
    }
  });
  drawer.addEventListener('close',()=>opener.focus({preventScroll:true}));
  if(location.hash==='#directory') drawer.showModal();
})();
