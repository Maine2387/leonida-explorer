'use strict';
window.LXPlay=(()=>{
 const G=AtlasGuide, get=()=>G.get('play5'),ok=p=>!!(p&&G.visible(p)&&!p.id.endsWith(':w')),tools=[],extras=[],actions=[];
 const ui={G,ok,tools,extras,actions,get};
 const center=()=>map&&map._loaded?[map.getCenter().lat,map.getCenter().lng,map.getZoom()]:null;
 let pinBar,route,delay;
 const toRoom=p=>{const o=Estates.bySlug.get(p?.estate)||Estates.catalog.find(o=>o.id===p?.id);return o&&LXLoot.matches(o)&&ok(byId.get(o.id))?o:null};
 function steps(s){
  const out=[];
  if(!Array.isArray(s?.ids))return out;
  for(const [stop,id] of s.ids.slice(0,20).entries()){
   const p=byId.get(id);if(!ok(p))continue;
   const o=toRoom(p),list=o?[...o.items,...o.waypoints||[]]:[];
   const order=(o?.tour||o?.items.map(v=>v.spot)||[]).map(k=>list.find(v=>v.spot===k)).filter(Boolean);
   const seq=order.map(v=>({v,o,index:list.indexOf(v),art:v.level?.model||v.art,label:v.level?.name||v.room,title:v.spot==='letter'?'Read the rooftop note':v.name,tip:v.tip,check:v.nav?null:o.slug+'/'+v.spot}));
   if(!seq.length)seq.push({title:p.name,label:p.categoryName,tip:p.note||p.area||p.near||'Confirm this stop in your game.'});
   const path=ui.path?.(p,o,seq,s,stop)||seq;
   for(const step of path)out.push({...step,stop,p,key:id+'|'+(step.phase||step.v?.spot||'visit')});
  }
  return out
 }
 function focus(s=get()){
  const list=steps(s),i=list.findIndex(v=>!s?.checks?.[v.key]);return {list,i,t:list[i],s}
 }
 function save(s){if(!G.put('play5',s))return false;bar();return true}
 function start(pins,slug,options={}){
  const ids=[...new Set(pins.filter(ok).map(p=>p.id))].slice(0,20);
  if(!ids.length){toast('No stops available in your current filters.');return}
  const prev=get();if(prev&&JSON.stringify(ids)===JSON.stringify(prev.ids)&&!!prev.doors===!!options.doors&&focus(prev).i>=0){LXHub.open('play');return}
  if(prev&&focus(prev).i>=0&&!confirm('Replace the active Play Mode trip? Your room checks and discoveries will stay saved.'))return;
  const s={...options,ids,checks:{},log:[],center:center()};
  if(!steps(s).length)return;
  if(save(s))LXHub.open('play')
 }
 function mark(s,v,undo=false){
  const k=v.key,record=s.checks[k],set=new Set(LXLoot.saved());
  const touch=v.check&&(!undo?!set.has(v.check):record?.pickup),leave=!v.o&&!v.phase;
  const visit=leave&&(!undo?!found.has(v.p.id):record?.visit);
  if(undo){delete s.checks[k];s.log=s.log.filter(x=>x!==k)}
  else{s.checks[k]={pickup:!!touch,visit:!!visit};s.log.push(k)}
  s.center=center()||s.center;
  if(!save(s))return;
  if(touch){if(undo)set.delete(v.check);else set.add(v.check);LXLoot.restore([...set],true);LXConnect.schedule()}
  if(visit){if(undo)found.delete(v.p.id);else found.add(v.p.id);saveProgress();updateProgress();queueRender()}
  LXHub.open('play')
 }
 function bar(){
  pinBar?.remove();if(!hasDataset)return;
  const {s,t,i,list}=focus();
  if(!s||!list.length)return;
  pinBar=button(t?'Resume · '+(t.o?.title||t.p.name)+' · '+(i+1)+'/'+list.length:'View finished trip',()=>LXHub.open('play'),'p5-return');document.body.append(pinBar)
 }
 function seeMap(u,s,v){
  u.close();if(LX3D.on)$('btn-3d').click();LXTracker.end();LXField.end();closeSidebar();closeDetail();route?.remove();
  route=L.layerGroup().addTo(map);s.ids.forEach((id,i)=>{
   const p=byId.get(id);if(!ok(p))return;
   const marker=L.marker([p.lat,p.lng],{icon:L.divIcon({className:'p5-dot'+(id===v.p.id?' hot':''),html:String(i+1),iconSize:[28,28]})}).addTo(route);
   marker.bindTooltip(make('b','',p.name)).on('click',()=>selectPoint(p,false))
  });
  map.setView([v.p.lat,v.p.lng],Math.max(map.getZoom(),4.5),{animate:false});s.center=center();save(s)
 }
 function chooser(u){
  const {main,panel,btn,title,note,row}=u,trip=LXTracker.current().filter(ok),hotel=Estates.bySlug.get('marbelle'),pin=byId.get(hotel.id);
  const card=panel(title('Choose your next stop'),note('Follow your current trip or start a guide from Properties. Check off each step as you play. Progress stays with this save.'));
  const buttons=row(btn('Browse properties',()=>u.go('sites'),'h-main'),btn('Plan a trip',()=>u.go('timed'),'h-small'));
  if(ok(pin)&&LXLoot.matches(hotel))buttons.prepend(btn('Try Marbelle Hotel',()=>start([pin]),'h-small'));
  if(trip.length)buttons.prepend(btn('Play current trip',()=>start(trip),'h-main'));
  card.append(buttons);main.append(card)
 }
 G.add('play','Play Mode','M5 3v18l16-9z',u=>{
  const {main,row,btn,div,kicker,title,pill,b,note,line,panel,meter}=u;
  const {list,i,t,s}=focus();
  if(!hasDataset)return;
  LXField.end();
  const top=row();for(const fn of tools)fn(u,top,s);if(top.childElementCount)main.append(top);
  if(!list.length){if(s)main.append(note('Your previous trip has no visible stops. Check your chapter filters.'));chooser(u);return}
  const done=list.filter(v=>s.checks[v.key]).length;
  const head=div('p5-main'),card=div('p5-card'),side=div('p5-aside');
  const previous=list.find(v=>v.key===s.log?.at(-1));
  if(t){
   card.append(line(kicker('PLAY MODE    /    '+LXSlots.getName()),pill('Step '+(i+1)+' of '+list.length)),title(t.o?.title||t.p.name),note(t.o?.area||t.p.areaName||'Leonida'));
   if(t.art&&/^[a-z0-9-]+$/.test(t.art)){
    const img=make('img','p5-illustration');img.alt='Illustration of '+t.label;img.src='/room-'+t.art+'.webp?v=5.9.0';img.onerror=()=>img.remove();card.append(img)
   }
   card.append(meter(done,list.length),kicker((t.label||'On the map')+'   /   NEXT STEP'),b(t.title),note(t.tip||'Check the marker in your game.'));
   const actionsRow=row(btn('Mark step complete',()=>mark(s,t),'h-main','next'),btn('Map stop',()=>seeMap(u,s,t),'h-small','pin'));
   if(t.o&&t.v)actionsRow.append(btn('Explore room',()=>u.openRoom(t.o,t.index),'h-small'));
   card.append(actionsRow);for(const fn of actions)fn(u,t,card,s);
  }else card.append(kicker('TRIP COMPLETE'),title('All visible steps finished'),note(done+' steps checked in '+LXSlots.getName()+'.'));
  if(previous)card.append(btn('Undo last step',()=>mark(s,previous,true),'h-text'));
  const stops=panel(line(title('Your route'),pill(done+' / '+list.length)));
  let prev=-1;
  for(const v of list){
   if(prev!==v.stop){prev=v.stop;stops.append(kicker('STOP '+(v.stop+1)+'   /   '+(v.o?.title||v.p.name)))}
   stops.append(div('p5-step'+(v===t?' current':''),b(s.checks[v.key]?'✓':v===t?'›':'○'),make('span','',v.title)))
  }
  side.append(stops);
  const pause=btn('Pause on map',()=>{s.center=center();save(s);u.close();if(s.center)map.setView(s.center.slice(0,2),s.center[2],{animate:false})},'h-small');
  const end=btn('End session',()=>{if(t&&end.textContent!=='Confirm end'){end.textContent='Confirm end';return}save(null);route?.remove();u.go('play')},'h-text');
  side.append(row(pause,end));head.append(card,side);main.append(head);
  for(const fn of extras)fn(u,s,main);
  if(!t)chooser(u)
 });
 function loaded(){
  const s=get();if(s?.center?.length===3&&s.center.every(Number.isFinite)&&!location.search)map.setView(s.center.slice(0,2),s.center[2],{animate:false});
  if(!map._p5){map._p5=true;map.on('moveend',()=>{clearTimeout(delay);delay=setTimeout(()=>{const s=get();if(s){s.center=center();G.put('play5',s)}},150)})}
  bar()
 }
 window.addEventListener('atlasdataready',loaded);
 if(hasDataset)loaded();
 return Object.assign(ui,{start,save,focus,steps,toRoom,bar,center})
})();

