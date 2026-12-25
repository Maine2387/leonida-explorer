'use strict';
window.LXHub=(()=>{
 const S=LXSlots,X=LXEngine,C=LXCollections,ST=LXStory,E=make,B=button;
 const key='lx40-log',n=v=>Number(v).toLocaleString('en-US'),money=v=>(v<0?'−':'')+'$'+n(Math.abs(v));
 const norm=X.norm,distance=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km';
 const node=(tag,cls,...kids)=>{const el=E(tag,cls);el.append(...kids.filter(Boolean));return el};
 const div=(cls,...k)=>node('div',cls,...k);
 const b=t=>E('b','',t),title=t=>E('h3','',t),note=t=>E('p','h-note',t),kicker=t=>E('small','h-kicker',t);
 const pill=(t,cls='')=>E('span','h-pill '+cls,t),row=(...k)=>div('h-row',...k),line=(...k)=>div('h-line',...k);
 const panel=(...k)=>div('h-card',...k);
 const labels={home:'Dashboard',ask:'Ask Leonida',play:'Play Mode',...AtlasGuide.nav,story:'Story',sites:'Properties',cars:'Vehicles',cash:'Earnings',trip:'Trip planner',progress:'Collectibles',saves:'Playthroughs',offline:'Offline maps'};
 const shapes={home:'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',
  ask:'M10 3l2.1 6.7L19 12l-6.9 2.2L10 21l-2.3-6.8L1 12l6.7-2.3Z M19 2v6m-3-3h6',
  story:'M3 4h5l4 2 4-2h5v15h-5l-4 2-4-2H3z M12 6v15',
  sites:'M3 21h18M5 21V4h9v17m0-11h5v11M8 8h3M8 12h3m-3 4h3',
  cars:'M3 17v-5l3-7h12l3 7v5H3z M3 11h18 M6 14h2m8 0h2 M5 17v3m14-3v3',
  cash:'M20 7H6a2 2 0 0 1 0-4h12v4 M4 5v14a2 2 0 0 0 2 2h14V7 M21 11h-6v5h6Z',
  trip:'M8 5h10a3 3 0 0 1 0 6H6a4 4 0 0 0 0 8h10 M8 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0M22 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  progress:'M21 12a9 9 0 1 1-9-9v9z M16 3q4 1 5 5h-5Z',
  saves:'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  offline:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',next:'M5 12h14m-6-6 6 6-6 6',close:'M5 5l14 14 M19 5 5 19',
  pin:'M12 22c-3-5-8-8-8-13a8 8 0 1 1 16 0c0 5-5 8-8 13z M15 9a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  flag:'M5 22V3h9l1 3h5v10h-7l-1-3H5',lock:'M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3'};
 function icon(key){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','h-icon');
  p.setAttribute('d',shapes[key]||AtlasGuide.icons[key]||shapes.pin);svg.append(p);return svg;
 }
 function btn(text,fn,cls='',symbol){
  const a=B(text,fn,'h-btn '+cls);if(symbol)a.prepend(icon(symbol));return a;
 }
 function select(name,opts,value,fn){
  const z=E('select');z.setAttribute('aria-label',name);
  for(const t of opts){const [v,label]=Array.isArray(t)?t:[t,t];z.add(new Option(label,v))}
  z.value=String(value);z.onchange=()=>fn(z.value);return z;
 }
 function input(label,placeholder,type='search'){
  const el=E('input');el.type=type;el.setAttribute('aria-label',label);el.placeholder=placeholder;return el;
 }
 const empty=(a,c)=>div('h-empty',b(a),note(c)),heroSub=(name,text)=>div('h-intro',title(name),note(text));
 const quick=(label,tab,symbol=tab)=>btn(label,()=>go(tab),'h-small',symbol);
 let state=X.career(S.get(key,{})),tab='home',dialog,main,nav,meta,feedback,sup,noticeTimer,reportPin;
 let garageFilter='',garageStatus='',propertyFilter='',propertyQuery='',carQuery='',answer='',pageSize=25;
 const g=S.guard,vis=p=>p&&chapterAllowed(p)&&X.usable(p),picked=()=>new Set(LXLoot.saved());
 const allCars=()=>points.filter(p=>vis(p)&&X.vehicle(p));
 const sites=()=>Estates.catalog.filter(o=>LXLoot.matches(o)&&(!g||S.allowed(byId.get(o.id))));
 const limit=g||5,missions=()=>ST.all.filter(m=>m.chapter<=limit);
 let focus=Math.min(limit,Number(S.get('focus',0))||g||Number(LXCompanion.profile().chapter)||1);
 const next=()=>missions().find(m=>m.chapter===focus&&!state.missions.includes(m.id));
 const finances=()=>X.earnings(state,LXLoot.amounts(),picked());
 function msg(t){
  if(!dialog?.open){toast(t);return}
  feedback.textContent=t;feedback.hidden=false;clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{feedback.hidden=true},3400);
 }
 function save(){state=X.career(state);if(!S.write(key,state))msg('Could not save locally. Export a backup.');LXConnect.schedule()}
 function restore(x){state=X.career(x);S.write(key,state);LXTracker.changed();if(dialog?.open&&!['report','cash','ask'].includes(tab))paint(true)}
 function close(){AtlasGuide.cancel?.();if(tab==='community')main?.replaceChildren();dialog?.close()}
 function journey(k='route'){close();LXTracker.open(k)}
 function go(k){
  if(k==='trip'||k==='progress'){journey(k==='trip'?'route':'overview');return}
  if(!Object.hasOwn(labels,k)&&k!=='report')k='home';
  tab=k;pageSize=25;paint();
 }
 function open(k='home'){
  if(!dialog){
   dialog=E('dialog','hub40');dialog.setAttribute('aria-label','Leonida Companion');
   const mark=E('img','h-logo');
   mark.src='/leonida-96.png';mark.alt='';mark.width=mark.height=36;
   const logo=div('h-brand',mark,div('',b('LEONIDA'),kicker('COMPANION   /   7.0')));
   nav=E('nav','h-nav');nav.setAttribute('aria-label','Companion navigation');meta=div('h-meta');
   const sidebar=div('h-rail',logo,nav,meta);
   sup=div('h-heading');main=E('section','h-body');feedback=E('div','h-feedback');feedback.hidden=true;feedback.setAttribute('role','status');
   const box=div('h-frame',sidebar,div('h-content',sup,main),feedback);dialog.append(box);document.body.append(dialog);
   dialog.onclick=e=>{if(e.target===dialog)close()};
   dialog.oncancel=e=>{e.preventDefault();close()};
  }
  if(!dialog.open)dialog.showModal();go(k);
 }
 function paint(keep=false){
  const scroll=keep?main.scrollTop:0;
  AtlasGuide.cancel?.();nav.replaceChildren();
  for(const [k,v] of Object.entries(labels)){
   const a=btn(v,()=>go(k),'h-section',k);a.dataset.hpage=k;
   if(k===tab)a.setAttribute('aria-current','page');
   nav.append(a);
  }
  meta.replaceChildren(kicker('ACTIVE SAVE'),b(S.getName()),note(navigator.onLine?'Local progress':'Offline'));
  const x=btn('',close,'h-close','close');x.setAttribute('aria-label','Close companion');
  const controls=row(g?btn('Ch. '+g,()=>go('saves'),'h-protected','lock'):null,btn(S.getName(),()=>go('saves'),'h-who','saves'),x);
  const header=E('h2','',labels[tab]||'Report a pin');
  const dropdown=select('Companion page',Object.entries(labels),tab==='report'?'home':tab,go);
  sup.replaceChildren(header,dropdown,controls);main.replaceChildren();feedback.hidden=true;
  if(!hasDataset)main.append(div('h-info',note('Map data is loading. Story progress and local saves work independently.')));
  if(AtlasGuide.nav[tab])AtlasGuide.show(tab,{main,go,btn,note,b,line,row,div,empty,panel,kicker,title,input,pill,meter,select,openPin,tripAction,close,vis,msg,mapAction,journey,save,get:()=>state,restore,cash,openRoom});else ({home,story,sites:properties,cars:garage,cash,ask,saves,offline,report})[tab]();
  main.scrollTop=scroll;nav.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function openPin(p){
  if(!vis(p)){msg('Hidden by map filters or unavailable.');return}
  close();if(LX3D.on)$('btn-3d').click();LXField.end();LXTracker.end();closeSidebar();selectPoint(p,true);
 }
 function tripAction(p){
  if(!vis(p))return null;
  const included=LXTracker.backup().ids.includes(p.id);
  const a=btn(included?'View trip':'+ Trip',()=>{
   if(LXTracker.backup().ids.includes(p.id)){journey();return}
   const added=LXTracker.addStops([p]);
   if(added){a.textContent='View trip';msg('Stop added. '+LXTracker.current().length+' left on your trip.')}
   else msg('Trip full or already found. Check your stops.');
  },'h-small');if(found.has(p.id)&&!included){a.disabled=true;a.textContent='Found'}
  return a;
 }
 function mapAction(p){return vis(p)?btn('Map',()=>openPin(p),'h-small','pin'):null}
 function openRoom(o,i=o.first||0){
  if(!LXLoot.matches(o)){msg('This room is hidden by your chapter filter.');return}
  close();LXLoot.show(o,i,'explore');
 }
 function stat(name,num,detail,dest){
  const a=btn('',()=>go(dest),'h-stat');a.append(line(kicker(name),icon(dest)),b(num),E('span','',detail));return a;
 }
 function meter(done,total){
  const bar=div('h-meter'),fill=E('i');fill.style.width=C.pct(done,total)+'%';bar.append(fill);return bar;
 }
 function home(){
  const list=points.filter(p=>chapterAllowed(p)&&C.collectible(p)),stats=C.stats(list,found),total=finances(),todo=next(),cars=allCars(),garage=new Map(state.garage);
  const done=missions().filter(m=>m.chapter===focus&&state.missions.includes(m.id)).length,count=missions().filter(m=>m.chapter===focus).length;
  const hero=div('h-hero',div('h-hero-copy',kicker('LEONIDA   /   CHAPTER '+focus),E('h3','',todo?todo.name:'Chapter checklist complete'),
   note(todo?'Next unchecked mission · '+done+' of '+count+' logged':n(done)+' missions marked complete'),
   row(btn('Play Mode',()=>go('play'),'h-main','play'),btn('Story checklist',()=>go('story'),'h-main','story'),btn('Ask Leonida',()=>go('ask'),'h-glass','ask'))));
  main.append(hero,div('h-stats',stat('Net earnings',money(total.net),'Income less expenses','cash'),
   stat('Collectibles',n(stats.done)+' / '+n(stats.total),'Pins in chapter filter','progress'),
   stat('My garage',n(cars.filter(p=>garage.has(p.id)).length)+' / '+n(cars.length),'Tracked vehicle pins','cars'),
   stat('Trip',n(LXTracker.current().length)+(LXTracker.current().length===1?' stop':' stops'),'Remaining on the route','trip')));
  const a=panel(line(title('Continue exploring'),pill('Ch. '+focus)),meter(done,count));
  const tile=(sym,label,desc,fn)=>{
   const t=btn('',fn,'h-tile');t.append(icon(sym),div('',b(label),note(desc)),icon('next'));return t;
  };
  const goal=LXTracker.goal();
  a.append(tile('progress','100% completion',goal.done+' of '+goal.total+' lines done · about '+goal.pct+'%',()=>journey('hundred')),tile('pin','Field guides',Object.values(AtlasGuide.nav).slice(0,4).join(' · '),()=>go('hidden')),tile('flag','Review missables',stats.urgent+' time-sensitive pins in your map filter',()=>journey('missables')),
   tile('sites','Explore interiors',n(sites().length)+' properties · '+n(picked().size)+' room checks saved',()=>go('sites')),
   tile('trip','Plan a trip','Mix vehicle, property and collectible stops',()=>go('trip')));
  main.append(div('h-twocol',a,panel(title('Your playthrough'),
   tile('lock','Spoiler protection',g?'Showing through chapter '+g:'Off · choose a chapter limit',()=>go('saves')),
   tile('saves','Saves & sync',S.all().length+' on this device · '+(LXConnect.paired()?'Paired':'Local only'),()=>go('saves')),
   tile('offline','Use on your phone','Install the app or download map areas',()=>go('offline')))));
  main.append(note('Progress reflects what you mark in this atlas. It cannot read a console or PC save file.'));
 }
 function story(){
  const a=missions().filter(m=>m.chapter===focus),done=a.filter(m=>state.missions.includes(m.id)).length;
  const choose=select('Active story chapter',Array.from({length:limit},(_,i)=>[i+1,'Chapter '+(i+1)]),focus,v=>{focus=+v;S.write('focus',focus);paint()});
  const top=panel(line(choose,pill(done+' of '+a.length+' complete')),meter(done,a.length),
   note('Choose the chapter you are playing. Turn on spoiler protection in Playthroughs to hide later chapters across the companion.'));
  if(focus<=3)top.append(btn('Check time-sensitive locations',()=>{close();LXTracker.open('missables')},'h-text','flag'));
  main.append(top);
  const set=panel(),nextId=next()?.id;
  for(const m of a){
   const yes=state.missions.includes(m.id);
   const check=btn('',()=>{if(yes)state.missions=state.missions.filter(id=>id!==m.id);else state.missions.push(m.id);save();paint(true);main.querySelector('[data-mid="'+m.id+'"]')?.focus({preventScroll:true})},'h-task');
   check.setAttribute('aria-pressed',String(yes));check.dataset.mid=m.id;
   check.append(div('h-tick'),E('small','',String(m.no).padStart(2,'0')),b(m.name));
   const jump=m.link?btn(m.link[0],()=>related(m.link[1]),'h-text'):null;
   const alerts=AtlasGuide.reminder(m);
   if(!yes&&alerts.length)set.append(btn('Before '+m.name+' · '+alerts.map(r=>r.name).join(' / '),()=>{AtlasGuide.filters.events={q:m.name,limit:15};go('events')},'ex-alert','flag'));
   const t=div('h-storyline',check,m.id===nextId?pill('Next'):null,jump);set.append(t);
  }
  main.append(set,panel(title('Chapter references'),note('This checklist follows the 93 story entries grouped by Push Square. Other guides may split tasks differently or suggest another order. External pages can contain spoilers.'),
    row(link('Story list',ST.order),link('Chapter '+focus+' guide',ST.guides[focus-1]))));
 }
 function related(target){
  if(target.startsWith('!')){
   const risk=target.slice(1);
   if(!risk){journey('overview');return}
   if(!points.some(p=>chapterAllowed(p)&&C.risk(p)?.id===risk)){msg('This group is hidden by your map chapter filter.');return}
   close();LXTracker.selectGroup('risk',risk);return;
  }
  if(target.startsWith('@')){carQuery=target.slice(1);garageFilter='';garageStatus='';go('cars');return}
  if(target.startsWith('#')){propertyFilter=target.slice(1);propertyQuery='';go('sites');return}
  if(!points.some(p=>p.category===target&&chapterAllowed(p))){msg('This set is hidden by the current map filter.');return}
  close();LXTracker.selectGroup('set',target);
 }
 function properties(){
  const all=sites(),seen=picked(),deck=div('h-sites'),find=input('Search properties','Name, area, room or item');
  const types=[...new Set(all.map(o=>o.group))].sort();if(!types.includes(propertyFilter))propertyFilter='';
  const selectGroup=select('Property group',[['','All properties'],...types],propertyFilter,v=>{propertyFilter=v;render()});
  const count=pill(all.length+' places');find.value=propertyQuery;
  main.append(line(title('Explore interiors'),count),div('h-filter',find,selectGroup),deck);
  function render(){
   const q=norm(propertyQuery).split(' '),list=all.filter(o=>(!propertyFilter||propertyFilter===o.group)&&q.every(t=>norm([o.title,o.area,o.kind,o.group,o.alias,...o.items.flatMap(it=>[it.name,it.room])].join(' ')).includes(t)));
   count.textContent=list.length+(list.length===1?' place':' places');deck.replaceChildren();
   list.sort((a,b)=>Number(norm(b.title)===norm(propertyQuery))-Number(norm(a.title)===norm(propertyQuery))||Number(!!b.levels)-Number(!!a.levels)||a.title.localeCompare(b.title));
   for(const o of list){
    const p=byId.get(o.id),done=o.items.filter(it=>seen.has(o.slug+'/'+it.spot)).length,first=Math.max(0,o.items.findIndex(it=>!seen.has(o.slug+'/'+it.spot)));
    const entry=btn('',()=>openRoom(o,first),'h-cover'),img=E('img');img.alt=o.title+' interior illustration';img.loading='lazy';
    img.src='/room-'+o.items[first].art+'.webp?v=5.9.0';
    entry.append(img,pill(done+' / '+o.items.length+' checked'));
    const box=div('h-site',entry,div('h-site-copy',kicker(o.group+'   /   '+(o.area||'Leonida')),title(o.title),
     note(o.value||o.kind),row(btn('Explore 3D',()=>openRoom(o,first),'h-small h-main'),mapAction(p),tripAction(p))));
    if(vis(p)&&LXPlay.doors[o.slug])box.lastChild.append(btn('Door-to-door',()=>LXPlay.start([p],o.slug,{doors:true}),'h-small','trip'));
    if(vis(p))box.lastChild.append(btn('Play guide',()=>LXPlay.start([p],o.slug),'h-small','play'));
    const where=E('details','h-rooms');where.append(E('summary','',o.items.length+(o.items.length===1?' pickup':' pickups')+' · room list'));
    o.items.forEach((it,i)=>{where.append(btn((seen.has(o.slug+'/'+it.spot)?'Found · ':'')+it.name+' · '+it.room,()=>openRoom(o,i),'h-text'))});box.lastChild.append(where);
    if(!g&&['marbelle','blanc','bayside201','kingpin','pearl'].includes(o.slug)){
     box.lastChild.append(btn('Approach from street',()=>{close();LXWalk.open(o.slug==='bayside201'?'bayside':o.slug)},'h-text','pin'));
    }
    deck.append(box);
   }
   if(!list.length)deck.append(empty('No matches','Try another property group or check your chapter settings.'));
  }
  find.oninput=()=>{propertyQuery=find.value;render()};render();
 }
 function garage(){
  const all=allCars(),cars=new Map(state.garage),find=input('Search vehicles','Vehicle, contact or area'),deck=panel(),count=pill('');
  find.value=carQuery;
  const type=select('Vehicle type',[['','All vehicles'],['standout-vehicles','Standouts'],['contact-cars','Contact requests']],garageFilter,v=>{garageFilter=v;pageSize=25;render()});
  const status=select('Garage status',[['','Any status'],['tracked','My garage'],...X.statuses],garageStatus,v=>{garageStatus=v;pageSize=25;render()});
  main.append(line(title('Vehicle locations'),count),div('h-filter h-car-filter',find,type,status),deck);
  function render(){
   const list=all.filter(p=>(!garageFilter||garageFilter===p.category)&&(!garageStatus||(garageStatus==='tracked'?cars.has(p.id):cars.get(p.id)===garageStatus))&&norm(carQuery).split(' ').every(w=>norm(p.search+' '+p.name+' '+p.note).includes(w)));
   list.sort((a,b)=>a.name.localeCompare(b.name));count.textContent=list.length+(list.length===1?' pin':' pins');deck.replaceChildren();
   list.slice(0,pageSize).forEach(p=>{
    const stateSelect=select('Status for '+p.name,[['','Untracked'],...X.statuses],cars.get(p.id)||'',v=>{
     if(v)cars.set(p.id,v);else cars.delete(p.id);state.garage=[...state.garage.filter(([id])=>id!==p.id),...(v?[[p.id,v]]:[])];save();render();
    });
    const body=div('h-car-label',kicker(p.category==='contact-cars'?'CONTACT REQUEST':'STANDOUT'),b(p.name),note((p.area||p.near||'Area unlisted')+' · '+chapterLabel(p)));
    const rec=div('h-car',body,row(stateSelect,mapAction(p),tripAction(p)));
    if(p.note||p.ex?.w){const detail=E('details');detail.append(E('summary','','Location notes'),note(p.note||p.ex.w));body.append(detail)}
    if(/^(Moses|Randy) Vehicle/.test(p.name))body.append(btn('Delivery details',()=>{AtlasGuide.filters.trade={mode:'Requests',q:p.name,limit:15};go('trade')},'h-text'));
    deck.append(rec);
   });
   if(list.length>pageSize)deck.append(btn('More vehicles',()=>{pageSize+=25;render()},'h-text'));
   if(!list.length)deck.append(empty('No matching vehicles','Try another search or check your chapter filter.'));
  }
  find.oninput=()=>{carQuery=find.value;pageSize=25;render()};render();
 }


 function cash(){
  const f=finances(),t=(k,v)=>div('h-balance',kicker(k),b(money(v)));
  const totals=div('h-stats',t('Net earnings',f.net),t('Manual income',f.income),t('Room pickups',f.room),t('Spent',f.spent));
  const amount=input('Amount','Whole dollars','number'),label=input('Entry description','What was it for?','text');
  amount.min='1';amount.max='999999999';amount.step='1';amount.required=true;amount.inputMode='numeric';label.maxLength=65;
  const kind=select('Entry type',X.categories,'Mission',()=>{}),add=btn('Log amount',()=>{},'h-main');add.type='submit';
  const form=node('form','h-money-form',kind,amount,label,add);
  form.onsubmit=e=>{
   e.preventDefault();if(!amount.checkValidity())return;
   if(state.ledger.length>=1200){msg('Ledger full. Export a backup before clearing any entries.');return}
   const entry={id:crypto.randomUUID(),amount:Number(amount.value),title:label.value.trim(),category:kind.value,at:Date.now()};
   state.ledger.unshift(entry);save();paint(true);msg(money(entry.amount)+' logged.');
  };
  const log=panel(line(title('Ledger'),pill(n(state.ledger.length)+(state.ledger.length===1?' entry':' entries'))));
  const totalsByType=new Map();
  for(const item of state.ledger)totalsByType.set(item.category,(totalsByType.get(item.category)||0)+item.amount);
  if(state.ledger.length)log.append(row(...[...totalsByType].map(([k,v])=>pill(k+' · '+money(v)))));
  for(const item of state.ledger.slice(0,pageSize)){
   const rm=btn('Remove',()=>{if(rm.textContent!=='Confirm'){rm.textContent='Confirm';return}state.ledger=state.ledger.filter(v=>v.id!==item.id);save();paint(true)},'h-text');
   log.append(div('h-car',div('',b(item.title||item.category),note(item.category+' · '+new Date(item.at).toLocaleDateString())),row(E('strong',item.category==='Expense'?'h-minus':'h-plus',money((item.category==='Expense'?-1:1)*item.amount)),rm)));
  }
  if(state.ledger.length>pageSize)log.append(btn('More entries',()=>{pageSize+=25;paint(true)},'h-text'));
  if(!state.ledger.length)log.append(empty('Your first entry goes here','Record a mission payout, vehicle sale, personal pickup or expense.'));
  const rooms=panel(line(title('Room amounts'),quick('Properties','sites')));
  const checks=picked();let hidden=0,entries=0;
  for(const [spot,amount] of LXLoot.amounts()){
   if(!checks.has(spot))continue;
   const [slug,k]=spot.split('/'),o=Estates.bySlug.get(slug),it=o?.items.find(i=>i.spot===k);if(!it)continue;
   if(!LXLoot.matches(o)||(g&&!S.allowed(byId.get(o.id)))){hidden++;continue}
   entries++;rooms.append(line(btn(o.title+' · '+it.name,()=>openRoom(o,o.items.indexOf(it)),'h-text'),b(money(amount))));
  }
  if(hidden)rooms.append(note(n(hidden)+' included in total but hidden by chapter settings.'));
  if(!hidden&&!entries)rooms.append(note('Enter a value in an interior guide and check off that pickup to include it here.'));
  main.append(totals,panel(title('Add an entry'),form,note('Only log amounts you received or spent. Room amounts are added automatically for checked pickups. Do not enter them twice.')),log,rooms);
 }
 function ask(){
  const query=input('Ask the map','Ask about a pin, a route or your progress','text');
  query.maxLength=180;query.autocomplete='off';query.value=answer;
  const send=btn('Ask',()=>{},'h-main','ask');send.type='submit';
  const form=node('form','h-query',query,send),out=div('h-answer');
  const askIt=q=>{query.value=q;answer=q.trim();respond()};
  const prompts=['Can I earn $10,000 in 30 minutes?','What can I complete in 30 minutes?','Where is the Vamos for Moses?','What can I miss?','Plan a route to 5 murals','How much have I earned?','What mission is next?'];
  main.append(div('h-askbox',kicker('ON-DEVICE ASSISTANT'),title('What are you looking for?'),form,
    row(...prompts.filter(t=>!g||!t.includes('Moses')).map(t=>btn(t,()=>askIt(t),'h-suggest')))),out,
    note('A local text classifier matches your question to map records and playthrough data. It uses your filters and the map center. Answers can be incomplete. No prompt goes to a chat service.'));
  function respond(){
   if(!answer){out.replaceChildren();return}
   const q=norm(answer),intent=X.predict(q),origin=LXCompanion.center(),fields=points.filter(p=>vis(p)),f=finances();
   const response=panel();out.replaceChildren(response);
   const summary=(name,text,action)=>response.append(title(name),note(text),action);
   if(AtlasGuide.ask?.(q,{summary,response,go,btn,journey,fields,origin,vis,openPin,tripAction,note,title,row,main,msg,answer}))return;
   if(intent==='earnings'||/\b(net earnings|net income|expenses|how much.*(earn|spent|made))\b/.test(q)){
    summary(money(f.net)+' net',money(f.income)+' manually logged plus '+money(f.room)+' from checked rooms, less '+money(f.spent)+' in expenses.',quick('View ledger','cash'));return
   }
   if((intent==='story'||/next mission/.test(q))&&!/vehicle|cars?|garage|route|where is/.test(q)){
    const m=next();summary(m?m.name:'Chapter checklist complete','Chapter '+focus+' · '+(m?'Next unchecked entry in guide order. Your game may offer missions in another order.':'Choose the next chapter when ready.'),quick('Open story','story'));if(m?.link)response.append(btn(m.link[0],()=>related(m.link[1]),'h-text'));return
   }
   if(intent==='deadline'||/missable|before starting|before leaving|deadlines?/.test(q)){
    const left=fields.filter(p=>C.risk(p)&&!found.has(p.id)),target=q.match(/chapter\s+([1-5])/);
    const pins=target?left.filter(p=>+target[1]===C.risk(p).chapter):left;
    summary(n(pins.length)+' time-sensitive pins',pins.length?'Check these community warnings before moving on.':'No remaining documented windows in this filter. Untagged locations may have conditions.',btn('Review missables',()=>journey('missables'),'h-small','flag'));
    for(const w of C.windows)if(pins.some(p=>C.risk(p)===w))response.append(line(b(w.title),note(w.before)));return
   }
   if(/100 ?%|100 percent|hundred percent|a long road|completion checklist/.test(q)){
    const goal=LXTracker.goal();summary(goal.done+' of '+goal.total+' lines done','The 100% tracker lists what the game asks for and fills in from the pins you mark.',btn('Open 100% tracker',()=>journey('hundred'),'h-small','progress'));return
   }
   if(intent==='completion'&&!/where|near|trip|route|garage|vehicle|car |mural|scoop|watch|card |meteorite/.test(q)){
    const s=C.stats(fields.filter(C.collectible),found);summary(n(s.left)+' collectible pins left',n(s.done)+' found out of '+n(s.total)+' in this chapter filter. These totals count map pins.',quick('Open checklist','progress'));return
   }
   if(/my garage|my vehicles/.test(q)){garageStatus='tracked';carQuery='';garageFilter='';summary('My garage',n(state.garage.length)+' vehicle pins tracked for this save. Chapter filters still apply.',quick('Open garage','cars'));return}
   if(/optimi[sz]e|my trip|my route|reorder/.test(q)){summary('Plan your next trip',LXTracker.current().length+' stops left. Add three or more stops to optimize the order.',quick('Trip planner','trip'));return}

   if(!hasDataset){summary('Map data unavailable','Connect to the internet or open a downloaded area.',quick('Offline maps','offline'));return}
   const list=X.retrieve(answer,fields,origin,found,new Set(LXField.favorites()));
   if(!list.length){
    summary('No matches in this view','Try a shorter name or a neighborhood. Chapter settings may also hide matches.',quick('Chapter settings','saves'));return
   }
   const plan=/\b(trip|route|stops|drive to)\b/.test(q);
   const num=X.tripCount(q);
   const draft=new Set(LXTracker.backup().ids),capacity=C.lim-draft.size;
   if(plan&&capacity<=0){summary('Your trip is full','Clear a stop or start a new trip first.',quick('Trip planner','trip'));return}
   const candidates=list.filter(x=>!found.has(x.p.id)&&!draft.has(x.p.id)).slice(0,Math.min(capacity,num)).map(x=>x.p);
   if(plan&&!candidates.length){summary('No new stops','Matching locations are already on your trip or marked found.',quick('Trip planner','trip'));return}
   if(plan&&candidates.length){
    response.append(title('A '+candidates.length+'-stop suggestion'),note('Starts near your map center and shortens the direct travel distance. Added after any existing stops.'));
    const add=btn('Add to trip',()=>{let k=LXTracker.addStops(X.optimize(candidates).list);if(k)journey();else msg('Clear finished stops or remove a stop first.')},'h-main','trip');response.append(add);
   }else{
    const p=list[0].p;response.append(title(p.name),note((p.area||p.near||'Area unlisted')+' · '+distance(list[0].dist)+' from map center · '+chapterLabel(p)));
    const codes=p.ex?.code||p.codes||[];
    if(/\b(codes?|combination|keypad)\b/.test(q))response.append(note(codes.length?codes.map(c=>(c[1]||'Code')+' · '+c[0]).join(' / ')+'. Community reports can vary by playthrough.':'No confirmed code is attached to this pin.'));
    const info=p.ex?.w||p.note||p.chapterInfo?.reason;if(info)response.append(note(info.slice(0,290)));
    const ref=link('Community reference',p.chapterInfo?.url||p.pageUrl||p.mapUrl);if(ref)response.append(ref);
   }
   response.append(kicker(n(list.length)+(list.length===1?' matching pin':' matching pins')));
   const suggestions=plan?X.optimize(candidates).list.map(p=>list.find(x=>x.p===p)):list.slice(0,7);
   LXPlay.remember(suggestions.map(r=>r.p),plan,response,askIt);
   for(const {p,dist} of suggestions){
    const o=p.estate&&Estates.bySlug.get(p.estate);
    response.append(div('h-car',div('',b(p.name),note((p.area||p.near||p.categoryName)+' · '+distance(dist))),
     row(o?btn('Room',()=>openRoom(o,p.pick),'h-small'):null,mapAction(p),tripAction(p))));
   }
  }
  form.onsubmit=e=>{e.preventDefault();askIt(query.value)};if(answer)respond();
 }
 function saves(){
  const list=panel(title('Local playthroughs'),note('Each slot keeps its own discoveries, garage, routes, story, room checks, codes and pairing. Your original v3.9 data stays in the first slot.'));
  for(const o of S.all()){
   const career=X.career(S.get(key,{},o.id)),found=S.get('leonida-explorer-found-v1',[],o.id);
   list.append(div('h-car',div('',b(o.name),note(n(found.filter?.(id=>!String(id).includes('~')).length||0)+' discoveries · '+career.missions.length+' missions · '+career.garage.length+' vehicles')),
    o.id===S.id?pill('Active'):btn('Switch',()=>{try{S.start(o.id)}catch{msg('Unable to switch saves. Check browser storage.')}},'h-small')));
  }
  const name=input('Save name','New save name','text');name.maxLength=32;
  const handle=create=>{try{S.nameSlot(name.value,create);if(!create){paint();msg('Save renamed.')}}catch(e){msg(e.message)}};
  const create=btn('New save',()=>handle(true),'h-main'),rename=btn('Rename current',()=>handle(false),'h-small');
  list.append(div('h-slotform',name,create,rename));
  let selected=g;
  const guard=panel(row(icon('lock'),title('Spoiler protection')),note('Choose the latest chapter to reveal. Later missions and pins, unclassified story notes and open street tours are hidden. General landmarks remain visible. Outside links may include spoilers.'),
   row(select('Spoiler limit',[['0','Protection off'],...[1,2,3,4,5].map(i=>[i,'Through Chapter '+i])],g,v=>selected=Number(v)),
    btn('Apply limit',()=>{try{S.protect(selected)}catch(e){msg(e.message)}},'h-main')),
    note('Applying reloads this save and resets the map chapter filter. The story checklist uses its own active chapter.'));
  const backup=panel(title('Sync and backups'),note('Pair each playthrough with its own private code. Choose whether to include missions, garage, manual earnings and trips. Field journals, inventory, personal codes and room amounts stay on this device. Backups include the journals and inventory.'),
   row(btn('Manage sync',()=>{close();LXCompanion.show('sync')},'h-main'),btn('Backup & import',()=>{close();LXCompanion.show('profile')},'h-small')));
  main.append(list,div('h-twocol',guard,backup));
 }
 window.addEventListener('lxdownloads',()=>{if(dialog?.open&&tab==='offline'&&!main.querySelector('input')?.value)paint(true)});
 async function offline(){
  const installed=S.standalone(),box=panel(title(installed?'Installed on this device':'Install Leonida Explorer'),
   note(installed?'Open from your home screen for quick access.':'Use your browser’s install option, or on iPhone open this site in Safari and choose Share, then Add to Home Screen.'));
  if(!installed&&S.installable())box.append(btn('Install app',async()=>{await S.install();paint()},'h-main'));
  box.append(quick('Offline trips','download'));
  const packs=panel(title('Downloaded areas'));
  const center=LXCompanion.center(),name=input('Area name','Name this map area','text');name.maxLength=40;
  const status=note(''),theme=style;
  status.setAttribute('role','status');
  if(!LXPacks.supported()){main.append(box,empty('Offline storage unavailable','Try a secure window with website data enabled.'));return}
  const options=panel(title('Save the map center'),note('Save the current '+theme+' map style, location feed and nearby roads, including about 1.5 km across at high detail. Recenter the map first to choose another area.'),
    note('Center X '+Math.round(center.x)+' · Y '+Math.round(center.y)+' · '+LXPacks.tiles(center,theme).length+' requested tiles. Size updates as files arrive. Missing tiles retry once and again on reconnect.'));
  const stop=btn('Cancel',()=>LXPacks.stop(),'h-small');stop.hidden=!LXPacks.running();
  const load=btn('Download area',async()=>{
   load.disabled=true;stop.hidden=false;status.textContent='Preparing map files…';
   try{const r=await LXPacks.download(center,name.value.trim()||'Area '+Math.round(center.x)+' / '+Math.round(center.y),theme,(k,v,bytes,pass)=>status.textContent=(pass?'Retrying':'Saving tiles')+' · '+k+' / '+v+' · '+LXPacks.size(bytes));
    if(tab==='offline'){paint();msg(r.saved+' of '+r.total+' tiles saved.')}
   }catch(e){status.textContent='Download stopped. '+e.message}
   finally{load.disabled=false;stop.hidden=true}
  },'h-main','offline');
  load.disabled=LXPacks.running()||!hasDataset;
  options.append(div('h-slotform',name,load,stop),status);
  main.append(box,options,packs,note('Downloads are shared between saves on this device. Unavailable tiles leave gaps. External videos, sync, reports and uncached 3D views require a connection. Browser storage can be cleared or evicted.'));
  try{
   const all=await LXPacks.list();
   if(!all.length)packs.append(note('No downloaded areas yet.'));
   for(const pack of all){
    const jump=btn('Open',()=>{close();if(LX3D.on)$('btn-3d').click();LXField.end();LXTracker.end();closeDetail();closeSidebar();style=pack.theme;setTiles();map.setView([(pack.center.y-16384)/32,(pack.center.x+16384)/32],4,{animate:false})},'h-small');
    const rm=btn('Remove',async()=>{if(rm.textContent!=='Confirm'){rm.textContent='Confirm';return}await LXPacks.remove(pack.key);paint(true)},'h-text');
    const gap=pack.missing.length;
    const retry=btn('Retry missing',async()=>{
     retry.disabled=true;
     try{await LXPacks.retry(pack.key,(k,n)=>retry.textContent=k+' / '+n);if(tab==='offline')paint(true)}
     catch(e){retry.disabled=false;retry.textContent='Retry missing';msg(e.message)}
    },'h-small h-main');
    const body=div('',b(pack.title),note(pack.theme+' · '+pack.saved+' / '+pack.total+' tiles · '+LXPacks.size(pack.bytes)+' · '+gap+' missing'));
    if(gap){const a=E('details');a.append(E('summary','','Missing tile IDs'),note(pack.missing.map(z=>z.split('/').pop().split('.')[0]).join(' · ')));body.append(a)}
    packs.append(div('h-car',body,row(jump,gap?retry:null,rm)));
   }
   const models=sites().filter(o=>o.levels?.length).sort((a,b)=>a.title.localeCompare(b.title));
   const savedRooms=await LXPacks.list(true),rooms=panel(title('Offline 3D rooms'),note('Save a floor and its room views. Other floors, the street and reference links can still require internet.'));
   if(!packs.isConnected)return;
   main.insertBefore(rooms,packs.nextSibling);
   const levels=div('h-slotform'),info=note('');info.setAttribute('role','status');
   function pick(slug){
    const o=models.find(p=>p.slug===slug);if(!o)return;
    const lev=select('Choose a floor',o.levels.map((l,i)=>[i,l.name]),0,show);
    const save=btn('Save room',async()=>{
     save.disabled=true;info.textContent='Saving room views…';
     try{await LXPacks.room(o,+lev.value);if(tab==='offline'){paint(true);msg('Room saved on this device.')}}
     catch(e){info.textContent='Could not save this room. '+e.message;save.disabled=false}
    },'h-main');
    function show(){const item=savedRooms.find(p=>p.slug===slug&&p.lev===+lev.value);save.disabled=!!item&&!item.stale;save.textContent=save.disabled?'Saved':item?'Update room':'Save room'}
    levels.replaceChildren(lev,save);show()
   }
   if(models.length){rooms.append(select('Choose a property',models.map(o=>[o.slug,o.title]),models[0].slug,pick),levels,info);pick(models[0].slug)}
   for(const r of savedRooms){
    const o=models.find(v=>v.slug===r.slug),index=o?[...o.items,...o.waypoints||[]].findIndex(v=>v.level===o.levels[r.lev]):-1;
    const del=btn('Remove room',async()=>{await LXPacks.remove(r.key);paint(true)},'h-text');
    rooms.append(div('h-car',div('',b(o?r.title:'Filtered room'),note(LXPacks.size(r.bytes)+(r.stale?' · Save again for this version':''))),row(index>=0&&!r.stale?btn('Open room',()=>openRoom(o,index),'h-small'):null,del)));
   }
  }catch{packs.append(note('Unable to read offline storage.'))}
 }
 function report(){
  const p=reportPin;if(!vis(p)){main.append(note('Select an available pin to report.'));return}
  const kind=select('Report type',['Location','Availability','Duplicate','Chapter','Guide','Other'],'Location',()=>{});
  const text=E('textarea');text.setAttribute('aria-label','Correction');text.rows=5;text.maxLength=500;text.placeholder='What did you see in your playthrough?';
  const status=note('');status.setAttribute('role','status');
  const submit=btn('Submit for review',async()=>{
   const detail=text.value.trim();if(detail.length<8||/https?:|www[.]|\S+@\S+[.]\S+/i.test(detail)){status.textContent='Add 8 to 500 characters without links or email addresses.';return}
   submit.disabled=true;status.textContent='Sending…';
   try{await LXConnect.report(p.id,kind.value,detail);status.textContent='Received for private review. Thank you.';text.disabled=kind.disabled=true;submit.textContent='Submitted'}
   catch(e){submit.disabled=false;status.textContent=e.status===429?'Try again in a minute.':'Report could not be sent. Check your connection and try again.'}
  },'h-main');
  main.append(panel(kicker(p.categoryName),title(p.name),note('Send a correction to the map owner. Only this pin ID, the issue type and your note are submitted. Keep personal information and links out. Reports are reviewed privately before any map changes.'),kind,text,row(submit,btn('Cancel',close,'h-small')),status));
 }
 const previous=renderDetail;renderDetail=function(){
  previous();const p=selected;if(!vis(p))return;
  const detail=$('detail');detail.querySelector('.h-flag')?.remove();
  const flag=btn('Report a map issue',()=>{reportPin=p;open('report')},'h-text h-flag','flag');LXReview.badge(p,detail);const street=LXPlay.storefront(p);if(street&&!LXSlots.guard)detail.append(btn('View exterior',()=>LXWalk.open(street),'h-small'));if(Number.isFinite(p.x))detail.append(btn('Walk here',()=>LXRoam.open({pin:p}),'h-small'));detail.append(btn('Play from here',()=>LXPlay.start([p]),'h-btn h-small','play'),flag);
  LXBrowse.detail(detail);
 };
 $('hubLaunch').onclick=()=>open('home');

 if(g){
  const chapters=$('chapter-select');
  if(+chapters.value>g)chapters.value='all';
  for(const option of [...chapters.options])if(+option.value>g)option.remove();
  chapters.options[0].textContent='All allowed chapters';
  $('hubLaunch').textContent='Companion · Ch. '+g;$('chapter-controls').prepend(btn('Protected through Ch. '+g,()=>open('saves'),'h-small','lock'))}
 const params=new URL(location.href).searchParams;
 if(params.has('hub'))queueMicrotask(()=>open(params.get('hub')));
 window.addEventListener('atlasdataready',()=>{if(dialog?.open&&!['report','cash'].includes(tab))paint(true)});
 const counts=()=>new Map(state.hundred);
 function setCount(id,n){const m=counts();if(n>0)m.set(id,n);else m.delete(id);state.hundred=[...m];save();}
 const logged=()=>({done:ST.all.filter(m=>state.missions.includes(m.id)).length,total:ST.all.length});
 return {open,snapshot:()=>X.career(state),restore,counts,setCount,logged};
})();

