// The existing parent-site Worker serves public static assets and a private inquiry API.
import {onRequestGet,onRequestPost,onRequestOptions} from './functions/api/inquiry.js';
const production = new Set(['proverifyfield.com','solutions.proverifyfield.com','spqr-field-solutions.elove210964.workers.dev']);
const preview = /^[a-z0-9-]+-spqr-field-solutions\.elove210964\.workers\.dev$/;
const json=(body,status)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
 async fetch(request,env) {
  const url=new URL(request.url);
  if(url.pathname==='/api/inquiry'||url.pathname==='/api/inquiry/') {
   const host=url.hostname;
   const live=production.has(host),test=preview.test(host);
   if(!live&&!test)return json({accepted:false,message:'Inquiry submission is unavailable on this hostname.'},403);
   const context={request,env:{INQUIRIES_DB:live?env.INQUIRIES_DB:env.INQUIRIES_PREVIEW_DB,PREVIEW_ONLY:test}};
   if(request.method==='GET'||request.method==='HEAD')return onRequestGet(context);
   if(request.method==='POST')return onRequestPost(context);
   return onRequestOptions(context);
  }
  if(url.pathname.startsWith('/api/'))return json({accepted:false,message:'Not found.'},404);
  return env.ASSETS.fetch(request);
 }
};
