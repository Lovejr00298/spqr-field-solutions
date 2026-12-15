// Design & packaging primitives. No network, third-party fonts, or dependencies.
export const LAYOUTS={
  split:{label:'Signature split',description:'Image and bold copy side by side'},
  editorial:{label:'Editorial',description:'Large photography with a refined editorial headline'},
  centered:{label:'Showcase',description:'Centered hero, generous whitespace and broad image'},
  compact:{label:'Conversion',description:'Focused content, compact hero and direct calls to action'}
};
export const FONTS={
  modern:{label:'Modern sans',body:'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',heading:'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'},
  executive:{label:'Executive serif',body:'Arial,Helvetica,sans-serif',heading:'Georgia,"Times New Roman",serif'},
  humanist:{label:'Friendly humanist',body:'"Trebuchet MS",Verdana,sans-serif',heading:'"Trebuchet MS",Verdana,sans-serif'},
  technical:{label:'Technical',body:'Arial,Helvetica,sans-serif',heading:'"Courier New",monospace'},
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
export function resolveTheme(config,theme){
  if(!config.customPalette)return theme;
  const bg=safeColor(config.customBackground,theme.bg);
  const ink=readable(bg);
  const surfaceTone=ink==='#ffffff'?'#000000':'#ffffff';
  const surface=mix(bg,surfaceTone,.065),surface2=mix(bg,surfaceTone,.13);
  const accent=safeColor(config.customAccent,theme.accent);
  // Keep decorative accent and button background exactly as selected; use a
  // readable companion for textual links, labels and focus indicators.
  const onAccent=readable(accent);
  const textAccent=contrast(accent,bg)>=4.5&&contrast(accent,surface2)>=4.5?accent:ink;
  const mutedCandidate=mix(bg,ink,.80);
  const muted=[bg,surface,surface2].every(base=>contrast(mutedCandidate,base)>=4.5)?mutedCandidate:ink;
  return {name:'Custom palette',bg,surface,surface2,ink,muted,accent,onAccent,textAccent,line:mix(bg,ink,.31),scheme:ink==='#ffffff'?'dark':'light'};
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
