(() => {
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
})();
