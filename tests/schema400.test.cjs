const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html=fs.readFileSync("site/schema400.html","utf8");
const T=JSON.parse(html.match(/<script type="application\/json" id="dataset">([\s\S]*?)<\/script>/)[1]);
assert.deepEqual(T,JSON.parse(fs.readFileSync("site/data/schema400.json","utf8")));
const audit=JSON.parse(fs.readFileSync("site/data/schema400-source.json","utf8"));
assert.equal(audit.schema,400);
assert.equal(audit.sha256,"dc74c914ca11d663e915956d64e6b7de5f5d76b0577d32ed5a0ea68ba2eebf0a");
const raw=Object.fromEntries(audit.rows.map(v=>{const r=Object.fromEntries(audit.columns.map((k,i)=>[k,v[i]]));return [r.Type+":"+r.Level,r]}));
assert.equal(Object.keys(raw).length,421);assert.equal(T.length,45);
assert.equal(T.flatMap(t=>t.rows).reduce((s,r)=>s+r.coin,0),500000);
assert.equal(T.flatMap(t=>t.rows).reduce((s,r)=>s+r.seconds,0),42487600);
for(const t of T)for(const r of t.rows){
  const x=raw[t.id+":"+r.level];assert(x);
  assert.equal(x.Schema,400);assert.equal(x.Type,t.id);assert.equal(x.LC_N,t.key);assert.equal(x.Pic,t.pic);assert.equal(Boolean(x.AutoAwaken),t.awake);
  assert.deepEqual([r.level,r.cost,r.seconds,r.coin,r.center,r.buff,r.buff2,r.buffType,r.buffType2,r.judge,r.judge2,r.relation],[x.Level,x.Crystal,x.CostTime,x.KVKCoin,x.BuildLevel,x.BuffValue,x.BuffValue2,x.BuffType,x.BuffType2,x.JudgePercentage,x.JudgePercentage2,x.DependRelation]);
  assert.deepEqual(r.pr,[1,2,3,4].filter(i=>x["PreType"+i]>0).map(i=>[x["PreType"+i],x["PreLevel"+i]]));
}
const questItems=JSON.parse(html.match(/const questRewardItems=(\{[^\n]+\});/)[1]);
assert.equal(audit.questRows.length,410);
for(const [id,l,reward,item,count] of audit.questRows)assert.deepEqual(questItems[id][l-1],[item,count]);
console.log("Patch 1.1.15 source audit: 421 research rows, 45 technologies, 410 quest rewards and all raw fields verified.");
const by=Object.fromEntries(T.map(t=>[t.id,t]));
const ctx=vm.createContext({T,by});
vm.runInContext(html.split("/* PLANNER_MODEL_START */")[1].split("/* PLANNER_MODEL_END */")[0],ctx);
const expand=ctx.expandPath,prune=ctx.prunePath,order=ctx.makeResearchOrder;
const empty=Object.fromEntries(T.map(t=>[t.id,0])),full=Object.fromEntries(T.map(t=>[t.id,t.rows.length]));
for(const t of T){
  const r=expand(empty,empty,t.id,t.rows.length,25,true);
  assert.equal(r.ok,true,t.name);
  const seq=order(r.plan,empty,25,[1112,1117]);
  assert.equal(seq.blocked.length,0,t.name);
  assert.equal(seq.steps.length,Object.values(r.plan).reduce((a,b)=>a+b,0));
}
assert.equal(order(full,empty,25,[1112,1117]).steps.length,421);
assert.equal(order(full,empty,25,[]).steps.reduce((s,r)=>s+r.cost,0),150600900);
assert.equal(expand(empty,empty,1141,10,1,true).ok,false);
const p=expand(empty,empty,1141,10,25,true).plan;
const removed=prune(p,empty,1101,0,true);
assert.equal(removed[1101],0);assert.equal(removed[1141],0);
assert.equal(order(removed,empty,25,[]).blocked.length,0);
const free=expand(empty,empty,1141,10,25,false);
assert.equal(free.ok,true);assert.equal(free.plan[1141],10);assert.equal(free.plan[1101],0);
assert.ok(order(free.plan,empty,25,[]).blocked.length>0);
console.log("Planner tests passed: all 45 max paths, complete 421-level order, cascading removal, center limit, and no-prerequisite mode.");

