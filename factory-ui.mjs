import {PRESETS,THEMES,preset,renderSite,renderPackage,validateSite,validImage,monogramSVG} from './factory-core.mjs?v=20261218-brand';
import {LAYOUTS,FONTS,PAGES,HEX,MONOGRAM_SHAPES,TEXT_MODES,normalizeHex,resolveTheme,zipFiles} from './factory-design.mjs?v=20261218-brand';
import {extractPdfText,mapBrochure,applyIntake} from './factory-intake.mjs?v=1';
const COLOR_KEYS=['customPrimary','customAccent','customBackground'];
const $=id=>document.getElementById(id);
const draftKey='sqpr.websiteFactory.draft.v1';
const projectKey='sqpr.websiteFactory.projects.v1';
const fields=[...document.querySelectorAll('[data-key]')];
let state=preset('field'),dirty=false,view='desktop',renderTimer,renderRevision=0,toastTimer;
const imageCache=new Map();
let previewPage='home';

function normalize(saved){
  if(!saved||typeof saved!=='object'||!Object.hasOwn(PRESETS,saved.preset))throw Error('Invalid Website Factory project.');
  const fresh=preset(saved.preset);
  for(const field of fields){
    const key=field.dataset.key;
    if(typeof saved[key]===typeof fresh[key]&&(typeof saved[key]==='string'||typeof saved[key]==='boolean'))fresh[key]=typeof saved[key]==='string'?saved[key].slice(0,3000):saved[key];
  }
  if(Object.hasOwn(THEMES,saved.theme))fresh.theme=saved.theme;
  if(!Object.hasOwn(LAYOUTS,fresh.layout))fresh.layout='split';
  if(!Object.hasOwn(FONTS,fresh.font))fresh.font='modern';
  if(!['single','multi'].includes(fresh.siteMode))fresh.siteMode='single';
  if(!Object.hasOwn(TEXT_MODES,fresh.customTextMode))fresh.customTextMode='auto';
  if(!Object.hasOwn(MONOGRAM_SHAPES,fresh.monogramShape))fresh.monogramShape='rounded';
  // Projects saved before the primary brand color existed keep their accent as the brand color.
  if(typeof saved.customPrimary!=='string'&&HEX.test(saved.customAccent||''))fresh.customPrimary=saved.customAccent;
  for(const key of COLOR_KEYS)if(!HEX.test(fresh[key]))fresh[key]=preset(saved.preset)[key];
  for(const key of ['logoData','heroData'])if(typeof saved[key]==='string'&&saved[key].length<2_000_000&&validImage(saved[key]))fresh[key]=saved[key];
  for(const group of ['pillars','metrics','steps','faqs','tiers','testimonials']){
    if(!Array.isArray(saved[group])||saved[group].length!==fresh[group].length)continue;
    fresh[group]=fresh[group].map((row,i)=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,typeof saved[group][i]?.[k]==='string'?saved[group][i][k].slice(0,2000):v])));
  }
  return fresh;
}
function recoverDraft(){try{const saved=JSON.parse(localStorage.getItem(draftKey)||'null');if(saved){state=normalize(saved);dirty=true;}}catch{}}
function saveDraft(){
  try{localStorage.setItem(draftKey,JSON.stringify(state));return true;}
  catch{return false;}
}
function tell(message,kind='ok'){
  const el=$('export-feedback');clearTimeout(toastTimer);$('feedback-message').textContent=message;el.dataset.kind=kind;el.hidden=false;
  toastTimer=setTimeout(()=>{el.hidden=true;},kind==='error'?18000:7000);
}
$('dismiss-feedback').addEventListener('click',()=>{$('export-feedback').hidden=true;clearTimeout(toastTimer);});
function confirmChange(message,action){
  const dlg=$('confirm-dialog');$('confirm-message').textContent=message;
  dlg.returnValue='cancel';dlg.addEventListener('close',()=>{if(dlg.returnValue==='confirm')action();},{once:true});dlg.showModal();
}
function loadPreset(key){
  state=preset(key);dirty=false;previewPage='home';
  hydrate();
  saveDraft();schedulePreview(0);
  tell(PRESETS[key].label+' template loaded.');
}
function choosePreset(key){
  if(key===state.preset&&!dirty)return;
  if(dirty)confirmChange('Loading a different preset replaces your current draft. Copy or download your website first if you need to keep it.',()=>loadPreset(key));
  else loadPreset(key);
}
function markEdited(){dirty=true;if(!saveDraft())tell('This device has no space for the draft. Export a project backup to keep your work.','error');schedulePreview();}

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
    for(const color of [t.bg,t.primary||t.accent,t.accent]){const sw=document.createElement('i');sw.style.backgroundColor=color;swatch.append(sw);}
    const label=document.createElement('span');label.textContent=t.name;b.append(swatch,label);
    b.addEventListener('click',()=>{state.theme=key;state.customPalette=false;state.customBackground=t.bg;state.customAccent=t.accent;state.customPrimary=t.primary||t.accent;state.customTextMode='auto';hydrate();markEdited();});box.append(b);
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
      input.addEventListener('input',()=>{state[name][i][key.field]=input.value;markEdited();if(name==='testimonials')syncSelections();});
      label.append(input);group.append(label);
    }
    box.append(group);
  }
}
function syncSelections(){
  for(const b of document.querySelectorAll('[data-preset]'))b.setAttribute('aria-pressed',String(b.dataset.preset===state.preset));
  for(const b of document.querySelectorAll('[data-theme]'))b.setAttribute('aria-pressed',String(b.dataset.theme===state.theme));
  $('lead-settings').hidden=!state.leadForm;$('faq-fields').hidden=!state.faqEnabled;
  $('custom-colors').hidden=!state.customPalette;$('layout-description').textContent=LAYOUTS[state.layout]?.description||'';
  $('tier-fields').hidden=!state.pricingEnabled;$('testimonial-fields').hidden=!state.testimonialsEnabled;
  for(const input of document.querySelectorAll('[data-hex-for]'))if(document.activeElement!==input){input.value=state[input.dataset.hexFor];input.removeAttribute('aria-invalid');}
  const theme=resolveTheme(state,THEMES[state.theme]||THEMES.obsidian);
  $('contrast-note').textContent=!state.customPalette?'':theme.adjusted?'The background was adjusted to '+theme.bg+' so the chosen text mode stays readable.':theme.primaryText!==theme.primary?'Brand-colored headings use the text color where the primary color would be hard to read.':'';
  const badge=new DOMParser().parseFromString(monogramSVG(state,theme),'image/svg+xml').documentElement;$('monogram-preview').replaceChildren(document.importNode(badge,true));
  $('monogram-tools').hidden=validImage(state.logoData);
  $('preview-page-label').hidden=state.siteMode!=='multi';
  if(state.siteMode!=='multi')previewPage='home';
  $('preview-page').value=previewPage;
  for(const [key,thumb,btn] of [['logoData','logo-thumb','remove-logo'],['heroData','hero-thumb','remove-hero']]){
    const image=validImage(state[key]);$(thumb).hidden=!image;$(btn).hidden=!image;
    if(image)$(thumb).src=state[key];else $(thumb).removeAttribute('src');
  }
  $('custom-alt-label').hidden=!state.heroData;
  const checks=[
    [state.brand.trim()&&!/^Your\b/i.test(state.brand),'Business name entered'],
    [Boolean(state.headline.trim())&&state.headline.trim().length<=120,'Concise hero headline (120 characters or fewer)'],
    [!validateSite(state).length,'Required export and contact fields valid'],
    [!state.leadForm?Boolean(state.phone||state.email||!state.ctaUrl.startsWith('#')):Boolean(state.endpoint),'Automatic lead endpoint configured (or direct contact enabled)'],
    [Boolean(state.websiteUrl),'Published website URL set for canonical SEO'],
    [Boolean(state.privacyUrl),'Business privacy policy URL entered'],
    [!state.heroData||!state.showImage||!!state.customPhotoAlt.trim(),'Custom image accessibility description'],
    ...(state.testimonialsEnabled?[[!validateSite(state).some(e=>e.includes('testimonial')),'Testimonials are real, permission-granted quotes']]:[]),
  ];
  const list=$('launch-checks');list.replaceChildren(...checks.map(([ok,label])=>{const li=document.createElement('li');li.dataset.ok=String(Boolean(ok));li.textContent=(ok?'✓ ':'○ ')+label;return li;}));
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
  createGroup('tier-fields','tiers','Tier',[{field:'title',label:'Package name',max:60},{field:'price',label:'Price (e.g. $299 or Custom quote)',max:40},{field:'body',label:'What is included',multiline:true,max:300}]);
  createGroup('testimonial-fields','testimonials','Testimonial',[{field:'quote',label:'Client quote',multiline:true,max:400},{field:'name',label:'Client name and company',max:90}]);
  syncSelections();
}
for(const f of fields)f.addEventListener('input',()=>{
  state[f.dataset.key]=f.type==='checkbox'?f.checked:f.value;
  if(f.dataset.key==='siteMode')previewPage='home';
  syncSelections();markEdited();
});
for(const input of document.querySelectorAll('[data-hex-for]')){
  input.addEventListener('input',()=>{
    const value=normalizeHex(input.value),key=input.dataset.hexFor;
    input.setAttribute('aria-invalid',String(!value));
    if(!value)return;
    state[key]=value;$(key).value=value;syncSelections();markEdited();
  });
  input.addEventListener('blur',()=>{input.value=state[input.dataset.hexFor];input.removeAttribute('aria-invalid');});
}
$('site-editor').addEventListener('submit',event=>event.preventDefault());

