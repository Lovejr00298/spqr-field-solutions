(() => {
 const form=document.querySelector('#brief'); if(!form)return;
 const service=form.querySelector('#service'),status=form.querySelector('#delivery'),button=form.querySelector('button[type=submit]');
 const isPreview=/^[a-z0-9-]+-spqr-field-solutions\.elove210964\.workers\.dev$/.test(location.hostname);
 if(isPreview){status.textContent='Test preview — fictional @example.invalid addresses only. No customer contact.';}
 const wanted=new URLSearchParams(location.search).get('product');
 function choose(product){if([...service.options].some(o=>o.value===product))service.value=product;}
 if(wanted)choose(wanted);
 document.querySelectorAll('[data-request],[data-product]').forEach(link=>{if(link.getAttribute('href')==='#contact')link.addEventListener('click',()=>choose(link.dataset.request||link.dataset.product));});
 let pending=null, busy=false;
 function resetPending(){if(!busy)pending=null;}
 form.addEventListener('input',resetPending);
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy||!form.reportValidity())return;
  if(!pending)pending=crypto.randomUUID();
  const fields=new FormData(form);
  const body={request_id:pending,profession:form.dataset.profession,service:fields.get('service'),email:fields.get('email'),business:fields.get('business'),message:fields.get('message'),website:fields.get('website'),consent:fields.get('consent')==='on'};
  busy=true;button.disabled=true;button.textContent='Submitting…';status.textContent='Submitting your inquiry…';status.removeAttribute('data-status');
  try{
   const result=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',signal:AbortSignal.timeout(15000)});
   let reply={};try{reply=await result.json()}catch{}
   if(!result.ok||reply.accepted!==true||reply.request_id!==pending)throw Error(reply.message||'Inquiry delivery is temporarily unavailable. Your details are still here; please try again later.');
   status.dataset.status='success';status.textContent=isPreview?'Preview inquiry saved — fictional test only; no contact.':'Inquiry submitted — SQPR Field Solutions LLC will follow up shortly';
   form.reset();pending=null;
  }catch(error){status.dataset.status='error';status.textContent=error?.name==='TimeoutError'?'The response timed out. Your details are still here; retry to confirm delivery.':error.message||'Inquiry could not be confirmed. Your details are still here.';}
  finally{busy=false;button.disabled=false;button.textContent='Submit';}
 });
})();
