import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {onRequestGet,onRequestPost} from '../functions/api/inquiry.js';
const origin='https://proverifyfield.com';
function dbFixture(){
 const sql=new DatabaseSync(':memory:');sql.exec(readFileSync(new URL('../migrations/0001_inquiries.sql',import.meta.url),'utf8'));
 const db={prepare(statement){let args=[];return {bind(...values){args=values;return this},async run(){const result=sql.prepare(statement).run(...args);return {meta:{changes:result.changes}}},async first(){return sql.prepare(statement).get(...args)}}}};
 return {sql,env:{INQUIRIES_DB:db}};
}
const record=()=>({request_id:crypto.randomUUID(),profession:'real',service:'Property & surplus funds research',email:'qa@example.invalid',business:'Fictional QA',message:'Fixture only; no contact',website:'',consent:true});
function req(b,headers={}){return new Request(origin+'/api/inquiry',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify(b)});}
test('database-backed acceptance, idempotency, no customer contact or public data read',async()=>{
 const {sql,env}=dbFixture(),b=record();assert.deepEqual(await (await onRequestGet({env})).json(),{ready:true});
 const result=await onRequestPost({request:req(b),env});assert.equal(result.status,201);assert.deepEqual(await result.json(),{accepted:true,request_id:b.request_id});
 assert.equal(sql.prepare('SELECT count(*) AS n FROM inquiries').get().n,1);
 assert.equal((await onRequestPost({request:req(b),env})).status,200);
 assert.equal((await onRequestPost({request:req({...b,message:'Different'}),env})).status,409);
 assert.equal(sql.prepare('SELECT count(*) AS n FROM inquiries').get().n,1);
 assert.deepEqual(await (await onRequestGet({env})).json(),{ready:true});
});
test('reject cross-origin, invalid and excessive submissions, preserve existing records',async()=>{
 const {sql,env}=dbFixture();const b=record();
 for(const [request,status] of [[req(b,{Origin:'https://foreign.invalid'}),403],[req({...b,consent:false}),400],[req({...b,profession:'health'}),400],[req({...b,website:'spam'}),400],[req({...b,email:'bad'}),400],[req({...b,message:'x'.repeat(9000)}),413]])assert.equal((await onRequestPost({request,env})).status,status);
 for(let i=0;i<3;i++)assert.equal((await onRequestPost({request:req({...record(),email:'qa@example.invalid'}),env})).status,201);
 assert.equal((await onRequestPost({request:req(record()),env})).status,429);
 assert.equal(sql.prepare('SELECT count(*) AS n FROM inquiries').get().n,3);
});
test('missing or failed storage never confirms a submission',async()=>{
 assert.equal((await onRequestGet({env:{}})).status,503);
 const result=await onRequestPost({request:req(record()),env:{}});assert.equal(result.status,503);assert.equal((await result.json()).accepted,false);
 const env={INQUIRIES_DB:{prepare(){throw Error('test failure')}}};
 assert.equal((await onRequestPost({request:req(record()),env})).status,503);
});
import worker from '../worker.mjs';
test('Worker routes private production vs fictional preview storage and forwards static assets',async()=>{
 const live=dbFixture(),sample=dbFixture();
 const env={INQUIRIES_DB:live.env.INQUIRIES_DB,INQUIRIES_PREVIEW_DB:sample.env.INQUIRIES_DB,ASSETS:{fetch:async(request)=>new Response(new URL(request.url).pathname)}};
 const previewOrigin='https://codex-profession-gateway-inquiry-spqr-field-solutions.elove210964.workers.dev';
 const call=(host,b)=>worker.fetch(new Request(host+'/api/inquiry',{method:'POST',headers:{Origin:host,'Content-Type':'application/json'},body:JSON.stringify(b)}),env);
 assert.equal((await worker.fetch(new Request(previewOrigin+'/api/inquiry'),env)).status,200);
 const b=record();assert.equal((await call(previewOrigin,{...b,email:'someone@real-business.test'})).status,400);
 assert.equal((await call(previewOrigin,b)).status,201);
 assert.equal(live.sql.prepare('SELECT count(*) AS n FROM inquiries').get().n,0);
 assert.equal(sample.sql.prepare('SELECT count(*) AS n FROM inquiries').get().n,1);
 assert.equal((await call(origin,b)).status,201);
 assert.equal(live.sql.prepare('SELECT count(*) AS n FROM inquiries').get().n,1);
 assert.equal((await call('https://unrecognized.invalid',record())).status,403);
 assert.equal((await worker.fetch(new Request(origin+'/api/unknown'),env)).status,404);
 assert.equal(await (await worker.fetch(new Request(origin+'/real-estate/'),env)).text(),'/real-estate/');
});
