import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {planOrdered,plan,totals,validateState,sum,isReady,lvl} from '../site/model.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../site/data/legacy-crystal.json',import.meta.url)));
test('only legacy schemas',()=>assert.deepEqual(Object.keys(data.schemas),['224','234']));
for(const [schema,techs] of Object.entries(data.schemas)){
 const all=techs.flatMap(t=>t.levels),ids=new Set(techs.map(t=>t.id)),max=Object.fromEntries(techs.map(t=>[t.id,t.levels.length]));
 test(schema+' original totals and row integrity',()=>{
  assert.equal(techs.length,51);assert.equal(all.length,407);assert.equal(new Set(all.map(r=>r.id)).size,407);assert.equal(sum(all,'c'),schema==='224'?129460000:136910000);assert.equal(sum(all,'k'),500000);
  for(const t of techs)t.levels.forEach((r,i)=>{assert.equal(r.l,i+1);assert(r.c>=0&&r.seconds>=0&&r.center>=1&&r.center<=25);for(const [id,n] of r.req){assert(ids.has(id));assert(n>0&&n<=max[id]);}});
 });
 for(const t of techs)test(schema+' max '+t.name,()=>{const p=planOrdered(techs,{}, {[t.id]:t.levels.length});assert.equal(p.state[t.id],t.levels.length);assert(validateState(techs,p.state));});
 test(schema+' full valid order, no duplicates, total cost',()=>{
  const p=planOrdered(techs,{},max);assert.equal(p.order.length,407);assert.equal(new Set(p.order.map(r=>r.id)).size,407);let state={};
  for(const r of p.order){assert(isReady(r,state));assert.equal(r.l,lvl(state,r.tech)+1);state[r.tech]=r.l;}assert.deepEqual(state,max);
  const a=totals(techs,{},p.order,5,98);assert.equal(a.raw,sum(all,'c'));assert.equal(a.coins,500000);assert(a.reduced<a.raw);assert(a.seconds<sum(all,'seconds'));
 });
 test(schema+' OR and AND semantics',()=>{assert(isReady({center:1,or:true,req:[[1,2],[2,3]]},{1:2}));assert(!isReady({center:1,or:false,req:[[1,2],[2,3]]},{1:2}));assert(isReady({center:1,or:true,req:[]},{}));});
 test(schema+' center and no-auto gate',()=>{const late=techs.at(-1);assert.throws(()=>plan(techs,{}, {[late.id]:1},25,false));assert.throws(()=>plan(techs,{}, {[late.id]:10},1,true));});
}