(function(P){
 const G=P.G;
 // Two points determine an orientation-preserving similarity. The third is held out.
 function locate(a,b,c,q){
  const du=b.u-a.u,dv=b.v-a.v,dx=b.x-a.x,dy=a.y-b.y,d=du*du+dv*dv;
  const m=(dx*du+dy*dv)/d,n=(dy*du-dx*dv)/d;
  const f=t=>[a.x+m*(t.u-a.u)-n*(t.v-a.v),a.y-n*(t.u-a.u)-m*(t.v-a.v)];
  const [x,y]=f(q),[tx,ty]=f(c),err=Math.round(Math.hypot(tx-c.x,ty-c.y)),span=Math.hypot(dx,dy);
  return {x:Math.round(x),y:Math.round(y),err,match:d>=400&&span>=100&&Math.abs(x)<=16384&&Math.abs(y)<=16384&&Math.min(Math.hypot(c.x-a.x,c.y-a.y),Math.hypot(c.x-b.x,c.y-b.y))>=50&&err<=Math.min(125,Math.max(30,span*.035))}
 }
 P.locate=locate;let marker;
 function place(v,jump){
  marker?.remove();if(!v||!map||!Number.isFinite(v.x)||!Number.isFinite(v.y))return;
  const ll=[(v.y-16384)/32,(v.x+16384)/32];
  marker=L.circleMarker(ll,{radius:11,fillOpacity:.9,fillColor:'#72eecd',color:'#102b31',weight:4}).addTo(map).bindTooltip('My spot · '+v.kind);
  if(jump)map.setView(ll,5,{animate:false})
 }
 // Saved origins stay available in Find my spot until explicitly shown.
 G.add('spot','Find my spot','M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',u=>{
  const {main,panel,title,note,row,input,btn,div,b,kicker}=u;
  function confirm(pos,kind){
   const v={x:Math.round(pos.x),y:Math.round(pos.y),kind};if(!G.put('spot5',v))return;
   u.close();if(LX3D.on)$('btn-3d').click();LXTracker.end();closeDetail();closeSidebar();place(v,true);toast('Starting spot saved for this playthrough.')
  }
  const file=input('Map screenshot','','file');file.accept='image/png,image/jpeg,image/webp';
  const status=note('Choose a PNG, JPEG or WebP map screenshot. It stays on this device and clears when you leave this tool.');status.setAttribute('role','status');
  const box=panel(kicker('POSITION   /   LOCAL'),title('Match three landmarks'),status,file),out=div('p5-locate');
  const manual=panel(title('Use the map center'),note('Center the map on your position and save it as the starting point for nearby routes.'),row(btn('Adjust map',()=>u.close(),'h-small'),btn('Use current center',()=>confirm(LXCompanion.center(),'manual'),'h-small')));
  const known=G.get('spot5');
  if(known)manual.append(note('Saved X '+known.x+' · Y '+known.y+' · '+known.kind),row(btn('Show my spot',()=>confirm(known,known.kind),'h-text'),btn('Forget spot',()=>{G.put('spot5',null);marker?.remove();u.go('spot')},'h-text')));
  main.append(box,out,manual);
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;out.replaceChildren();
   if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>25000000){status.textContent='Choose a map image under 25 MB.';return}
   const img=make('img');const url=URL.createObjectURL(f);img.src=url;
   try{await img.decode()}catch{status.textContent='This image could not be read.';return}finally{URL.revokeObjectURL(url)}
   if(!out.isConnected||f!==file.files[0])return;
   status.textContent='Search for a visible landmark, select it and tap it in your screenshot. Repeat with two more, then tap your player marker.';
   const stage=div('p5-stage',img),pins=[],prompt=b(''),search=input('Find landmark','Find a landmark or business'),results=div('p5-options'),answer=div(''),undo=btn('Undo point',()=>{if(next)next=null;else pins.pop();redraw()},'h-small');
   let next=null;
   img.alt='Your map screenshot';img.draggable=false;
   const choices=points.filter(p=>P.ok(p)&&!p.redirect);
   search.oninput=()=>{
    const q=LXEngine.norm(search.value);results.replaceChildren();if(q.length<2)return;
    const found=choices.filter(p=>!pins.some(v=>v.id===p.id)&&LXEngine.norm(p.name).includes(q)).sort((a,b)=>a.name.length-b.name.length).slice(0,10);
    for(const p of found)results.append(btn(p.name+' · '+(p.area||Math.round(p.x)+', '+Math.round(p.y)),()=>{next=p;search.value='';results.replaceChildren();redraw()},'h-text'));
    if(!found.length)results.append(note('No visible match. Try another name.'))
   };
   function redraw(){
    stage.querySelectorAll('i').forEach(v=>v.remove());answer.replaceChildren();undo.disabled=!pins.length&&!next;
    pins.forEach((p,i)=>{const dot=make('i','',String(i+1));dot.style.left=p.u/img.naturalWidth*100+'%';dot.style.top=p.v/img.naturalHeight*100+'%';stage.append(dot)});
    search.hidden=pins.length>=3;
    prompt.textContent=pins.length===4?'Review the estimate':pins.length===3?'Tap your player marker':next?'Tap '+next.name+' on the image':'Choose landmark '+(pins.length+1)+' of 3';
    if(pins.length===4){
     const pos=locate(...pins);
     if(!pos.match)answer.append(note('Poor match. Try landmarks farther apart, or use the map center below.'));
     else answer.append(note('Estimate · X '+pos.x+' · Y '+pos.y+' · Third landmark differs by '+pos.err+' m. Check this position before using it.'),btn('Confirm my spot',()=>confirm(pos,'image estimate'),'h-main'))
    }
   }
   stage.onclick=e=>{
    if(pins.length>3||(!next&&pins.length<3))return;
    const r=img.getBoundingClientRect();pins.push({id:next?.id,x:next?.x,y:next?.y,u:(e.clientX-r.left)*img.naturalWidth/r.width,v:(e.clientY-r.top)*img.naturalHeight/r.height});next=null;redraw()
   };
   out.append(panel(row(prompt,undo),search,results,stage,answer));redraw()
  }
 })
})(LXPlay);


