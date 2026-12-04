import originalIcons from './legacy-icons.mjs';
import {byId,lvl,isReady,validateState,plan,planOrdered,totals,sum} from './model.mjs';
const $=id=>document.getElementById(id),nf=new Intl.NumberFormat('en-US'),f=n=>nf.format(n),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),dur=s=>{const m=Math.ceil(s/60);return Math.floor(m/1440)+'d '+Math.floor(m%1440/60)+'h '+m%60+'m';};
const store='rok-crystal-legacy-v1';let db,techs,map,schema='234',base={},targets={},result={state:{},order:[]},selected,view='tree',history=[],future=[];
const positions=[[0,0],[0,1],[0,2],[0,3],[1,0],[1,1],[1,2],[1,3],[3,.5],[2,1.5],[3,2.5],[4,.5],[3,1.5],[4,2.5],[5,.5],[4,1.5],[5,2.5],[6,0],[6,1],[6,2],[6,3],[7,0],[7,1],[7,2],[7,3],[8,0],[8,1],[8,2],[8,3],[10,.5],[9,1.5],[10,2.5],[11,.5],[10,1.5],[11,2.5],[12,0],[12,1],[12,2],[12,3],[13,0],[13,1],[13,2],[13,3],[15,.5],[14,1.5],[15,2.5],[16,0],[16,1],[16,2],[16,3],[17,1.5]];
const icons=['⚔','➶','♞','◉','➤','➤','♞','⚙','◆','⚑','♜','☗','⇄','▤','◆','⚑','♜','⚔','➶','♞','◉','⛨','⛨','⛨','⚙','➤','➤','♞','⚙','◆','⌂','♟','✚','✚','↩','⛨','➶','♞','⚙','➤','➤','♞','⚙','◇','✚','♟','⚔','➶','♞','⚙','⚡'];
const labels={3001:'Infantry attack',3003:'Archer attack',3002:'Cavalry attack',3004:'Siege attack',4001:'Infantry defense',4003:'Archer defense',4002:'Cavalry defense',4004:'Siege defense',5001:'Infantry health',5003:'Archer health',5002:'Cavalry health',5004:'Siege health',6001:'Infantry march speed',6003:'Archer march speed',6002:'Cavalry march speed',6004:'Siege march speed',16006:'Crystal research cost reduction',12005:'Troop capacity',12014:'Larger Camps',14014:'Rally capacity',16008:'Barbarian Bounties',16005:'Cultural Exchange',16009:'Karaku Reports',12013:'Emergency Support',2104:'Healing cost reduction',5052:'March queues',7009:'Runecraft',7010:'Rapid Retreat',7011:'Celestial Guidance',12056:'Surprise Strike'};
const buffs=r=>r.buff.map(([id,v,p])=>esc(labels[id]||('Buff #'+id))+': '+(p===1?Number((v*100).toFixed(5))+'%':Number(v.toFixed(5)))).join(' · ');
const center=()=>Math.min(25,Math.max(1,Math.trunc(+$('center').value||1))),disc=()=>Math.min(95,Math.max(0,+$('discount').value||0)),speed=()=>Math.min(1000,Math.max(0,+$('speed').value||0));
function status(msg=''){$('status').textContent=msg;}
function snapshot(){return {schema,base:{...base},targets:{...targets},center:center(),discount:disc(),speed:speed(),auto:$('autopreq').checked};}
function persist(){try{localStorage.setItem(store,JSON.stringify(snapshot()));}catch{}}
function remember(){history.push(snapshot());if(history.length>50)history.shift();future=[];}
function setSchema(s){if(!db.schemas[s])throw Error('Unsupported schema; schema 300 is excluded.');schema=String(s);techs=db.schemas[schema];map=byId(techs);$('schema').value=schema;selected=techs[0].id;}
function restore(s){setSchema(String(s.schema));$('center').value=s.center??25;$('discount').value=s.discount??5;$('speed').value=s.speed??98;$('autopreq').checked=s.auto!==false;base={...s.base};targets={...s.targets};validateState(techs,base,center());rebuild();}
function rebuild(){
 const next=$('autopreq').checked?planOrdered(techs,base,targets,center(),true):planOrdered(techs,base,targets,center(),false);
 result=next;render();persist();
}
function transact(fn){const before=snapshot();try{remember();fn();rebuild();status();}catch(e){history.pop();restore(before);status(e.message);}}
function setTarget(id,n){transact(()=>{
 const t=map[id],min=lvl(base,id),old=lvl(result.state,id);n=Math.max(min,Math.min(t.levels.length,n));
 if(n<old){
  // Decreasing a level that is a prerequisite must not silently break a plan.
  const test={...result.state,[id]:n};validateState(techs,test,center());
  targets={...test};for(const k of Object.keys(targets))if(targets[k]<=lvl(base,k))delete targets[k];
 }else if(!$('autopreq').checked){
  const p=plan(techs,result.state,{[id]:n},center(),false);targets={...p.state};
 }else targets[id]=n;
 selected=id;
 });}
