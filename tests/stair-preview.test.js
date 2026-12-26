import test from "node:test";
import assert from "node:assert/strict";
import "../public/assets/stair-preview.js";
import { readFileSync } from "node:fs";
test("stair geometry includes uniform real treads, 3 separated panels and complete faces",()=>{
 const g=globalThis.VetroStair.mesh(),d=g.dimensions;
 assert.equal(d.steps,12);assert.equal(d.panels,3);assert.ok(Math.abs(d.span-d.steps*d.tread)<1e-8);assert.ok(Math.abs(d.height-d.steps*d.rise)<1e-8);
 assert.equal(g.glassPanels.length,3);assert.ok(g.glassPanels.every(p=>p.b>p.a&&p.height===1.18&&p.yb>p.ya));
 assert.ok(g.glassPanels[0].b<g.glassPanels[1].a&&g.glassPanels[1].b<g.glassPanels[2].a);
 const tops=g.opaque.filter(t=>t.mat==="top"&&t.n[1]>.99);
 for(let i=1;i<=12;i++) assert.ok(tops.some(t=>t.p.every(p=>Math.abs(p[1]-i*d.rise)<1e-8)));
 assert.ok(g.opaque.every(t=>t.p.flat().every(Number.isFinite)&&t.n.every(Number.isFinite)));
});
test("default 3D camera frames every stair and glass panel vertex",()=>{
 const g=globalThis.VetroStair.mesh(),c=globalThis.VetroStair.camera({yaw:24,pitch:29,zoom:1},1100,720);
 for(const t of [...g.opaque,...g.transparent.filter(t=>t.mat==="glass")])for(const p of t.p){const [x,y,z]=c.project(p);assert.ok(z>.08&&x>=0&&x<=1100&&y>=0&&y<=720,JSON.stringify([x,y,z]))}
});
test("actual annual discounts use the original 12-month prices",()=>{
 const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
 const prices=[...html.matchAll(/data-monthly="(\d+)" data-yearly="(\d+)"/g)].map(m=>[+m[1],+m[2]]);
 assert.deepEqual(prices,[[49,490],[99,990],[149,1490]]);
 assert.deepEqual(prices.map(([m,y])=>12*m-y),[98,198,298]);
 assert.ok(prices.every(([m,y])=>Math.round((12*m-y)/(12*m)*1000)/10===16.7));
});
