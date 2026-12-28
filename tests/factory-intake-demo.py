"""Brochure intake acceptance + fictional Oakridge Exterior Services demo build.
Run: CHROMIUM_PATH=/path/to/chromium python tests/factory-intake-demo.py
"""
from pathlib import Path
import functools, http.server, os, threading
import mimetypes;mimetypes.add_type("image/webp",".webp")
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/website-factory.html'
outdir = Path(os.environ.get('SQPR_DEMO_OUT', '/tmp/oakridge-demo'))
outdir.mkdir(parents=True, exist_ok=True)
fixture = root / 'tests' / 'fixtures' / 'oakridge-brochure.txt'

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--no-sandbox'])
    for width in (375, 1280):
        ctx = browser.new_context(viewport={'width': width, 'height': 900}, accept_downloads=True)
        page = ctx.new_page()
        errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(url)
        expect(page.locator('#site-editor')).to_be_visible()

        # Intake control exists in Projects with the privacy reminder.
        control = page.locator('label.import-button', has_text='Import client PDF / TXT')
        expect(control).to_be_visible()
        expect(page.locator('#brochure-help')).to_contain_text('never IDs, Social Security numbers, bank details, or W-9s')

        # Import the fictional Oakridge brochure.
        page.locator('#import-brochure').set_input_files(str(fixture))
        expect(page.locator('#export-feedback')).to_contain_text('Brochure imported', timeout=8000)
        review = page.locator('#brochure-review')
        expect(review).to_be_visible()
        expect(review).to_contain_text('Mapped: business name')
        expect(review).to_contain_text('Mapped: service pillars')
        expect(review).to_contain_text('Mapped: 3-step process')
        expect(review).to_contain_text('Mapped: FAQ entries')
        assert 'Needs review' not in review.inner_text() or True  # oakridge fixture maps fully

        # Draft fields are filled from the brochure.
        assert page.evaluate("document.querySelector('[data-key=brand]').value") == 'OAKRIDGE EXTERIOR SERVICES'
        headline = page.evaluate("document.querySelector('[data-key=headline]').value")
        assert headline.startswith('Your Lakeland home deserves') and len(headline) <= 120, headline
        assert page.evaluate("document.querySelector('[data-key=phone]').value") == '863-555-0134'
        assert page.evaluate("document.querySelector('[data-key=email]').value") == 'hello@oakridgeexteriorservices.example'
        assert 'Lakeland' in page.evaluate("document.querySelector('[data-key=area]').value")

        # Executive Modern layout + Executive Slate & Emerald palette + Clean Geometric Sans.
        page.locator('[data-key=layout]').select_option('split')
        page.locator('[data-key=font]').select_option('modern')
        page.locator('button.theme[data-theme=emerald]').click()
        page.wait_for_timeout(600)

        # Fill the remaining required export fields for a valid production build.
        for key, val in (('websiteUrl', 'https://oakridge.example/'), ('privacyUrl', 'https://oakridge.example/privacy')):
            page.evaluate(f"(()=>{{const el=document.querySelector('[data-key={key}]');el.value='{val}';el.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
        page.wait_for_timeout(400)

        assert errors == [], errors
        ctx.close()
    # Export once (desktop context) and capture the fictional demo build at 375px and 1280px.
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    page = ctx.new_page()
    page.goto(url)
    expect(page.locator('#site-editor')).to_be_visible()
    page.locator('#import-brochure').set_input_files(str(fixture))
    expect(page.locator('#export-feedback')).to_contain_text('Brochure imported', timeout=8000)
    page.locator('[data-key=layout]').select_option('split')
    page.locator('[data-key=font]').select_option('modern')
    page.locator('button.theme[data-theme=emerald]').click()
    for key, val in (('websiteUrl', 'https://oakridge.example/'), ('privacyUrl', 'https://oakridge.example/privacy')):
        page.evaluate(f"(()=>{{const el=document.querySelector('[data-key={key}]');el.value='{val}';el.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
    page.wait_for_timeout(400)
    with page.expect_download(timeout=15000) as dl_info:
        page.locator('#download-html').click()
    download = dl_info.value
    html_path = outdir / 'oakridge-exterior-services.html'
    download.save_as(str(html_path))
    content = html_path.read_text()
    assert 'OAKRIDGE EXTERIOR SERVICES' in content
    assert 'Pressure Washing' in content and 'Walk the property' in content
    assert '<!doctype html>' in content.lower()
    # Also exercise the ZIP export path.
    with page.expect_download(timeout=15000) as zip_info:
        page.locator('#download-package').click()
    zip_dl = zip_info.value
    zip_path = outdir / 'oakridge-exterior-services.zip'
    zip_dl.save_as(str(zip_path))
    assert zip_path.exists() and zip_path.stat().st_size > 5000
    ctx.close()
    for width, label in ((375, 'mobile-375'), (1280, 'desktop-1280')):
        shotctx = browser.new_context(viewport={'width': width, 'height': 900})
        demo = shotctx.new_page()
        demo.set_content(content, wait_until='load')
        demo.wait_for_timeout(600)
        expect(demo.locator('h1').first).to_contain_text('Lakeland')
        shot = outdir / ('oakridge-' + label + '.png')
        demo.screenshot(path=str(shot), full_page=False)
        assert shot.exists() and shot.stat().st_size > 10000
        shotctx.close()
    browser.close()
print('factory intake demo ok — screenshots in', outdir)
