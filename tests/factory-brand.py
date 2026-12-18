"""Browser acceptance for palettes, custom brand colors, layouts, fonts, monogram and section toggles."""
from pathlib import Path
import functools,http.server,os,threading
from playwright.sync_api import sync_playwright,expect
import mimetypes;mimetypes.add_type('image/webp','.webp')
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
screens=os.environ.get('SQPR_SCREENSHOTS')
import time
def wait_var(frame,name,check):
 for _ in range(100):
  try:
   v=var(frame,name)
   if check(v):return v
  except Exception:pass
  time.sleep(.1)
 raise AssertionError(name+' never matched; last '+repr(v))
var=lambda frame,name:frame.locator('body').evaluate(f'e=>getComputedStyle(e).getPropertyValue("{name}").trim()')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 for width in (320,390,768,1440):
  context=browser.new_context(viewport={'width':width,'height':900},accept_downloads=True)
  page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url+'website-factory.html')
  frame=page.frame_locator('#preview-frame')
  expect(page.locator('#theme-list button')).to_have_count(10)
  for name in ('Crimson & Charcoal','Royal Blue & Silver','Terracotta & Sand','Forest Green & Cream','Midnight Purple & Gold','Industrial Amber & Steel'):
   expect(page.locator('#theme-list button').filter(has_text=name)).to_have_count(1)
  page.locator('[data-theme="royal"]').click()
  wait_var(frame,'--primary',lambda v:v=='#1d4ed8')
  # Custom brand colors via hex inputs, applied live.
  page.locator('#customPalette').check()
  page.locator('#customPrimaryHex').fill('#7a1f5c')
  page.locator('#customAccentHex').fill('f60')
  page.locator('#customBackgroundHex').fill('#fdfaf3')
  page.locator('#customTextMode').select_option('dark')
  expect(page.locator('#customPrimary')).to_have_value('#7a1f5c')
  expect(page.locator('#customAccent')).to_have_value('#ff6600')
  page.locator('#customAccentHex').fill('#zzz')
  expect(page.locator('#customAccentHex')).to_have_attribute('aria-invalid','true')
  page.locator('#customAccentHex').blur()
  expect(page.locator('#customAccentHex')).to_have_value('#ff6600')
  wait_var(frame,'--primary',lambda v:v=='#7a1f5c')
  assert var(frame,'--accent')=='#ff6600' and var(frame,'--bg')=='#fdfaf3' and var(frame,'--ink')=='#111827'
  page.locator('#customTextMode').select_option('light')
  expect(page.locator('#contrast-note')).to_contain_text('adjusted')
  page.locator('#customTextMode').select_option('dark')
  # Layout styles and font pairings.
  labels=page.locator('#layout option').all_inner_texts()
  assert labels[:4]==['Executive Modern','Bold Contractor / Field Ops','Clean Light Corporate','High-Converting Landing Page'],labels
  fonts=page.locator('#font option').all_inner_texts()
  assert fonts[:3]==['Clean Geometric Sans','Editorial Serif + Sans','Technical Mono + Sans'],fonts
  page.locator('#layout').select_option('contractor');expect(frame.locator('body')).to_have_class('layout-contractor')
  page.locator('#font').select_option('technical')
  wait_var(frame,'--heading-font',lambda v:'monospace' in v)
  page.locator('#layout').select_option('compact');expect(frame.locator('.cta-band')).to_have_count(1)
  # Monogram badge when no logo is uploaded.
  page.locator('#monogramText').fill('pq')
  page.locator('#monogramShape').select_option('shield')
  expect(frame.locator('.brand-mark')).to_have_text('PQ');expect(frame.locator('.brand-mark')).to_have_class('brand-mark shape-shield')
  expect(page.locator('#monogram-preview svg')).to_be_visible()
  with page.expect_download() as d:page.locator('#download-monogram').click()
  assert d.value.suggested_filename.endswith('-badge.svg') and Path(d.value.path()).read_text().startswith('<svg')
  # Section toggles.
  page.locator('#brand').fill('Peak Quality Field Ops');page.locator('#email').fill('qa@example.invalid')
  page.locator('#area').fill('Polk County, Hillsborough County, Pasco County')
  page.locator('#pricingEnabled').check();page.locator('#tiers-0-price').fill('$349')
  expect(frame.locator('#pricing .tier')).to_have_count(3);expect(frame.locator('#pricing')).to_contain_text('$349')
  page.locator('#testimonialsEnabled').check()
  expect(page.locator('#launch-checks')).to_contain_text('○ Testimonials are real')
  for i in range(3):page.locator(f'#testimonials-{i}-quote').fill(f'Crew finished on time, job {i}.');page.locator(f'#testimonials-{i}-name').fill(f'Client {i}, Tampa')
  expect(frame.locator('#testimonials .quote')).to_have_count(3)
  expect(page.locator('#launch-checks')).to_contain_text('✓ Testimonials are real')
  page.locator('#areaBadges').check();expect(frame.locator('#service-area li')).to_have_count(3)
  page.locator('#faqEnabled').uncheck();expect(frame.locator('#faq')).to_have_count(0)
  page.locator('#faqEnabled').check();expect(frame.locator('#faq details')).to_have_count(3)
  page.locator('#pricingEnabled').uncheck();expect(frame.locator('#pricing')).to_have_count(0);page.locator('#pricingEnabled').check()
  # Exported HTML carries every choice.
  with page.expect_download() as d:page.locator('#download-html').click()
  html=Path(d.value.path()).read_text()
  for s in ('--primary:#7a1f5c','--accent:#ff6600','class="layout-compact"','monospace','id="pricing"','$349','id="testimonials"','id="service-area"','id="faq"','shape-shield','>PQ<'):assert s in html,s
  # Saved project keeps the new settings after reload.
  page.reload()
  expect(page.locator('#customPrimaryHex')).to_have_value('#7a1f5c');expect(page.locator('#pricingEnabled')).to_be_checked();expect(page.locator('#monogramShape')).to_have_value('shield')
  if width<=760:page.locator('#view-preview').click()
  else:page.locator('#desktop-view').click()
  expect(frame.locator('#pricing .tier')).to_have_count(3)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  assert frame.locator('body').evaluate('(e)=>e.scrollWidth<=e.ownerDocument.documentElement.clientWidth'),width
  if screens and width in (390,1440):
   frame.locator('#pricing').scroll_into_view_if_needed();page.screenshot(path=str(Path(screens)/f'brand-preview-{width}.png'))
   if width==1440:
    page.locator('#customPalette').scroll_into_view_if_needed();page.screenshot(path=str(Path(screens)/'brand-editor-1440.png'))
  assert not errors,errors
  context.close()
 browser.close()
print('factory brand studio checks passed')
