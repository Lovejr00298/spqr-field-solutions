"""Browser acceptance: Field pilot access placement and the 4-screen sample inspection."""
from pathlib import Path
import functools,http.server,os,threading,re
from playwright.sync_api import sync_playwright,expect
import mimetypes;mimetypes.add_type('image/webp','.webp')
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
screens=os.environ.get('SQPR_SCREENSHOTS')
def no_overflow(page,width):
 assert page.evaluate('document.documentElement.scrollWidth')<=width,'horizontal overflow at '+str(width)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 for width in (320,390,768,1440):
  page=browser.new_page(viewport={'width':width,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  nav=page.locator('header .nav-min')
  expect(nav.get_by_role('link',name='Platforms')).to_be_visible()
  expect(nav.get_by_role('link',name='Sign in')).to_be_visible()
  sandbox=page.locator('footer a[data-sandbox]')
  expect(sandbox).to_have_count(1)
  assert sandbox.get_attribute('href').startswith('https://engine.proverifyfield.com/reviewer'),'sandbox footer href changed'
  assert page.locator('header a[data-sandbox]').count()==0,'sandbox link leaked into the header'
  card=page.locator('#field.platform-card')
  expect(card.locator('.pill')).to_have_text('Pilot access')
  expect(card.get_by_role('link',name='Open Field Services')).to_be_visible()
  expect(card.locator('.platform-apps')).to_contain_text('MakeReadyProVerify™')
  expect(card.locator('.platform-apps')).to_contain_text('WaterOpsPro™')
  expect(page.locator('#real .pill')).to_have_text('Live')
  expect(page.locator('#health .pill')).to_have_text('In development')
  for pid in ('field','real','health'):
   box=page.locator(f'#{pid} .platform-btn').bounding_box()
   assert box['height']>=44,f'tap target under 44px on #{pid}'
  expect(page.locator('.factory-band')).to_contain_text('Turn a public brochure into a mobile-ready website draft')
  expect(page.locator('.trust-strip')).to_contain_text('Based in Central Florida')
  expect(page.locator('footer')).to_contain_text('863-430-8183')
  expect(page.locator('footer')).to_contain_text('Terms')
  expect(page.locator('footer')).to_contain_text('Privacy')
  for img in page.locator('.platform-cover').all():
   assert img.get_attribute('alt') and len(img.get_attribute('alt'))>30,'cover image missing descriptive alt'
  no_overflow(page,width)
  if screens:page.screenshot(path=f'{screens}/home-{width}.png')
  card.get_by_role('link',name='Open Field Services').click();page.wait_for_url(re.compile(r'/field-services/$'))
  page.goto(url+'field-services/')
  top=page.locator('.value-banner').get_by_role('link',name='Field pilot access ↗')
  expect(top).to_be_visible()
  assert top.bounding_box()['y']<page.locator('.profession-hero').bounding_box()['y']
  if screens:page.screenshot(path=f'{screens}/field-top-{width}.png')
  demo=page.locator('[data-inspection-demo]');demo.scroll_into_view_if_needed()
  step=demo.locator('#step')
  expect(demo.locator('#screen-1')).to_be_visible();expect(demo.locator('#screen-1 h3')).to_have_text('Pre-Inspection & Safety Gate')
  expect(demo.locator('#screen-1')).to_contain_text('Captured GPS');expect(demo.locator('#screen-1')).to_contain_text('Signed in 7:42 AM')
  expect(demo.locator('#demo-back')).to_be_disabled()
  if screens:demo.screenshot(path=f'{screens}/demo1-{width}.png')
  step.click();expect(demo.locator('#screen-2')).to_be_visible();expect(demo.locator('#screen-1')).to_be_hidden()
  expect(demo.locator('#screen-2 .gate.hold')).to_have_text('HOLD · Release blocked')
  expect(demo.locator('#screen-2 .release')).to_be_disabled();expect(demo.locator('#screen-2 .severity')).to_have_text('CRITICAL')
  if screens:demo.screenshot(path=f'{screens}/demo2-{width}.png')
  step.click();expect(demo.locator('#screen-3')).to_be_visible()
  expect(demo.locator('#screen-3 .audit li')).to_have_count(3);expect(demo.locator('#screen-3')).to_contain_text('Original result retained')
  if screens:demo.screenshot(path=f'{screens}/demo3-{width}.png')
  step.click();expect(demo.locator('#screen-4')).to_be_visible();expect(demo.locator('#screen-4 .pass-badge')).to_have_text('PASS')
  demo.locator('#release-job').click();expect(demo.locator('#release-status')).to_contain_text('RELEASED');expect(demo.locator('#release-job')).to_be_disabled()
  if screens:demo.screenshot(path=f'{screens}/demo4-{width}.png')
  demo.locator('#tab-2').click();expect(demo.locator('#screen-2')).to_be_visible()
  demo.locator('#demo-back').click();expect(demo.locator('#screen-1')).to_be_visible()
  demo.locator('#tab-4').click();demo.locator('#reset').click();expect(demo.locator('#screen-1')).to_be_visible();expect(demo.locator('#release-job')).to_be_enabled()
  no_overflow(page,width)
  for other in ('real-estate/','healthcare/'):
   page.goto(url+other);expect(page.locator('body')).not_to_contain_text('Field pilot access');no_overflow(page,width)
  assert not errors,errors
  print(f'PASS {width}px: pilot access placement, 4-screen inspection, HOLD lock, re-verification, release')
  page.close()
 browser.close()
print('field demo checks passed')
