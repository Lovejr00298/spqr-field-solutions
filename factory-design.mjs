// Design & packaging primitives. No network, third-party fonts, or dependencies.
export const LAYOUTS={
  split:{label:'Executive Modern',description:'Image and confident copy side by side, refined spacing'},
  contractor:{label:'Bold Contractor / Field Ops',description:'Heavy uppercase headlines, square edges and strong brand-color bars'},
  corporate:{label:'Clean Light Corporate',description:'Airy spacing, soft shadows, rounded cards and pill buttons; pairs well with light palettes'},
  compact:{label:'High-Converting Landing Page',description:'Compact hero, full-width buttons and a repeated call-to-action band'},
  editorial:{label:'Editorial',description:'Large photography with a refined editorial headline'},
  centered:{label:'Showcase',description:'Centered hero, generous whitespace and broad image'}
};
export const MONOGRAM_SHAPES={rounded:'Rounded square',circle:'Circle',square:'Square',shield:'Shield'};
export const TEXT_MODES={auto:'Auto (best contrast)',dark:'Dark text on a light site',light:'Light text on a dark site'};
export const FONTS={
  modern:{label:'Clean Geometric Sans',body:'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',heading:'"Avenir Next","Montserrat","Century Gothic",Futura,system-ui,-apple-system,"Segoe UI",sans-serif'},
  executive:{label:'Editorial Serif + Sans',body:'Arial,Helvetica,sans-serif',heading:'Georgia,"Times New Roman",serif'},
  technical:{label:'Technical Mono + Sans',body:'Arial,Helvetica,sans-serif',heading:'ui-monospace,"SFMono-Regular","Cascadia Mono",Consolas,"Courier New",monospace'},
  humanist:{label:'Friendly humanist',body:'"Trebuchet MS",Verdana,sans-serif',heading:'"Trebuchet MS",Verdana,sans-serif'},
  classic:{label:'Classic editorial',body:'Georgia,"Times New Roman",serif',heading:'Georgia,"Times New Roman",serif'}
};
export const PAGES={home:'index.html',services:'services.html',about:'about.html',contact:'contact.html'};
export const HEX=/^#[a-fA-F0-9]{6}$/;
export const safeColor=(s,fallback)=>HEX.test(String(s))?String(s).toLowerCase():fallback;
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function lum(hex){return rgb(hex).map(v=>v/255).map(s=>s<=.04045?s/12.92:((s+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0)}
export function contrast(a,b){const p=lum(a),q=lum(b);return (Math.max(p,q)+.05)/(Math.min(p,q)+.05)}
function mix(a,b,t){return '#'+rgb(a).map((v,i)=>Math.round(v*(1-t)+rgb(b)[i]*t).toString(16).padStart(2,'0')).join('')}
function readable(bg){return contrast(bg,'#ffffff')>=contrast(bg,'#000000')?'#ffffff':'#000000'}
export const normalizeHex=value=>{let s=String(value??'').trim().replace(/^#?/,'#');if(/^#[a-fA-F0-9]{3}$/.test(s))s='#'+[...s.slice(1)].map(c=>c+c).join('');return HEX.test(s)?s.toLowerCase():'';};
// Fills brand-color companions so every theme exposes the same CSS variables.
export function completeTheme(t){
  const primary=safeColor(t.primary,t.accent);
  const primaryText=t.primaryText||([t.bg,t.surface].every(b=>contrast(primary,b)>=4.5)?primary:t.textAccent&&[t.bg,t.surface].every(b=>contrast(t.textAccent,b)>=4.5)?t.textAccent:t.ink);
  return {...t,primary,onPrimary:t.onPrimary||readable(primary),primaryText};
}
export function resolveTheme(config,theme){
  if(!config.customPalette)return completeTheme(theme);
  let bg=safeColor(config.customBackground,theme.bg),adjusted=false;
  const mode=Object.hasOwn(TEXT_MODES,config.customTextMode)?config.customTextMode:'auto';
  const ink=mode==='dark'?'#111827':mode==='light'?'#ffffff':readable(bg);
  // Respect the chosen text mode; shift the background only as far as needed for readable body text.
  if(contrast(bg,ink)<4.5){const away=ink==='#ffffff'?'#000000':'#ffffff';for(let t=.05;t<=1&&contrast(bg,ink)<4.5;t+=.05){bg=mix(safeColor(config.customBackground,theme.bg),away,t);adjusted=true;}}
  const surfaceTone=ink==='#ffffff'?'#000000':'#ffffff';
  const surface=mix(bg,surfaceTone,.065),surface2=mix(bg,surfaceTone,.13);
  const accent=safeColor(config.customAccent,theme.accent);
  // Keep decorative accent and button background exactly as selected; use a
  // readable companion for textual links, labels and focus indicators.
  const onAccent=readable(accent);
  const textAccent=contrast(accent,bg)>=4.5&&contrast(accent,surface2)>=4.5?accent:ink;
  const mutedCandidate=mix(bg,ink,.80);
  const muted=[bg,surface,surface2].every(base=>contrast(mutedCandidate,base)>=4.5)?mutedCandidate:ink;
  const primary=safeColor(config.customPrimary,theme.primary||accent);
  const primaryText=[bg,surface,surface2].every(base=>contrast(primary,base)>=4.5)?primary:ink;
  return {name:'Custom palette',bg,surface,surface2,ink,muted,accent,onAccent,textAccent,primary,onPrimary:readable(primary),primaryText,line:mix(bg,ink,.31),scheme:ink==='#ffffff'?'dark':'light',adjusted};
}
export function crc32(data){
  let crc=0xffffffff;
  for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^(0xedb88320&-(crc&1))}
  return (crc^0xffffffff)>>>0;
}
// Valid ZIP32 "store" archive: compatible with Cloudflare Pages direct upload.
export function zipFiles(files){
  const enc=new TextEncoder(),chunks=[],central=[];let offset=0,centralSize=0;
  for(const [name,value] of Object.entries(files)){
    if(!/^[a-zA-Z0-9_.-]+$/.test(name))throw Error('Invalid package file name.');
    const filename=enc.encode(name),bytes=typeof value==='string'?enc.encode(value):value,crc=crc32(bytes);
    const local=new Uint8Array(30+filename.length),l=new DataView(local.buffer);
    l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);
    l.setUint32(18,bytes.length,true);l.setUint32(22,bytes.length,true);l.setUint16(26,filename.length,true);local.set(filename,30);
    const c=new Uint8Array(46+filename.length),d=new DataView(c.buffer);
    d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(14,33,true);
    d.setUint32(16,crc,true);d.setUint32(20,bytes.length,true);d.setUint32(24,bytes.length,true);d.setUint16(28,filename.length,true);d.setUint32(42,offset,true);c.set(filename,46);
    chunks.push(local,bytes);central.push(c);offset+=local.length+bytes.length;centralSize+=c.length;
  }
  const end=new Uint8Array(22),e=new DataView(end.buffer);
  e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length,true);e.setUint16(10,central.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
  return new Blob([...chunks,...central,end],{type:'application/zip'});
}
