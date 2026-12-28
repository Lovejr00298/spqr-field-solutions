import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {extractPdfText,mapBrochure,applyIntake,INTAKE_PRIVACY_REMINDER} from '../factory-intake.mjs';
import {preset} from '../factory-core.mjs';

const brochure=fs.readFileSync(new URL('./fixtures/oakridge-brochure.txt',import.meta.url),'utf8');

/** Build a minimal one-page PDF whose text stream is FlateDecode-compressed. */
function makePdf(text){
  const esc=text.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
  const lines=esc.split('\n');
  let stream='BT /F1 12 Tf 50 750 Td\n'+lines.map(l=>`(${l}) Tj T*`).join('\n')+'\nET';
  // Break lines: approximate with a leading Td offset on the first and T* afterwards needs a leading set; keep simple.
  stream='BT /F1 12 Tf 14 TL 50 750 Td\n'+lines.map(l=>`(${l}) Tj T*`).join('\n')+'\nET';
  const compressed=zlib.deflateSync(Buffer.from(stream,'latin1'));
  const objects=[];
  objects[1]='<< /Type /Catalog /Pages 2 0 R >>';
  objects[2]='<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  objects[3]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>';
  objects[5]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  let pdf='%PDF-1.4\n';const offsets=[];
  for(const n of [1,2,3,5]){offsets[n]=Buffer.byteLength(pdf,'latin1');pdf+=`${n} 0 obj\n${objects[n]}\nendobj\n`;}
  offsets[4]=Buffer.byteLength(pdf,'latin1');
  pdf+=`4 0 obj\n<< /Length ${compressed.length} /Filter /FlateDecode >>\nstream\n`;
  const head=Buffer.from(pdf,'latin1');
  const tail=Buffer.from('\nendstream\nendobj\n','latin1');
  let body=Buffer.concat([head,compressed,tail]);
  const xref=body.length;
  let trailer=`xref\n0 6\n0000000000 65535 f \n`;
  for(const n of [1,2,3,4,5])trailer+=String(offsets[n]).padStart(10,'0')+' 00000 n \n';
  trailer+=`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.concat([body,Buffer.from(trailer,'latin1')]);
}

test('brochure text maps into every draft field group without invention',()=>{
  const {fields,missing,found}=mapBrochure(brochure);
  assert.equal(fields.brand,'OAKRIDGE EXTERIOR SERVICES');
  assert.equal(fields.headline,'Your Lakeland home deserves an exterior that looks cared for all year');
  assert.ok(fields.headline.length<=120);
  assert.equal(fields.phone,'863-555-0134');
  assert.equal(fields.email,'hello@oakridgeexteriorservices.example');
  assert.ok(fields.area.includes('Lakeland')&&fields.area.includes('Polk County'));
  assert.equal(fields.pillars.length,3);
  assert.equal(fields.pillars[0].title,'Pressure Washing');
  assert.ok(fields.pillars[1].body.includes('low-pressure'));
  assert.equal(fields.steps.length,3);
  assert.equal(fields.steps[0].title,'Walk the property');
  assert.equal(fields.faqs.length,3);
  assert.ok(fields.faqs[0].question.endsWith('?'));
  assert.equal(missing.length,4,missing.join(';')); // eyebrow, subheadline, CTA copy and highlight stats are never invented
  assert.ok(missing.every(m=>m.includes('leave blank')),missing.join(';'));
  assert.ok(found.includes('service pillars')&&found.includes('3-step process'));
});

test('applyIntake fills the draft slots in place, preserving template structure',()=>{
  const {fields}=mapBrochure(brochure);
  const config=applyIntake(preset('field'),fields);
  assert.equal(config.brand,'OAKRIDGE EXTERIOR SERVICES');
  assert.equal(config.pillars.length,3);
  assert.equal(config.steps.length,3);
  assert.equal(config.faqs.length,3);
  assert.equal(config.theme,'obsidian'); // untouched by intake
  assert.equal(config.layout,'split');
  // Preset eyebrow/subheadline/CTA copy from another trade is cleared, not mixed in.
  const presetConfig=preset('field');
  assert.ok(presetConfig.tagline&&presetConfig.subheadline&&presetConfig.cta,'preset starts with template copy');
  assert.equal(config.tagline,'');
  assert.equal(config.subheadline,'');
  assert.equal(config.cta,'');
  assert.equal(config.metrics.length,0,'field-inspection highlight stats are cleared, not mixed in');
});

test('missing facts are reported as needing review, never invented',()=>{
  const {fields,missing}=mapBrochure('ACME TEST CO\nWe do things.\n863-555-0100');
  assert.ok(!fields.email,'no email in source means no email mapped');
  assert.ok(missing.some(m=>m.includes('contact email')));
  assert.ok(missing.some(m=>m.includes('service pillars')));
  assert.ok(missing.some(m=>m.includes('FAQ')));
  assert.ok(!fields.pillars);
});

test('PDF text extraction reads FlateDecode streams with Tj operators',async()=>{
  const pdf=makePdf('OAKRIDGE EXTERIOR SERVICES\nServing Lakeland and Polk County\n863-555-0134');
  const text=await extractPdfText(new Uint8Array(pdf).buffer);
  assert.ok(text.includes('OAKRIDGE EXTERIOR SERVICES'),text.slice(0,200));
  assert.ok(text.includes('863-555-0134'));
  const {fields}=mapBrochure(text);
  assert.equal(fields.brand,'OAKRIDGE EXTERIOR SERVICES');
  assert.equal(fields.phone,'863-555-0134');
});

test('extraction returns empty string when no text is extractable',async()=>{
  const text=await extractPdfText(new TextEncoder().encode('%PDF-1.4 empty').buffer);
  assert.equal(text,'');
});

test('privacy reminder bans IDs, SSNs, bank details and W-9s',()=>{
  for(const word of ['IDs','Social Security','bank','W-9'])assert.ok(INTAKE_PRIVACY_REMINDER.includes(word));
});
