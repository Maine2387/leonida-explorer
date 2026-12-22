'use strict';
// Rules use verified location IDs or published set prerequisites. A tagged set can
// still contain stops which need later missions. An absent rule stays unassigned.
(function(global){
 const refs={
  keys:'https://gtadojo.com/guides/key-lento-collectibles',
  scan:'https://gtamaster.com/gta-6/100-percent-walkthrough/waink-scans/',
  birds:'https://openleonida.com/guides/gta-vi-cocaine-flamingos-locations/',
  rocks:'https://www.gtasixmap.com/guides/meteorites',
  key:'https://gta6missables.com/guide/chapter-1-jasons-house-collectibles/',
  star:'https://gtadojo.com/guides/chapter-2-collectibles-starlet-motel',
  bay:'https://gta6ops.com/collectibles/missable-collectibles/',
  mural:'https://www.powerpyx.com/gta-6-all-1010-mural-locations',
  art:'https://gta6secrets.net/en/collect/street-art/',
  labs:'https://allthings.how/gta-6-kitty-litter-lab-locations/',
  kenton:'https://gta6briefing.com/collectibles/kentons-treasures',
  scoop:'https://www.gtafinder.com/gta-6/guides/scoop-container-locations'
 };
 const windows=[
  {id:'key',chapter:1,title:'Jason’s house',area:'Key Lento',before:'Before Tourist Trap',note:'Check the bedroom, living room, shed and back deck before you leave the house.',xy:[-2350,-5525],pins:['f5c992d8','4faabbbe','5a7c67a6','d3f2070f','fada6caa']},
  {id:'star',chapter:2,title:'Starlet Motel',area:'Port Gellhorn',before:'Before Checking Out',note:'Check reception and the cafeteria for the two reads. The room guide also tracks three card copies.',xy:[-5335,3477],pins:['342faab9','109602a4'],guide:'starlet'},
  {id:'bay',chapter:3,title:'Bayside Apartments',area:'Bayside, Vice City',before:'Before Start the Heist',note:'Check the living room and en suite in apartment 201 while the apartment is still accessible.',xy:[-475,1238],pins:['574e0c15','58ab76d0'],guide:'bayside201'},
  {id:'mural',chapter:3,title:'1010 murals',area:'Vice City',before:'Look early in Chapter 3',note:'Open the 1010 post in Snapmatic while it is available. The trigger can disappear. The exact cutoff is unclear.',trigger:true}
 ];
 // Series-level tags identify an activity's introduction. A location rule always wins.
 const earlyKeys=new Map([
  ['game:cards-nine1nine-639e2b8c','Check The Rusty Anchor for Aimie.'],
  ['game:cards-delights-5d33a704','Check the Badger R&D Tower for Thelma.'],
  ['game:book-swaps-b5a6da77','The Key Lento book swap is on the Chapter 1 collection route.']
 ]);
 const intro={
  'waink-scans':[1,'scan','The scanner app is introduced in the Keys. Some individual scans require travel or later access.'],
  'cocaine-flamingos':[1,'birds','The series begins on Key Lento. This location may require travel to a later area.'],
  'meteorites':[1,'rocks','Meteorites can be collected from the start. Some sites require diving equipment.'],
  'luxury-watches':[1,'keys','A watch is available on Key Lento in Chapter 1. This tag covers the watch collection. Individual sites vary.'],
  'book-swaps':[1,'keys','Book swaps begin in the Keys. Other locations may require later progress.'],
  'kenton-treasures':[1,'kenton','Kenton’s treasure series begins after Island Dreams. Some sites and later steps require more progress.'],
  'kenton-relics':[1,'kenton','The dive series starts after Island Dreams. Individual relics may require later dive sites.'],
  'scoop-containers':[3,'scoop','The required tool is introduced in Meet the Heders. This tag refers to opening the container.'],
  'ahol-street-art':[3,'art','Community guides place the street art series in Chapter 3 with the WAiNK app.'],
  'kitty-litter-labs':[3,'labs','The series begins after Here, Kitty Kitty. Check mission progress for individual locations.']
 };
 function risk(p){
  if(p.category==='murals')return windows[3];
  if(p.category!=='reading')return null;
  return windows.find(w=>w.pins&&w.pins.some(k=>p.id==='game:reading-'+k)&&Math.hypot(p.x-w.xy[0],p.y-w.xy[1])<54)||null;
 }
 function info(p){
  const w=risk(p);
  if(w)return {chapter:w.chapter,end:w.trigger?null:w.chapter,url:refs[w.id],reason:w.before+'. '+w.note,window:w.id,trigger:!!w.trigger};
  if(earlyKeys.has(p.id)&&area(p)==='Key Lento')return {chapter:1,end:null,url:refs.keys,reason:earlyKeys.get(p.id)};
  if(/^cards-/.test(p.category)&&p.group==='Collectible cards')return {chapter:1,end:null,series:true,url:refs.keys,reason:'Card collecting begins on Key Lento. Individual sets, card variants and locations can require later progress.'};
  const t=Object.hasOwn(intro,p.category)&&intro[p.category];
  return t?{chapter:t[0],end:null,reason:t[2],url:refs[t[1]],series:true}:null;
 }
 function collectible(p){
  return !p.id.endsWith(':w')&&p.bucket!=='weapons'&&(/^collectibles?( cards)?$/i.test(p.group)||p.bucket==='collectibles');
 }
 function area(p){
  const w=risk(p);if(w&&!w.trigger)return w.area;
  const a=(p.area||'').trim(),b=(p.near||'').trim();
  if(b.includes(',')&&(!a||b.split(', ').includes(a)))return b;
  return a||b||'Unassigned area';
 }
 const pct=(n,t)=>!t?0:n===t?100:n*1000<t?Math.round(n*10000/t)/100:Math.min(99.9,Math.round(n*1000/t)/10);
 function stats(rows,checked){
  let done=0,tagged=0,urgent=0;const areas=new Map(),sets=new Map(),alerts=new Map();
  function add(m,key,title,ok){
   if(!m.has(key))m.set(key,{key,title,total:0,done:0,left:0});
   const a=m.get(key);a.total++;if(ok)a.done++;else a.left++;
  }
  for(const p of rows){
   const ok=checked.has(p.id),w=risk(p);if(ok)done++;if(p.chapterInfo)tagged++;
   add(sets,p.category,p.categoryName,ok);add(areas,area(p),area(p),ok);
   if(w){if(!ok)urgent++;add(alerts,w.id,w.title,ok)}
  }
  return {total:rows.length,done,left:rows.length-done,tagged,urgent,areas:[...areas.values()],sets:[...sets.values()],alerts};
 }
 const lim=20,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function nearest(rows,from,n=lim){
  let pos=from;const map=new Map(rows.map(p=>[p.id,p])),out=[];
  while(map.size&&out.length<Math.min(n,lim)){
   let min=Infinity,next;
   for(const p of map.values()){const d=dist(pos,p);if(d<min){min=d;next=p}}
   if(!next)break;out.push(next);map.delete(next.id);pos=next;
  }return out;
 }
 function routeData(x){
  const raw=Array.isArray(x?.ids)?x.ids:[];
  const ids=[...new Set(raw.filter(s=>typeof s==='string'&&s.length<=200&&s.length))].slice(0,lim);
  return {ids,mode:x?.mode==='walk'?'walk':'drive',dwell:[0,1,2,3,5].includes(x?.dwell)?x.dwell:1};
 }
 function plans(x){
  return {...routeData(x),saved:(Array.isArray(x?.saved)?x.saved:[]).filter(v=>v&&typeof v.name==='string'&&v.name.trim()&&Array.isArray(v.ids)).slice(0,24).map(v=>({...routeData(v),name:v.name.trim().slice(0,48)}))};
 }
 function estimate(list,plan,paths=[]){
  let meters=0,mins=0,direct=0;const legs=[];
  for(let i=1;i<list.length;i++){
   const a=list[i-1],b=list[i],r=paths[i-1],length=dist(a,b);
   const via=plan.mode==='drive'&&r?.line?.length>1&&Number.isFinite(r.total)&&Number.isFinite(r.gap);
   const m=via?r.total:length,gap=via?Math.min(m,r.gap):0;
   const time=plan.mode==='walk'?m*60/5000:((m-gap)*60/40000+gap*60/5000);
   if(!via)direct++;
   legs.push({a,b,m,time,road:via?r.line:null});meters+=m;mins+=time;
  }
  return {meters,minutes:Math.ceil(mins+list.length*plan.dwell),direct,legs};
 }
 const api={intro,refs,windows,risk,info,area,collectible,pct,stats,nearest,dist,plans,estimate,lim};
 if(typeof module==='object')module.exports=api;else global.LXCollections=api;
})(globalThis);
