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
