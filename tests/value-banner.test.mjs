import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const HEADLINE = 'Eliminate Costly Return Jobsite Visits Before Crews Leave the Site.';
const SUBTEXT = 'Unnecessary return jobsite visits cost you revenue, production, and time by forcing you to redeploy expensive equipment and personnel due to missing and inaccurate information. We build customized, SOP-locked verification apps to help reduce or eliminate those visits.';
const page = p => readFile(new URL(`../${p}`, import.meta.url), 'utf8');

test('homepage Field Services door carries the return-visit value statement', async () => {
  const html = await page('index.html');
  const door = html.match(/<article class="gateway-door door-field" id="field"[\s\S]*?<\/article>/)[0];
  assert.ok(door.includes(HEADLINE) && door.includes(SUBTEXT));
  for (const id of ['real', 'health']) {
    const other = html.match(new RegExp(`<a class="gateway-door" id="${id}"[\\s\\S]*?</a>`));
    if (other) assert.ok(!other[0].includes(HEADLINE));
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
