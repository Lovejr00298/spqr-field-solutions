import {PRESETS,THEMES,preset,renderSite,validateSite} from './factory-core.mjs';
const $=id=>document.getElementById(id);
const draftKey='sqpr.websiteFactory.draft.v1';
const fields=[...document.querySelectorAll('[data-key]')];
let state=preset('field'),dirty=false,view='desktop',renderTimer,renderRevision=0,toastTimer;
const imageCache=new Map();

function recoverDraft(){
  try{
    const saved=JSON.parse(localStorage.getItem(draftKey)||'null');
    if(!saved||!Object.hasOwn(PRESETS,saved.preset))return;
    const fresh=preset(saved.preset);
    for(const field of fields){
      const key=field.dataset.key;
      if(typeof saved[key]===typeof fresh[key]&&(typeof fresh[key]==='string'||typeof fresh[key]==='boolean'))fresh[key]=typeof saved[key]==='string'?saved[key].slice(0,3000):saved[key];
    }
    if(Object.hasOwn(THEMES,saved.theme))fresh.theme=saved.theme;
    for(const group of ['pillars','metrics','steps','faqs']){
      if(!Array.isArray(saved[group])||saved[group].length!==fresh[group].length)continue;
      fresh[group]=fresh[group].map((row,i)=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,typeof saved[group][i]?.[k]==='string'?saved[group][i][k].slice(0,2000):v])));
    }
    state=fresh;dirty=true;
  }catch{/* Invalid or inaccessible storage never blocks the editor. */}
}
function saveDraft(){
  try{localStorage.setItem(draftKey,JSON.stringify(state));}
  catch{/* The current editing session is still usable. */}
}
function tell(message,kind='ok'){
  const el=$('export-feedback');
  clearTimeout(toastTimer);el.textContent=message;el.dataset.kind=kind;el.hidden=false;
  toastTimer=setTimeout(()=>{el.hidden=true;},kind==='error'?14000:6500);
}
function confirmChange(message,action){
  const dlg=$('confirm-dialog');$('confirm-message').textContent=message;
  dlg.returnValue='cancel';dlg.addEventListener('close',()=>{if(dlg.returnValue==='confirm')action();},{once:true});dlg.showModal();
}
function loadPreset(key){
  state=preset(key);dirty=false;
  hydrate();
  saveDraft();schedulePreview(0);
  tell(PRESETS[key].label+' template loaded.');
}
function choosePreset(key){
  if(key===state.preset&&!dirty)return;
  if(dirty)confirmChange('Loading a different preset replaces your current draft. Copy or download your website first if you need to keep it.',()=>loadPreset(key));
  else loadPreset(key);
}
function markEdited(){dirty=true;saveDraft();schedulePreview();}

