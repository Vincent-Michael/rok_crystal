export const sum=(rows,key)=>rows.reduce((a,r)=>a+r[key],0);
export const byId=techs=>Object.fromEntries(techs.map(t=>[t.id,t]));
export const lvl=(state,id)=>state[id]||0;
export function isReady(row,state,center=25){
 if(row.center>center)return false;
 const checks=row.req.map(([id,n])=>lvl(state,id)>=n);
 return !checks.length||(row.or?checks.some(Boolean):checks.every(Boolean));
}
export function validateState(techs,state,center=25){
 const map=byId(techs);
 for(const [id,n] of Object.entries(state)){if(!map[id]||!Number.isInteger(n)||n<0||n>map[id].levels.length)throw Error('Invalid level for '+id);}
 for(const t of techs)for(const r of t.levels.slice(0,lvl(state,t.id)))if(!isReady(r,state,center))throw Error(t.name+' level '+r.l+' has unmet prerequisites or Center level.');
 return true;
}
export function plan(techs,base,targets,center=25,auto=true){
 const map=byId(techs), initial={...base};validateState(techs,initial,center);
 function raise(id,n,state,order,stack){
  const t=map[id];if(!t||!Number.isInteger(n)||n<0||n>t.levels.length)throw Error('Invalid research target '+id);
  while(lvl(state,id)<n){
   const r=t.levels[lvl(state,id)],key=id+':'+r.l;
   if(stack.has(key))throw Error('Cyclic prerequisite at '+t.name+' '+r.l);
   if(r.center>center)throw Error(t.name+' '+r.l+' requires Research Center '+r.center);
   const next=new Set(stack);next.add(key);
   if(!isReady(r,state,center)){
    if(!auto)throw Error('Prerequisites not met for '+t.name+' '+r.l);
    if(r.or){
     const choices=[];
     for(const [p,l] of r.req){const s={...state},o=[];try{raise(p,l,s,o,next);if(isReady(r,s,center))choices.push({s,o,c:sum(o,'c')});}catch{}}
     choices.sort((a,b)=>a.c-b.c||a.o.length-b.o.length);
     if(!choices.length)throw Error('No available OR branch for '+t.name+' '+r.l);
     Object.assign(state,choices[0].s);order.push(...choices[0].o);
    }else for(const [p,l] of r.req)raise(p,l,state,order,next);
   }
   if(!isReady(r,state,center))throw Error('Unmet prerequisites for '+t.name+' '+r.l);
   // A prerequisite can already have advanced this tech through a different level.
   if(lvl(state,id)>=r.l)continue;
   if(lvl(state,id)!==r.l-1)throw Error('Nonsequential research');
   state[id]=r.l;order.push({...r,tech:id,name:t.name});
  }
 }
 const state={...initial},order=[];
 for(const [id,n] of Object.entries(targets)){if(!map[id]||n<lvl(initial,id))throw Error('Target below current level');raise(+id,n,state,order,new Set());}
 validateState(techs,state,center);return {state,order};
}
export function totals(techs,base,order,centerDiscount=0,speed=0){
 const map=byId(techs),state={...base};let raw=0,reduced=0,coins=0,seconds=0;
 const steps=order.map(r=>{
  let techDiscount=0;
  for(const t of techs){const n=lvl(state,t.id);if(n)for(const [id,v] of t.levels[n-1].buff)if(id===16006)techDiscount+=v;}
  const discount=Math.min(.99,Math.max(0,centerDiscount/100+techDiscount));
  const cost=Math.round(r.c*(1-discount)),time=Math.ceil(r.seconds/(1+Math.max(0,speed)/100));
  raw+=r.c;reduced+=cost;coins+=r.k;seconds+=time;
  state[r.tech]=r.l;return {...r,discount,cost,time};
 });
 return {raw,reduced,coins,seconds,steps};
}
export function orderedTargets(techs,targets){
 const priority=['Cutting Corners I','Cutting Corners II','Cultural Exchange','Barbarian Bounties','Karaku Reports'];
 // Array pairs are converted to Map so numeric property enumeration cannot reorder the priorities.
 return [...Object.entries(targets)].sort(([a],[b])=>{
  const rank=id=>{const i=priority.indexOf(techs.find(t=>t.id===+id)?.name);return i<0?99:i;};
  return rank(a)-rank(b)||+a-+b;
 });
}
export function planOrdered(techs,base,targets,center=25,auto=true){
 let state={...base},order=[];
 for(const [id,n] of orderedTargets(techs,targets)){if(n<=lvl(state,id))continue;const p=plan(techs,state,{[id]:n},center,auto);state=p.state;order.push(...p.order);}
 return {state,order};
}