(function(P){
 const doors={
  marbelle:['NW 8th Street','Look west of Pizza Pete. Walk around the hotel to the rear entrance. Follow the lobby stairs to the top floor. Intermediate flights are not modeled.','From the lobby retrace your steps to the door behind the hotel.'],
  blanc:['NE 19th Street','Find the storefront beside Le Chien. Walk through the showroom, then take its stairs to the two offices.','Return by the showroom stairs and leave through the front door.']
 };
 P.doors=doors;
 P.path=(p,o,seq,s,stop)=>{
  if(!s.doors)return seq;
  const d=doors[o?.slug],name=o?.title||p.name;
  const drive={phase:'drive',o,title:'Drive to '+(d?d[0]:name),label:'Drive · stop '+(stop+1),tip:d?'Follow the estimated road route to the building, then switch to the walking instructions. The street view is an illustration.':'Route ends at the map pin. Exact door directions are unavailable.'};
  if(!d)return [drive,...seq];
  let guide=seq;
  if(o.slug==='blanc'){
   const all=o.items.concat(o.waypoints||[]);
   guide=['case','note','safe','clutch'].map(k=>{
    const v=all.find(x=>x.spot===k);
    return seq.find(s=>s.v===v)||{o,v,index:all.indexOf(v),label:v.level.name,art:v.level.model,title:v.name,tip:'Take the showroom stairs. '+v.tip}
   })
  }
  return [drive,{phase:'arrive',o,label:'Walk · entrance',title:'Enter '+name,tip:d[1]},...guide,{phase:'exit',o,label:'Walk · exit',title:'Return to the street',tip:d[2]}]
 };
 P.actions.push((u,t,card,s)=>{
  if(t.phase==='drive'){
   const origin=t.stop?byId.get(s.ids[t.stop-1]):null;
   const a=P.ok(origin)?origin:{...(P.G.get('spot5')||LXCompanion.center()),name:P.G.get('spot5')?'My spot':'Map center'};
   card.append(u.btn('Start directions',()=>{u.close();LXField.navigate(a,{...t.p,name:t.o?.title||t.p.name})},'h-small','trip'))
  }
  if(['arrive','exit'].includes(t.phase)&&!LXSlots.guard)card.append(u.btn('View street',()=>{u.close();LXField.end();LXWalk.open(t.o.slug)},'h-small'));
 });
 P.tools.push((u,top,s)=>{
  const ps=LXTracker.current().filter(P.ok);
  if(ps.length)top.append(u.btn('Guide current trip',()=>P.start(ps,null,{doors:true}),'h-small','trip'));
  top.append(u.btn('Find my spot',()=>u.go('spot'),'h-text','spot'))
 });
})(LXPlay);

LXPlay.storefront=p=>({'game:pawn-shops-c3662aff':'avery','gtadb:L2796':'janjak','car-meet:la-perle-garage':'janjak'})[p?.id];
LXPlay.actions.push((u,t,card)=>{const k=LXPlay.storefront(t.p);if(k&&!LXSlots.guard)card.append(u.note('Exterior study · Dimensions and entrances are approximate.'),u.btn('View exterior',()=>{u.close();LXWalk.open(k)},'h-small'))});
LXPlay.tools.push((u,top)=>{if(!LXSlots.guard)for(const [k,t] of [['avery','Avery Pawn'],['janjak','Janjak’s Garage']])top.append(u.btn(t+' 3D',()=>{u.close();LXWalk.open(k)},'h-text'))});