function buildPresetControls(){
  const box=$('preset-list');
  for(const [key,p] of Object.entries(PRESETS)){
    const b=document.createElement('button');b.type='button';b.className='preset';b.dataset.preset=key;b.setAttribute('aria-pressed','false');
    const image=document.createElement('img');image.src=p.photo;image.alt='';image.width=57;image.height=43;
    const label=document.createElement('span');
    const strong=document.createElement('strong');strong.textContent=p.label;
    const small=document.createElement('small');small.textContent=p.industry;
    label.append(strong,small);
    const active=document.createElement('span');active.className='selection-indicator';active.textContent='✓';active.setAttribute('aria-hidden','true');
    b.append(image,label,active);b.addEventListener('click',()=>choosePreset(key));box.append(b);
  }
}
function buildThemeControls(){
  const box=$('theme-list');
  for(const [key,t] of Object.entries(THEMES)){
    const b=document.createElement('button');b.type='button';b.className='theme';b.dataset.theme=key;b.setAttribute('aria-pressed','false');
    const swatch=document.createElement('span');swatch.className='theme-swatch';swatch.setAttribute('aria-hidden','true');
    for(const color of [t.bg,t.surface2,t.accent]){const sw=document.createElement('i');sw.style.backgroundColor=color;swatch.append(sw);}
    const label=document.createElement('span');label.textContent=t.name;b.append(swatch,label);
    b.addEventListener('click',()=>{state.theme=key;syncSelections();markEdited();});box.append(b);
  }
}
function createGroup(containerId,name,label,keys){
  const box=$(containerId);box.replaceChildren();
  for(const [i,row] of state[name].entries()){
    const group=document.createElement('div');group.className='group-block';
    const heading=document.createElement('div');heading.className='group-label';heading.textContent=label+' '+(i+1);group.append(heading);
    for(const key of keys){
      const id=name+'-'+i+'-'+key.field;
      const label=document.createElement('label');label.htmlFor=id;label.textContent=key.label;
      const input=document.createElement(key.multiline?'textarea':'input');input.id=id;input.value=row[key.field];input.maxLength=key.max||450;
      if(key.multiline)input.rows=3;
      input.addEventListener('input',()=>{state[name][i][key.field]=input.value;markEdited();});
      label.append(input);group.append(label);
    }
    box.append(group);
  }
}
function syncSelections(){
  for(const b of document.querySelectorAll('[data-preset]'))b.setAttribute('aria-pressed',String(b.dataset.preset===state.preset));
  for(const b of document.querySelectorAll('[data-theme]'))b.setAttribute('aria-pressed',String(b.dataset.theme===state.theme));
  $('lead-settings').hidden=!state.leadForm;$('faq-fields').hidden=!state.faqEnabled;
}
function hydrate(){
  for(const f of fields){
    const key=f.dataset.key;
    if(f.type==='checkbox')f.checked=Boolean(state[key]);else f.value=state[key]||'';
  }
  createGroup('pillar-fields','pillars','Pillar',[{field:'title',label:'Service title',max:90},{field:'body',label:'Service description',multiline:true,max:400}]);
  createGroup('metric-fields','metrics','Highlight',[{field:'title',label:'Short value / headline',max:45},{field:'body',label:'Supporting label',max:95}]);
  createGroup('step-fields','steps','Step',[{field:'title',label:'Step title',max:90},{field:'body',label:'Step description',multiline:true,max:400}]);
  createGroup('faq-fields','faqs','FAQ',[{field:'question',label:'Question',max:200},{field:'answer',label:'Answer',multiline:true,max:650}]);
  syncSelections();
}
for(const f of fields)f.addEventListener('input',()=>{
  state[f.dataset.key]=f.type==='checkbox'?f.checked:f.value;
  syncSelections();markEdited();
});
$('site-editor').addEventListener('submit',event=>event.preventDefault());

