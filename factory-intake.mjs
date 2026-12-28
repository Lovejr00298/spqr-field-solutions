// Client brochure / one-pager intake. Pure text extraction and field mapping —
// nothing is invented: facts not present in the document stay blank and are
// reported as needing review. Everything stays local to the browser draft.
export const INTAKE_PRIVACY_REMINDER='Only upload a public capability sheet or brochure. Never upload IDs, Social Security numbers, bank details, or W-9s.';

const cleanLine=s=>String(s||'').replace(/\s+/g,' ').trim();
const lines=text=>String(text||'').split(/\r?\n/).map(cleanLine).filter(Boolean);

/** Extract text from a simple PDF: literal strings in Tj/TJ operators inside
 *  (possibly FlateDecode-compressed) content streams. Not a full PDF parser —
 *  returns '' when nothing extractable so the caller can ask for a TXT instead. */
export async function extractPdfText(bytes){
  const bin=new Uint8Array(bytes);
  const raw=new TextDecoder('latin1').decode(bin);
  const chunks=[];
  const streamRe=/stream\r?\n/g;let m;
  while((m=streamRe.exec(raw))){
    const start=m.index+m[0].length;
    const end=raw.indexOf('endstream',start);
    if(end<0)continue;
    // Check the dictionary just before this stream for FlateDecode.
    const dictStart=raw.lastIndexOf('<<',m.index);
    const dict=raw.slice(Math.max(0,dictStart),m.index);
    let end2=end;
    while(end2>start&&(bin[end2-1]===10||bin[end2-1]===13))end2--;
    const data=bin.slice(start,end2);
    let content='';
    if(/FlateDecode/.test(dict)){
      try{
        const ds=new DecompressionStream('deflate');
        const out=await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer();
        content=new TextDecoder('latin1').decode(out);
      }catch{continue;}
    }else{
      content=new TextDecoder('latin1').decode(data);
    }
    chunks.push(content);
  }
  if(!chunks.length)return '';
  const pages=[];
  for(const content of chunks){
    // Split into line segments at line-break operators, then pull the literal
    // strings out of each segment so separate text lines stay separate lines.
    const segmented=content
      .replace(/\((?:\\.|[^\\()])*\)\s*(?:Tj|'|")/g,s=>s+'\x00')
      .replace(/\[(?:[^\]])*\]\s*TJ/g,s=>s+'\x00')
      .replace(/\b(?:Td|TD|Tm|T\*)\b/g,'\x00');
    const pageLines=[];
    for(const seg of segmented.split('\x00')){
      const parts=[];
      for(const match of seg.matchAll(/\((?:\\.|[^\\()])*\)/g)){
        parts.push(match[0].slice(1,-1).replace(/\\([()\\nrt])/g,(a,c)=>({n:' ',r:'',t:' ','(':'(',')':')','\\':'\\'}[c]??c)));
      }
      const line=parts.join('').replace(/\s+/g,' ').trim();
      if(line)pageLines.push(line);
    }
    pages.push(pageLines.join('\n'));
  }
  return pages.join('\n').trim();
}

const PHONE_RE=/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/;
const EMAIL_RE=/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const STEP_RE=/^(?:step\s*)?(\d)[.):\s]\s+(.+)$/i;
const SECTION_RE=/^(services|what we do|our services|service area|about|about us|contact|faq|faqs|questions|process|how it works|our process)\b[:.\s]*$/i;