(function(P){
 const {G,ok}=P,{contacts,report,inventory,usd,src}=G.tradeData;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const available=(p,ch)=>ok(p)&&(!ch||chapterPass(p.chapterInfo,ch,'through',false));
 function choices(ch=''){
  const state=LXHub.snapshot(),garage=new Map(state.garage),paid=new Set(state.ledger.map(v=>v.id));
  const jobs=[];
  for(const p of points){
   if(p.category!=='contact-cars'||!available(p,ch)||garage.get(p.id)==='Delivered'||paid.has('job:'+p.id))continue;
   const who=/^(Moses|Randy)/.exec(p.name)?.[1],target=byId.get(contacts[who]),value=who&&report(p.name);
   if(!value||!available(target,ch))continue;
   jobs.push({p,who,value,target,id:'job:'+p.id,name:p.name,stops:garage.get(p.id)==='Collected'?[target]:[p,target]})
  }
  const items=inventory().filter(v=>!paid.has('sale:'+v.id)&&['Cards','Jewelry'].includes(v.kind)&&Number.isSafeInteger(v.offer)&&v.offer>0&&v.offer<1e9);
  const shops=points.filter(p=>p.category==='pawn-shops'&&available(p,ch));
  return {jobs,items,shops}
 }
 P.choices=choices;
 let pref={goal:10000,minutes:30,chapter:'',buyer:''},running=null;
 const cancel=G.cancel;G.cancel=()=>{cancel();running?.cancel();running=null};
 P.moneyPref=opts=>Object.assign(pref,opts);
 function book(u,el,v){
  const {btn,input,row,note,msg}=u,amount=input('Received for '+v.name,'Actual $','number');
  amount.min=1;amount.max=999999999;amount.step=1;amount.required=true;
  const save=btn('Log receipt',()=>{
   if(!amount.reportValidity())return;
   const state=u.get();if(state.ledger.some(l=>l.id===v.id))return msg('Already recorded.');
   if(state.ledger.length>=1200)return msg('Earnings log full.');
   if(v.p)state.garage=[...state.garage.filter(([id])=>id!==v.p.id),[v.p.id,'Delivered']];
   state.ledger.unshift({id:v.id,title:v.name,amount:Number(amount.value),category:v.p?'Vehicle':'Collectible',at:Date.now()});u.save();u.go('money');msg('Receipt saved in Earnings.')
  },'h-small');
  el.append(note(v.name+' · '+usd(v.value)+' estimate'),row(amount,save))
 }
 G.add('money','Money routes','M12 2v20M18 6H9a4 4 0 0 0 0 8h6a3 3 0 0 1 0 6H5',u=>{
  const {main,btn,div,note,title,pill,kicker,row,b,line,panel,input,select}=u;
  const goal=input('Cash goal','Cash goal','number'),time=input('Time budget','Minutes','number');
  for(const [el,val,max] of [[goal,pref.goal,999999999],[time,pref.minutes,240]]){el.required=true;el.min=1;el.max=max;el.value=val}
  const ch=select('Through chapter',[['','Map chapters'],...Array.from({length:LXSlots.guard||5},(_,i)=>[i+1,'Through chapter '+(i+1)])],pref.chapter,()=>{});
  const {shops}=choices(),buyer=select('Offer location',[['','Deliveries only'],...shops.map(v=>[v.id,v.name+' · '+v.areaName])],pref.buyer,()=>{});
  const results=div('ex-results'),start=btn('Compare earnings',run,'h-main');
  const label=(s,v)=>{const l=make('label','p5-field');l.append(kicker(s),v);return l};
  const hero=div('ex-hero',kicker('MONEY ROUTES'),title('What fits your budget?'),note('Estimates include the drive from your saved spot or map center plus two minutes per stop. Check the job marker for the actual handoff.'),
    div('p5-fields',label('Cash goal ($)',goal),label('Minutes',time),label('Story limit',ch),label('Apply offers at',buyer)),
    row(start,btn('Inventory & offers',()=>{G.filters.trade={mode:'Inventory',q:'',limit:15};u.go('trade')},'h-small'),btn('Earnings',()=>u.go('cash'),'h-small')));
  main.append(hero,results);
  const info=note('');main.insertBefore(info,results);
  const clear=()=>{G.cancel();start.disabled=false;results.replaceChildren();const {jobs,items}=choices(ch.value);info.textContent=jobs.length+' priced requests · '+items.length+' unsold offers. Choose the shop that quoted those offers to include them. Unknown values and completed jobs are excluded.'};
  hero.oninput=clear;clear();
  async function run(){
   if(!goal.reportValidity()||!time.reportValidity())return;
   clear();pref={goal:+goal.value,minutes:+time.value,chapter:ch.value,buyer:buyer.value};const {jobs,items,shops}=choices(ch.value);
   const origin=G.get('spot5')||LXCompanion.center(),shop=shops.find(p=>p.id===buyer.value),sales=items.map(v=>({name:v.name,value:v.offer,id:'sale:'+v.id}));
   const amounts=sales.reduce((n,v)=>n+v.value,0);
   const options=[],sim=running=G.sim();
   const seen=new Set();
   function add(seq,sell=false){
    const stops=seq.flatMap(j=>j.stops);if(sell)stops.push(shop);
    if(!stops.length||new Set(stops.map(p=>p.id)).size!==stops.length)return;
    const key=seq.map(v=>v.id).join(',')+(sell?'sale':'');if(seen.has(key))return;seen.add(key);
    const value=seq.reduce((s,j)=>s+j.value,0)+(sell?amounts:0);
    const min=stops.reduce((n,p,i)=>n+2+dist(i?stops[i-1]:origin,p)*.0015,0);
    if(min<=pref.minutes)options.push({stops,receipts:[...seq,...(sell?sales:[])],value,min})
   }
   for(const a of jobs){
    add([a]);if(shop&&amounts)add([a],true);
    for(const b of jobs)if(a.who!==b.who){add([a,b]);if(shop&&amounts)add([a,b],true)}
   }
   if(shop&&amounts)add([],true);
   const ranked=options.sort((a,b)=>Math.min(b.value,pref.goal)/b.min-Math.min(a.value,pref.goal)/a.min);
   const picks=[...new Set([...ranked.slice(0,10),...ranked.filter(x=>x.receipts.filter(r=>r.p).length<2)])];
   const finished=[];start.disabled=true;results.append(note('Checking road distances…'));
   try{
    for(const opt of picks){
     let from=origin,duration=0,gap=false;
     for(const p of opt.stops){
      const leg=await sim.leg(from,p);if(sim!==running)return;
      duration+=leg.time+2;from=p;if(!leg.road)gap=true;if(duration>pref.minutes)break
     }
     if(duration<=pref.minutes){const minutes=Math.max(1,Math.ceil(duration));finished.push({...opt,minutes,gap,rate:Math.floor(opt.value/minutes)})}
    }
    if(running!==sim)return;
    results.replaceChildren();
    finished.sort((a,b)=>Number(b.value>=pref.goal)-Number(a.value>=pref.goal)||(a.value<pref.goal?b.value-a.value:0)||b.rate-a.rate);
    const best=finished[0];
    info.textContent=(best?.value>=pref.goal?'Goal within estimate':usd(pref.goal-(best?.value||0))+' short of goal')+' · '+finished.length+' options fit. Prices and travel times are estimates. Compared singles and selected pairs with different contacts.';
    if(!best){results.append(note('No eligible trip fits. Increase the time budget or add a confirmed offer.'));return}
    for(const route of finished.slice(0,6)){
     const el=panel(line(title(usd(route.value)),pill(usd(route.rate)+'/min')),kicker(route.minutes+' MIN · '+(route.gap?'DIRECT GAPS':'ROAD ESTIMATE')),note(route.stops.map(p=>p.name).join('  ›  ')));
     el.classList.add('p5-option');el.dataset.minutes=route.minutes;
     const more=make('details');more.append(make('summary','','Record actual payouts'));
     for(const v of route.receipts)book(u,more,v);
     el.append(row(btn('Play money route',()=>P.start(route.stops,null,{money:route.receipts.map(v=>v.id)}),'h-main'),u.mapAction(route.stops[0])),more);results.append(el)
    }
   }catch{if(running===sim)results.replaceChildren(note('Trip comparison interrupted. Try again.'))}
   finally{sim.cancel();if(running===sim){running=null;start.disabled=false}}
  }
 });
 P.extras.push((u,s,main)=>{
  if(!s.money)return;
  const {jobs,items}=choices(),card=u.panel(u.title('Trip receipts'));
  for(const v of jobs.concat(items.map(v=>({name:v.name,value:v.offer,id:'sale:'+v.id}))))if(s.money.includes(v.id))book(u,card,v);
  card.append(u.btn('Review earnings',()=>u.go('cash'),'h-text'));main.append(card)
 });
})(LXPlay);


