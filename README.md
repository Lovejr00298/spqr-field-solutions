# SQPR Field Solutions™ landing page

Static parent landing page for https://proverifyfield.com, served by Cloudflare Pages (no build step; output directory is the repo root).

SQPR EquitySurplusPro™ lives separately at https://realdeals.proverifyfield.com.

## SQPR Website Factory™

Open **Website Factory™** in the owner utility strip. Select an industry preset and theme, edit your branding, services, process, contact information, SEO and disclosure text, then preview at 390px or 1200px. Drafts are stored in the current browser only. Exported HTML contains its styles, scripts and selected template photo, so it can be deployed as `index.html` to a static host without the builder.

- Lead forms default to an email draft that the visitor must review and send. For automatic submissions, configure a real HTTPS endpoint accepting the form's POST fields. The preview never submits.
- Supply your actual contact information, privacy URL, and approved jurisdiction-specific disclosures before publishing. The surplus and healthcare presets are starting points, not legal or regulatory certification.
- The builder is a public static tool; paid subscriber entitlement, automatic hosting, lead storage and private owner account management are not part of this release.
- App directory entries use existing known launch links; products without a verified direct URL route to the existing inquiry form.

### Local acceptance

```sh
node --test tests/factory.test.mjs
# Install Python Playwright and Chromium separately, then:
CHROMIUM_PATH=/path/to/chromium python tests/factory-browser.py
```

The browser suite covers the existing company sections, directory, five presets, theme and field edits, both preview sizes, download/copy, FAQ and lead form behavior, draft recovery, and the standalone export at 320, 390, 768 and 1440 pixels without sending a live lead.

### Design Studio upgrade

- Four layouts, five dependency-free type systems and customizable background/accent colors with automatically selected readable text and button foregrounds.
- Upload real business logos and hero photographs (PNG, JPEG or WebP); images are compressed locally and embedded in exports. Local projects and portable JSON backups stay on the device, not a server.
- Single-page HTML export is retained. Website ZIP contains actual linked Home, Services, About and Contact pages when multi-page mode is selected, or a single-page site otherwise. Includes deployment instructions and, given a valid published website URL, sitemap and robots files. Use a new static hosting project rather than replacing an existing production site.
- Launch checks show content/contact readiness and links to Cloudflare publishing and analytics setup. No paid hosting, external tracking script, server-side lead database or multi-tenant account storage is activated automatically. A configured HTTPS form endpoint handles real lead submissions; preview never transmits them.
- The app directory and original customer links are unchanged. The parent site, builder, and generated layouts use responsive wrapping rather than rigid text widths and fixed-height notification overlays.

```sh
node --test tests/factory.test.mjs
CHROMIUM_PATH=/path/to/chromium python tests/factory-browser.py
CHROMIUM_PATH=/path/to/chromium python tests/factory-studio.py
```

## Profession gateway and direct inquiries
The homepage links to three independent routes: /field-services/, /real-estate/, /healthcare/. The existing owner strip and Website Factory remain unchanged. Profession pages provide their own disclosures and service selectors; all existing verified launch links are retained.

The parent site's same-origin POST /api/inquiry uses a Cloudflare Pages Function and a **private, dedicated D1 database**. It returns success only after a durable insert. It does not send customer emails, nor does it expose an inquiry listing publicly. The Website Factory's separately generated sites retain their existing form behavior.

Deployment prerequisites (do not merge into the auto-publishing main branch before binding and checking storage):
1. In the existing parent-site Cloudflare Pages project, create a dedicated D1 database named sqpr-website-inquiries (no shared engine or EquitySurplusPro database). Apply migrations/0001_inquiries.sql using the D1 console or authorized Wrangler CLI.
2. In Pages project settings, bind the database as INQUIRIES_DB for preview and production (prefer separate preview DB for fictional tests). Verify no secrets or customer records are copied into the repository.
3. Deploy the preview branch. GET /api/inquiry must return HTTP 200 with ready:true. The browser regression suite intercepts POST; use only fictional no-contact test records in a preview database for endpoint verification. Never send real customer contact messages or initiate payments for a smoke test.
4. Merge after verification, confirm production routes and GET readiness. Authorized owner can review incoming records in Cloudflare D1 dashboard with SELECT request_id,profession,service,email,business,message,created_at,status FROM inquiries WHERE status='new' ORDER BY created_at DESC. The endpoint has no public read access. Establish a retention policy and regular owner review; do not collect PHI, financial records, or credentials. If storage fails, form preserves details and reports failure rather than falsely confirming.
