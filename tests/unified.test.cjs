const { chromium }=require("playwright"),assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:960}}),errors=[];
 page.on("pageerror",error=>errors.push(error.message));page.on("dialog",dialog=>dialog.accept());
 const root="http://127.0.0.1:8000/";
 async function expectSchema(s,n){await page.waitForSelector('.schema-selector [aria-current="page"]');assert.match(await page.locator('.schema-selector [aria-current="page"]').innerText(),new RegExp("Schema "+s));assert.equal(await page.locator("#dataQuality,.data-quality-panel").count(),0);if(n){await page.waitForSelector(".research-node");assert.equal(await page.locator(".research-node,.awake[data-info]").count(),n)}}
 await page.goto(root);await expectSchema("234",51);
 await page.locator("#maxAll").click();await page.waitForFunction(()=>document.querySelector("#progress").textContent.includes("407 / 407"));
 await page.getByRole("link",{name:"Schema 300",exact:true}).click();await expectSchema("300",45);
 assert.match(page.url(),/\?schema=300$/);
 assert.match(await page.locator("#progress").innerText(),/0\s*\/\s*421/);
 await page.locator("#maxAll").click();await page.waitForFunction(()=>document.querySelector("#progress").textContent.includes("421 / 421"));
 await page.getByRole("link",{name:"Schema 234",exact:true}).click();await expectSchema("234",51);assert.match(await page.locator("#progress").innerText(),/407\s*\/\s*407/);
 await page.getByRole("link",{name:/Schema 400/}).click();await expectSchema("400",45);
 assert.match(await page.locator("#progress").innerText(),/0\s*\/\s*421/);
 const sourceAudit=await page.evaluate(()=>({ids:T.every(t=>t.id>=1101&&t.id<=1145),req:T.find(t=>t.id===1118).rows[9].pr,link:sharePlanLink()}));
 assert(sourceAudit.ids);assert.deepEqual(sourceAudit.req,[[1107,11],[1108,11],[1109,11],[1110,11]]);assert.match(sourceAudit.link,/\?schema=400#plan=/);
 await page.locator("#maxAll").click();await page.waitForFunction(()=>document.querySelector("#progress").textContent.includes("421 / 421"));
 await page.getByRole("link",{name:"Schema 300",exact:true}).click();await expectSchema("300",45);
 await page.getByRole("link",{name:"Schema 400",exact:true}).click();await expectSchema("400",45);assert.match(await page.locator("#progress").innerText(),/421\s*\/\s*421/);
 await page.setViewportSize({width:390,height:844});await page.getByRole("link",{name:"Schema 300",exact:true}).click();await expectSchema("300",45);assert.match(await page.locator("#progress").innerText(),/421\s*\/\s*421/);
 const nav=page.locator(".schema-selector");assert(await nav.isVisible());assert(await nav.evaluate(x=>x.scrollWidth<=x.clientWidth));

 // Independently audited minimum prerequisite / reduced research costs (zero completed research, RC25, 0% extra discount).
 const optimal={"234":{"maxCuttingCorners":[5740000,5067500],"maxEcoTech":[16960000,14043500],"maxRunecraft":[25650000,20995500],"maxRallyCap":[24860000,20363500],"sixTroops":[25650000,20995500],"sevenTroops":[71005000,57279500],"maxHealingI":[27300000,22315500],"maxHealingII":[63505000,51279500],"maxHospital":[25550000,20915500],"maxDamage":[93665000,75407500],"maxAll":[136910000,110003500]},"300":{"maxCuttingCorners":[7513000,6705530],"maxEcoTech":[23515600,19507610],"maxRunecraft":[36188400,29645850],"maxRallyCap":[29446400,24252250],"sixTroops":[45530700,37119690],"sevenTroops":[107677400,86837050],"maxHealingI":[79828800,64558170],"maxHealingII":[98677400,79637050],"maxHospital":[86662200,70024890],"maxDamage":[107598400,86773850],"maxAwake":[123821600,99752410],"maxAll":[150600900,121175850]},"400":{"maxCuttingCorners":[7513000,6705530],"maxEcoTech":[19402900,16217450],"maxRunecraft":[32075700,26355690],"maxRallyCap":[25333700,20962090],"sixTroops":[45530700,37119690],"sevenTroops":[107677400,86837050],"maxHealingI":[79828800,64558170],"maxHealingII":[98677400,79637050],"maxHospital":[86662200,70024890],"maxDamage":[107598400,86773850],"maxAwake":[123821600,99752410],"maxAll":[150600900,121175850]}};
 const presetPage=await browser.newPage({viewport:{width:1440,height:1000}});
 const presetErrors=[];
 presetPage.on("pageerror",error=>presetErrors.push(error.message));presetPage.on("dialog",dialog=>dialog.accept());
 for(const s of [234,300,400]){
   await presetPage.goto(root+"?schema="+s);await presetPage.waitForSelector(".research-node");
   const visible=await presetPage.locator(".quick-discount-tools button:visible").evaluateAll(els=>els.map(e=>e.id));
   assert.deepEqual([...visible,"maxAll"],Object.keys(optimal[s]));
   for(const [id,pair] of Object.entries(optimal[s])){
     await presetPage.locator("#"+id).click({timeout:30000});
     const result=await presetPage.evaluate(({id,s})=>{
       const done={...current},errors=[];
       if(T.some(t=>current[t.id]))errors.push("unexpected completed research");
       for(const step of lastSequence){const r=by[step.id].rows[step.level-1];if(step.level!==done[step.id]+1||r.center>center("targetCenter")||!requirementsMet(r,done))errors.push("blocked "+step.id+":"+step.level);done[step.id]=step.level}
       if(T.some(t=>done[t.id]!==target[t.id]))errors.push("incomplete plan");
       const goalsByButton={maxRunecraft:"rune",maxRallyCap:"rally",sixTroops:"six",sevenTroops:"seven",maxHealingI:"healingI",maxHealingII:"healing",maxHospital:"hospital",maxDamage:"damage",maxAwake:"awake",maxEcoTech:"eco"};
       const goals=id==="maxAll"?T.map(t=>t.id):id==="maxCuttingCorners"?SMART_ECO_IDS.slice(0,2):[...SMART_ECO_IDS,...SMART_GOALS[goalsByButton[id]]];
       if(goals.some(i=>target[i]!==by[i].rows.length))errors.push("goal not maxed");
       if(id==="maxHospital"&&s===234&&(target[910]!==8||target[916]!==8||target[933]!==10))errors.push("hospital prerequisites not minimal");
       return {raw:lastSequence.reduce((n,r)=>n+r.cost,0),net:lastSequence.reduce((n,r)=>n+r.net,0),complete:lastSequenceComplete,errors}
     },{id,s});
     assert(result.complete,s+" "+id);assert.deepEqual(result.errors,[],s+" "+id);assert.deepEqual([result.raw,result.net],pair,s+" "+id+" costs");
     console.log("Optimal preset "+s+" "+id+": "+pair.join(" / "));
   }
   // Preserve already completed levels when replacing the plan.
   const floors=await presetPage.evaluate(()=>{const initial=lastSequence.slice(0,20);$("center").value=25;for(const step of initial)current[step.id]=step.level;sync();render();return {...current}});
   await presetPage.locator("#maxHospital").click({timeout:30000});
   const preserved=await presetPage.evaluate(()=>({current:{...current},valid:lastSequenceComplete,target:{...target}}));
   assert.deepEqual(preserved.current,floors);assert(preserved.valid);for(const [id,l] of Object.entries(floors))assert(preserved.target[id]>=l);
 }
 assert.deepEqual(presetErrors,[]);await presetPage.close();
 assert.deepEqual(errors,[]);console.log("Unified selector: all three views, row counts, separate saved progress, mobile layout, and no JavaScript errors verified.");
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