// Template and user-provided images are embedded. Nothing uploaded leaves this browser.
async function imageFor(config){
  if(!config.showImage)return '';
  if(validImage(config.heroData))return config.heroData;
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
    $('preview-frame').srcdoc=renderSite(config,{image,preview:true,multiPage:config.siteMode==='multi',page:previewPage});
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
new ResizeObserver(()=>{document.documentElement.style.setProperty('--factory-header-height',document.querySelector('.factory-bar').getBoundingClientRect().height+'px');fitPreview();}).observe(document.querySelector('.factory-bar'));
$('preview-page').addEventListener('change',()=>{previewPage=$('preview-page').value;schedulePreview(0);});
window.addEventListener('message',event=>{
  if(event.source!==$('preview-frame').contentWindow||event.data?.type!=='sqpr-factory-page'||state.siteMode!=='multi'||!Object.hasOwn(PAGES,event.data.page))return;
  previewPage=event.data.page;$('preview-page').value=previewPage;schedulePreview(0);
});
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
  return {html:renderSite(config,{image,preview:false}),package:()=>zipFiles(renderPackage(config,{image})),brand:config.brand};
}
function filename(brand,extension='.html'){
  return (String(brand).normalize('NFKD').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase().slice(0,70)||'sqpr-website')+extension;
}
async function withExport(button,action){
  if(button.disabled)return;
  button.disabled=true;
  try{const result=await exportHTML();if(result)await action(result);}
  catch(e){tell('Could not export the website. '+e.message,'error');}
  finally{button.disabled=false;}
}
function download(blob,name){
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
$('download-html').addEventListener('click',()=>withExport($('download-html'),({html,brand})=>{
  download(new Blob([html],{type:'text/html;charset=utf-8'}),filename(brand));
  tell('Production HTML downloaded. Rename it index.html for a root Cloudflare Pages deployment.');
}));
$('download-package').addEventListener('click',()=>withExport($('download-package'),({package:make,brand})=>{download(make(),filename(brand,'.zip'));tell('Website ZIP downloaded, including deployable HTML and publishing instructions.');}));
$('copy-html').addEventListener('click',()=>withExport($('copy-html'),async({html})=>{
  try{await navigator.clipboard.writeText(html);tell('Production HTML copied to your clipboard.');}
  catch{$('manual-code').value=html;$('code-dialog').showModal();$('manual-code').focus();$('manual-code').select();}
}));

// Local project storage and portable backups are intentionally distinct from
// hosted owner accounts. An imported JSON file never executes any script.
function projects(){
  try{const entries=JSON.parse(localStorage.getItem(projectKey)||'[]');return Array.isArray(entries)?entries.filter(p=>p&&typeof p.name==='string'&&p.config).slice(0,12):[];}catch{return [];}
}
function refreshProjects(){
  const select=$('saved-project');select.replaceChildren(new Option('Saved local projects',''));
  projects().forEach((p,i)=>select.add(new Option(p.name,String(i))));
}
$('save-project').addEventListener('click',()=>{
  const name=state.brand.trim()||'Untitled project',list=projects(),i=list.findIndex(x=>x.name===name);
  const save=()=>{
    const item={name,config:structuredClone(state)};
    if(i<0&&list.length>=12){tell('This browser stores up to 12 local projects. Export a backup to keep additional websites.','error');return;}
    if(i>=0)list[i]=item;else list.unshift(item);
    try{localStorage.setItem(projectKey,JSON.stringify(list));refreshProjects();tell('Project saved on this device.');}
    catch{tell('Local project storage is full or disabled. Export a project JSON backup instead.','error');}
  };
  if(i>=0)confirmChange('Replace the saved project “'+name+'” with this draft?',save);else save();
});
function applyProject(config){state=normalize(config);previewPage='home';dirty=true;hydrate();saveDraft();schedulePreview(0);tell('Project opened.');}
$('load-project').addEventListener('click',()=>{
  const val=$('saved-project').value;if(val==='')return;
  const item=projects()[Number(val)];if(!item)return;
  confirmChange('Open “'+item.name+'” and replace the current draft?',()=>{try{applyProject(item.config)}catch(e){tell(e.message,'error');}});
});
$('backup-project').addEventListener('click',()=>{download(new Blob([JSON.stringify({format:'sqpr-website-project',version:2,config:state},null,2)],{type:'application/json'}),filename(state.brand,'.json'));tell('Portable project backup downloaded.');});
$('import-project').addEventListener('change',async event=>{
  const file=event.target.files?.[0];event.target.value='';if(!file)return;
  try{if(file.size>5_000_000)throw Error('Project exceeds the 5 MB import limit.');const data=JSON.parse(await file.text());if(data.format!=='sqpr-website-project'||![1,2].includes(data.version))throw Error('Choose a valid Website Factory project JSON.');const config=normalize(data.config);confirmChange('Import this project and replace the current draft?',()=>applyProject(config));}catch(e){tell('Import failed: '+e.message,'error');}
});
// Client brochure / one-pager intake: text is mapped into the existing draft
// fields only; missing facts are reported as Needs review, never invented.
$('import-brochure').addEventListener('change',async event=>{
  const file=event.target.files?.[0];event.target.value='';if(!file)return;
  const review=$('brochure-review');
  try{
    if(file.size>8_000_000)throw Error('Choose a brochure under 8 MB.');
    let text='';
    if(/\.txt$/i.test(file.name)||file.type==='text/plain')text=await file.text();
    else if(/\.pdf$/i.test(file.name)||file.type==='application/pdf'){
      text=await extractPdfText(await file.arrayBuffer());
      if(!text.trim())throw Error('No readable text in this PDF. Export or copy the brochure text into a .txt file and import that instead.');
    }else throw Error('Choose a .pdf or .txt brochure or capability sheet.');
    const {fields,missing,found}=mapBrochure(text);
    if(!found.length)throw Error('No business facts could be mapped from this document. Check that it is a public marketing one-pager.');
    const apply=()=>{
      state=applyIntake(state,fields);dirty=true;hydrate();saveDraft();schedulePreview(0);
      review.hidden=false;
      review.replaceChildren(...[...found.map(f=>[true,'Mapped: '+f]),...missing.map(m=>[false,'Needs review: '+m])].map(([ok,label])=>{
        const li=document.createElement('li');li.dataset.ok=String(ok);li.textContent=(ok?'✓ ':'○ ')+label;return li;
      }));
      tell('Brochure imported — '+found.length+' fact groups mapped'+(missing.length?', '+missing.length+' need review':'')+'. Nothing was invented; check the draft before exporting.');
    };
    if(dirty)confirmChange('Import this brochure and update the current draft? Copy or download your website first if you need to keep it.',apply);
    else apply();
  }catch(e){tell('Brochure import failed: '+e.message,'error');}
});
async function imageUpload(file,max){
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12_000_000)throw Error('Choose a PNG, JPEG, or WebP under 12 MB.');
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;await img.decode();
    if(!img.width||!img.height||img.width*img.height>50_000_000)throw Error('Image is too large. Resize it and retry.');
    const scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const result=canvas.toDataURL('image/webp',.84);
    if(!validImage(result)||result.length>1_900_000)throw Error('This image could not be compressed safely. Choose a smaller file.');
    return result;
  }finally{URL.revokeObjectURL(url);}
}
for(const [input,key,remove,max] of [['logo-upload','logoData','remove-logo',500],['hero-upload','heroData','remove-hero',1500]]){
  $(input).addEventListener('change',async event=>{
    const file=event.target.files?.[0];event.target.value='';if(!file)return;const current=state;
    try{const data=await imageUpload(file,max);if(state!==current)return;state[key]=data;if(key==='heroData'){state.showImage=true;state.customPhotoAlt='';}hydrate();markEdited();tell('Image added and embedded locally.');}catch(e){tell(e.message,'error');}
  });
  $(remove).addEventListener('click',()=>{state[key]='';hydrate();markEdited();});
}
for(const [key,value] of Object.entries(LAYOUTS))$('layout').add(new Option(value.label,key));
for(const [key,value] of Object.entries(FONTS))$('font').add(new Option(value.label,key));
for(const [key,label] of Object.entries(TEXT_MODES))$('customTextMode').add(new Option(label,key));
for(const [key,label] of Object.entries(MONOGRAM_SHAPES))$('monogramShape').add(new Option(label,key));
$('download-monogram').addEventListener('click',()=>{download(new Blob([monogramSVG(state)],{type:'image/svg+xml'}),filename(state.brand,'-badge.svg'));tell('Monogram badge downloaded.');});
recoverDraft();buildPresetControls();buildThemeControls();hydrate();refreshProjects();setView('desktop');schedulePreview(0);
