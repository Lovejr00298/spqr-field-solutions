import {LAYOUTS,FONTS,PAGES,MONOGRAM_SHAPES,resolveTheme} from './factory-design.mjs';
// SQPR Website Factory™. The generator creates portable, self-contained HTML.
// All editable content is escaped; URL fields allow only explicitly supported schemes.
const floridaMortgage='https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0000-0099/0045/Sections/0045.033.html';
const floridaTax='https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0100-0199/0197/Sections/0197.582.html';

export const THEMES={
  obsidian:{name:'SQPR Obsidian & Lime',bg:'#0d1110',surface:'#171f1a',surface2:'#212e24',ink:'#f7fbf3',muted:'#c1cec3',accent:'#c8f474',onAccent:'#111a0c',line:'#35453a',scheme:'dark'},
  navy:{name:'Institutional Navy & Gold',bg:'#0d1829',surface:'#14243a',surface2:'#1b3049',ink:'#f8fafc',muted:'#c5d0e0',accent:'#e9c674',onAccent:'#26200f',line:'#38506d',scheme:'dark'},
  emerald:{name:'Executive Slate & Emerald',bg:'#111c25',surface:'#1b2b36',surface2:'#263d43',ink:'#f2f8f8',muted:'#c0d1d8',accent:'#57d6ab',onAccent:'#062c21',line:'#405661',scheme:'dark'},
  light:{name:'Clean Corporate Light',bg:'#f5f7f9',surface:'#ffffff',surface2:'#e7eef4',ink:'#14283d',muted:'#465b6d',accent:'#12568b',onAccent:'#ffffff',line:'#cad6df',scheme:'light'},
  crimson:{name:'Crimson & Charcoal',bg:'#18191c',surface:'#222429',surface2:'#2c2f35',ink:'#f6f6f7',muted:'#c3c6cc',accent:'#e5484d',onAccent:'#16080a',primary:'#e5484d',textAccent:'#ff8a8e',line:'#3d4149',scheme:'dark'},
  royal:{name:'Royal Blue & Silver',bg:'#eef1f5',surface:'#ffffff',surface2:'#dfe5ec',ink:'#0f1c33',muted:'#46546a',accent:'#1d4ed8',onAccent:'#ffffff',primary:'#1d4ed8',line:'#c3ccd8',scheme:'light'},
  terracotta:{name:'Terracotta & Sand',bg:'#f6efe4',surface:'#fffaf2',surface2:'#ecdfcc',ink:'#2b1d14',muted:'#5e4a3b',accent:'#a4471f',onAccent:'#ffffff',primary:'#a4471f',line:'#dccbb3',scheme:'light'},
  forest:{name:'Forest Green & Cream',bg:'#f8f4e8',surface:'#fffdf6',surface2:'#ece6d2',ink:'#1b2a1f',muted:'#4b5a4e',accent:'#2f6b3a',onAccent:'#ffffff',primary:'#2f6b3a',line:'#d8d1ba',scheme:'light'},
  midnight:{name:'Midnight Purple & Gold',bg:'#17112b',surface:'#211a3a',surface2:'#2c2349',ink:'#f6f3ff',muted:'#c9c2e0',accent:'#e6b84f',onAccent:'#241a05',primary:'#a78bfa',line:'#3d3360',scheme:'dark'},
  amber:{name:'Industrial Amber & Steel',bg:'#1b2128',surface:'#242c35',surface2:'#2e3843',ink:'#f3f5f7',muted:'#c0c8d1',accent:'#f59e0b',onAccent:'#1c1204',primary:'#f59e0b',line:'#3d4855',scheme:'dark'}
};
export const SAMPLE_TESTIMONIAL='Replace with a real client quote you have permission to publish.';
const faq=(question,answer)=>({question,answer});
const pair=(title,body)=>({title,body});
const base={ctaUrl:'#contact',phone:'',email:'',area:'Your service area',websiteUrl:'',seoTitle:'',seoDescription:'',endpoint:'',leadForm:true,faqEnabled:true,privacyUrl:'',theme:'obsidian',showImage:true,layout:'split',font:'modern',siteMode:'single',customPalette:false,customBackground:'#0d1110',customAccent:'#c8f474',customPrimary:'#c8f474',customTextMode:'auto',logoData:'',heroData:'',customPhotoAlt:'',monogramText:'',monogramShape:'rounded',pricingEnabled:false,testimonialsEnabled:false,areaBadges:false,
  tiers:[{title:'Essential',price:'Custom quote',body:'Core service for a single site or project. Scope and price confirmed in writing.'},{title:'Professional',price:'Custom quote',body:'Expanded scope with scheduled follow-up and reporting.'},{title:'Enterprise',price:'Custom quote',body:'Multi-site or ongoing programs with a dedicated contact.'}],
  testimonials:[0,1,2].map(()=>({quote:'Replace with a real client quote you have permission to publish.',name:'Client name, company'}))};
