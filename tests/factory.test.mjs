import test from 'node:test';
import assert from 'node:assert/strict';
import {PRESETS,THEMES,preset,renderSite,safeUrl,validateSite,httpsEndpoint} from '../factory-core.mjs';

test('five independent, complete presets and four themes',()=>{
 assert.equal(Object.keys(PRESETS).length,5);assert.equal(Object.keys(THEMES).length,4);
 for(const key of Object.keys(PRESETS)){
  const a=preset(key),b=preset(key);
  assert.equal(a.pillars.length,3);assert.equal(a.steps.length,3);assert.equal(a.metrics.length,3);
  assert.equal(a.faqs.length,3);assert.ok(a.leadForm&&a.faqEnabled);
  a.pillars[0].title='changed';assert.notEqual(a.pillars[0].title,b.pillars[0].title);
 }
});
test('all templates render standalone, with complete default sections and SEO',()=>{
 for(const key of Object.keys(PRESETS)){
  const c=preset(key);c.email='owner@example.invalid';c.websiteUrl='https://example.invalid/';
  const html=renderSite(c,{image:'data:image/webp;base64,AAAA'});
  for(const marker of ['<!doctype html>','name="viewport"','property="og:title"','property="og:description"','rel="canonical"','id="services"','id="process"','id="faq"','id="contact"','id="lead-form"','id="menu-toggle"','class="site-footer"','data:image/webp;base64,AAAA'])assert.ok(html.includes(marker),key+' missing '+marker);
  assert.equal((html.match(/class="card"/g)||[]).length,3);
  assert.equal((html.match(/class="step"/g)||[]).length,3);
  assert.ok(!/<script[^>]*\bsrc=|<link[^>]*rel="stylesheet"/i.test(html));
 }
});
test('forms, FAQ and image toggles really remove their respective elements',()=>{
 const c=preset('field');c.leadForm=false;c.faqEnabled=false;c.showImage=false;
 const html=renderSite(c,{image:'data:image/webp;base64,AAAA'});
 assert.ok(!html.includes('id="lead-form"'));assert.ok(!html.includes('id="faq"'));assert.ok(!html.includes('<img src='));
 assert.ok(html.includes('id="contact"'));
});
test('safe escaping and URL validation prevent injecting code',()=>{
 const c=preset('field');c.brand='<script>alert(1)</script>';c.headline='<img onerror="x">';c.ctaUrl='javascript:alert(1)';c.email='x@example.invalid';c.endpoint='https://example.invalid/" onsubmit="evil';
 assert.equal(safeUrl(c.ctaUrl),'#contact');assert.equal(safeUrl('data:text/html,x'),'#contact');assert.equal(httpsEndpoint('http://example.com/'),'');
 const html=renderSite(c);assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));assert.ok(!html.includes('<img onerror='));
 assert.ok(validateSite(c).some(x=>x.includes('primary CTA')));
 assert.equal(safeUrl('#contact'),'#contact');assert.equal(safeUrl('https://example.invalid/demo'),'https://example.invalid/demo');
});
test('lead form uses preview guard, actual configured HTTPS POST or email draft; no false submission',()=>{
 const c=preset('surplus');c.email='owner@example.invalid';
 let html=renderSite(c,{preview:true});assert.ok(html.includes('data-preview="true"'));assert.ok(html.includes('no inquiry was sent'));
 html=renderSite(c);assert.ok(html.includes('data-delivery="email"'));assert.ok(html.includes('Prepare inquiry email'));assert.ok(html.includes('nothing has been submitted automatically'));
 c.endpoint='https://example.invalid/post';
 html=renderSite(c);assert.ok(html.includes('action="https://example.invalid/post" method="post"'));assert.ok(html.includes('data-delivery="post"'));
 assert.ok(!renderSite(c,{preview:true}).includes('action="https://example.invalid/post"'));
});
test('validate production exports and provide distinct legal disclosures',()=>{
 const c=preset('surplus');assert.ok(validateSite(c).some(x=>x.includes('lead delivery')));
 c.email='owner@example.invalid';assert.deepEqual(validateSite(c),[]);
 assert.ok(renderSite(c).includes('§45.033'));assert.ok(renderSite(c).includes('§197.582'));
 const health=preset('health');assert.ok(renderSite(health).includes('Do not submit protected health information'));
});

test('custom palette, typography and layouts are safe and responsive',async()=>{
 const {LAYOUTS,FONTS,resolveTheme,contrast}=await import('../factory-design.mjs');
 const c=preset('field');c.customPalette=true;c.customBackground='#777777';c.customAccent='#777777';c.layout='editorial';c.font='executive';
 const t=resolveTheme(c,THEMES.obsidian);
 assert.equal(t.bg,'#777777');assert.ok(contrast(t.accent,t.onAccent)>=4.5);
 assert.ok(contrast(t.bg,t.ink)>=4.5);
 const html=renderSite(c);assert.ok(html.includes('class="layout-editorial"'));assert.ok(html.includes('--heading-font:Georgia'));assert.ok(html.includes('--accent:#777777'));
 c.customBackground='red;}body{display:none';c.font='";};';c.layout='"><script>';
 assert.ok(!renderSite(c).includes('red;}body'));assert.ok(!renderSite(c).includes('class="layout-"><script>'));
 assert.equal(Object.keys(LAYOUTS).length,4);assert.equal(Object.keys(FONTS).length,5);
});

test('multi-page package links and canonical SEO work without runtime dependencies',async()=>{
 const {renderPackage}=await import('../factory-core.mjs');const {zipFiles,crc32}=await import('../factory-design.mjs');
 const c=preset('surplus');c.siteMode='multi';c.websiteUrl='https://example.invalid/';c.email='owner@example.invalid';c.logoData='data:image/png;base64,AAAA';
 const files=renderPackage(c,{image:'data:image/webp;base64,AAAA'});
 assert.deepEqual(Object.keys(files),['index.html','services.html','about.html','contact.html','sitemap.xml','robots.txt','DEPLOY.txt']);
 assert.match(files['index.html'],/href="contact.html#contact"/);
 assert.match(files['services.html'],/id="services"/);
 assert.match(files['about.html'],/id="faq"/);
 assert.match(files['contact.html'],/id="lead-form"/);
 assert.ok(!files['index.html'].includes('id="lead-form"'));
 assert.match(files['services.html'],/rel="canonical" href="https:\/\/example.invalid\/services.html"/);
 assert.match(files['index.html'],/class="brand-logo"/);
 assert.match(files['sitemap.xml'],/contact.html/);
 const zip=new Uint8Array(await zipFiles(files).arrayBuffer());assert.equal(new DataView(zip.buffer).getUint32(0,true),0x04034b50);assert.equal(new DataView(zip.buffer).getUint32(zip.length-22,true),0x06054b50);
 assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
 c.siteMode='single';assert.ok(renderPackage(c)['index.html'].includes('id="lead-form"'));
});