(function(P){
 const {G,ok}=P;
 let chat=null;
 const key=p=>p.id;
 P.remember=(list,plan,el,ask)=>{
  const orig=plan?list:list.slice(0,1);
  if(!orig.length)return;
  const who=orig[0].category==='contact-cars'&&/^(Moses|Randy)/.exec(orig[0].name)?.[1],drop=byId.get(G.tradeData.contacts[who]);
  chat={base:[...new Set(orig.map(key).concat(ok(drop)?[drop.id]:[]))],add:[],who,limit:0,chapter:''};
  const row=make('div','h-row');for(const q of ['Keep it under 30 minutes','Add a pawn shop','Start over'])row.append(button(q,()=>ask(q),'h-btn h-small'));
  el.append(row)
 };
 G.questions.unshift((q,u)=>{
  const m=q.match(/\b(\d+)\s*(min|hour|hr)/),ch=q.match(/(?:ch|chapter) ?([1-5])\b/)?.[1],minutes=m?Number(m[1])*(m[2]==='min'?1:60):0;
  const {summary,response,btn,go,note,row}=u;
  if(q==='start over'||q==='clear conversation'){chat=null;summary('New conversation','Your existing trip has not changed.',btn('Open play mode',()=>go('play'),'h-small'));return true}
  const dollars=u.answer.replaceAll(',','').match(/(?:\$\s*|(?:earn|make|get)\s+)(\d+)(k)?/i);
  if(dollars){
   const goal=Number(dollars[1])*(dollars[2]?1000:1);
   if(ch&&LXSlots.guard&&+ch>LXSlots.guard){summary('Chapter hidden','Change your spoiler limit to include this chapter.',btn('Playthroughs',()=>go('saves'),'h-small'));return true}
   const opts={goal:Math.min(999999999,Math.max(1,goal)),minutes:Math.min(240,Math.max(1,minutes||30)),chapter:ch||''};
   summary('Money routes · '+G.tradeData.usd(opts.goal),'Compare eligible sales and deliveries in '+opts.minutes+' min'+(ch?' through Chapter '+ch:'')+'. A shortfall is shown if the estimates fall below your goal.',btn('Check my goal',()=>{P.moneyPref(opts);go('money')},'h-main'));return true
  }
  if(!chat||!(/^(add |include |also |keep |under |make it |only |through |limit |remove |drop the |skip |change |what.s near |what is near |what about |now |same |how long|can (i|you) add|just |within |in chapter )/.test(q)||/^\d+ (minute|min|hour)/.test(q)))return false;
  if(!m&&!ch&&!/add |near |include |remove |drop |skip |how long|pawn shop/.test(q))return false;
  const reset=()=>btn('Clear conversation',()=>{chat=null;response.replaceChildren(note('Ready for a new question.'))},'h-small');
  if(ch&&LXSlots.guard&&+ch>LXSlots.guard){summary('Chapter hidden','This request exceeds the spoiler limit. The trip stays unchanged.',reset());return true}
  if(m&&(minutes<1||minutes>240)){summary('Choose 1 to 240 minutes','Your trip stays unchanged.',reset());return true}
  const edited={...chat,add:[...chat.add]};
  if(ch){edited.chapter=ch;edited.scope=/only|just/.test(q)?'exact':'through'}
  if(minutes)edited.limit=minutes;
  const legal=p=>ok(p)&&(!edited.chapter||chapterPass(p.chapterInfo,edited.chapter,edited.scope,false));
  const base=edited.base.map(id=>byId.get(id));
  if(!base.every(legal)){summary('Original stop outside this filter','The selected chapter cannot confirm the whole route. No stops were removed. Try “through Chapter 3” or a different location.',reset());return true}
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const extra=edited.add.map(id=>byId.get(id));
  if(!extra.every(legal)){summary('Added stop outside the filter','Remove the last stop first or keep the previous chapter range.',reset());return true}
  const all=base.concat(extra);let message='';
  if(/^(remove|drop|skip) /.test(q)){if(edited.add.length)edited.add.pop();message='The original destination stays in place.'}
  else if(/add |include |near |pawn shop/.test(q)){
   const term=q.replace(/^.*?(?:add |include |near )/,'').replace(/^(?:a |an |the |another )/,'').replace(/\b(?:there|to that|to it|on the way|nearby)\b/g,'').trim();
   const p=all.at(-1),isPawn=/pawn/.test(term),items=points.filter(v=>legal(v)&&!v.redirect&&!all.includes(v)&&(isPawn?v.category==='pawn-shops':term?LXEngine.norm(v.name+' '+v.categoryName).includes(term):!found.has(v.id))).sort((a,b)=>distance(p,a)-distance(p,b));
   if(items.length&&all.length<20){edited.add.push(items[0].id);message='Added the closest match to your last stop, about '+Math.round(distance(p,items[0]))+' m away.'}
   else message='No matching stop fits these filters. Your original destination is still included.'
  }
  chat=edited;const list=edited.base.concat(edited.add).map(id=>byId.get(id)),origin=G.get('spot5')||u.origin;
  const estimate=LXCollections.estimate([origin,...list],{mode:'drive',dwell:0}).minutes+2*list.length;
  const tags=[edited.chapter?(edited.scope==='exact'?'Only ':'Through ')+'Chapter '+edited.chapter:'Map filters',edited.limit?edited.limit+' min limit':'No time limit'].join(' · ');
  summary(tags,list.map(p=>p.name).join('  ›  '),row(btn('Play this route',()=>P.start(list),'h-main'),reset()));
  const report=note('Checking road time…');
  response.append(note(message),report,note('Follow up with “add a pawn shop”, “under 20 minutes” or “remove last stop”.'));
  const sim=G.sim();(async()=>{let d=2*list.length,gaps=0;
   try{for(const [i,p] of list.entries()){if(!report.isConnected)return;const leg=await sim.leg(i?list[i-1]:origin,p);d+=leg.time;if(!leg.road)gaps++}
    const n=Math.ceil(d);report.textContent=n+' min estimated'+(gaps?' · includes direct gaps':'')+(edited.limit&&n>edited.limit?' · '+(n-edited.limit)+' min over budget. Allow more time or remove an added stop.':edited.limit?' · Fits your budget.':'')+(edited.who?' Check the in-game handoff marker.':'')
   }catch{report.textContent='Approximate direct estimate · '+estimate+' min.'}finally{sim.cancel()}
  })();return true
 });
})(LXPlay);