// Only the repository's own template images may be included. Export embeds the image bytes.
async function imageFor(config){
  if(!config.showImage)return '';
  const image=PRESETS[config.preset]?.photo;
  if(!image)return '';
  if(!imageCache.has(image)){
    imageCache.set(image,(async()=>{
      const r=await fetch(image,{credentials:'same-origin'});
      if(!r.ok)throw Error('Template photo could not be loaded.');
      const blob=await r.blob();
      if(blob.size>2_000_000)throw Error('Template photo exceeds the export limit.');
      const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});
      if(!/^data:image\/(?:webp|jpeg|png);base64,/.test(data))throw Error('Invalid template image response.');
      return data;
    })().catch(error=>{imageCache.delete(image);throw error;}));
  }
  return imageCache.get(image);
}
function schedulePreview(delay=180){
  clearTimeout(renderTimer);const revision=++renderRevision;
  renderTimer=setTimeout(async()=>{
    const config=structuredClone(state);
    let image='',imageNote='';
    try{image=await imageFor(config);}catch{imageNote=' · Template image unavailable (retry on export)';}
    if(revision!==renderRevision)return;
    $('preview-frame').srcdoc=renderSite(config,{image,preview:true});
    $('preview-status').textContent='Preview updated'+imageNote;
    fitPreview();
  },delay);
}
function fitPreview(){
  const area=$('preview-area'),wrap=$('preview-frame-wrap'),frame=$('preview-frame');
  if(!area.clientWidth||!area.clientHeight)return;
  const computed=getComputedStyle(area);
  const spaceW=area.clientWidth-parseFloat(computed.paddingLeft)-parseFloat(computed.paddingRight);
  const spaceH=area.clientHeight-parseFloat(computed.paddingTop)-parseFloat(computed.paddingBottom);
  const width=view==='phone'?390:1200;
  // The actual iframe viewport remains 390px or 1200px; only the displayed canvas is scaled.
  const nominalHeight=view==='phone'?760:680;
  const scale=Math.max(.1,Math.min(1,spaceW/width,view==='phone'?spaceH/nominalHeight:1));
  const height=view==='phone'?nominalHeight:Math.max(nominalHeight,Math.floor(spaceH/scale));
  frame.style.width=width+'px';frame.style.height=height+'px';frame.style.transform='scale('+scale+')';
  wrap.style.width=(width*scale)+'px';wrap.style.height=Math.min(spaceH,height*scale)+'px';
}
function setView(next){
  view=next;
  $('desktop-view').setAttribute('aria-pressed',String(view==='desktop'));
  $('phone-view').setAttribute('aria-pressed',String(view==='phone'));
  $('viewport-caption').textContent=view==='phone'?'Phone view · 390px viewport':'Desktop view · 1200px viewport';
  fitPreview();
}
$('desktop-view').addEventListener('click',()=>setView('desktop'));
$('phone-view').addEventListener('click',()=>setView('phone'));
new ResizeObserver(fitPreview).observe($('preview-area'));
$('view-preview').addEventListener('click',()=>{document.querySelector('.factory-layout').dataset.mobile='preview';setView('phone');window.scrollTo({top:0});$('preview-title').focus?.();});
$('edit-site').addEventListener('click',()=>{delete document.querySelector('.factory-layout').dataset.mobile;window.scrollTo({top:0});});
$('reset-preset').addEventListener('click',()=>confirmChange('Reset this draft to its original industry template? Your customizations will be replaced.',()=>loadPreset(state.preset)));
$('clear-draft').addEventListener('click',()=>confirmChange('Clear the locally saved draft and return to the field services template?',()=>{loadPreset('field');try{localStorage.removeItem(draftKey);}catch{}tell('Local draft cleared.');}));

async function exportHTML(){
  const config=structuredClone(state);
  const errors=validateSite(config);
  if(errors.length){tell(errors.join('\n'),'error');return null;}
  let image='';
  try{image=await imageFor(config);}catch{tell('The template image could not be embedded. Retry, or turn off Template hero photo before exporting.','error');return null;}
  return {html:renderSite(config,{image,preview:false}),brand:config.brand};
}
function filename(brand){
  return (String(brand).normalize('NFKD').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase().slice(0,70)||'sqpr-website')+'.html';
}
async function withExport(button,action){
  if(button.disabled)return;
  button.disabled=true;
  try{const result=await exportHTML();if(result)await action(result);}
  catch(e){tell('Could not export the website. '+e.message,'error');}
  finally{button.disabled=false;}
}
$('download-html').addEventListener('click',()=>withExport($('download-html'),({html,brand})=>{
  const blob=new Blob([html],{type:'text/html;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.download=filename(brand);a.href=url;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  tell('Production HTML downloaded. Rename it index.html for a root Cloudflare Pages deployment.');
}));
$('copy-html').addEventListener('click',()=>withExport($('copy-html'),async({html})=>{
  try{await navigator.clipboard.writeText(html);tell('Production HTML copied to your clipboard.');}
  catch{$('manual-code').value=html;$('code-dialog').showModal();$('manual-code').focus();$('manual-code').select();}
}));

recoverDraft();buildPresetControls();buildThemeControls();hydrate();setView('desktop');schedulePreview(0);
