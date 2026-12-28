import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const page = p => readFile(new URL(`../${p}`, import.meta.url), 'utf8');
const PILOT = 'Field pilot access ↗';

test('homepage uses the simplified layout: pilot access is a status pill, sandbox link lives quietly in the footer', async () => {
  const html = await page('index.html');
  assert.ok(!html.includes('owner-strip'), 'no competing owner-strip CTAs on the homepage');
  assert.ok(!html.includes('app-directory'), 'no modal app directory on the homepage');
  const card = html.match(/<article class="platform-card" id="field">[\s\S]*?<\/article>/)[0];
  assert.ok(card.includes('Pilot access'));
  assert.ok(card.includes('Open Field Services'));
  assert.ok(card.includes('MakeReadyProVerify™') && card.includes('WaterOpsPro™'), 'five field apps listed inline');
  const SANDBOX = 'https://engine.proverifyfield.com/reviewer';
  const occurrences = html.split(SANDBOX).length - 1;
  assert.equal(occurrences, 1, 'sandbox URL exactly once');
  const footer = html.match(/<footer>[\s\S]*?<\/footer>/)[0];
  assert.ok(footer.includes(SANDBOX) && footer.includes('IT Reviewer Sandbox'), 'quiet footer sandbox link');
  assert.ok(!html.match(/<header[\s\S]*?<\/header>/)[0].includes(SANDBOX), 'sandbox link not in the header');
  const nav = html.match(/<header[\s\S]*?<\/header>/)[0];
  assert.ok(nav.includes('>Platforms</a>') && nav.includes('>Sign in</a>'));
  assert.ok(!html.includes('Field pilot access'), 'pilot access link stays off the simplified homepage');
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