(function(P){
 const clips=t=>{
  const out=[],v=t.v,extra=P.G.get('video:'+t.key);
  const add=(id,sec,label,source)=>{
   if(/^[\w-]{11}$/.test(id)&&Number.isInteger(sec)&&sec>=0&&sec<=86400&&!out.some(a=>a.id===id&&a.sec===sec))out.push({id,sec,label,source})
  };
  if(extra)add(extra.id,extra.sec,'My bookmark','This playthrough');
  if(t.o?.slug==='vespucci'){
   if(t.phase==='drive'||t.phase==='arrive')add('RIas_uWvkDc',0,'Property location','HorizoN.');
   if(['window','shelf'].includes(v?.spot)){
    add('RIas_uWvkDc',164,'First safe in walkthrough','HorizoN.');add('RIas_uWvkDc',187,'Second safe in walkthrough','HorizoN.')
   }
   if(v?.spot==='cash')add('RIas_uWvkDc',126,'Cash location','HorizoN.');
   if(v?.spot==='car')add('RIas_uWvkDc',228,'Vehicle location','HorizoN.')
  }
  const entries=v?[v.video,v.alt]:t.phase?[]:t.p.film?.clips||[];
  for(const clip of entries){
   if(!clip)continue;const [key,s,what]=clip,[id,source]=PinFilms.library[key]||[];
   if(id)add(id,+s||0,what,source)
  }
  return out
 };
 P.clips=clips;
 P.actions.push((u,t,card)=>{
  const {btn,row,note,div,input}=u,links=clips(t),box=div('p5-video'),frame=div('p5-player');
  box.append(frame);
  for(const link of links.slice(0,4)){
   const {id,sec,label,source}=link,at=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
   const open=btn('Watch '+at,()=>{
    if(!navigator.onLine){frame.replaceChildren(note('Offline. Follow the written step above.'));return}
    const video=make('iframe');video.title=label||'Walkthrough';video.src='https://www.youtube-nocookie.com/embed/'+id+'?start='+sec+'&rel=0';video.allowFullscreen=true;video.referrerPolicy='strict-origin-when-cross-origin';
    frame.replaceChildren(video,note('If playback fails, use the written step above. External videos may include spoilers.'),btn('Return to step',()=>{frame.replaceChildren();card.scrollIntoView({block:'start'})},'h-small'))
   },'h-small');
   const external=make('a','review-link','Open on YouTube');external.href='https://www.youtube.com/watch?v='+id+'&t='+sec+'s';external.target='_blank';external.rel='noopener noreferrer';
   box.append(note((label||'Guide')+' · '+source+(sec?'':' · Full guide')),row(open,external))
  }
  if(!links.length)box.append(note('No chapter video for this step. Use the written directions.'));
  const form=make('details');form.append(make('summary','','Add a video time for this step'));
  const url=input('Step video','YouTube URL','url'),sec=input('Start seconds','Start in seconds','number');sec.min=0;sec.max=86400;sec.step=1;
  const k='video:'+t.key;form.append(url,sec,row(btn('Save video time',()=>{
   const parsed=PinFilms.parse(url.value.trim());
   if(!parsed||!parsed[1].startsWith('https://www.youtube.com/')||!sec.reportValidity())return u.msg('Use a YouTube video link and valid start time.');
   const q=new URL(parsed[1]).searchParams;P.G.put(k,{id:q.get('v'),sec:sec.value!==''?Number(sec.value):parseInt(q.get('t'))||0});u.go('play')
  },'h-small'),P.G.get(k)?btn('Remove bookmark',()=>{P.G.put(k,null);u.go('play')},'h-text'):null));
  box.append(form);card.append(box)
 })
})(LXPlay);