const upgrade=ctx.manualUpgrade,downgrade=ctx.manualDowngrade;
const dependent=T.find(t=>!t.awake&&t.rows[0].pr.length);
assert.ok(dependent);
const noReq=upgrade(empty,empty,dependent.id,1,25,true);
assert.equal(noReq.ok,false);
assert.ok(noReq.errors.length>0);
assert.deepEqual(empty,Object.fromEntries(T.map(t=>[t.id,0])));
const path=expand(empty,empty,dependent.id,1,25,true).plan;
const prereqs={...path,[dependent.id]:0};
const valid=upgrade(prereqs,empty,dependent.id,1,25,true);
assert.equal(valid.ok,true);
const [reqId,reqLv]=dependent.rows[0].pr[0];
assert.equal(downgrade(valid.plan,empty,reqId,reqLv-1,true).ok,false);
assert.equal(downgrade(valid.plan,empty,dependent.id,0,true).ok,true);
assert.equal(upgrade(empty,empty,dependent.id,1,25,false).ok,true);
assert.equal(upgrade(empty,empty,1141,1,1,false).ok,false);
console.log("Manual +/- tests passed: unmet prerequisites blocked, valid add, blocked dependent removal, No Prereqs override, Research Center limit.");

const buildingData=JSON.parse(html.match(/<script type="application\/json" id="buildingDataset">([\s\S]*?)<\/script>/)[1]);
vm.runInContext(html.split("/* BUILDING_MODEL_START */")[1].split("/* BUILDING_MODEL_END */")[0],ctx);
const buildingTotals=ctx.buildingTotals;
assert.equal(buildingTotals(buildingData,1,25,true,true).crystals,3600000);
assert.equal(buildingTotals(buildingData,1,20,true,false).crystals,770000);
assert.equal(buildingTotals(buildingData,20,25,true,false).crystals,1030000);
assert.equal(buildingTotals(buildingData,25,25,true,false).seconds,0);
// Current level 1 means the initial 2-second construction has already finished.
assert.equal(buildingTotals(buildingData,1,25,false,true).seconds,1214597);
assert.equal(buildingTotals(buildingData,1,25,true,true).seconds,4859199);
assert.equal(buildingTotals(buildingData,1,25,false,false).crystals,0);
assert.deepEqual(JSON.parse(JSON.stringify(buildingTotals(buildingData,20,25,true,true,24,25))),{
  center:{crystals:1030000,seconds:1784550},mine:{crystals:300000,seconds:142619},
  selectedCenter:{crystals:1030000,seconds:1784550},selectedMine:{crystals:300000,seconds:142619},
  crystals:1330000,seconds:1927169
});
assert.equal(buildingTotals(buildingData,25,25,true,true,25,25).seconds,0);
assert.equal(buildingTotals(buildingData,25,25,false,true,20,25).crystals,1030000);
assert.equal(buildingTotals(buildingData,1,25,true,false,1,25).seconds,3644602);
assert.equal(buildingTotals(buildingData,25,25,false,true,24,24).crystals,0);
console.log("Building calculation tests passed: toggles, independent level ranges, completed levels and construction times.");

assert.equal(ctx.centerDiscount(1),0.001);
assert.equal(ctx.centerDiscount(25),0.05);
assert.equal(ctx.researchNet(1000000,ctx.researchDiscount(25,0),0.15),800000);
assert.equal(ctx.researchNet(1000000,ctx.researchDiscount(25,0),0),950000);
assert.equal(ctx.researchNet(1000000,ctx.researchDiscount(25,2),0.15),780000);
console.log("Research Center discount tests passed: Lv.1, Lv.25, Cutting Corners and additional discounts.");

const verifiedCenterRates=[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.4,1.6,1.8,2,2.2,2.4,2.6,2.8,3,3.3,3.6,4,4.5,5];
verifiedCenterRates.forEach((pct,i)=>assert.equal(ctx.centerDiscount(i+1),pct/100));
assert.equal(ctx.researchNet(1000000,ctx.researchDiscount(15,0),0),980000);
assert.equal(ctx.researchNet(1000000,ctx.researchDiscount(20,0),0.15),820000);
console.log("All 25 in-game Research Center discount rates verified.");

assert.equal(ctx.adjustedBuildingTime(19800,98),10000);
assert.equal(ctx.adjustedBuildingTime(19800,0),19800);
assert.equal(Math.floor(ctx.adjustedBuildingTime(1214597,98)/60),10223);
assert.equal(Math.floor(ctx.adjustedBuildingTime(3644602,98)/60),30678);
console.log("Building speed tests passed: separate +98% bonus and KingsCodex adjusted totals.");

