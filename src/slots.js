'use strict';
// Leave all original keys intact in the first save. A tab binds to one prefix
// for its lifetime, including async saves still waiting for a network response.
window.LXSlots=(()=>{
 const root='lx40.playthroughs',active='lx40.active',base={id:'main',name:'Original save'},valid=id=>/^(main|[a-f0-9]{16})$/.test(id);
 let onboard=false;
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const all=()=>{
  const rows=read(root,[]);
  if(!Array.isArray(rows)||!rows.some(o=>o?.id==='main'))return [base];
  return rows.filter(o=>o&&valid(o.id)&&typeof o.name==='string'&&o.name.length<=32).slice(0,12);
 };
 const id=all().find(o=>o.id===read(active,'main'))?.id||'main';
 const key=(k,slot=id)=>slot==='main'?k:'lx40.'+slot+'.'+k;
 const store={getItem:k=>localStorage.getItem(key(k)),setItem:(k,v)=>localStorage.setItem(key(k),v),removeItem:k=>localStorage.removeItem(key(k))};
 const get=(k,d,slot=id)=>read(key(k,slot),d);
 const write=(k,v)=>{try{store.setItem(k,JSON.stringify(v));return true}catch{return false}};
 const guard=Math.max(0,Math.min(5,parseInt(get('spoiler',0),10)||0));
 function allowed(p){
  if(!guard)return true;
  if(!p)return false;
  if(p.estateChapter?.chapter>guard)return false;
  const ch=p.chapterInfo||p.estateChapter;
  if(ch)return ch.chapter<=guard;
  // Hide undocumented story and location notes rather than guess a chapter.
  return !p.ex&&!p.note&&!p.estate&&!p.film&&/^(landmark-(named|real|unnamed)|gas-stations|bus-stops|train-stations|car-washes|atms|ferry-terminals|parking-garages|marinas|ev-chargers|airports|sights)$/.test(p.category);
 }
 function start(next){
  if(!all().some(o=>o.id===next))throw Error('Save unavailable.');
  localStorage.setItem(active,JSON.stringify(next));
  location.replace(location.pathname+'?hub=home');
 }
 function nameSlot(name,create){
  const n=name.trim().slice(0,32),a=all();
  if(!n||a.some(o=>(create||o.id!==id)&&o.name.toLowerCase()===n.toLowerCase()))throw Error('Choose a unique save name.');
  if(create&&a.length>=12)throw Error('You can keep up to 12 local saves.');
  const next=create?Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join(''):id;
  if(create)a.push({id:next,name:n});else a.find(o=>o.id===id).name=n;
  localStorage.setItem(root,JSON.stringify(a));if(create)start(next);
 }
 function protect(n){
  if(!Number.isInteger(n)||n<0||n>5)return;
  if(!write('spoiler',n))throw Error('Unable to save this change.');
  const profile=get('leonida-explorer-profile-v3',{});
  if(n)profile.chapter=String(n);
  profile.filter=false;
  write('leonida-explorer-profile-v3',profile);
  write('leonida-explorer-chapter-v1',{mode:'all',scope:'through',unknown:false});
  start(id);
 }
 function getName(){return all().find(o=>o.id===id)?.name||base.name}
 let prompt=null;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e});
 window.addEventListener('appinstalled',()=>{prompt=null;onboard=true});
 return {get,write,id,all,start,nameSlot,getName,guard,protect,key,store,allowed,
  standalone:()=>onboard||matchMedia('(display-mode: standalone)').matches||!!navigator.standalone,
  installable:()=>!!prompt,async install(){const p=prompt;if(!p)return;prompt=null;await p.prompt();return (await p.userChoice).outcome}};
})();