(function(P){
 const {G,ok}=P,C=LXCollections;
 const identity=p=>/^cards-|^reading$/.test(p.category)&&p.name?.trim()&&p.name!==p.categoryName?p.category+'|'+p.name.trim().toLowerCase():p.id;
 function groups(ch){
  const byKey=new Map();
  for(const p of points){
   if(!C.collectible(p)||!ok(p)||ch&&(!p.chapterInfo||p.chapterInfo.chapter>ch))continue;
   const canonical=byId.get(p.redirect),key=identity(ok(canonical)?canonical:p);
   if(!byKey.has(key))byKey.set(key,[]);byKey.get(key).push(p)
  }
  return [...byKey.values()].map(list=>({p:list[0],list,count:list.filter(p=>found.has(p.id)).length}))
 }
 P.groups=groups;
 let choice='',filter='',mode='Remaining';
 G.add('checkup','Chapter checkup','M4 4h16v16H4z M7 12l3 3 7-7',u=>{
  const {row,main,panel,btn,title,note,select,div,kicker,pill,input,b,line}=u;
  const limit=Math.min(LXSlots.guard||5,Number($('chapter-select').value)||5);
  if(+choice>limit)choice='';
  const scope=select('Review through',[['','All visible'],...Array.from({length:limit},(_,i)=>[String(i+1),'Through Chapter '+(i+1)])],choice,v=>{choice=v;u.go('checkup')});
  const chapter=+choice||limit,missions=LXStory.all.filter(m=>m.chapter<=chapter),story=missions.filter(m=>!u.get().missions.includes(m.id));
  const all=groups(+choice),total=all.filter(a=>a.count).length,visits=all.reduce((v,a)=>v+a.count,0);
  const hero=div('ex-hero',line(title('Chapter checkup'),scope),kicker('THROUGH CHAPTER '+chapter+'   /   '+story.length+' MISSIONS UNCHECKED'),
   row(pill(total+' / '+all.length+' unique finds'),pill(visits+' locations checked'),pill((visits-total)+' repeat copies')),
   u.meter(total,all.length),note('Matching book titles and card editions count once per set. Other collectibles count by pin. Series dates are starting points. Untagged map records appear only in All visible. Your map visits are separate from room checks.'));
  main.append(hero);
  const alerts=panel(line(title('Before you advance'),btn('Story checklist',()=>u.go('story'),'h-small')));
  if(story.length)alerts.append(note('Next unchecked · '+story[0].name));
  let pending=0;
  for(const w of C.windows){
   if(w.chapter>chapter)continue;
   const left=all.flatMap(a=>a.list).filter(p=>C.risk(p)?.id===w.id&&!found.has(p.id));
   if(!left.length)continue;pending++;
   const warning=w.trigger?'Exact cutoff uncertain':w.chapter<chapter?'Access may have expired':w.before;
   alerts.append(line(div('',b(w.title+' · '+left.length+' unchecked'),note('Chapter '+w.chapter+' · '+warning)),u.mapAction(left[0])))
  }
  for(const d of G.deadlines.filter(a=>a.ch<=chapter&&!G.get('events:'+a.id))){
   if(!chapterPass({chapter:d.ch,end:d.ch},$('chapter-select').value,$('chapter-scope').value,false))continue;
   pending++;alerts.append(line(div('',b(d.name),note('Chapter '+d.ch+' · '+(d.before?'Before '+d.before:'Exact cutoff uncertain'))),btn('Review',()=>{G.filters.events={q:d.name,limit:15};u.go('events')},'h-small')))
  }
  if(!pending)alerts.append(note('No outstanding documented deadlines in this view. Other activities can have unknown cutoffs.'));
  main.append(alerts);
  const q=input('Find collectible','Name or set'),sort=select('Show finds',['Remaining','All finds','Multiple copies','Found'],mode,v=>{mode=v;paint()});
  q.value=filter;
  const results=div('ex-results');main.append(div('ex-controls',q,sort),results);
  let n=16;
  function paint(){
   results.replaceChildren();
   const shown=all.filter(a=>(mode==='All finds'||(mode==='Remaining'?!a.count:mode==='Multiple copies'?a.list.length>1:!!a.count))&&LXEngine.norm(a.p.name+' '+a.p.categoryName).includes(LXEngine.norm(filter)));
   for(const a of shown.slice(0,n)){
    const card=panel(line(kicker(a.p.categoryName),pill(a.count?'Found':'Open')),title(a.p.name),note(a.count+' / '+a.list.length+' locations checked'));
    for(const p of a.list){
     const check=btn(found.has(p.id)?'Undo visit':'Mark visited',()=>{if(found.has(p.id))found.delete(p.id);else found.add(p.id);saveProgress();updateProgress();queueRender();if(selected)renderDetail();u.go('checkup')},'h-small');
     card.append(note(C.area(p)+' · '+Math.round(p.x)+', '+Math.round(p.y)),row(check,u.mapAction(p),u.tripAction(p)))
    }
    results.append(card)
   }
   if(!shown.length)results.append(note('No finds match these filters.'));
   if(shown.length>n)results.append(btn('Show more',()=>{n+=16;paint()},'h-small'))
  }
  q.oninput=()=>{filter=q.value;n=16;paint()};paint()
 })
})(LXPlay);