// Alliance helps act on the remaining time of each individual upgrade.
assert.equal(ctx.allianceHelpTime(19800,98,0,180),10000);
assert.equal(ctx.allianceHelpTime(300,0,30,180),0);
assert.equal(ctx.allianceHelpTime(1000,0,1,60),940);
assert.ok(Math.abs(ctx.allianceHelpTime(1000000,0,30,180)-1000000*0.99**30)<1e-7);
assert.equal(ctx.upgradeTimeTotals([{seconds:300},{seconds:300}],0,1,180).withHelp,240);
assert.equal(ctx.upgradeTimeTotals([],98,30,180).withHelp,0);
const mineHelp=ctx.upgradeTimeTotals(ctx.buildingUpgradeRows(buildingData.mine,1,25),98,30,180);
assert.equal(mineHelp.base,1214597);
assert.ok(Math.abs(mineHelp.without-ctx.adjustedBuildingTime(mineHelp.base,98))<1e-6);
assert.ok(mineHelp.withHelp<mineHelp.without);
assert.ok(Math.abs(mineHelp.saved-(mineHelp.without-mineHelp.withHelp))<1e-6);
assert.equal(ctx.upgradeTimeTotals(ctx.buildingUpgradeRows(buildingData.mine,25,25),98,30,180).withHelp,0);
console.log("Alliance help tests passed: per-upgrade compounding, minimum savings, zero helps, completed levels and zero-time clamping.");

const visible=ctx.visibleColumns;
assert.deepEqual(JSON.parse(JSON.stringify(visible(0,1350,21,264,32,213))),{first:1,last:5});
assert.deepEqual(JSON.parse(JSON.stringify(visible(4206,1350,21,264,32,213))),{first:17,last:21});
assert.deepEqual(JSON.parse(JSON.stringify(visible(0,5556,21,264,32,213))),{first:1,last:21});
assert.deepEqual(JSON.parse(JSON.stringify(visible(0,220,21,264,32,213))),{first:1,last:1});
assert.equal(visible(0,0,21,264,32,213),null);
console.log("Navigation tests passed: initial, final, full-width and mobile visible column ranges.");

const orCases=T.flatMap(t=>t.rows.filter(r=>r.relation===1).map(r=>[t.id,r.level]));
assert.deepEqual(orCases,[[1111,1],[1111,5],[1111,8],[1111,10],[1114,8],[1118,10]]);
for(const t of T)for(const r of t.rows){
  const none={...empty};
  assert.equal(ctx.requirementsMet(r,none),r.pr.length===0);
  const all={...empty};for(const [id,n] of r.pr)all[id]=n;
  assert.equal(ctx.requirementsMet(r,all),true);
  for(const [id,n] of r.pr){
    const one={...empty,[id]:n};
    assert.equal(ctx.requirementsMet(r,one),r.relation===1||r.pr.length===1,t.name+" Lv."+r.level);
  }
  if(r.relation!==1&&r.pr.length>1)for(const [id,n] of r.pr)assert.equal(ctx.requirementsMet(r,{...all,[id]:n-1}),false);
}
for(const [id,level] of orCases){
  const row=by[id].rows[level-1],prev={...empty,[id]:level-1},base={...prev};
  assert.equal(upgrade(prev,empty,id,level,25,true).ok,false);
  for(const [req,n] of row.pr){
    const one={...base,[req]:n};
    assert.equal(upgrade(one,empty,id,level,25,true).ok,true);
    const path=expand(empty,empty,req,n,25,true).plan;
    const seeded=expand(path,empty,id,level,25,true);
    assert.equal(seeded.ok,true);
    assert.equal(order(seeded.plan,empty,25,[1112,1117]).blocked.length,0);
    const done={...empty};
    for(const s of order(seeded.plan,empty,25,[]).steps){assert.ok(ctx.requirementsMet(by[s.id].rows[s.level-1],done));done[s.id]=s.level}
    // Check isolated OR row, with earlier research treated as completed.
    const floors={...empty,[id]:level-1};
    const plan={...one,[id]:level};
    assert.equal(downgrade(plan,floors,req,n-1,true).ok,false);
    const alt=row.pr.find(p=>p[0]!==req);
    assert.equal(downgrade({...plan,[alt[0]]:alt[1]},floors,req,n-1,true).ok,true);
  }
  const single=expand(empty,empty,id,level,25,true);
  assert.equal(single.ok,true);
  assert.equal(order(single.plan,empty,25,[1112,1117]).blocked.length,0);
  // A priority path may only choose branches already selected in the plan.
  const [lastId,lastLv]=row.pr.at(-1),seed=expand(empty,empty,lastId,lastLv,25,true).plan;
  const preferred=expand(seed,empty,id,level,25,true).plan;
  assert.equal(expand(empty,empty,id,level,25,true,preferred).ok,true);
}
console.log("Prerequisite tests passed: all 421 rows, all 6 OR gates, every alternative, last-branch removal and valid research order.");

