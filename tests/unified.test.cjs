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
 assert.deepEqual(errors,[]);console.log("Unified selector: all three views, row counts, separate saved progress, mobile layout, and no JavaScript errors verified.");
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