(function(P){
 const {G,ok}=P;
 // These are public location identifiers, never access tokens. All fields are allowlisted.
 function token(id){
  let a=2166136261,b=0x9e3779b9;
  for(let i=0;i<id.length;i++){a=Math.imul(a^id.charCodeAt(i),16777619);b=Math.imul(b+id.charCodeAt(i),0x85ebca6b)^(b>>>13)}
  return [a,b].map(v=>(v>>>0).toString(36).padStart(7,'0')).join('')
 }
 function link(ids){return location.origin+'/?hub=share#trip=1.'+ids.map(token).join('.')}
 function read(hash){
  if(!/^#trip=1(?:\.[a-z0-9]{14}){1,20}$/.test(hash))return null;
  const idx=new Map();
  for(const p of points)if(ok(p)){const key=token(p.id);idx.set(key,idx.has(key)?null:p)}
  return hash.slice(8).split('.').map(k=>idx.get(k))
 }
 function code(url){
  const qr=qrcode(0,'M');qr.addData(url,'Byte');qr.make();
  const canvas=make('canvas','p5-qr'),ctx=canvas.getContext('2d'),n=qr.getModuleCount(),unit=7;
  canvas.setAttribute('aria-label','Scan to preview this route');canvas.width=canvas.height=(n+8)*unit;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#091a2a';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*unit,(y+4)*unit,unit,unit);
  return canvas
 }
 let source=null;
 P.shareDraft=()=>{source='draft';LXHub.open('share')};
 P.tools.push((u,top,s)=>{if(s)top.append(u.btn('Share trip',()=>{source='active';u.go('share')},'h-small','share'))});
 G.add('share','Share trip','M6 12l12-8M6 12l12 8M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 20a3 3 0 1 1-6 0 3 3 0 1 1 6 0',u=>{
  if(!hasDataset)return;
  const {main,kicker,title,note,panel,line,row,pill,input,btn,select}=u,plan=LXTracker.backup();
  const preview=(el,list)=>{
   const visible=list.filter(Boolean);el.append(pill(visible.length+' visible stops'));
   if(visible.length<list.length)el.append(note((list.length-visible.length)+' hidden or unavailable. Only visible locations can be copied.'));
   for(const [index,p] of visible.entries())el.append(line(u.b((index+1)+' · '+p.name),u.mapAction(p)));
   return visible
  };
  if(!source&&location.hash.startsWith('#trip=')){
   const incoming=read(location.hash),box=panel(kicker('READ-ONLY PREVIEW'),title('Shared trip'),note('Your active trip stays in place. Save a separate copy to open later in Trip planner.'));main.append(box);
   if(incoming){
    const visible=preview(box,incoming);
    if(visible.length){
     const name=input('Name your copy','Route name','text');name.maxLength=48;name.value='Shared trip '+(plan.saved.length+1);
     const save=btn('Save my copy',()=>{
      const draft=LXTracker.backup(),value=name.value.trim();
      if(!value||draft.saved.some(s=>LXEngine.norm(s.name)===LXEngine.norm(value)))return u.msg('Choose a unique name.');
      if(draft.saved.length>=24)return u.msg('Remove an old saved route first.');
      const ids=[...new Set(visible.filter(ok).map(p=>p.id))];
      if(!ids.length)return u.msg('No visible stops.');
      LXTracker.restore({...draft,saved:[...draft.saved,{name:value,ids,mode:'drive',dwell:1}]});
      save.disabled=true;save.textContent='Saved to trips';u.msg('Named copy saved. Your draft was preserved.')
     },'h-main');
     box.append(u.div('h-slotform',name,save),btn('Open planner',()=>u.journey(),'h-text'))
    }
   }else box.append(note('Invalid or incomplete link. Ask for a new copy.'));
   box.append(btn('Leave preview',()=>{history.replaceState(history.state,'',location.pathname+location.search);u.go('share')},'h-small'));return
  }
  const groups=[['draft','Current planner draft',plan.ids],['active','Active Play Mode trip',P.get()?.ids],...plan.saved.map((o,i)=>['saved'+i,o.name,o.ids])].filter(v=>v[2]?.length);
  if(!groups.length){main.append(panel(title('Choose a trip first'),btn('Open planner',()=>u.journey(),'h-main')));return}
  const current=groups.find(v=>v[0]===source)||groups[0];source=current[0];
  const box=panel(kicker('ROUTE SHARING'),title('Send an itinerary'),note('Anyone with the link can read the stop order. Notes, earnings, map position, checks, codes and save names stay private.'),
   select('Trip to share',groups.map(v=>v.slice(0,2)),source,v=>{source=v;u.go('share')}));
  const list=preview(box,current[2].map(id=>byId.get(id)).map(p=>ok(p)?p:null));
  main.append(box);
  if(!list.length)return;
  const url=link(list.map(p=>p.id)),field=input('Trip link','','text');field.value=url;field.readOnly=true;
  const copy=btn('Copy trip link',async()=>{try{await navigator.clipboard.writeText(url);u.msg('Link copied.')}catch{field.focus();field.select();u.msg('Copy the selected link.')}},'h-main');
  const qr=code(url),download=make('a','review-link','Save QR image');download.download='Leonida-trip.png';download.href=qr.toDataURL();
  const share=panel(title('Scan to preview'),qr,u.div('h-slotform',field,copy),row(download,navigator.share?btn('Send link',()=>navigator.share({url}).catch(()=>{}),'h-small'):null));
  main.append(share)
 });
})(LXPlay);


((P)=>{
 const {G,ok}=P,D=LXPacks;
 let source;
 P.tools.push((u,top,s)=>top.append(u.btn('Offline trips',()=>{source='active';u.go('download')},'h-small','offline')));
 G.add('download','Offline trips','M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',u=>{
  const {main,panel,kicker,title,row,line,btn,div,note,pill,b,select}=u;
  if(!D.supported()){main.append(u.empty('Offline storage unavailable','Allow website storage in a secure browser.'));return}
  const plan=LXTracker.backup(),active=P.get();
  const groups=[['active','Active Play Mode trip',active?.ids],['draft','Current planner draft',plan.ids],...plan.saved.map((v,i)=>['saved'+i,v.name,v.ids])].filter(v=>v[2]?.length);
  const current=groups.find(v=>v[0]===source)||groups[0];
  const setup=panel(kicker('OFFLINE TRIPS    /    '+LXSlots.getName()),title('Take your route offline'),note('Keep written steps, roads and nearby '+style+' map tiles for each stop. Pick any rooms you want to explore in 3D. Videos, external links and uncached streets need a connection.'));
  const saved=panel(title('On this device')),status=note(''),stop=btn('Pause download',()=>D.stop(),'h-small');
  status.setAttribute('role','status');stop.hidden=!D.running();
  main.append(setup,row(stop,status),saved,note('Storage can be cleared by your browser. Each trip belongs to the current save. Removing a download keeps your progress.'));
  const run=async info=>{
   if(D.running())return;
   stop.hidden=false;status.textContent='Preparing files…';
   try{
    const r=await D.downloadTrip(info,(count,total,size)=>status.textContent=count+' / '+total+' files · '+D.size(size));
    if(saved.isConnected){u.go('download');u.msg(r.missing.length?r.missing.length+' files still needed.':'Trip ready offline.')}
   }catch(e){status.textContent=e.message}
   finally{stop.hidden=true}
  };
  if(current){
   source=current[0];const ids=current[2].filter(id=>ok(byId.get(id))).slice(0,20),doors=source==='active'&&!!active.doors;
   const steps=P.steps({ids,doors}),levels=new Map();
   setup.append(select('Trip to download',groups.map(v=>v.slice(0,2)),source,v=>{source=v;u.go('download')}));
   for(const {o,v,art,label} of steps)if(o&&art){
    const key=o.slug+'/'+art;
    if(!levels.has(key)){
     const check=make('input');check.type='checkbox';check.checked=true;
     const name=o.title+' · '+label,el=make('label','p5-room');el.append(check,make('span','',name));setup.append(el);
     levels.set(key,{check,name,models:new Set([art])})
    }
    if(v?.art)levels.get(key).models.add(v.art)
   }
   const info={slot:LXSlots.id,ids,doors,theme:style,stops:ids.map(id=>{const {x,y}=byId.get(id);return {x,y}}),bytes:0,rooms:[],steps:steps.map(s=>[s.key,s.title,s.tip||''])};
   setup.append(note(ids.length+' visible stops · '+steps.length+' written steps'+(ids.length<current[2].length?' · Hidden stops excluded':'')));
   if(ids.length)setup.append(btn('Download trip',()=>{
    info.rooms=[...levels.values()].filter(v=>v.check.checked).map(v=>({name:v.name,art:[...v.models]}));
    run({...info})
   },'h-main','offline'))
  }else setup.append(btn('Choose a trip',()=>u.go('play'),'h-main'));
  D.trips().then(list=>{
   if(!list.length)saved.append(note('No saved downloads for this playthrough.'));
   for(const r of list){
    const pins=r.ids.map(id=>byId.get(id)),gap=r.missing.length;
    const locked=!pins.every(ok),name=locked?'Trip hidden by filters':pins.map(p=>P.steps({ids:[p.id]})[0]?.o?.title||p.name).join('  ›  ');
    const box=panel(line(b(name),pill(gap?gap+' missing':'Ready offline')),note((r.total-gap)+' / '+r.total+' files · '+D.size(r.bytes)+' · '+r.theme+' map · '+r.rooms.length+' rooms'));
    const remove=btn('Remove download',async()=>{
     if(D.running())return;
     if(remove.textContent!=='Confirm removal'){remove.textContent='Confirm removal';return}
     await D.remove(r.key);u.go('download')
    },'h-text');
    if(!locked){
     if(gap){
      const details=make('details');details.append(make('summary','','Missing files'),note(r.missing.map(path=>path.split('/').pop().split('?')[0]).join(' · ')));
      box.append(details,btn('Retry missing files',()=>run(r),'h-main'))
     }else box.append(btn('Open trip',()=>{
      if(style!==r.theme){style=r.theme;setTiles()}
      if(!!active?.doors===r.doors&&JSON.stringify(active?.ids)===JSON.stringify(r.ids))u.go('play');
      else P.start(pins,null,{doors:r.doors})
     },'h-main'));
     const guide=make('details');guide.append(make('summary','',r.steps.length+' written steps'));
     r.steps.forEach(([,name,tip],i)=>guide.append(b((i+1)+'. '+name),note(tip)));
     box.append(guide)
    }
    box.append(remove);saved.append(box)
   }
  }).catch(()=>saved.append(note('Unable to check downloads. Allow website storage.')))
 })
})(LXPlay);