const split=ctx.crystalBreakdown;
const example=split(1000000,3600000,[{cost:1000000,priorDiscount:0.15}],25,0,true,true);
assert.equal(example.full,4600000);
assert.equal(example.net,4400000);
assert.equal(example.centerSaved,50000);
assert.equal(example.techSaved,150000);
assert.equal(example.saved,200000);
assert.equal(example.build,3600000);
assert.equal(split(1000000,0,[],25,0,true,false).techSaved,0);
assert.equal(split(1000000,0,[],25,0,true,false).net,950000);
assert.equal(split(0,3600000,[],25,0,true,true).net,3600000);
const actualSteps=order(full,empty,25,[1112,1117]).steps;
const actualSplit=split(150600900,3600000,actualSteps,25,2,true,true);
assert.equal(actualSplit.net,actualSteps.reduce((s,r)=>s+ctx.researchNet(r.cost,ctx.researchDiscount(25,2),r.priorDiscount),3600000));
assert.equal(actualSplit.saved,actualSplit.centerSaved+actualSplit.extraSaved+actualSplit.techSaved);
assert.equal(actualSplit.full-actualSplit.net,actualSplit.saved);
console.log("Crystal breakdown tests passed: full/reduced research, unchanged buildings, savings allocation and incomplete sequence fallback.");

assert.equal(ctx.awakeningBuff(empty).total,0);
assert.equal(ctx.awakeningBuff({...empty,1142:1,1143:1}).total,4);
assert.equal(ctx.awakeningBuff({...empty,1144:1}).total,3);
assert.equal(ctx.awakeningBuff(full).total,10);
assert.equal(ctx.awakeningBuff(full).unlocked,4);
console.log("Live awakening tests passed: 0%, 4%, 3% and 10% additive estimates without double-counting raw buff fields.");

const rec=ctx.recordGuideChange,price=ctx.priceGuide,group=ctx.groupGuideSteps;
const g1={...empty,1101:1},g2={...g1,1101:2};
let recording=rec([],empty,g1,25,0,true);recording=rec(recording,g1,g2,25,0,true);
assert.equal(price(recording,empty,25,0,true).ok,true);
assert.equal(group(price(recording,empty,25,0,true).steps).length,1);
assert.equal(group(price(recording,empty,25,0,true).steps)[0].to,2);
recording=rec(recording,g2,g1,25,0,true);assert.equal(recording.length,1);
assert.equal(price([{id:1111,level:1}],empty,25,0,true).ok,false);
console.log("Guide recorder tests passed: click order, grouping, removal and invalid path rejection.");

/* Regression: exact fractional discount rounding and research guide alignment. */
assert.equal(ctx.researchNet(304500,ctx.researchDiscount(21,0),0.15),248777);
const discountEco21=ctx.quickEcoPlan(empty,empty,21,ctx.researchDiscount(21,0),"auto");
assert.equal(discountEco21.ok,true);
assert.equal(discountEco21.net,16547303);
const discountEco25=ctx.quickEcoPlan(empty,empty,25,ctx.researchDiscount(25,0),"auto");
assert.equal(discountEco25.net,16217450);
const discountFlat=ctx.crystalBreakdown(discountEco21.raw,3600000,discountEco21.order.steps,21,0,false,true);
assert.equal(discountFlat.netResearch,ctx.priceGuide(discountEco21.order.steps,empty,21,0,false).steps.reduce((n,x)=>n+x.net,0));
const guideUnoptimized=ctx.makeResearchOrder(full,empty,25,[]).steps;
const guideOptimized=ctx.ecoResearchOrder(full,empty,25,.05).steps;
const guideComparison=ctx.guideCostComparison(guideUnoptimized,empty,25,0,true,guideOptimized);
assert.equal(guideComparison.ok,true);
assert.equal(guideComparison.recordedNet,125184810);assert.equal(guideComparison.plannerNet,121175850);assert.equal(guideComparison.difference,4008960);


const guideAligned=ctx.reconcileGuideEntries(guideOptimized,empty,full,25,guideOptimized);
assert.equal(guideAligned.complete,true);
assert.equal(ctx.guideCostComparison(guideAligned.entries,empty,25,0,true,guideOptimized).difference,0);
assert.equal(ctx.guideCostComparison(guideUnoptimized.slice(1),empty,25,0,true,guideOptimized).ok,false);
console.log("Reduced crystal regression tests passed: exact rounding, per-level flat costs, guide comparison and optimized order.");