/** Heuristic mapping of brochure text into draft fields. Returns {fields, missing, found}. */
export function mapBrochure(text){
  const ls=lines(text);
  const fields={};
  const found=[],missing=[];
  if(!ls.length)return {fields,missing:['No readable text — copy the brochure text into a .txt file.'],found};

  // Contact facts anywhere in the document.
  const phone=(text.match(PHONE_RE)||[])[0];
  const email=(text.match(EMAIL_RE)||[])[0];
  if(email){fields.email=email;found.push('contact email');}else missing.push('contact email');
  if(phone){fields.phone=phone;found.push('phone');}else missing.push('phone');

  // Business name: first short line that looks like a company name (not a tagline/question/phone line).
  const nameLine=ls.find((l,i)=>i<5&&l.length>=3&&l.length<=70&&!PHONE_RE.test(l)&&!EMAIL_RE.test(l)&&!l.endsWith('?')&&!/^(www|http)/i.test(l)&&!/^(services|about|contact|call|serving|licensed)/i.test(l));
  if(nameLine){fields.brand=cleanLine(nameLine).replace(/[.,;]+$/,'');found.push('business name');}else missing.push('business name');

  // Service area: "serving X" / "X County" / "City, ST" near those words.
  const areaLine=ls.find(l=>/\bserving\b/i.test(l))||ls.find(l=>/^[\w\s.]+,?\s*(FL|Florida|GA|Georgia|NC|SC|TN|AL)\b/i.test(l)&&/\bcounty|counties|area|lakeland|tampa|orlando\b/i.test(l));
  if(areaLine){
    const serving=areaLine.match(/serving\s+(.+)/i);
    fields.area=cleanLine(serving?serving[1]:areaLine).replace(/[.,;]+$/,'').slice(0,120);
    found.push('service area');
  }else missing.push('service area');

  // Hero headline: the first strong marketing line after the name — short, declarative, not a section label.
  const nameIndex=nameLine?ls.indexOf(nameLine):0;
  const headLine=ls.slice(nameIndex+1,nameIndex+8).find(l=>l.length>=20&&l.length<=160&&!PHONE_RE.test(l)&&!EMAIL_RE.test(l)&&!SECTION_RE.test(l)&&!/^(call|visit|www|serving|licensed)/i.test(l)&&!l.endsWith('?')&&/\./.test(l));
  if(headLine){fields.headline=cleanLine(headLine).slice(0,120).replace(/[.,;]+$/,'');found.push('hero headline');}else missing.push('hero headline');

  // Subheadline: the next declarative sentence after the headline that no other rule consumed.
  let subLine='';
  if(headLine){
    const headIdx=ls.indexOf(headLine);
    subLine=ls.slice(headIdx+1,headIdx+4).find(l=>l!==areaLine&&l.length>=25&&l.length<=220&&!PHONE_RE.test(l)&&!EMAIL_RE.test(l)&&!SECTION_RE.test(l)&&!STEP_RE.test(l)&&!/^[•\-\*◦▪]/.test(l)&&!l.endsWith('?')&&/\./.test(l)&&!/^(call|visit|www)/i.test(l))||'';
  }
  if(subLine){fields.subheadline=cleanLine(subLine).slice(0,300);found.push('subheadline');}
  else missing.push('subheadline — write one or leave blank');

  // Eyebrow tagline and CTA label are almost never literal brochure lines; unless found they are
  // cleared so unrelated preset copy never mixes into another trade.
  missing.push('eyebrow tagline — write one or leave blank');
  missing.push('call-to-action button label — write one or leave blank');
  missing.push('highlight stats strip — add real numbers or leave blank');

  // Bulleted services/features → pillars. Bullets: "• ", "- ", "* " or ALL-CAPS service words in a services section.
  const bullets=ls.filter(l=>/^[•\-\*◦▪]/.test(l)&&l.length>10).map(l=>l.replace(/^[•\-\*◦▪]\s*/,''));
  const servicesIdx=ls.findIndex(l=>SECTION_RE.test(l)&&/^(services|what we do|our services)/i.test(l));
  const sectionLines=servicesIdx>=0?ls.slice(servicesIdx+1,servicesIdx+9).filter(l=>!SECTION_RE.test(l)&&l.length>15&&l.length<200&&!l.endsWith('?')):[];
  const bulletSrc=[...bullets];
  for(const l of sectionLines)if(bulletSrc.length<3&&!bulletSrc.includes(l)&&/^[A-Z0-9]/.test(l))bulletSrc.push(l);
  const pillars=[];
  for(const b of bulletSrc.slice(0,6)){
    if(pillars.length>=3)break;
    // Split "Title — description" / "Title: description" / sentence fallbacks.
    let title='',body='';
    const dash=b.match(/^([^:—–]{3,60}?)\s*[:—–-]\s+(.{10,})$/);
    if(dash){title=dash[1];body=dash[2];}
    else{title=b.slice(0,60).split(/[,;]/)[0];body=b.slice(title.length).replace(/^[,;.\s]+/,'')||b;}
    if(title&&!/^(services|what we do)/i.test(title))pillars.push({title:cleanLine(title).replace(/[.,;]+$/,'').slice(0,90),body:cleanLine(body).slice(0,400)});
  }
  if(pillars.length>=3){fields.pillars=pillars.slice(0,3);found.push('service pillars');}else missing.push('service pillars (found '+pillars.length+' of 3)');

  // Numbered steps → process.
  const stepLines=[];
  for(const l of ls){const s=l.match(STEP_RE);if(s&&Number(s[1])>=1&&Number(s[1])<=3&&s[2].length>8)stepLines[Number(s[1])-1]=s[2];}
  const steps=stepLines.filter(Boolean).slice(0,3);
  if(steps.length>=3){
    fields.steps=steps.map(l=>{
      const dash=l.match(/^([^:—–]{3,60}?)\s*[:—–-]\s+(.{10,})$/);
      return dash?{title:cleanLine(dash[1]).slice(0,90),body:cleanLine(dash[2]).slice(0,400)}:{title:cleanLine(l).slice(0,90),body:''};
    });
    found.push('3-step process');
  }else missing.push('3-step process (found '+steps.length+' of 3)');

  // FAQ entries: a line ending with "?" answered by the next line.
  const faqs=[];
  for(let i=0;i<ls.length-1&&faqs.length<3;i++){
    if(/\?\s*$/.test(ls[i])&&ls[i].length<200&&!/\?\s*$/.test(ls[i+1])&&ls[i+1].length>20){
      faqs.push({question:cleanLine(ls[i]).slice(0,200),answer:cleanLine(ls[i+1]).slice(0,650)});
      i++;
    }
  }
  if(faqs.length){fields.faqs=faqs;found.push('FAQ entries');}else missing.push('FAQ entries');

  return {fields,missing,found};
}

/** Merge mapped fields into a draft config object, covering exactly the draft slots. */
export function applyIntake(config,fields){
  const out={...config};
  for(const key of ['brand','headline','area','email','phone'])if(typeof fields[key]==='string'&&fields[key])out[key]=fields[key];
  // Brochure-omitted eyebrow/subheadline/CTA copy is cleared rather than left as unrelated preset text.
  for(const key of ['tagline','subheadline','cta'])out[key]=typeof fields[key]==='string'?fields[key]:'';
  // Highlight stats are never invented: brochure-omitted metrics clear the preset strip entirely.
  if(!Array.isArray(fields.metrics))out.metrics=[];
  if(Array.isArray(fields.pillars))out.pillars=out.pillars.map((row,i)=>({...row,...(fields.pillars[i]||{})}));
  if(Array.isArray(fields.steps))out.steps=out.steps.map((row,i)=>({...row,...(fields.steps[i]||{})}));
  if(Array.isArray(fields.faqs))out.faqs=out.faqs.map((row,i)=>({...row,...(fields.faqs[i]||{})}));
  return out;
}