function preset(names){transact(()=>{for(const t of techs)if(names.includes(t.name))targets[t.id]=t.levels.length;});}
function select(id){selected=id;renderDetail();document.querySelectorAll('.node').forEach(n=>n.classList.toggle('selected',+n.dataset.id===id));}
function requirements(r,state){return !r.req.length?'—':r.req.map(([p,n])=>'<button class="'+(lvl(state,p)>=n?'ok':'bad')+'" data-jump="'+p+'">'+esc(map[p].name)+' '+n+'</button>').join(r.or?' OR ':' AND ');}
function render(){
 const t=totals(techs,base,result.order,disc(),speed()),all=techs.flatMap(x=>x.levels);
 $('raw').textContent=f(t.raw);$('reduced').textContent=f(t.reduced);$('coins').textContent=f(t.coins);$('time').textContent=dur(t.seconds);
 $('fullRaw').textContent='Full tree: '+f(sum(all,'c'));$('fullCoins').textContent='Full tree: '+f(sum(all,'k'));$('saved').textContent='Estimated saved: '+f(t.raw-t.reduced);
 $('progress').textContent=result.order.length+' selected upgrades · '+Object.values(result.state).reduce((a,b)=>a+b,0)+' / '+all.length+' total';
 $('undo').disabled=!history.length;$('redo').disabled=!future.length;
 renderTree();renderTable(t);renderGuide(t);renderDetail();renderBonuses();showView(view);
}
function nodePos(i){const [x,y]=positions[i];return [18+x*205,20+y*100];}
function renderTree(){
 const root=$('tree'),q=$('search').value.toLowerCase();root.style.width=(18*205+15)+'px';
 let edges='';for(let i=0;i<techs.length;i++){
  const t=techs[i],[x,y]=nodePos(i),first=t.levels[0];
  for(const [p] of first.req){const pi=techs.findIndex(a=>a.id===p);if(pi<0)continue;const [px,py]=nodePos(pi),x1=px+175,x2=x,ym1=py+38,ym2=y+38,m=(x1+x2)/2;edges+='<path d="M'+x1+' '+ym1+' H'+m+' V'+ym2+' H'+x2+'" fill="none" stroke="'+(lvl(result.state,p)>0?'#99e5f8':'#09384f')+'" stroke-width="3" stroke-dasharray="'+(first.or?'7 5':'none')+'" opacity=".8"/>';}
 }
 root.innerHTML='<svg class="wire" width="'+(18*205+15)+'" height="430" aria-hidden="true">'+edges+'</svg>'+techs.map((t,i)=>{
  const [x,y]=nodePos(i),n=lvl(result.state,t.id),b=lvl(base,t.id),max=t.levels.length,ready=n<max&&isReady(t.levels[n],result.state,center());
  return '<div class="node '+(n?'active ':'')+(n===max?'complete ':'')+(!n&&!ready?'locked ':'')+(selected===t.id?'selected ':'')+(q&&!t.name.toLowerCase().includes(q)?'dim':'')+'" data-id="'+t.id+'" style="left:'+x+'px;top:'+y+'px"><span class="symbol" aria-hidden="true">'+(originalIcons[t.icon]?'<img alt="" src="'+originalIcons[t.icon]+'">':icons[i])+'</span><button class="name" data-jump="'+t.id+'">'+esc(t.name)+'</button><div class="level"><button data-dec="'+t.id+'" '+(n<=b?'disabled':'')+' aria-label="Decrease '+esc(t.name)+'">−</button><span>'+b+' → '+n+'/'+max+'</span><button data-inc="'+t.id+'" '+(n===max||(!ready&&!$('autopreq').checked)?'disabled':'')+' aria-label="Increase '+esc(t.name)+'">+</button></div></div>';
 }).join('');
}
function renderTable(tot){
 const q=$('search').value.toLowerCase(),rows=techs.filter(x=>x.name.toLowerCase().includes(q));
 $('tableWrap').innerHTML='<div class="tableScroll"><table><thead><tr><th>Technology</th><th>Current / target</th><th>Controls</th><th class="num">Raw crystals</th><th class="num">Reduced estimate</th><th class="num">Season coins</th><th>Target buff</th></tr></thead><tbody>'+rows.map(t=>{
  const n=lvl(result.state,t.id),b=lvl(base,t.id),r=tot.steps.filter(x=>x.tech===t.id);return '<tr><td><button data-jump="'+t.id+'">'+esc(t.name)+'</button></td><td>'+b+' → '+n+'/'+t.levels.length+'</td><td><button data-dec="'+t.id+'" '+(n<=b?'disabled':'')+'>−</button> <button data-inc="'+t.id+'" '+(n===t.levels.length?'disabled':'')+'>+</button> <button data-max="'+t.id+'">Max</button></td><td class="num">'+f(sum(r,'c'))+'</td><td class="num">'+f(sum(r,'cost'))+'</td><td class="num">'+f(sum(r,'k'))+'</td><td>'+ (n?buffs(t.levels[n-1]):'—')+'</td></tr>';
 }).join('')+'</tbody></table></div>';
}
function renderGuide(t){
 $('guideWrap').innerHTML='<div class="tableScroll"><table><thead><tr><th>#</th><th>Technology</th><th>Level</th><th class="num">Raw crystals</th><th class="num">Discount</th><th class="num">Reduced estimate</th><th class="num">Coins</th><th>Time estimate</th></tr></thead><tbody>'+t.steps.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.name)+'</td><td>'+r.l+'</td><td class="num">'+f(r.c)+'</td><td class="num">'+(r.discount*100).toFixed(1)+'%</td><td class="num">'+f(r.cost)+'</td><td class="num">'+f(r.k)+'</td><td>'+dur(r.time)+'</td></tr>').join('')+'</tbody></table></div>';
}
function renderDetail(){
 const t=map[selected]||techs[0],n=lvl(result.state,t.id),b=lvl(base,t.id);
 $('detailTitle').textContent=t.name;$('detailKey').textContent='Type '+t.id+' · '+t.icon;
 $('detail').innerHTML='<div class="detailActions"><strong>Current '+b+' · Target '+n+'/'+t.levels.length+'</strong><button data-dec="'+t.id+'" '+(n<=b?'disabled':'')+'>− Level</button><button data-inc="'+t.id+'" '+(n===t.levels.length?'disabled':'')+'>+ Level</button><button data-max="'+t.id+'">Max technology</button></div><div class="tableScroll"><table><thead><tr><th>Level</th><th class="num">Crystals</th><th class="num">Coins</th><th>Base time</th><th>Center</th><th>Buff</th><th>Prerequisites</th></tr></thead><tbody>'+t.levels.map(r=>'<tr class="'+(r.l<=n?'targetrow':'')+'"><td>'+r.l+(r.l<=b?' ✓':'')+'</td><td class="num">'+f(r.c)+'</td><td class="num">'+f(r.k)+'</td><td>'+dur(r.seconds)+'</td><td class="'+(r.center<=center()?'ok':'bad')+'">'+r.center+'</td><td>'+buffs(r)+'</td><td class="req">'+requirements(r,result.state)+'</td></tr>').join('')+'</tbody></table></div>';
}
function renderBonuses(){
 $('bonuses').innerHTML=techs.filter(t=>lvl(result.state,t.id)>0).map(t=>'<div class="bonus"><span>'+esc(t.name)+'</span><b>'+buffs(t.levels[lvl(result.state,t.id)-1])+'</b></div>').join('')||'<span>No technologies selected.</span>';
}
function showView(v){view=v;for(const [name,id] of [['tree','treeWrap'],['table','tableWrap'],['guide','guideWrap']]){$(id).hidden=name!==v;$(name+'Tab').setAttribute('aria-pressed',String(name===v));}$('viewTitle').textContent={tree:'Crystal Technologies',table:'Technology Reference',guide:'Research Guide · Auto Recording'}[v];$('viewHint').textContent={tree:'Scroll horizontally · click a technology for its requirements',table:'Selected costs and all technologies',guide:'Prerequisite-valid sequence · estimated discounts applied at each step'}[v];}
function download(name,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function importState(s){if(!s||!db.schemas[String(s.schema)]||!s.base||!s.targets)throw Error('Not a valid legacy plan.');transact(()=>restore(s));}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const [k,d] of [['inc',1],['dec',-1],['max',Infinity]])if(b.dataset[k]){const id=+b.dataset[k];setTarget(id,d===Infinity?map[id].levels.length:lvl(result.state,id)+d);return;}if(b.dataset.jump){select(+b.dataset.jump);if(view==='tree')document.querySelector('.node[data-id="'+b.dataset.jump+'"]')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});}});
async function init(){
 try{
  db=await fetch('./data/legacy-crystal.json').then(r=>{if(!r.ok)throw Error('Could not load legacy data');return r.json();});setSchema('234');
  let saved=null;try{saved=JSON.parse(localStorage.getItem(store));if(location.hash.startsWith('#plan='))saved=JSON.parse(decodeURIComponent(location.hash.slice(6)));}catch{}
  try{if(saved)restore(saved);else rebuild();}catch{base={};targets={};$('center').value=25;setSchema('234');rebuild();}
  $('schema').onchange=()=>{const s=$('schema').value;if((Object.keys(base).length||Object.keys(targets).length)&&!confirm('Switch schema and clear the current plan?')){$('schema').value=schema;return;}transact(()=>{setSchema(s);base={};targets={};});};
  // Inputs are saved after validation; lowering Center cannot invalidate existing research.
  for(const id of ['center','discount','speed','autopreq']){$(id).onchange=()=>{let prev;try{prev=JSON.parse(localStorage.getItem(store));}catch{}try{rebuild();status();}catch(e){if(prev)restore(prev);status(e.message);}};}
  $('eco').onclick=()=>preset(['Cutting Corners I','Cutting Corners II','Cultural Exchange','Barbarian Bounties','Karaku Reports']);
  $('healing').onclick=()=>preset(['Special Concoctions I','Special Concoctions II']);
  $('troops').onclick=()=>preset(['Expanded Formations I','Expanded Formations II']);
  $('rally').onclick=()=>preset(['Leadership I','Leadership II']);
  $('max').onclick=()=>preset(techs.map(t=>t.name));
  $('reset').onclick=()=>{if(confirm('Clear current and target levels?'))transact(()=>{base={};targets={};});};
  $('baseline').onclick=()=>{if(confirm('Treat all selected research as already completed?'))transact(()=>{base={...result.state};targets={};});};
  $('undo').onclick=()=>{if(history.length){future.push(snapshot());restore(history.pop());status();}};
  $('redo').onclick=()=>{if(future.length){history.push(snapshot());restore(future.pop());status();}};
  $('search').oninput=()=>{renderTree();renderTable(totals(techs,base,result.order,disc(),speed()));};
  for(const name of ['tree','table','guide'])$(name+'Tab').onclick=()=>showView(name);
  $('export').onclick=()=>download('rok-legacy-plan-'+schema+'.json',JSON.stringify(snapshot(),null,2),'application/json');
  $('csv').onclick=()=>{const t=totals(techs,base,result.order,disc(),speed());const quote=s=>'"'+String(s).replace(/"/g,'""')+'"';download('rok-legacy-guide-'+schema+'.csv','Step,Technology,Level,Raw crystals,Estimated crystals,Coins,Estimated seconds\n'+t.steps.map((r,i)=>[i+1,quote(r.name),r.l,r.c,r.cost,r.k,r.time].join(',')).join('\n'),'text/csv');};
  $('import').onclick=()=>$('file').click();$('file').onchange=async()=>{try{const file=$('file').files[0];if(file)importState(JSON.parse(await file.text()));}catch(e){status(e.message);}finally{$('file').value='';}};
  $('share').onclick=async()=>{const url=location.href.split('#')[0]+'#plan='+encodeURIComponent(JSON.stringify(snapshot()));try{await navigator.clipboard.writeText(url);status('Share link copied.');}catch{prompt('Copy share link',url);}};
 }catch(e){status(e.message);console.error(e);}
}init();