export const PRESETS={
  surplus:{
    label:'Surplus funds & equity recovery',industry:'Surplus recovery',photo:'cover2.webp',photoAlt:'Residential neighborhood and property research context',
    brand:'Your Equity Recovery Firm',tagline:'Independent surplus funds research',headline:'Find out if former property owners may be owed surplus funds.',
    subheadline:'Get a free initial claim check, review official records, and understand the next steps before deciding whether to pursue recovery assistance.',
    cta:'Request free claim check',area:'Florida · subject to jurisdiction review',theme:'navy',
    pillars:[pair('Free initial claim check','Share a property or case reference so we can discuss whether an official records review is appropriate.'),pair('Documented research','We identify relevant public sale and court records, potential claim issues and information to verify.'),pair('Clear next steps','Understand available options, possible costs and documentation before deciding whether to proceed.')],
    metrics:[pair('Free','Initial claim check'),pair('Official records','Research basis'),pair('3 steps','Clear next-step process')],
    steps:[pair('Tell us about the property','Provide a county, property address or case number. Do not send sensitive identity documents.'),pair('Review the records','We assess available official records and explain information that needs confirmation.'),pair('Choose your next step','Decide whether to handle the claim yourself or discuss separately agreed assistance.')],
    faqs:[faq('Am I guaranteed to receive money?','No. An initial check is not proof of eligibility or amount. Outstanding claims, liens, deadlines and court or clerk decisions may affect recovery.'),faq('Do I need to hire someone to claim funds?','For Florida foreclosure surplus, an eligible owner can pursue a claim without hiring a representative or assigning the claim. Other claim types and jurisdictions may differ.'),faq('What does the free check include?','An initial discussion about publicly available records. Any paid service, fees and scope must be agreed separately before work begins.')],
    formTitle:'Request your free claim check',formText:'Share a property address, county or case reference. Do not include Social Security numbers, bank details or claimant identification documents.',inquiryLabel:'Property address, county or case reference',
    disclosure:'Independent service, not a government agency, court or clerk. A claim check is not a guarantee of eligibility or recovery and is not legal advice. Florida foreclosure surplus transfers or assignments have separate statutory disclosure and qualification rules; owners may seek eligible funds without a representative or assignment. Tax-deed surplus is governed by a separate process. Confirm the current rules, claim priority, deadlines and applicable fee limits with the clerk or qualified counsel before signing a recovery agreement.',
    statutory:true
  },
  property:{
    label:'Off-market real estate & distressed homebuyer',industry:'Real estate solutions',photo:'trade7.webp',photoAlt:'Residential home',brand:'Your Home Solutions Firm',tagline:'Property options, at your pace',headline:'Explore a different way to sell your property.',
    subheadline:'Tell us about your home and your situation. We will review it, explain the process and discuss whether a direct purchase is a fit — without pressure.',
    cta:'Request property review',theme:'emerald',
    pillars:[pair('Flexible conversations','Discuss inherited, vacant, damaged or time-sensitive properties and the options available to you.'),pair('Clear offer process','Review property information, estimated terms and any conditions before making a decision.'),pair('Transparent next steps','Ask questions, compare options and review documents before agreeing to a sale.')],
    metrics:[pair('No obligation','Property conversation'),pair('Your choice','Compare your options'),pair('Written terms','Review before signing')],
    steps:[pair('Share the basics','Tell us where the property is and what you would like to accomplish.'),pair('Explore the options','We review the available information and discuss a possible purchase, if suitable.'),pair('Make your decision','Review written terms and consult independent advisors as needed.')],
    faqs:[faq('Do I have to accept an offer?','No. An inquiry does not commit you to a sale.'),faq('Can you stop a foreclosure?','No outcome is promised. Contact your lender, housing counselor or legal advisor promptly about deadlines and available options.'),faq('Will I know the terms in advance?','Any proposed purchase terms and conditions should be stated in writing before you agree.')],
    formTitle:'Tell us about your property',formText:'Describe the property and your preferred timeline. Please leave out private financial records.',inquiryLabel:'Property address or situation',
    disclosure:'No guarantee of an offer, sale, price or foreclosure relief. This site is for inquiries, not legal, tax or financial advice. Confirm the business’s role, required licenses and any disclosures in your jurisdiction; review all purchase or assignment terms with qualified advisors.'
  },
  field:{
    label:'Field verification & contracting',industry:'Field verification & contracting',photo:'service0.webp',photoAlt:'Utility vegetation field service',brand:'Your Field Services Company',tagline:'Safety · Quality · Production · Revenue',headline:'Document the work. Verify the result.',
    subheadline:'Give customers and crews a clearer record of field inspections, corrective actions and project closeout. Build an evidence-first workflow around the approved job scope.',
    cta:'Request a field consultation',theme:'obsidian',
    pillars:[pair('Field evidence','Capture job references, inspection results and timestamped evidence under approved procedures.'),pair('Corrective action','Record failed checks, responsible parties and separate re-verification before authorized release.'),pair('Closeout records','Provide a structured record of the work, outstanding conditions and reviewer approval.')],
    metrics:[pair('3 stages','Inspect · correct · verify'),pair('Evidence-first','Document conditions'),pair('Review gate','Authorized release')],
    steps:[pair('Define the scope','Discuss assets, tasks, acceptance criteria and the customer’s approved procedures.'),pair('Document the work','Perform the authorized inspection and record evidence or corrective actions.'),pair('Verify and close out','Review the required evidence and record the authorized acceptance decision.')],
    faqs:[faq('Can we use our own SOP?','Discuss the current approved procedure and scope during the consultation.'),faq('Does the record replace a required inspection?','No. It supports documentation but does not replace qualified inspectors, permits, specifications or regulatory requirements.'),faq('Can this be used on multiple jobs?','The workflow can be configured around the business’s approved job requirements and agreed service scope.')],
    formTitle:'Plan your field verification workflow',formText:'Describe the work, assets, service area and evidence you need. Do not upload private documents.',inquiryLabel:'Project, assets or service inquiry',
    disclosure:'Operational documentation does not replace approved procedures, required licenses, permits, professional inspections, or regulatory approvals. Confirm scope, qualifications and applicable standards before work starts.'
  },
  health:{
    label:'Healthcare operations & compliance',industry:'Healthcare operations',photo:'service1.webp',photoAlt:'Healthcare professional visiting a patient in a home setting',
    brand:'Your Healthcare Operations Firm',tagline:'Traceable handoffs. Clearer records.',headline:'Strengthen documentation across every operational handoff.',
    subheadline:'Explore inventory, equipment delivery and chain-of-custody workflows designed to support your organization’s approved processes and accountability.',
    cta:'Schedule an operations consultation',theme:'light',
    pillars:[pair('Handoff records','Document operational transfers, parties, assets and exceptions using the organization’s approved processes.'),pair('Equipment & inventory','Support tracking of device identification, delivery condition and inventory checkpoints.'),pair('Exception management','Record unresolved conditions and route follow-up to the appropriate authorized staff.')],
    metrics:[pair('3 stages','Record · transfer · review'),pair('Accountability','Named responsibility'),pair('Business only','No patient data in this form')],
    steps:[pair('Map the operation','Define roles, assets, transfers and approved documentation requirements.'),pair('Review the workflow','Identify handoff risks and potential documentation gaps with authorized staff.'),pair('Plan implementation','Evaluate technical, privacy and compliance requirements before deployment.')],
    faqs:[faq('Is this an electronic health record?','No. This template describes operational workflows, not clinical decisions or medical record management.'),faq('Is it automatically HIPAA compliant?','No. Compliance depends on the deployed system, data flows, safeguards, policies and any required agreements.'),faq('Can I send patient information here?','No. This consultation form is for general business inquiries only. Do not enter protected health information.')],
    formTitle:'Discuss your operational needs',formText:'Share a general business inquiry only. Do not enter patient names, medical information, identifiers or clinical records.',inquiryLabel:'General operational or service inquiry',
    disclosure:'This site is for business inquiries only, not medical advice, patient care or regulated patient data. Do not submit protected health information. No HIPAA or other compliance certification is implied. Review safeguards, required agreements and applicable regulations before operational use.'
  },
  b2b:{
    label:'Custom B2B / local service agency',industry:'Business services',photo:'hero.webp',photoAlt:'Field and business service professionals',
    brand:'Your Service Agency',tagline:'Practical solutions for growing businesses',headline:'Make your next business project simpler.',
    subheadline:'Get a clear understanding of your needs, a tailored service proposal and a straightforward path from discovery to delivery.',
    cta:'Request a consultation',theme:'light',
    pillars:[pair('Discover your needs','Understand your project goals, constraints and current process before proposing a solution.'),pair('Tailored service','Define an appropriate scope, deliverables and timeline based on your requirements.'),pair('Clear communication','Agree on next steps, review progress and know what is included throughout the engagement.')],
    metrics:[pair('3 steps','From discovery to delivery'),pair('Defined scope','Before work starts'),pair('One inquiry','Start the conversation')],
    steps:[pair('Tell us your goal','Describe your organization, current situation and what you want to achieve.'),pair('Review a proposed scope','Discuss the services, deliverables, timeline and estimated cost.'),pair('Decide how to proceed','Approve an agreed scope and begin the engagement when ready.')],
    faqs:[faq('What services do you offer?','Contact us to discuss the specific service and whether it fits your needs.'),faq('How much does a project cost?','Costs depend on scope and requirements. Review a written proposal before agreeing.'),faq('How do I get started?','Send a business inquiry so we can discuss your goals and the next available steps.')],
    formTitle:'Let’s talk about your project',formText:'Tell us what you need and how we can reach you. Please do not submit sensitive or confidential material.',inquiryLabel:'Service or project inquiry',
    disclosure:'Information is provided for general business inquiries. Services, scope, availability, terms and pricing must be confirmed in writing. Review applicable business licensing, privacy and consumer disclosure requirements before publication.'
  }
};
export function preset(key='field'){
  const valid=Object.prototype.hasOwnProperty.call(PRESETS,key)?key:'field';
  const config=structuredClone({...base,...PRESETS[valid],preset:valid});
  const t=THEMES[config.theme];config.customBackground=t.bg;config.customAccent=t.accent;config.customPrimary=t.primary||t.accent;
  return config;
}
export function escapeHTML(value=''){
  return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
export function safeUrl(value='',fallback='#contact',allowed=['https:','http:','mailto:','tel:']){
  const raw=String(value??'').trim();
  if(/^#[a-zA-Z][\w-]*$/.test(raw))return raw;
  try{
    const u=new URL(raw);
    if(allowed.includes(u.protocol)&&!u.username&&!u.password&&(!['https:','http:'].includes(u.protocol)||u.hostname))return u.href;
  }catch{}
  return fallback;
}
export function httpsEndpoint(value=''){
  const raw=String(value??'').trim();
  if(!raw)return '';
  try{const u=new URL(raw);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:'';}catch{return '';}
}
export const validEmail=value=>/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(String(value??'').trim());
export const phoneUrl=value=>{const s=String(value??'').trim().replace(/[^0-9+]/g,'');return /^\+?\d{7,15}$/.test(s)?'tel:'+s:'';};
export const validImage=value=>/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(String(value??''));
const clean=(value,fallback='')=>String(value??'').trim()||fallback;
export function validateSite(c){
  const errors=[];
  if(!clean(c.brand))errors.push('Enter your real business name.');
  if(!clean(c.headline))errors.push('Enter a hero headline.');
  if(c.ctaUrl&&(safeUrl(c.ctaUrl,'')===''||(/^#/.test(c.ctaUrl)&&!['#main','#contact','#services','#process',...(c.faqEnabled?['#faq']:[]),...(c.pricingEnabled?['#pricing']:[]),...(c.testimonialsEnabled?['#testimonials']:[]),...(c.areaBadges?['#service-area']:[])].includes(c.ctaUrl.trim()))))errors.push('Use an HTTPS/HTTP, email, phone or section link for the primary CTA.');
  if(c.email&&!validEmail(c.email))errors.push('Enter a valid business email.');
  if(c.phone&&!phoneUrl(c.phone))errors.push('Enter a valid contact phone number.');
  if(c.endpoint&&!httpsEndpoint(c.endpoint))errors.push('Lead form endpoints must be valid HTTPS URLs.');
  if(c.leadForm&&!validEmail(c.email)&&!httpsEndpoint(c.endpoint))errors.push('Add a business email or HTTPS form endpoint for lead delivery.');
  if(!c.leadForm&&!validEmail(c.email)&&!phoneUrl(c.phone)&&safeUrl(c.ctaUrl,'#contact')==='#contact')errors.push('Add a contact email, phone, or a working external CTA.');
  if(c.websiteUrl&&!httpsEndpoint(c.websiteUrl))errors.push('Published website URL must be HTTPS.');
  if(c.privacyUrl&&!httpsEndpoint(c.privacyUrl))errors.push('Privacy policy URL must be HTTPS.');
  if(c.testimonialsEnabled&&(c.testimonials||[]).some(q=>!clean(q.quote)||clean(q.quote)===SAMPLE_TESTIMONIAL))errors.push('Replace every sample testimonial with a real, permission-granted client quote, or turn Testimonials off.');
  return errors;
}

const SITE_CSS=`
*{box-sizing:border-box}html{background:var(--bg);scroll-behavior:smooth;scroll-padding-top:90px}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}a{color:inherit;text-decoration:none}button,input,textarea{font:inherit}button,a,input,textarea,summary{-webkit-tap-highlight-color:transparent}a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:3px}a,button,summary{touch-action:manipulation}img{display:block;max-width:100%}h1,h2,h3,p{margin-top:0}h1,h2,h3{line-height:1.1;letter-spacing:-.04em;overflow-wrap:anywhere}p,small,a,li{overflow-wrap:anywhere}h1{font-size:clamp(37px,6vw,76px);margin:0 0 22px;font-weight:760}h2{font-size:clamp(28px,4vw,48px);margin:0 0 18px;font-weight:760}h3{font-size:22px;margin:0 0 11px;font-weight:710}.wrap{width:min(1160px,calc(100% - 64px));margin-inline:auto}.muted,.intro,small,.card p,.step p,.legal{color:var(--muted)}.label{color:var(--accent);font-size:12px;text-transform:uppercase;letter-spacing:.14em;font-weight:800;margin:0 0 15px;line-height:1.5}.site-nav{position:sticky;top:0;z-index:10;background:var(--bg);border-bottom:1px solid var(--line)}.nav-inner{min-height:76px;display:flex;align-items:center;justify-content:space-between;gap:24px}.site-brand{display:flex;align-items:center;gap:12px;font-size:16px;font-weight:800;max-width:300px;line-height:1.25}.brand-mark{background:var(--accent);color:var(--on-accent);width:35px;height:35px;flex:0 0 35px;display:grid;place-items:center;border-radius:7px;font-weight:900;font-size:18px}.nav-links{display:flex;align-items:center;gap:23px;color:var(--muted);font-size:14px;font-weight:650}.nav-links a:hover,.foot-links a:hover{color:var(--accent)}.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:14px 22px;background:var(--accent);color:var(--on-accent);border:1px solid var(--accent);border-radius:7px;font-weight:800;font-size:15px;min-height:48px;text-align:center;cursor:pointer;line-height:1.4;white-space:normal}.btn:hover{filter:brightness(1.08)}.btn.secondary{background:transparent;border-color:var(--line);color:var(--ink)}.menu-toggle{display:none;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:9px 13px;cursor:pointer;font-weight:750;min-height:44px}.hero{padding:clamp(48px,7vw,100px) 0 clamp(64px,8.5vw,120px);background:radial-gradient(ellipse at top right,var(--surface2),transparent 70%);border-bottom:1px solid var(--line)}.hero-grid{display:grid;grid-template-columns:1.15fr 1fr;gap:clamp(25px,5vw,78px);align-items:center}.hero-copy .intro{max-width:56ch;font-size:clamp(17px,1.7vw,21px);margin-bottom:26px;color:color-mix(in srgb,var(--ink) 90%,var(--muted))}.hero-actions{display:flex;gap:12px;flex-wrap:wrap}.hero-photo{min-width:0;position:relative;overflow:hidden;background:var(--surface2);border:1px solid var(--line);border-radius:18px;min-height:340px;aspect-ratio:1/1.03}.hero-photo img{width:100%;height:100%;position:absolute;object-fit:cover}.hero-photo:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,#0005)}.hero-noimage{grid-template-columns:1fr;max-width:920px}.trust{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:30px 0;gap:20px}.trust div{padding:0 22px;border-left:1px solid var(--line);min-width:0}.trust div:first-child{border-left:0;padding-left:0}.trust b{display:block;color:var(--accent);font-size:clamp(19px,2.2vw,28px);line-height:1.3;letter-spacing:-.02em}.trust span{font-size:14px;color:var(--muted)}.section{padding:clamp(48px,6vw,78px) 0}.section-head{max-width:710px;margin-bottom:30px}.section-head p:not(.label){font-size:17px;color:var(--muted)}.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.card{padding:28px 24px;background:var(--surface);border:1px solid var(--line);border-radius:13px;min-width:0}.card p,.step p{margin:0}.card-num,.step-num{color:var(--accent);font-size:13px;font-weight:850;letter-spacing:.09em;margin-bottom:22px;display:block}.steps-wrap{background:var(--surface2);border-block:1px solid var(--line)}.steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px;counter-reset:process}.step{padding:24px 20px;background:var(--surface);border:1px solid var(--line);border-radius:10px}.step-num{width:37px;height:37px;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;border-radius:50%;margin-bottom:18px}.faq-grid{display:grid;grid-template-columns:.7fr 1fr;gap:50px;align-items:start}.faq-list details{border:1px solid var(--line);background:var(--surface);border-radius:10px;margin-bottom:12px}.faq-list summary{padding:18px 20px;cursor:pointer;font-weight:750;list-style:none;display:flex;gap:15px;justify-content:space-between;align-items:center;min-height:54px}.faq-list summary::-webkit-details-marker{display:none}.faq-list summary:after{content:'+';color:var(--accent);font-size:22px;line-height:1}.faq-list details[open] summary:after{content:'−'}.faq-list details p{padding:0 20px 19px;color:var(--muted);margin:0}.contact{background:var(--surface);border-block:1px solid var(--line)}.contact-grid{display:grid;grid-template-columns:.8fr 1fr;gap:50px;align-items:start}.contact-info a{display:block;color:var(--accent);font-weight:750;margin:11px 0}.contact-form{border:1px solid var(--line);border-radius:15px;padding:28px;background:var(--bg)}.form-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}.contact-form label{display:block;font-size:14px;font-weight:700;margin:0 0 14px}.contact-form input:not([type=checkbox]),.contact-form textarea{width:100%;display:block;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:7px;min-height:46px;padding:12px;margin-top:5px}.contact-form textarea{resize:vertical;min-height:100px}.contact-form .consent{font-weight:500;font-size:13px;color:var(--muted);display:flex;gap:9px;align-items:flex-start}.contact-form .consent input{width:18px;height:18px;flex:0 0 18px;accent-color:var(--accent);margin-top:3px}.contact-form .btn{width:100%}.delivery-note{font-size:12px;color:var(--muted);margin:10px 0 0}.form-status{font-size:14px;color:var(--accent);margin:10px 0 0}.form-status:empty{display:none}.legal{font-size:13px;margin:16px 0 0;line-height:1.65}.legal a{color:var(--accent);text-decoration:underline}.site-footer{padding:38px 0 28px;font-size:14px;border-top:1px solid var(--line)}.footer-top{display:flex;justify-content:space-between;gap:30px;align-items:flex-start}.footer-top strong{color:var(--ink);font-size:18px}.foot-links{display:flex;gap:20px;flex-wrap:wrap}.footer-bottom{border-top:1px solid var(--line);margin-top:25px;padding-top:16px;color:var(--muted);font-size:12px}.skip{position:absolute;top:0;left:-9999px;background:var(--accent);color:var(--on-accent);padding:10px;z-index:99}.skip:focus{left:0}
@media(max-width:850px){.wrap{width:calc(100% - 40px)}.nav-links{gap:15px}.nav-inner{gap:14px}.site-brand{max-width:200px}.nav-links .btn{padding-inline:12px}.hero-grid{gap:25px}.hero-photo{min-height:280px}.cards,.steps{gap:12px}.card,.step{padding:19px 16px}.faq-grid,.contact-grid{gap:30px}}
@media(max-width:650px){html{scroll-padding-top:80px}.wrap{width:calc(100% - 32px)}.nav-inner{min-height:66px;flex-wrap:wrap;gap:9px;padding-block:10px}.site-brand{max-width:calc(100% - 88px)}.menu-toggle{display:block}.nav-links{display:none;flex-direction:column;align-items:stretch;width:100%;gap:3px;padding:9px 0 6px}.nav-links.open{display:flex}.nav-links a{border-top:1px solid var(--line);padding-block:10px;min-height:44px}.nav-links .btn{margin-top:6px}.hero{padding:44px 0 52px}.hero-grid{grid-template-columns:1fr;gap:28px}.hero-photo{aspect-ratio:1.45;min-height:0}.hero-actions{flex-direction:column;align-items:stretch}.trust{padding:22px 0;gap:9px}.trust div{padding:0 9px;min-width:0}.trust div:first-child{padding-left:0}.trust b{font-size:16px}.trust span{font-size:11px;line-height:1.4;display:block}.cards,.steps,.faq-grid,.contact-grid,.form-row{grid-template-columns:1fr}.section-head{margin-bottom:20px}.card,.step{padding:22px 19px}.section{padding:44px 0}.contact-form{padding:18px}.faq-grid{gap:10px}.footer-top{display:block}.foot-links{margin-top:15px;gap:13px}.footer-bottom{margin-top:19px}.form-row{gap:0}.btn{min-height:48px}.hero-copy .intro{font-size:17px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`;


const DESIGN_CSS=`
body{font-family:var(--body-font)}h1,h2,h3{font-family:var(--heading-font);line-height:1.16;letter-spacing:-.035em}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}.wrap,.nav-inner,.hero-copy,.site-brand>span:last-child,.nav-links,.hero-grid>*,.contact-grid>*,.faq-grid>*,.footer-top>*{min-width:0}.site-brand{max-width:min(310px,38%);overflow-wrap:anywhere}.site-brand>span:last-child{font-size:clamp(13px,1.45vw,17px);line-height:1.35}.brand-logo{width:clamp(48px,8vw,100px);height:48px;flex:0 0 auto;object-fit:contain;border-radius:5px}.label,.trust b,.card-num,.faq-list summary:after,.contact-info a,.legal a,.form-status{color:var(--text-accent)}.nav-links{flex-wrap:wrap;justify-content:flex-end}.hero-grid{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}.hero-noimage{grid-template-columns:minmax(0,1fr)}.btn,.foot-links a,.nav-links a{overflow-wrap:anywhere;min-width:0}.faq-list summary:after{flex:0 0 18px}.hero-photo{min-width:0}.hero-copy h1{overflow-wrap:normal;word-break:normal;hyphens:none;text-wrap:balance;font-size:clamp(34px,4.6vw,64px)}.hero-copy.long-headline h1,.layout-editorial .hero-copy.long-headline h1,.layout-compact .hero-copy.long-headline h1{font-size:clamp(32px,4.3vw,55px)}.foot-links{min-width:0;flex-wrap:wrap}.contact-form input,.contact-form textarea{min-width:0}.layout-editorial .hero{background:var(--surface)}.layout-editorial .hero-grid:not(.hero-noimage){grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)}.layout-editorial .hero-photo{order:-1;aspect-ratio:1.18;border-radius:4px}.layout-editorial .hero-copy h1{font-size:clamp(40px,5.7vw,75px);font-weight:650}.layout-editorial .card,.layout-editorial .step{border-radius:3px}.layout-centered .hero-grid{grid-template-columns:minmax(0,1fr);max-width:1000px;text-align:center}.layout-centered .hero-copy .intro{margin-inline:auto}.layout-centered .hero-actions{justify-content:center}.layout-centered .hero-photo{aspect-ratio:2.5;min-height:0}.layout-centered .hero-copy{max-width:850px;margin-inline:auto}.layout-compact .hero{padding-block:clamp(32px,5vw,66px)}.layout-compact .hero-photo{aspect-ratio:1.5;min-height:0}.layout-compact .hero-copy h1{font-size:clamp(34px,4.9vw,60px)}.layout-compact .section{padding-block:clamp(36px,4vw,54px)}.layout-compact .hero-actions .btn{flex:1}.subpage-heading{padding-bottom:16px}.subpage-heading h1{margin-bottom:0}
.brand-mark{background:var(--primary);color:var(--on-primary);font-family:var(--heading-font);letter-spacing:-.02em}.brand-mark.shape-circle{border-radius:50%}.brand-mark.shape-square{border-radius:0}.brand-mark.shape-shield{border-radius:6px 6px 50% 50%/6px 6px 38% 38%}.brand-mark.mono-3{font-size:13px}.site-footer{border-top:3px solid var(--primary)}.label,.card-num,.step-num,.tier-price{color:var(--primary-text)}
.tiers,.quotes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.tier,.quote{background:var(--surface);border:1px solid var(--line);border-radius:13px;padding:26px 22px;min-width:0;margin:0}.tier:nth-child(2){border:2px solid var(--accent)}.tier h3{margin-bottom:6px}.tier-price{font-size:26px;font-weight:800;margin:0 0 12px;font-family:var(--heading-font)}.tier p:last-child,.quote p{color:var(--muted)}.quote blockquote{margin:0 0 14px;font-size:17px;line-height:1.6;color:var(--ink)}.quote figcaption{font-weight:750;font-size:14px}.area-badges{list-style:none;padding:0;margin:0 0 18px;display:flex;flex-wrap:wrap;gap:10px}.area-badges li{border:1px solid var(--primary);color:var(--ink);background:var(--surface);border-radius:999px;padding:8px 16px;font-weight:700;font-size:14px}.area-badges li:before{content:"●";color:var(--primary);margin-right:8px;font-size:11px}.map-link{color:var(--text-accent);font-weight:750;text-decoration:underline;text-underline-offset:3px}
.cta-band{background:var(--primary);color:var(--on-primary);padding:clamp(30px,5vw,54px) 0}.cta-band .wrap{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}.cta-band h2{margin:0;font-size:clamp(24px,3vw,36px);color:inherit;min-width:0;flex:1 1 320px}.cta-band .btn{background:var(--on-primary);color:var(--primary);border-color:var(--on-primary)}
.layout-contractor h1,.layout-contractor h2{text-transform:uppercase;letter-spacing:-.01em;font-weight:900}.layout-contractor .hero{background:linear-gradient(180deg,var(--surface),var(--bg));border-bottom:6px solid var(--primary)}.layout-contractor .hero-copy h1{font-size:clamp(34px,5.2vw,66px);line-height:1.04}.layout-contractor .card,.layout-contractor .step,.layout-contractor .tier,.layout-contractor .quote{border-radius:0;border-top:5px solid var(--primary)}.layout-contractor .btn,.layout-contractor .brand-logo,.layout-contractor .hero-photo,.layout-contractor .contact-form{border-radius:0}.layout-contractor .btn{text-transform:uppercase;letter-spacing:.05em}.layout-contractor .label{display:inline-block;background:var(--primary);color:var(--on-primary);padding:4px 10px}.layout-contractor .trust{border-bottom:1px solid var(--line)}
.layout-corporate .site-nav{background:var(--surface)}.layout-corporate .hero{background:var(--surface)}.layout-corporate h1,.layout-corporate h2{font-weight:650;letter-spacing:-.02em}.layout-corporate .hero-grid{gap:clamp(24px,5vw,56px)}.layout-corporate .card,.layout-corporate .step,.layout-corporate .tier,.layout-corporate .quote,.layout-corporate .contact-form{border-radius:18px;box-shadow:0 10px 28px rgba(15,23,42,.08)}.layout-corporate .btn{border-radius:999px}.layout-corporate .hero-photo{border-radius:20px;overflow:hidden}.layout-corporate .section{padding-block:clamp(52px,7vw,96px)}
@media(max-width:900px){.tiers,.quotes{grid-template-columns:1fr}}
@media(max-width:900px){.nav-inner{min-height:66px;flex-wrap:wrap;gap:10px;padding-block:10px}.site-brand{max-width:calc(100% - 105px)}.menu-toggle{display:block;flex-shrink:0}.nav-links{display:none;flex-direction:column;align-items:stretch;width:100%;gap:3px;padding-block:8px}.nav-links.open{display:flex}.nav-links a{padding:10px;min-height:44px;border-top:1px solid var(--line)}.nav-links .btn{margin-top:5px}.site-nav{position:sticky;max-height:55dvh;overflow-y:auto}.layout-editorial .hero-photo{order:0}}
@media(max-width:650px){.hero-grid,.layout-editorial .hero-grid:not(.hero-noimage){grid-template-columns:minmax(0,1fr)}.site-brand{max-width:calc(100% - 90px)}.hero-copy h1,.layout-editorial .hero-copy h1,.layout-compact .hero-copy h1{font-size:clamp(32px,9vw,48px);line-height:1.16}.hero-copy .intro{line-height:1.65}.trust{grid-template-columns:1fr;gap:0}.trust div,.trust div:first-child{border-left:0;border-bottom:1px solid var(--line);padding:12px 2px}.trust div:last-child{border-bottom:0}.trust b{font-size:18px}.trust span{font-size:13px}.layout-centered .hero-photo{aspect-ratio:1.6}.site-footer,.footer-top{overflow-wrap:anywhere}.hero-actions .btn{white-space:normal;max-width:100%}.site-brand>span:last-child{font-size:14px}}
@media(max-width:350px){.wrap{width:calc(100% - 24px)}.brand-logo,.brand-mark{width:32px;height:32px;flex-basis:32px}.site-brand{gap:7px}.site-brand>span:last-child{font-size:12px}.hero-copy h1{font-size:32px}.card,.step,.contact-form{padding:15px}}
`;

// In exported HTML this function runs on the customer's domain, with no runtime dependencies.
function siteRuntime(){
  const toggle=document.getElementById('menu-toggle');
  const nav=document.getElementById('nav-links');
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close':'Menu';});
  nav.addEventListener('click',event=>{if(event.target.closest('a')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='Menu';}});
  // srcdoc inherits the parent URL; intercept preview links to keep the canvas sandboxed.
  if(document.body.dataset.preview==='true'){
    document.addEventListener('click',event=>{
      const link=event.target.closest('a[href]');
      if(!link)return;
      event.preventDefault();
      const href=link.getAttribute('href');
      if(href.startsWith('#'))document.getElementById(href.slice(1))?.scrollIntoView({block:'start'});
      else {const page=link.dataset.previewPage;if(page)parent.postMessage({type:'sqpr-factory-page',page},'*');}
    });
  }
  const form=document.getElementById('lead-form');
  if(!form)return;
  const status=document.getElementById('form-status');
  form.addEventListener('submit',event=>{
    if(form.dataset.preview==='true'){event.preventDefault();status.textContent='Preview only — no inquiry was sent.';return;}
    if(form.dataset.delivery==='post')return; // native HTTPS POST; endpoint owns acknowledgement
    event.preventDefault();
    const email=form.dataset.email;
    if(!email){status.textContent='No delivery address has been configured. Please contact the business directly.';return;}
    const data=new FormData(form);
    const body='Name: '+data.get('name')+'\nPhone: '+data.get('phone')+'\nEmail: '+data.get('email')+'\nInquiry: '+data.get('inquiry')+'\n\nI agree to be contacted about this inquiry.';
    status.textContent='Your email app should open. Review and send the draft; nothing has been submitted automatically.';
    window.location.href='mailto:'+encodeURIComponent(email).replace(/%40/g,'@')+'?subject='+encodeURIComponent(form.dataset.subject)+'&body='+encodeURIComponent(body);
  });
}

export function renderSite(c,{image='',preview=false,multiPage=false,page='home'}={}){
  const E=escapeHTML;
  const theme=resolveTheme(c,THEMES[c.theme]||THEMES.obsidian);
  const layout=Object.hasOwn(LAYOUTS,c.layout)?c.layout:'split';
  const fonts=FONTS[c.font]||FONTS.modern;
  const t=key=>E(clean(c[key]));
  const brand=t('brand')||'Your Company';
  const headline=t('headline')||'Your business headline';
  if(!Object.hasOwn(PAGES,page))page='home';
  const pageLabel={home:'Home',services:'Services',about:'About',contact:'Contact'}[page];
  const title=(multiPage&&page!=='home'?pageLabel+' | ':'')+clean(c.seoTitle,clean(c.brand,'Your Company')+' | '+clean(c.tagline,'Business services'));
  const description=clean(c.seoDescription,clean(c.subheadline,'Learn about our services and request a consultation.'));
  const cta=E(clean(c.cta,'Contact us'));
  const pageLink=(key,anchor='')=>multiPage?(page===key?'#'+(anchor||'main'):PAGES[key]+(anchor?'#'+anchor:'')):'#'+(anchor||'main');
  const hrefFor=value=>{const href=safeUrl(value);if(!multiPage||!href.startsWith('#'))return href;const targets={'#main':'home','#services':'services','#pricing':'services','#process':'about','#faq':'about','#testimonials':'about','#service-area':'contact','#contact':'contact'};return pageLink(targets[href]||'contact',href.slice(1));};
  const primary=E(hrefFor(c.ctaUrl));
  let domain=httpsEndpoint(c.websiteUrl);
  if(multiPage && domain){try{domain=new URL(PAGES[page],domain.endsWith('/')?domain:domain+'/').href}catch{domain=''}}
  const privacy=httpsEndpoint(c.privacyUrl);
  const email=validEmail(c.email)?String(c.email).trim():'';
  const tel=phoneUrl(c.phone);
  const endpoint=httpsEndpoint(c.endpoint);
  const photo=Boolean(c.showImage&&validImage(image));
  const logo=validImage(c.logoData)?c.logoData:'';
  const currentYear=new Date().getFullYear();
  const colorVars=':root{color-scheme:'+theme.scheme+';'+Object.entries(theme).filter(([k,v])=>!['name','scheme'].includes(k)&&typeof v==='string').map(([k,v])=>'--'+k.replace(/([A-Z])/g,'-$1').toLowerCase()+':'+v).join(';')+';--body-font:'+fonts.body+';--heading-font:'+fonts.heading+';--text-accent:'+(theme.textAccent||theme.accent)+'}';
  const monoText=monogram(c);const initials=E(monoText);
  const shape=Object.hasOwn(MONOGRAM_SHAPES,c.monogramShape)?c.monogramShape:'rounded';
  const favicon=logo||'data:image/svg+xml,'+encodeURIComponent(monogramSVG(c,theme));
  const areas=clean(c.area).split(/[,;|·•]+/).map(s=>s.trim()).filter(Boolean).slice(0,12);
  const pricingSection=c.pricingEnabled?'<section class="section" id="pricing"><div class="wrap"><div class="section-head"><p class="label">Pricing</p><h2>Service packages</h2><p class="muted">Final scope and pricing are confirmed in writing before work begins.</p></div><div class="tiers">'+(c.tiers||[]).slice(0,3).map(r=>'<div class="tier"><h3>'+E(r.title)+'</h3><p class="tier-price">'+E(r.price)+'</p><p>'+E(r.body)+'</p></div>').join('')+'</div></div></section>':'';
  const testimonialSection=c.testimonialsEnabled?'<section class="section" id="testimonials"><div class="wrap"><div class="section-head"><p class="label">Client feedback</p><h2>What clients say</h2></div><div class="quotes">'+(c.testimonials||[]).slice(0,3).map(q=>'<figure class="quote"><blockquote>“'+E(q.quote)+'”</blockquote><figcaption>'+E(q.name)+'</figcaption></figure>').join('')+'</div></div></section>':'';
  const areaSection=c.areaBadges&&areas.length?'<section class="section" id="service-area"><div class="wrap"><div class="section-head"><p class="label">Service area</p><h2>Where we work</h2></div><ul class="area-badges">'+areas.map(a=>'<li>'+E(a)+'</li>').join('')+'</ul><a class="map-link" href="'+E('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(areas.join(', ')))+'" target="_blank" rel="noopener">View service area on a map <span aria-hidden="true">↗</span></a></div></section>':'';
  const contentPairs=(rows,cls,number)=>rows.slice(0,3).map((r,i)=>'<div class="'+cls+'"><span class="'+cls+'-num">'+number(i)+'</span><h3>'+E(r.title)+'</h3><p>'+E(r.body)+'</p></div>').join('');
  const contactLinks=(email?'<a href="mailto:'+E(email)+'">'+E(email)+'</a>':'')+(tel?'<a href="'+E(tel)+'">'+t('phone')+'</a>':'');
  const faqNav=c.faqEnabled?'<a href="'+pageLink('about','faq')+'">FAQ</a>':'';
  const faqSection=c.faqEnabled?'<section id="faq" class="section"><div class="wrap faq-grid"><div class="section-head"><p class="label">Common questions</p><h2>Frequently asked questions</h2><p>Know what to expect before starting the conversation.</p></div><div class="faq-list">'+c.faqs.map(q=>'<details><summary>'+E(q.question)+'</summary><p>'+E(q.answer)+'</p></details>').join('')+'</div></div></section>':'';
  const leadMode=endpoint?'post':'email';
  const form=c.leadForm?'<form class="contact-form" id="lead-form" '+(!preview&&endpoint?'action="'+E(endpoint)+'" method="post"':'')+' data-preview="'+String(preview)+'" data-email="'+E(email)+'" data-delivery="'+leadMode+'" data-subject="'+E('Business inquiry · '+clean(c.brand,'Your Company'))+'"><div class="form-row"><label>Full name<input name="name" autocomplete="name" maxlength="100" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" maxlength="30"></label></div><label>Email<input name="email" type="email" autocomplete="email" maxlength="160" required></label><label>'+E(clean(c.inquiryLabel,'Property or service inquiry'))+'<textarea name="inquiry" rows="4" maxlength="1200" required></textarea></label><label class="consent"><input type="checkbox" name="contact_consent" value="yes" required><span>I agree to be contacted about this inquiry. I have not included sensitive information.</span></label><button class="btn" type="submit">'+(endpoint?'Send inquiry':'Prepare inquiry email')+'</button><p class="delivery-note">'+(preview?'Preview only. No data is sent.':endpoint?'This form sends the inquiry to the business’s configured form provider.':email?'Opens your email app so you can review and send the inquiry.':'Contact email or form endpoint has not been configured.')+'</p><p class="form-status" id="form-status" role="status" aria-live="polite"></p></form>':'';
  const disclosure=E(clean(c.disclosure,'Confirm current business terms, licensing and privacy disclosures before publication.'));
  const statutory=c.statutory?'<p class="legal">Florida references: <a href="'+floridaMortgage+'" target="_blank" rel="noopener">Fla. Stat. §45.033 — foreclosure surplus assignments</a> · <a href="'+floridaTax+'" target="_blank" rel="noopener">Fla. Stat. §197.582 — tax-deed proceeds</a>.</p>':'';
  const head='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="'+theme.scheme+'"><meta name="theme-color" content="'+theme.bg+'"><title>'+E(title)+'</title><meta name="description" content="'+E(description)+'"><meta property="og:title" content="'+E(title)+'"><meta property="og:description" content="'+E(description)+'"><meta property="og:type" content="website"><meta property="og:site_name" content="'+brand+'">'+(domain?'<link rel="canonical" href="'+E(domain)+'"><meta property="og:url" content="'+E(domain)+'">':'')+'<meta name="twitter:card" content="summary"><style>'+colorVars+SITE_CSS+DESIGN_CSS+'</style><link rel="icon" href="'+E(favicon)+'"></head><body class="layout-'+layout+'" data-preview="'+String(preview)+'"><a class="skip" href="#main">Skip to content</a>';
  const navLink=(key,label,anchor='')=>'<a href="'+E(pageLink(key,anchor))+'"'+(multiPage&&preview?' data-preview-page="'+key+'"':'')+'>'+label+'</a>';
  const mainCTA=(safeUrl(c.ctaUrl).startsWith('#')&&multiPage&&preview?' data-preview-page="'+({'#main':'home','#services':'services','#process':'about','#faq':'about','#contact':'contact'}[safeUrl(c.ctaUrl)]||'contact')+'"':'');
  const navigation='<header class="site-nav"><div class="wrap nav-inner"><a class="site-brand" href="'+pageLink('home','main')+'"'+(multiPage&&preview?' data-preview-page="home"':'')+'>'+(logo?'<img class="brand-logo" src="'+logo+'" alt="" width="48" height="48">':'<span class="brand-mark shape-'+shape+(monoText.length>2?' mono-3':'')+'" aria-hidden="true">'+initials+'</span>')+'<span>'+brand+'</span></a><button id="menu-toggle" class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav-links">Menu</button><nav id="nav-links" class="nav-links" aria-label="Main navigation">'+(multiPage?navLink('home','Home','main'):'')+navLink('services','Services','services')+(c.pricingEnabled?navLink('services','Pricing','pricing'):'')+navLink('about',multiPage?'About':'How it works','process')+(multiPage?navLink('contact','Contact','contact'):faqNav)+'<a class="btn" href="'+primary+'"'+mainCTA+'>'+cta+'</a></nav></div></header>';
  const heroSection='<section class="hero"><div class="wrap hero-grid '+(!photo?'hero-noimage':'')+'"><div class="hero-copy '+(clean(c.headline).length>95?'long-headline':'')+'"><p class="label">'+t('tagline')+'</p><h1>'+headline+'</h1><p class="intro">'+t('subheadline')+'</p><div class="hero-actions"><a class="btn" href="'+primary+'"'+mainCTA+'>'+cta+' <span aria-hidden="true">→</span></a><a class="btn secondary" href="'+pageLink('about','process')+'"'+(multiPage&&preview?' data-preview-page="about"':'')+'>How it works</a></div></div>'+(photo?'<div class="hero-photo"><img src="'+image+'" alt="'+(c.heroData?E(clean(c.customPhotoAlt,'Company photograph')):t('photoAlt'))+'" width="800" height="800"></div>':'')+'</div></section>';
  const shownMetrics=(c.metrics||[]).filter(m=>m.title||m.body).slice(0,3);
  const trustSection=shownMetrics.length?'<div class="wrap trust" aria-label="Business highlights">'+shownMetrics.map(m=>'<div><b>'+E(m.title)+'</b><span>'+E(m.body)+'</span></div>').join('')+'</div>':'';
  const servicesSection='<section class="section" id="services"><div class="wrap"><div class="section-head"><p class="label">Our services</p><h2>What we can help you with</h2></div><div class="cards">'+contentPairs(c.pillars,'card',i=>String(i+1).padStart(2,'0'))+'</div></div></section>';
  const processSection='<section class="section steps-wrap" id="process"><div class="wrap"><div class="section-head"><p class="label">A clear process</p><h2>How it works</h2></div><div class="steps">'+contentPairs(c.steps,'step',i=>String(i+1))+'</div></div></section>'+faqSection;
  const contactSection='<section class="section contact" id="contact"><div class="wrap contact-grid"><div class="contact-info"><p class="label">Get in touch</p><h2>'+E(clean(c.formTitle,'Talk to us'))+'</h2><p class="muted">'+t('formText')+'</p>'+(c.area?'<p class="muted">Service area: '+t('area')+'</p>':'')+contactLinks+'</div>'+(c.leadForm?form:'<div><p class="muted">Use the published contact details or primary contact link to discuss your inquiry.</p>'+(primary!=='#contact'?'<a class="btn" href="'+primary+'">'+cta+'</a>':(tel?'<a class="btn" href="'+E(tel)+'">Call us</a>':email?'<a class="btn" href="mailto:'+E(email)+'">Email us</a>':''))+'</div>')+'</div></section>';
  const footer='<footer class="site-footer"><div class="wrap"><div class="footer-top"><div><strong>'+brand+'</strong><p class="muted">'+t('tagline')+'</p></div><div class="foot-links">'+navLink('services','Services','services')+navLink('about','Process','process')+navLink('contact','Contact','contact')+''+(privacy?'<a href="'+E(privacy)+'">Privacy policy</a>':'')+'</div></div><p class="legal">'+disclosure+'</p>'+statutory+'<div class="footer-bottom">© '+currentYear+' '+brand+'. All rights reserved.</div></div></footer><script>('+siteRuntime.toString()+')();<'+ '/script></body></html>';
  const ctaBand=layout==='compact'?'<section class="cta-band"><div class="wrap"><h2>'+E(clean(c.formTitle,'Ready to talk?'))+'</h2><a class="btn" href="'+primary+'"'+mainCTA+'>'+cta+' <span aria-hidden="true">→</span></a></div></section>':'';
  const introPage=page==='home'?'':'<section class="section subpage-heading"><div class="wrap"><p class="label">'+brand+'</p><h1>'+E(pageLabel)+'</h1></div></section>';
  const body=multiPage?({home:heroSection+trustSection+'<section class="section"><div class="wrap"><h2>Explore our services</h2><p class="muted">'+t('subheadline')+'</p><a class="btn" href="'+pageLink('services','services')+'"'+(preview?' data-preview-page="services"':'')+'>View services</a></div></section>',services:introPage+servicesSection+pricingSection+ctaBand,about:introPage+processSection+testimonialSection,contact:introPage+areaSection+contactSection}[page]):heroSection+trustSection+servicesSection+pricingSection+ctaBand+processSection+testimonialSection+areaSection+contactSection;
  return head+navigation+'<main id="main">'+body+'</main>'+footer;
}

export function monogram(c){
  const own=String(c.monogramText??'').replace(/[^\p{L}\p{N}&]/gu,'').toUpperCase().slice(0,3);
  return own||clean(c.brand,'Your Company').split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()||'').join('').slice(0,2);
}
// Standalone SVG badge: favicon when no logo is uploaded, and downloadable from the studio.
export function monogramSVG(c,theme=resolveTheme(c,THEMES[c.theme]||THEMES.obsidian)){
  const text=escapeHTML(monogram(c)),shape=Object.hasOwn(MONOGRAM_SHAPES,c.monogramShape)?c.monogramShape:'rounded';
  const body={circle:'<circle cx="64" cy="64" r="64"/>',square:'<rect width="128" height="128"/>',shield:'<path d="M8 0h112v64c0 34-27 56-56 64C35 120 8 98 8 64z"/>',rounded:'<rect width="128" height="128" rx="24"/>'}[shape];
  const size=text.length>2?44:56;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><g fill="'+theme.primary+'">'+body+'</g><text x="64" y="'+(shape==='shield'?70:66)+'" text-anchor="middle" dominant-baseline="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="'+size+'" fill="'+theme.onPrimary+'">'+text+'</text></svg>';
}
// Package contains real linked pages, not duplicate placeholders. Single-file
// download remains available independently from the deployment package.
export function renderPackage(c,{image=''}={}){
  const multi=c.siteMode==='multi';
  const pages=multi?Object.keys(PAGES):['home'];
  const out=Object.fromEntries(pages.map(page=>[PAGES[page],renderSite(c,{image,multiPage:multi,page})]));
  const website=httpsEndpoint(c.websiteUrl);
  if(website){
    const urls=pages.map(page=>multi?new URL(PAGES[page],website.endsWith('/')?website:website+'/').href:website);
    out['sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+escapeHTML(url)+'</loc></url>').join('')+'</urlset>';
    out['robots.txt']='User-agent: *\nAllow: /\nSitemap: '+new URL('sitemap.xml',website.endsWith('/')?website:website+'/').href+'\n';
  }
  out['DEPLOY.txt']='Website package for '+clean(c.brand,'Your Company')+'\n\nUpload the ZIP or its extracted files to a new static hosting project, with index.html at the root. Cloudflare Pages Direct Upload accepts a static archive. Configure your custom domain in the host and verify the existing DNS before changing records.\n\n'+(httpsEndpoint(c.endpoint)?'Lead form: HTTPS POST to your configured provider; verify delivery and acknowledgement before publishing.':'Lead form: opens the visitor’s email app; no automatic delivery or lead database. Configure a form provider if needed.')+'\nPublish your business’s approved disclosures and privacy notice. Verify all content and contact links. No third-party tracking is included. Cloudflare Pages can enable Web Analytics after deployment in the project Metrics settings. See https://developers.cloudflare.com/pages/how-to/web-analytics/. For ZIP deployment, see https://developers.cloudflare.com/pages/get-started/direct-upload/.\n';
  return out;
}