// In-game effect display regression: signed reductions and display-only Karaku ordering.
const detailStart=html.indexOf("function selectedDetailBuff(t,level){");
const detailEnd=html.indexOf("function renderDetailBuff(t,level){",detailStart);
assert.ok(detailStart>=0&&detailEnd>detailStart);
vm.runInContext(html.slice(detailStart,detailEnd),ctx);
assert.equal(ctx.selectedDetailBuff(by[1112],5),"−5%");
assert.equal(ctx.selectedDetailBuff(by[1117],10),"−10%");
assert.equal(ctx.selectedDetailBuff(by[1126],10),"−15%");
assert.equal(ctx.selectedDetailBuff(by[1139],10),"−25%");
assert.equal(ctx.detailBuffEffects(by[1113],15).map(e=>e.label).join("|"),"Damage to Karaku Warriors|Crystal Income");
assert.equal(ctx.selectedDetailBuff(by[1133],1),"Unlocked");
assert.equal(ctx.selectedDetailBuff(by[1133],0),"Locked");
assert.ok(html.includes('id="dataQuality"')&&html.includes("Patch 1.1.15"));
console.log("In-game effect labels, signs, utility display, and evidence panel verified.");

// Schema 400 patch-specific prerequisite and utility changes.
const cultural=by[1118];assert.deepEqual(cultural.rows[7].pr,[[1114,7]]);assert.deepEqual(cultural.rows[9].pr,[[1107,11],[1108,11],[1109,11],[1110,11]]);assert.equal(cultural.rows[9].relation,1);assert.deepEqual(cultural.rows[11].pr,[[1101,10]]);assert.deepEqual(cultural.rows[14].pr,[[1111,15]]);assert.equal(by[1132].rows[0].buff,7);assert.equal(by[1133].rows[0].buff,8);assert.equal(ctx.selectedDetailBuff(by[1132],1),"7");assert.deepEqual([...buildingData.mine.map(r=>[43,r.level,r.crystals,r.seconds]),...buildingData.center.map(r=>[44,r.level,r.crystals,r.seconds])],audit.buildingRows);
const flat=ctx.researchDiscount(25,0);
for(const goal of ["cutting","eco","rune","damage","six","seven","awake","rally","hospital","healingI","healing","stats"]){const p=ctx.smartResearchPlan(empty,25,flat,160000000,3600000,goal,"infantry","raw");assert(p.ok,goal+": "+p.error);assert.equal(p.order.blocked.length,0);assert(p.total<=160000000);const done={...empty};for(const step of p.order.steps){const r=by[step.id].rows[step.level-1];assert.equal(step.level,done[step.id]+1);assert(ctx.requirementsMet(r,done),by[step.id].name+" Lv."+step.level);done[step.id]=step.level;}}
vm.runInContext(html.split("/* SHARE_CODEC_START */")[1].split("/* SHARE_CODEC_END */")[0],ctx);
const oldctx=vm.createContext({});const oldHTML=fs.readFileSync("site/schema300.html","utf8");vm.runInContext(oldHTML.split("/* SHARE_CODEC_START */")[1].split("/* SHARE_CODEC_END */")[0],oldctx);
const plan={current:empty,target:full,settings:{center:1,targetCenter:25,mineCurrent:1,mineTarget:25,discount:0,speed:98,buildingSpeed:98,researchHelps:30,buildingHelps:30,minHelpSeconds:180,budget:0,discountTroopPriority:"auto"},guideEntries:actualSteps.map(s=>({id:s.id,level:s.level})),guideTitle:"Schema 400"};
const token=ctx.encodeSharedPlan(plan,T);assert.equal(ctx.decodeSharedPlan(token,T).schema,400);assert.deepEqual(JSON.parse(JSON.stringify(ctx.decodeSharedPlan(token,T).target)),full);assert.throws(()=>oldctx.decodeSharedPlan(token,T));assert.throws(()=>ctx.decodeSharedPlan(oldctx.encodeSharedPlan(plan,T),T));
assert.ok(html.includes('rok-crystal400:plan:schema400:v1'));
new vm.Script(html.slice(html.lastIndexOf("<script>")+8,html.lastIndexOf("</script>")));console.log("Patch-specific prerequisites, utility values, building rows, smart goals, isolated share codec and syntax verified.");
