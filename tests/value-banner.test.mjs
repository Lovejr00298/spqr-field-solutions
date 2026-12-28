import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const HEADLINE = 'Eliminate Costly Return Jobsite Visits Before Crews Leave the Site.';
const SUBTEXT = 'Unnecessary return jobsite visits cost you revenue, production, and time by forcing you to redeploy expensive equipment and personnel due to missing and inaccurate information. We build customized, SOP-locked verification apps to help reduce or eliminate those visits.';
const page = p => readFile(new URL(`../${p}`, import.meta.url), 'utf8');

test('homepage Field Services card leads with the return-visit outcome; other cards do not', async () => {
  const html = await page('index.html');
  const card = html.match(/<article class="platform-card" id="field">[\s\S]*?<\/article>/)[0];
  assert.ok(card.includes('Eliminate costly return jobsite visits before crews leave the site.'));
  for (const id of ['real', 'health']) {
    const other = html.match(new RegExp(`<article class="platform-card" id="${id}"[\\s\\S]*?<\\/article>`));
    assert.ok(other && !other[0].includes('jobsite visits'), id);
  }
});

test('/field-services opens with the value banner before the hero', async () => {
  const html = await page('field-services/index.html');
  const banner = html.indexOf('class="value-banner"'), hero = html.indexOf('class="wrap profession-hero"');
  assert.ok(banner > 0 && banner < hero);
  assert.ok(html.includes(HEADLINE) && html.includes(SUBTEXT));
});

test('value statement stays off real-estate and healthcare pages', async () => {
  for (const p of ['real-estate/index.html', 'healthcare/index.html']) assert.ok(!(await page(p)).includes(HEADLINE), p);
});
