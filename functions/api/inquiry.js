// Cloudflare Worker inquiry handler. A successful response requires a committed private D1 record.
// No customer email is sent; owners retrieve inquiries through the restricted D1 dashboard.
const services={
 field:['Field app demonstration','Website and field app pilot','ProVerifyField™ Core Engine','MakeReadyProVerify™','BuildOutProVerify™','RoofRepairVerify™','TrackProVerify™','WaterOpsPro™','CanopyProVerify™','ArborProVerify™','SnoProVerify™'],
 real:['Property & surplus funds research','SQPR EquitySurplusPro™','Partner Plan walkthrough'],
 health:['Healthcare development updates','ClearPathHealth™','Delivery and chain of custody','Inventory tracking']
};
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const error=(message,status)=>response({accepted:false,message},status);
const clean=(v,max)=>typeof v==='string'&&v.length<=max?v.trim():null;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function onRequestGet({env}){
 if(!env.INQUIRIES_DB)return error('Inquiry storage is not configured.',503);
 try{await env.INQUIRIES_DB.prepare('SELECT 1 FROM inquiries LIMIT 1').first();return response({ready:true});}
 catch{return error('Inquiry storage is not ready.',503);}
}
export async function onRequestPost({request,env}){
 const expected=new URL(request.url).origin;
 if(request.headers.get('Origin')!==expected||request.headers.get('Sec-Fetch-Site')==='cross-site')return error('Use the inquiry form on the SQPR website.',403);
 if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return error('Invalid inquiry format.',415);
 if(!env.INQUIRIES_DB)return error('Inquiry delivery is temporarily unavailable. Your details are still here; please try again later.',503);
 if(Number(request.headers.get('Content-Length')||0)>8192)return error('Inquiry is too long.',413);
 let raw='';
 try{
  const reader=request.body.getReader();const decoder=new TextDecoder();let bytes=0;
  for(;;){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>8192){await reader.cancel();return error('Inquiry is too long.',413);}raw+=decoder.decode(value,{stream:true});}
  raw+=decoder.decode();
 }catch{return error('Invalid inquiry.',400);}
 let b;try{b=JSON.parse(raw)}catch{return error('Invalid inquiry.',400);}
 if(!b||typeof b!=='object'||Array.isArray(b)||!uuid.test(b.request_id||'')||!Object.hasOwn(services,b.profession)||!services[b.profession].includes(b.service)||b.consent!==true||b.website!=='')return error('Please complete the inquiry form and consent checkbox.',400);
 const email=clean(b.email,160)?.toLowerCase(),business=clean(b.business,90),message=clean(b.message,600);
 if(!email||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||business===null||!message||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(business+message))return error('Enter a valid contact email and inquiry.',400);
 if(env.PREVIEW_ONLY&&!email.endsWith('@example.invalid'))return error('Preview accepts fictional @example.invalid addresses only. Do not enter actual customer information.',400);
 const db=env.INQUIRIES_DB;
 const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([b.profession,b.service,email,business,message]))))).map(n=>n.toString(16).padStart(2,'0')).join('');
 try{
  // Atomic limits and unique id: a retry can confirm an already committed identical inquiry.
  const insert=await db.prepare(`INSERT OR IGNORE INTO inquiries(request_id,profession,service,email,business,message,fingerprint)
  SELECT ?,?,?,?,?,?,? WHERE
   (SELECT COUNT(*) FROM inquiries WHERE email=? AND created_at>=datetime('now','-1 hour'))<3
   AND (SELECT COUNT(*) FROM inquiries WHERE created_at>=datetime('now','-1 hour'))<100`)
   .bind(b.request_id,b.profession,b.service,email,business,message,fingerprint,email).run();
  if(insert.meta?.changes===1)return response({accepted:true,request_id:b.request_id},201);
  const previous=await db.prepare('SELECT fingerprint FROM inquiries WHERE request_id=?').bind(b.request_id).first();
  if(previous&&previous.fingerprint===fingerprint)return response({accepted:true,request_id:b.request_id});
  if(previous)return error('This inquiry request was already used. Edit the form and submit again.',409);
  return error('Too many inquiries were received. Please try again later.',429);
 }catch{return error('Inquiry delivery could not be confirmed. Your details remain in the form; please try again later.',503);}
}
export const onRequestOptions=()=>error('Use the same-origin SQPR inquiry form.',405);
