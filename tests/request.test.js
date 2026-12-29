import test from "node:test";
import assert from "node:assert/strict";
import {onRequest} from "../functions/api/request.js";
const body={company:"Vetreria Test",email:"t@example.test",intent:"trial",plan_id:"enterprise-v2",acknowledged:"on",billing:"yearly",website:""};
const req=(data=body,origin="https://web.test")=>new Request("https://web.test/api/request",{method:"POST",headers:{"content-type":"application/json",origin},body:JSON.stringify(data)});
test("forwards valid trial to the existing signup endpoint",async()=>{let called=0;const r=await onRequest({request:req(),fetcher:async(url,opts)=>{called++;assert.equal(url.href,"https://app.vetrostudio3d.com/api/signup-request");assert.equal(opts.headers.Origin,"https://app.vetrostudio3d.com");assert.equal(JSON.parse(opts.body).mode,"trial");assert.equal(JSON.parse(opts.body).source,"web");assert.equal(JSON.parse(opts.body).billing_interval,"year");assert.match(JSON.parse(opts.body).note,/annuale/);return Response.json({ok:true})}});assert.equal(r.status,200);assert.equal(called,1)});
test("demo is marked as contact only",async()=>{const r=await onRequest({request:req({...body,intent:"demo"}),fetcher:async(url,opts)=>{const payload=JSON.parse(opts.body);assert.equal(payload.mode,"demo");assert.equal(payload.source,"web");assert.match(payload.note,/solo contatto, non attivare/);return Response.json({ok:true})}});assert.equal(r.status,200)});
test("bad origin, invalid data and spam do not reach upstream",async()=>{const fetcher=()=>{throw Error("should not be called")};assert.equal((await onRequest({request:req(body,"https://other.test"),fetcher})).status,403);assert.equal((await onRequest({request:req({...body,plan_id:"bad"}),fetcher})).status,400);assert.equal((await onRequest({request:req({...body,website:"spam"}),fetcher})).status,400)});
test("upstream failure is not reported as success",async()=>{assert.equal((await onRequest({request:req(),fetcher:async()=>Response.json({error:"failure"},{status:500})})).status,502)});

test("explicit APP_ORIGIN keeps forwarding configurable",async()=>{const r=await onRequest({request:req(),env:{APP_ORIGIN:"https://preview.example.test"},fetcher:async(url,opts)=>{assert.equal(url.href,"https://preview.example.test/api/signup-request");assert.equal(opts.headers.Origin,"https://preview.example.test");return Response.json({ok:true})}});assert.equal(r.status,200)});

test("rejects oversized UTF-8 bytes with no trustworthy length and malformed MIME",async()=>{
 const fetcher=()=>{throw Error("must not reach upstream")};
 assert.equal((await onRequest({request:req({...body,note:"é".repeat(4000)}),fetcher})).status,413);
 assert.equal((await onRequest({request:new Request("https://web.test/api/request",{method:"POST",headers:{origin:"https://web.test","content-type":"application/jsonp"},body:JSON.stringify(body)}),fetcher})).status,415);
});
test("paid intent remains a request, never starts a payment",async()=>{
 const r=await onRequest({request:req({...body,intent:"paid",billing:"monthly"}),fetcher:async(url,opts)=>{assert.equal(url.pathname,"/api/signup-request");const payload=JSON.parse(opts.body);assert.equal(payload.mode,"paid");assert.equal(payload.billing_interval,"month");return Response.json({ok:true})}});assert.equal(r.status,200);
});
