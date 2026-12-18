import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const page = p => readFile(new URL(`../${p}`, import.meta.url), 'utf8');
const PILOT = 'Field pilot access ↗';

test('Field pilot access lives in the Field Services door, not the generic customer footer', async () => {
  const html = await page('index.html');
  const door = html.match(/<article class="gateway-door door-field" id="field"[\s\S]*?<\/article>/)[0];
  assert.ok(door.includes(`href="/field-services/#access" data-pilot-access>${PILOT}`));
  const access = html.match(/<section class="wrap gateway-access" id="access">[\s\S]*?<\/section>/)[0];
  assert.ok(!access.includes(PILOT));
  assert.equal(html.split(PILOT).length - 1, 1);
});

test('/field-services shows Field pilot access at the top, before the hero', async () => {
  const html = await page('field-services/index.html');
  const pilot = html.indexOf(PILOT), hero = html.indexOf('class="wrap profession-hero"');
  assert.ok(pilot > 0 && pilot < hero);
  assert.ok(html.includes('id="access"'));
});

test('sample inspection has the four engine screens in order', async () => {
  const html = await page('field-services/index.html');
  const titles = ['Pre-Inspection &amp; Safety Gate', 'Active HOLD / Defect Lock', 'Corrective Action &amp; Re-Verification', 'Final Inspection Report &amp; Supervisor Release'];
  const at = titles.map(t => html.indexOf(t));
  assert.ok(at.every((v, i) => v > 0 && (i === 0 || v > at[i - 1])), at.join());
  for (const t of ['Captured GPS', 'HOLD · Release blocked', 'CRITICAL', 'Original evidence reference', 'Action actually taken', 'Original result retained', 'Re-verification result', 'pass-badge', 'Approve release']) assert.ok(html.includes(t), t);
  assert.ok(/<button type="button" class="release" disabled>/.test(html));
});

test('pilot access stays off real-estate and healthcare pages', async () => {
  for (const p of ['real-estate/index.html', 'healthcare/index.html']) assert.ok(!(await page(p)).includes(PILOT), p);
});
