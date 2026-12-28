"""Browser acceptance for the parent site and exported single-file websites.
All lead delivery is simulated/intercepted; no inquiry is sent to a live provider.
Run: CHROMIUM_PATH=/path/to/chromium python tests/factory-browser.py
"""
from pathlib import Path
import functools, http.server, os, threading, tempfile
from playwright.sync_api import sync_playwright, expect

import mimetypes;mimetypes.add_type('image/webp','.webp')
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
screens=os.environ.get('SQPR_SCREENSHOTS')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 for width in (320,390,768,1440):
  ctx=browser.new_context(viewport={'width':width,'height':900},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
  page=ctx.new_page()
  errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  expect(page.locator('header.bar')).to_be_visible()
  expect(page.locator('.nav-min').get_by_role('link',name='Platforms')).to_be_visible()
  expect(page.locator('.nav-min').get_by_role('link',name='Sign in')).to_be_visible()
  assert page.locator('.owner-strip').count()==0,'competing owner-strip CTAs must stay off the simplified homepage'
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  expect(page.locator('.platform-card')).to_have_count(3)
  expect(page.locator('#platforms')).to_be_visible()
  expect(page.locator('.factory-band')).to_contain_text('Turn a public brochure into a mobile-ready website draft')
  assert page.locator('#brief').count()==0
  page.locator('#real').get_by_role('link',name='Open EquitySurplusPro').click()
  expect(page.locator('h1')).to_have_text('SQPR EquitySurplusPro™')
  assert 'Real Estate' in page.title()
  page.locator('#category').select_option(index=2)
  expect(page.locator('#example')).to_contain_text('bankruptcy case')
  expect(page.locator('#contact')).to_contain_text('not a licensed real estate broker')
  assert 'patient' not in page.locator('#contact').inner_text().lower()
  assert page.locator('.quick-strip li').count()==3
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.goto(url+'field-services/')
  expect(page.locator('h1')).to_have_text('ProVerifyField™')
  expect(page.locator('#contact')).to_contain_text('safety-hold workflow software')
  assert 'patient' not in page.locator('#contact').inner_text().lower()
  page.locator('#step').click(); expect(page.locator('#screen-2 .gate.hold')).to_have_text('HOLD · Release blocked')
  page.locator('#step').click(); page.locator('#step').click(); page.locator('#release-job').click(); expect(page.locator('#release-status')).to_contain_text('RELEASED')
  page.locator('#reset').click(); expect(page.locator('#screen-1')).to_be_visible()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.goto(url+'healthcare/')
  expect(page.locator('h1')).to_have_text('ClearPathHealth™')
  expect(page.locator('#contact')).to_contain_text('protected health information')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.goto(url+'?reviewer=test-code-123')
  expect(page.locator('.footer-sandbox')).to_have_attribute('href','https://engine.proverifyfield.com/reviewer?code=test-code-123')
  assert 'reviewer=' not in page.url
  page.mouse.wheel(0,1500); page.wait_for_timeout(200)
  assert abs(page.locator('header.bar').bounding_box()['y'])<1,'sticky top bar must stay pinned'
  page.goto(url+'website-factory.html')
  expect(page.locator('.eco-strip .eco-sandbox')).to_have_attribute('href','https://engine.proverifyfield.com/reviewer?code=test-code-123')
  page.evaluate("localStorage.removeItem('sqpr-reviewer-code')")
  page.goto(url)
  expect(page.locator('.footer-sandbox')).to_have_attribute('href','https://engine.proverifyfield.com/reviewer')
  assert page.locator('#app-directory').count()==0,'modal directory must stay off the simplified homepage'
  page.goto(url+'field-services/')
  page.get_by_role('button',name='Open app directory').click()
  expect(page.locator('#app-directory')).to_be_visible()
  assert page.locator('#app-directory .directory-entry').count()==9
  expect(page.locator('#app-directory .directory-sandbox')).to_have_attribute('href','https://engine.proverifyfield.com/reviewer')
  for product in ['SQPR EquitySurplusPro','ProVerifyField','MakeReadyProVerify','BuildOutProVerify','RoofRepairVerify','TrackProVerify','WaterOpsPro','ClearPathHealth']:
   expect(page.locator('#app-directory')).to_contain_text(product)
  expect(page.locator('#app-directory a').first).to_have_attribute('href','https://realdeals.proverifyfield.com/')
  if screens and width==390:page.screenshot(path=str(Path(screens)/'directory-phone.png'))
  page.locator('#app-directory .directory-entry').filter(has_text='TrackProVerify').click()
  expect(page.locator('#app-directory')).to_be_hidden()
  expect(page.locator('#service')).to_have_value('TrackProVerify™')
  # Real in-page delivery is tested with a fictional, intercepted response only.
  incoming=[]
  def reject_inquiry(route):
   incoming.append(route.request.post_data_json)
   route.fulfill(status=503,json={'accepted':False,'message':'Temporary unavailable'})
  page.route('**/api/inquiry',reject_inquiry)
  page.locator('#account').fill('qa@example.invalid')
  page.locator('#business').fill('Fictional QA')
  page.locator('#need').fill('Fictional test inquiry, do not contact')
  page.locator('[name=consent]').check()
  page.get_by_role('button',name='Submit',exact=True).click()
  expect(page.locator('#delivery')).to_contain_text('Temporary unavailable')
  expect(page.locator('#need')).to_have_value('Fictional test inquiry, do not contact')
  page.unroute('**/api/inquiry',reject_inquiry)
  def submit_inquiry(route):
   incoming.append(route.request.post_data_json)
   route.fulfill(status=201,json={'accepted':True,'request_id':incoming[-1]['request_id']})
  page.route('**/api/inquiry',submit_inquiry)
  page.get_by_role('button',name='Submit',exact=True).click()
  expect(page.locator('#delivery')).to_have_text('Inquiry submitted — SQPR Field Solutions LLC will follow up shortly')
  assert incoming[0]['request_id']==incoming[1]['request_id']
  assert incoming[1]['profession']=='field' and incoming[1]['service']=='TrackProVerify™'
  expect(page.locator('#need')).to_have_value('')
  page.goto(url+'website-factory.html')
  expect(page.locator('#editor-title')).to_be_visible()
  expect(page.locator('#preset-list button')).to_have_count(5)
  expect(page.locator('#theme-list button')).to_have_count(10)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  # Each preset renders its own actual page, and theme controls are functional.
  for key in ('surplus','property','field','health','b2b'):
   page.locator(f'[data-preset="{key}"]').click()
   if page.locator('#confirm-dialog').is_visible():page.locator('#confirm-dialog button[value=confirm]').click()
   expect(page.locator(f'[data-preset="{key}"]')).to_have_attribute('aria-pressed','true')
   expect(page.locator('#brand')).not_to_have_value('')
   expect(page.locator('#preview-frame')).to_have_attribute('srcdoc',__import__('re').compile('class="site-footer"'))
  page.locator('[data-preset="field"]').click()
  if page.locator('#confirm-dialog').is_visible():page.locator('#confirm-dialog button[value=confirm]').click()
  page.locator('#brand').fill('QA Field Services')
  page.locator('#headline').fill('Verify work with confidence.')
  page.locator('#email').fill('qa@example.invalid')
  page.locator('#phone').fill('8635550100')
  page.locator('#area').fill('Central Florida')
  page.locator('[data-theme="navy"]').click()
  page.locator('#cta').fill('Request free consultation')
  page.locator('#ctaUrl').fill('#contact')
  page.locator('summary').filter(has_text='3 service / feature pillars').click()
  page.locator('#pillars-0-title').fill('Custom inspection service')
  page.locator('#faqEnabled').uncheck()
  page.locator('#leadForm').uncheck()
  # Export must honor disabled sections and actually download a file.
  with page.expect_download() as dl:
   page.locator('#download-html').click()
  downloaded=dl.value
  file=Path(tempfile.gettempdir())/f'sqpr-generated-{width}.html'
  downloaded.save_as(file)
  data=file.read_text()
  assert 'QA Field Services' in data and 'Custom inspection service' in data
  assert 'id="faq"' not in data and 'id="lead-form"' not in data
  assert 'data:image/webp;base64,' in data and '<script src=' not in data
  page.locator('#faqEnabled').check();page.locator('#leadForm').check()
  # The iframe is interactive and a real 390px viewport regardless of canvas scaling.
  if width<=760:page.locator('#view-preview').click()
  else:page.locator('#phone-view').click()
  frame=page.frame_locator('#preview-frame')
  expect(frame.locator('h1')).to_have_text('Verify work with confidence.')
  expect(frame.locator('#menu-toggle')).to_be_visible()
  frame.locator('#menu-toggle').click()
  expect(frame.locator('#nav-links')).to_have_class('nav-links open')
  frame.locator('#nav-links a').first.click()
  expect(frame.locator('#nav-links')).not_to_have_class('nav-links open')
  frame.locator('#faq details').first.locator('summary').click()
  expect(frame.locator('#faq details').first).to_have_attribute('open','')
  frame.locator('[name=name]').fill('QA Preview')
  frame.locator('[name=email]').fill('qa@example.invalid')
  frame.locator('[name=inquiry]').fill('Preview only')
  frame.locator('[name=contact_consent]').check()
  frame.locator('#lead-form button').click()
  expect(frame.locator('#form-status')).to_contain_text('no inquiry was sent')
  assert page.evaluate('document.getElementById("preview-frame").style.width')=='390px'
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if screens and width==390:page.screenshot(path=str(Path(screens)/'factory-phone.png'),full_page=True)
  if width<=760:page.locator('#edit-site').click()
  else:page.locator('#desktop-view').click()
  if screens and width==1440:page.screenshot(path=str(Path(screens)/'factory-desktop.png'),full_page=False)
  page.locator('#copy-html').click()
  # Chromium can copy directly, or show a useful manual copy dialog.
  if page.locator('#code-dialog').is_visible():
   assert 'QA Field Services' in page.locator('#manual-code').input_value();page.locator('#code-dialog button').click()
  else:expect(page.locator('#export-feedback')).to_contain_text('copied')
  page.reload()
  expect(page.locator('#brand')).to_have_value('QA Field Services')
  expect(page.locator('#email')).to_have_value('qa@example.invalid')
  with page.expect_download() as dl:
   page.locator('#download-html').click()
  dl.value.save_as(file)
  data=file.read_text();assert 'id="lead-form"' in data and 'id="faq"' in data and 'data-preview="false"' in data
  # Verify exported HTML alone, with no external network dependencies.
  output=ctx.new_page();external=[]
  output.route('http**',lambda r:(external.append(r.request.url),r.abort()))
  output.goto(file.as_uri())
  expect(output.locator('h1')).to_have_text('Verify work with confidence.')
  expect(output.locator('#lead-form')).to_be_visible()
  assert output.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not external, external
  assert not errors, errors
  if screens and width==1440:output.screenshot(path=str(Path(screens)/'export-desktop.png'),full_page=True)
  output.close();ctx.close()
  print(f'PASS {width}px: existing site, directory, all presets, customizer, real download, preview, local draft, copy, standalone export',flush=True)
 browser.close()
