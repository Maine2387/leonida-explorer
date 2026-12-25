'use strict';
window.AtlasGuide=(()=>{
 const S=LXSlots,X=LXEngine,key='lx-guides',pages={},nav={},icons={},filters={},questions=[];
 let data=S.get(key,{}),layer,bar;
 function restore(v){if(v&&typeof v==='object'&&!Array.isArray(v)&&JSON.stringify(v).length<1500000){data=v;S.write(key,v)}}
 function get(k){return Object.hasOwn(data,k)?data[k]:undefined}
 function put(k,v){let copy={...data};if(v==null)delete copy[k];else copy[k]=v;if(!S.write(key,copy)){toast('Local storage is full. Export a backup.');return false}data=copy;return true}
 function add(id,name,icon,run){nav[id]=name;icons[id]=icon;pages[id]=run}
 function show(id,u){clear();pages[id](u)}
 function clear(){layer?.remove();bar?.remove();layer=bar=null}
 function mapList(items,u,back){
  clear();u.close();closeSidebar();closeDetail();if(LX3D.on)$('btn-3d').click();LXField.end();LXTracker.end();
  layer=L.layerGroup().addTo(map);const coords=[];
  for(const a of items){
   const p=a.p;if(!p||!Number.isFinite(p.lat)||!Number.isFinite(p.lng))continue;
   const ll=[p.lat,p.lng];coords.push(ll);
   let mark=L.circleMarker(ll,{color:'#092330',weight:3,fillColor:a.done?'#8da7b0':'#f8ce65',fillOpacity:1,radius:10}).addTo(layer);
   mark.bindTooltip(make('b','',a.name)).on('click',()=>{clear();if(byId.has(p.id))selectPoint(p,true);else back(a)});
  }
  if(!coords.length){clear();back();return}
  map.fitBounds(coords,{maxZoom:5,padding:[55,70],animate:false});
  bar=make('div','ex-mapbar');bar.append(button('‹ Back to guide',()=>{clear();back()},'ex-back'),make('span','',coords.length+' mapped'),button('End',clear,''));document.body.append(bar);
 }
 function browse(id,u,opt){
  const {main,panel,row,line,div,title,note,kicker,btn,pill,input,select,b,empty,meter}=u;
  const f=filters[id]??={q:'',limit:15},q=input('Search '+nav[id],opt.placeholder||'Search locations or areas');q.value=f.q||'';
  const results=div('ex-results'),status=div('ex-status'),controls=div('ex-controls',q);
  const hero=div('ex-hero',kicker(opt.tag),title(opt.name),note(opt.info),status);main.append(hero);
  const recount=()=>{f.limit=15;paint()};
  q.oninput=()=>{f.q=q.value;recount()};
  for(const [k,label,vals] of opt.filters||[]){
   const v=Array.from(new Set(vals)).filter(Boolean);
   if(!v.includes(f[k]))f[k]='';
   controls.append(select(label,[['',label],...v.map(x=>[x,x])],f[k],v=>{f[k]=v;recount()}));
  }
  main.append(controls);if(opt.extra)main.append(opt.extra);
  main.append(results);
  function paint(){
   const terms=X.norm(f.q).split(' '),list=opt.rows.filter(r=>terms.every(t=>X.norm([r.name,r.area,r.kind,r.find].join(' ')).includes(t))&&(opt.filters||[]).every(([k])=>!f[k]||(Array.isArray(r[k])?r[k].includes(f[k]):r[k]===f[k]))&&(!opt.test||opt.test(r,f)));
   const done=list.filter(opt.done).length,pins=list.filter(r=>r.p);
   status.replaceChildren(line(b(done+' / '+list.length+' '+opt.verb),pins.length?btn('Map results',()=>mapList(pins.map(r=>({...r,done:opt.done(r)})),u,()=>LXHub.open(id)),'h-small','pin'):pill('Guide only')),meter(done,list.length));
   results.replaceChildren();
   for(const r of list.slice(0,f.limit)){
    const item=panel();item.classList.add('ex-item');item.dataset.record=r.id;
    const checked=opt.done(r);
    item.append(line(kicker([r.kind,r.area].filter(Boolean).join('  /  ')),checked?pill('✓ '+opt.verb):null),title(r.name));
    opt.draw(item,r,paint,f);
    results.append(item);
   }
   if(list.length>f.limit)results.append(btn('Show more',()=>{f.limit+=15;paint()},'h-small'));
   if(!list.length)results.append(empty('No matching records','Try a different filter or check your chapter limit in Playthroughs.'));
  }
  paint();return paint;
 }
 const unique=(rows,k)=>[...new Set(rows.flatMap(r=>r[k]))].filter(Boolean).sort();
 const visible=(p,ch)=>!!p&&X.usable(p)&&(!S.guard||!ch||ch<=S.guard)&&chapterAllowed(p);
 const G={add,get,put,restore,snapshot:()=>data,nav,icons,show,clear,mapList,browse,unique,visible,questions,filters,ask:(q,u)=>questions.some(fn=>fn(q,u))};
 return G
})();
(function(G){
 const known={
  'game:easter-eggs-6d0d808f':['Caves','Mount Kalaga','Southwest of the visitor center, crouch under the low rock ledge to reach a pool. Retrace the gap to exit.','https://gtaafterdark.com/guides/easter-egg-092/'],
  'gtadb:L1480':['Tunnels','Port Vice City','Start at the marked portal. The two port tunnel landmarks are listed separately so you can compare them on the map.'],
  'gtadb:L3000':['Tunnels','Port Vice City','Check the central section. Use the port entrance pin as your return point.'],
  'gtadb:L432':['Tunnels','Port Vice City','Compare the northern landmark with the marked portal. The exact exit has not been confirmed.']
 };
 function rows(){
  let list=[];
  if(!LXSlots.guard||LXSlots.guard>=3){
   const loc=G.get('wreck-center'),p=Array.isArray(loc)&&loc.length===2&&loc.every(Number.isFinite)?{id:'manual',lat:loc[0],lng:loc[1]}:null;
   const ch=$('chapter-select').value;
   if(ch==='all'||+ch>=3&&($('chapter-scope').value!=='exact'||ch==='3'))
    list.push({id:'gabriella',p,kind:'Wrecks',name:'Gabriella wreck',area:'Leonida Bay',desc:'After Maritime Disputes, look southwest of Watson Bay for yellow hull above the water. With scuba gear, enter at the side marked 05. Follow the hold to the bridge and return via the opening.',url:'https://www.flyingright.net/map/location/loc-325/',steps:['Locate the hull','Swim through the side opening','Check the bridge','Return to the surface']});
  }
  for(const p of points){
   if(!G.visible(p))continue;
   let type=known[p.id]?.[0]||(p.category==='underwater'?(/wreck|sunk|submerged|galleon|señora|urca/i.test(p.name)?'Wrecks':'Underwater'):p.category==='kenton-relics'?'Relics':/^(?:Train )?Tunnel$|\(tunnel\)/i.test(p.name)?'Tunnels':/^Cave$|\(cave\)/i.test(p.name)?'Caves':'');
   if(!type)continue;
   const [,area,desc,url]=known[p.id]||[];
   list.push({id:p.id,p,kind:type,area:area||p.area||p.near||(/from the (.+?) set/i.exec(p.note)?.[1])||'Offshore',name:p.name,desc:desc||(p.category==='kenton-relics'?p.note:'Community location. No verified entry or separate exit is documented.'),url:url||p.mapUrl});
  }
  return list;
 }
 G.add('hidden','Hidden Leonida','M12 2v19M3 10c0 6 4 10 9 11 5-1 9-5 9-11M3 14l1-5 4 2m8 0 4-2 1 5M9 6a3 3 0 1 1 6 0 3 3 0 0 1-6 0',u=>{
  const {row,btn,note,pill,openPin,main,div,msg}=u,list=rows(),done=r=>!!G.get('visit:'+r.id);
  const extra=div('ex-switch'),todo=btn('Unvisited only',()=>{filter.left=!filter.left;toggle();paint()},'h-small');
  const filter=G.filters.hidden??={q:'',limit:15};function toggle(){todo.setAttribute('aria-pressed',!!filter.left)}toggle();extra.append(todo);
  const paint=G.browse('hidden',u,{tag:'FIELD GUIDE   /   01',name:'Below the surface',verb:'visited',rows:list,done,extra,info:'Filter by area to follow a local checklist. Gold dots show remaining sites. Visits belong to this playthrough.',filters:[['kind','All types',G.unique(list,'kind')],['area','All areas',G.unique(list,'area')]],test:r=>!filter.left||!done(r),
   draw:(el,r,refresh)=>{
    const own=r.id==='gabriella';el.append(note(r.desc));
    if(r.steps){
     const checks=div('ex-steps');
     for(const [i,label] of r.steps.entries()){
      const k='step:'+r.id+i,box=btn((G.get(k)?'✓ ':'○ ')+label,()=>{G.put(k,!G.get(k));refresh()},'h-text');
      box.setAttribute('aria-pressed',!!G.get(k));checks.append(box)
     }
     el.append(checks,note(r.p?'Your personal position is saved.':'No confirmed coordinate. Use Watson Bay as a reference, then center the map on your find.'));
     const ref=byId.get('gtadb:L544');
     el.append(row(r.p?btn('My position',()=>G.mapList([r],u,()=>LXHub.open('hidden')),'h-small'):G.visible(ref)?btn('Watson Bay landmark',()=>openPin(ref),'h-small'):null,
      btn(r.p?'Remove position':'Save map center',()=>{if(map&&G.put('wreck-center',r.p?null:[map.getCenter().lat,map.getCenter().lng]))u.go('hidden')},'h-small')));
    }
    if(r.area==='Port Vice City'&&r.id!=='gtadb:L1480'){const entry=byId.get('gtadb:L1480');if(G.visible(entry))el.append(btn('View entrance',()=>openPin(entry),'h-text'))}
    el.append(row(btn(done(r)?'Undo visit':'Mark visited',()=>{G.put('visit:'+r.id,done(r)?null:Date.now());refresh()},'h-main'),!own&&r.p?u.mapAction(r.p):null,!own&&r.p?u.tripAction(r.p):null,link('Source',r.url)));
   }});
 });
 G.questions.push((q,u)=>{if(!/gabriella|hidden leonida|underwater sites/.test(q))return false;const r=rows().find(x=>x.id==='gabriella');if(q.includes('gabriella')&&!r)return false;
 G.filters.hidden={q:q.includes('gabriella')?'Gabriella':'',limit:15};u.summary(q.includes('gabriella')?r.name:'Hidden Leonida',q.includes('gabriella')?r.desc:'Open the diving, cave and tunnel checklists.',u.btn('Open guide',()=>u.go('hidden'),'h-main'));return true});
})(AtlasGuide);

(function(G){
 const wildlife=[["alligator_golf_course_legendary", "Unique Golf Course Alligator", "9", "Vice Beach", 578.7, 2433.1, []], ["alligator_golf_course_legendary", "Unique Golf Course Alligator", "4", "Belville", 344.8, 2473.1, []], ["alligator_golf_course_legendary", "Unique Golf Course Alligator", "6", "Vice Beach", 456.3, 2410.1, []], ["bear_black_legendary", "Unique Black Bear", "26", "Hamlet", -2824.9, -3633.8, []], ["bear_black_legendary", "Unique Black Bear", "5", "Hamlet", -3082.3, -3644.1, []], ["bear_black_legendary", "Unique Black Bear", "18", "Hamlet", -2741.3, -3828.6, []], ["boar_legendary", "Unique Wild Boar", "12", "Port Gellhorn", -7432.1, 3501.8, []], ["boar_legendary", "Unique Wild Boar", "6", "Port Gellhorn", -7626.6, 3270.3, []], ["boar_legendary", "Unique Wild Boar", "7", "Port Gellhorn", -7501.8, 3374.9, []], ["coyote_legendary", "Unique Coyote", "2", "Belville", -1592.1, 3658.5, []], ["coyote_legendary", "Unique Coyote", "5", "Belville", -1596.3, 3733.9, []], ["coyote_legendary", "Unique Coyote", "3", "Belville", -1552.6, 3713.4, []], ["crocodile_legendary", "Unique Crocodile", "19", "Grassrivers", -3775.2, -4772.0, []], ["crocodile_legendary", "Unique Crocodile", "3", "Grassrivers", -3929.1, -4831.8, []], ["crocodile_legendary", "Unique Crocodile", "8", "Grassrivers", -3868.7, -4763.7, []], ["deer_legendary", "Unique Buck", "18", "Lummox County", -4587.0, 7460.9, []], ["deer_legendary", "Unique Buck", "1", "Grayson", -4824.6, 7245.0, []], ["deer_legendary", "Unique Buck", "15", "Lummox County", -4764.5, 7437.2, []], ["fox_legendary", "Unique White Fox", "10", "Emerald Springs", -4581.0, 2779.6, []], ["fox_legendary", "Unique White Fox", "3", "Emerald Springs", -4807.5, 2772.5, []], ["fox_legendary", "Unique White Fox", "11", "Emerald Springs", -4746.0, 2668.7, []], ["panther_legendary", "Unique Panther", "1", "Capri", -8330.8, -513.8, []], ["panther_legendary", "Unique Panther", "8", "Capri", -8741.4, 290.0, []], ["panther_legendary", "Unique Panther", "3", "Capri", -8584.2, -115.8, []], ["alligator_american", "American Alligator", "604", "Emerald Springs", -4117.8, 2665.9, []], ["alligator_american", "American Alligator", "1,337", "Pelican Valley", -3749.4, -4058.8, []], ["alligator_american", "American Alligator", "1,264", "Grassrivers", -3588.1, -4414.7, []], ["bear_americanblack", "American Black Bear", "57", "Manifest Canyon", -5369.0, 5270.4, []], ["bear_americanblack", "American Black Bear", "6", "Grayson", -5642.5, 6672.2, [6, 12]], ["bear_americanblack", "American Black Bear", "100", "Gellhorn", -6120.0, 2658.5, [18, 6]], ["bobcat_florida", "Leonida Bobcat", "202", "Big Pine", -5403.0, -1659.2, []], ["bobcat_florida", "Leonida Bobcat", "237", "Lake Tallaloko", -2114.7, 6804.8, []], ["bobcat_florida", "Leonida Bobcat", "78", "Manifest Canyon", -5010.5, 5342.3, []], ["caiman_spectacled_rare_albino", "Albino Spectacled Caiman", "2", "Pelican Valley", -3679.0, -3532.1, [12, 6]], ["caiman_spectacled_rare_albino", "Albino Spectacled Caiman", "3", "Hamlet", -3293.1, -2746.0, [6, 13]], ["caiman_spectacled_rare_albino", "Albino Spectacled Caiman", "7", "Rusty Town", -4769.3, 674.5, [14, 22]], ["duck_mottled", "Mottled Duck", "1,979", "Emerald Springs", -4100.8, 2666.6, []], ["duck_mottled", "Mottled Duck", "3,730", "Big Pine", -5205.9, -1940.1, []], ["duck_mottled", "Mottled Duck", "1,199", "Lake Leonida", -2269.2, 4830.1, []], ["flamingo", "American Flamingo", "164", "Leonida Keys", -2643.9, -4774.1, [7, 19]], ["flamingo", "American Flamingo", "52", "Hamlet", -3310.1, -3283.1, []], ["flamingo", "American Flamingo", "27", "Vice Beach", 1758.2, -1434.2, []], ["fox_gray", "Gray Fox", "232", "Big Pine", -5238.2, -1789.7, []], ["fox_gray", "Gray Fox", "323", "Emerald Springs", -3796.8, 2190.2, []], ["fox_gray", "Gray Fox", "130", "Grassrivers", -3420.5, -4665.4, []], ["orca", "Orca", "1", "Vice-Dale County", 80.6, -1628.7, []], ["otter_river", "North American River Otter", "214", "Grassrivers", -3667.1, -4457.4, []], ["otter_river", "North American River Otter", "31", "Lake Leonida", -2052.1, 5088.0, []], ["otter_river", "North American River Otter", "216", "Pelican Valley", -3742.9, -4008.0, []], ["owl_barn", "American Barn Owl", "18", "Mount Kalaga National Park", -3649.4, 6852.9, []], ["owl_barn", "American Barn Owl", "31", "Moreau", -3629.8, 7843.7, []], ["owl_barn", "American Barn Owl", "45", "Manifest Canyon", -5831.0, 5257.5, []], ["raccoon_northern", "Northern Raccoon", "2,530", "Big Pine", -5204.7, -1797.1, []], ["raccoon_northern", "Northern Raccoon", "1,848", "Emerald Springs", -3847.3, 2712.9, []], ["raccoon_northern", "Northern Raccoon", "3,304", "Lake Tallaloko", -1857.0, 7105.3, []], ["turtle_greensea", "Green Sea Turtle", "14", "Leonida Keys", -1474.7, -5958.6, []], ["turtle_greensea", "Green Sea Turtle", "4", "Millport", -430.6, 6118.7, []], ["turtle_greensea", "Green Sea Turtle", "1", "Bluegrass", -3265.1, -1545.5, []]];
 const periods=['Dawn','Day','Dusk','Night'];
 function times(t){
  if(!t.length)return ['Unreported'];
  const hours=new Set();for(let h=t[0],n=0;n<24;n++,h=(h+1)%24){hours.add(h<5||h>=20?'Night':h<8?'Dawn':h<17?'Day':'Dusk');if((h+1)%24===t[1])break}
  return [...hours];
 }
 const habitat=n=>/gator|caiman|crocodile|flamingo|otter|duck/i.test(n)?'Wetlands':/orca|sea turtle/i.test(n)?'Marine':/raccoon/i.test(n)?'Urban edges':'Woodland';
 const fish=n=>/catfish|bluegill|florida gar|pickerel|largemouth|sunfish|chubsucker|american eel/i.test(n)?'Freshwater':/candy fish|salt fish|striped bass/i.test(n)?'Unreported':'Marine';
 G.add('nature','Wildlife & fishing','M3 19c-1-9 6-14 18-16 0 13-6 19-16 16M2 22 16 9M9 15v-5m3 2h5',u=>{
  const {btn,div,row,note,select,input,pill}=u;
  const rows=points.filter(p=>['rare-animals','fishing'].includes(p.category)&&G.visible(p)).map(p=>({id:p.id,kind:p.category==='fishing'?'Fishing':'Rare wildlife',area:p.area||p.near||'Open water',name:p.name,p,url:p.mapUrl,habitat:p.category==='fishing'?fish(p.name):'Wetlands',time:['Unreported']}));
  if(!LXSlots.guard&&['all','unknown'].includes($('chapter-select').value)||!LXSlots.guard&&$('include-unknown').checked){
   for(const [slug,name,num,area,x,y,t] of wildlife){
    const id='nature:'+slug+num;
    rows.push({id,name,area,kind:/rare|legendary/.test(slug)?'Rare wildlife':'Wildlife',habitat:habitat(name),time:times(t),hours:t.length?t.map(i=>('0'+i).slice(-2)+':00').join(' to ')+(t[0]>t[1]?' overnight':''):'Unreported',p:{id,x,y,lat:(y-16384)/32,lng:(x+16384)/32},url:'https://gtaafterdark.com/wildlife/'+slug+'/'});
   }
  }
  rows.sort((a,b)=>Number(b.hours&&b.hours!=='Unreported'||false)-Number(a.hours&&a.hours!=='Unreported'||false));
  const key=r=>'wild:'+r.id,entries=r=>Array.isArray(G.get(key(r)))?G.get(key(r)):[],done=r=>entries(r).length>0;
  const f=G.filters.nature??={q:'',limit:15},extra=div('ex-switch');
  const log=btn('My journal',()=>{f.log=!f.log;log.setAttribute('aria-pressed',!!f.log);paint()},'h-small');log.setAttribute('aria-pressed',!!f.log);
  extra.append(log,link('Habitat reference','https://leonipedia.com/guides/fishing/'));
  const paint=G.browse('nature',u,{name:'Wildlife journal',tag:'FIELD GUIDE   /   02',verb:'logged',rows,done,extra,info:'Locations show search areas. Habitat groups are estimates. Time filters use reported game hours, plus your own observations. Untagged areas require All chapters with spoiler protection off.',
    filters:[['kind','All groups',['Fishing','Wildlife','Rare wildlife']],['name','All species',G.unique(rows,'name')],['habitat','All habitats',G.unique(rows,'habitat')]],
    test:r=>(!f.log||done(r))&&(!f.when||r.time.includes(f.when)||entries(r).some(v=>v.time===f.when)),
    draw:(el,r,refresh)=>{
     const list=entries(r),caught=r.kind==='Fishing',open=btn('Location',()=>G.mapList([{...r,done:done(r)}],u,()=>LXHub.open('nature')),'h-small','pin');
     el.append(note(r.habitat+' · Reported hours '+(r.hours||'Unreported')),row(open,byId.has(r.id)?u.tripAction(r.p):null,link('Source',r.url)));
     const details=make('details','ex-journal');details.append(make('summary','',list.length?'Journal ('+list.length+')':caught?'Record a catch':'Record a sighting'));
     let when='Unknown';const pick=select('Observation time',['Unknown',...periods],'Unknown',v=>when=v),memo=input('Journal note','Optional note','text');memo.maxLength=180;
     const add=btn(caught?'Log catch':'Log sighting',()=>{G.put(key(r),[{at:Date.now(),time:when,note:memo.value.trim()},...list].slice(0,100));refresh()},'h-main');
     details.append(row(pick,memo,add));
     for(const [i,o] of list.entries())details.append(u.line(note(new Date(o.at).toLocaleDateString()+' · '+o.time+' '+o.note),btn('Remove',()=>{G.put(key(r),list.filter((_,j)=>j!==i));refresh()},'h-text')));
     el.append(details)
    }});
  u.main.querySelector('.ex-controls').append(select('Time of day',[['','Time of day'],...[...periods,'Unreported'].map(s=>[s,s])],f.when||'',v=>{f.when=v;paint()}));
 });
})(AtlasGuide);
(function(G){
 const media='https://gta.media/gta-6-side-missions/';
 const deadlines=[
 ['shirley','Shirley’s rum errand','Jason',1,'Tourist Trap','Visit Shirley early on Key Lento.','gtadb:L3044'],
 ['scooter','Shirley’s scooter errand','Jason',1,'Tourist Trap','Check for a second request at Shirley’s house.','gtadb:L3044'],
 ['bell','Ring the Bell','Unspecified',1,'Swamped','Take Cal up on the hangout. His fishing challenge is separate.'],
 ['balcony','Balcony meditation','Lucia',1,'Clear Skies','Check the balcony the morning after Down to Earth. The window is short.','game:meditations-6f218cd0','https://gta6fg.com/dont-miss/'],
 ['homecoming','Homecoming errands','Unspecified',1,'Coming Home','Finish pending errands for Lucia before moving on.'],
 ['call','Shayna’s call','Lucia',4,'','Answer the time-sensitive call when offered. No exact cutoff documented.']
 ].map(([id,name,who,ch,before,desc,ref,url])=>({id,name,who,ch,before,desc,ref,url:url||media,kind:'Limited'}));
 const allowed=r=>!LXSlots.guard||r.ch<=LXSlots.guard;
 const count=id=>Number(G.get('events:'+id))||0;
 G.deadlines=deadlines;
 G.reminder=m=>deadlines.filter(r=>allowed(r)&&m.chapter===r.ch&&m.name===r.before&&!count(r.id));
 G.add('events','Encounters','M4 21V4l5-2 6 4 6-2v12l-6 2-6-4-5 2M9 2v12m6-8v12',u=>{
  const {btn,note,row,pill,div,main}=u,rows=deadlines.filter(r=>allowed(r)&&chapterPass({chapter:r.ch,end:r.ch},$('chapter-select').value,$('chapter-scope').value,false)).map(r=>({...r,p:G.visible(byId.get(r.ref))?byId.get(r.ref):null,area:'Chapter '+r.ch,chapter:'Chapter '+r.ch,find:r.before})),log=u.get().missions;
  const groups=['races','drone-races','race-challenges','basketball','pool','arcade','golf','mini-golf','gyms','meditations'];
  for(const p of points){
   const random=p.category==='random-events';if(!(random||groups.includes(p.category))||!G.visible(p)||['game:meditations-6f218cd0'].includes(p.id))continue;
   const ch=p.chapterInfo?.chapter;
   rows.push({p,id:p.id,name:p.name,kind:random?'Random events':/race/.test(p.category)?'Racing':'Activities',area:p.area||p.near||p.categoryName,who:p.id==='game:meditations-8a9b136c'?'Both':'Unspecified',chapter:ch?'Chapter '+ch:'Untagged',find:p.categoryName,desc:p.note||p.chapterInfo?.reason||(random?'Possible encounter location. Timing and repeat conditions are unknown.':'Activity location. Access and repeat conditions may vary.'),url:p.mapUrl});
  }
  rows.forEach(r=>r.repeat=r.kind==='Limited'?'Limited window':['pool','arcade','golf','mini-golf','basketball','gyms'].includes(r.p?.category)?'Free play':'Unconfirmed');
  const f=G.filters.events??={q:'',limit:15},extra=div('ex-switch');
  const done=r=>count(r.id)>0;
  const only=btn('Visited only',()=>{f.only=!f.only;only.setAttribute('aria-pressed',!!f.only);paint()},'h-small');only.setAttribute('aria-pressed',!!f.only);extra.append(only);
  const paint=G.browse('events',u,{name:'Encounters & activities',tag:'FIELD GUIDE   /   03',verb:'visited',rows,done,extra,info:'Chapter and character filters use documented tags. Unspecified means the player requirement is unknown. The count tracks your visits, even if an event does not appear again.',filters:[['kind','All activities',G.unique(rows,'kind')],['who','Any character',G.unique(rows,'who')],['chapter','Any chapter',G.unique(rows,'chapter')],['repeat','Repeat status',G.unique(rows,'repeat')]],test:r=>!f.only||done(r),
   draw:(el,r,refresh)=>{
    const mark=LXStory.all.find(m=>m.chapter===r.ch&&m.name===r.before);
    if(r.kind==='Limited')el.append(div('ex-alert',r.before?((log.includes(mark?.id)?'Check your save. The window may have closed. ':'')+'Before '+r.before):'Time-sensitive phone call'));
    el.append(note([r.who,r.repeat,(r.p?.area||r.p?.near)&&r.kind==='Limited'?'Reference landmark':''].filter(Boolean).join(' · ')),note(r.desc));
    const n=count(r.id),change=i=>{G.put('events:'+r.id,n+i||null);refresh()};
    el.append(row(btn(n?'Log another visit':'Log visit',()=>change(1),'h-main'),pill(n+(n===1?' visit':' visits')),n?btn('Undo visit',()=>change(-1),'h-text'):null),row(u.mapAction(r.p),u.tripAction(r.p),link('Source',r.url)));
   }});
 });
})(AtlasGuide);
(function(G){
 // Times from the listed chapter markers, in seconds.
 const timed={
  '77983c57':[0,'A familiar horror setting hides behind a hotel lobby.','Look for the hotel corridor and compare the changes.'],
  'c80496f4':[288,'An ordinary home conceals something artificial.','Inspect the house in Belville for the simulation reference.'],
  '0cd15306':[2394,'Check the industrial district for a platform game reference.','Look above ground at the Lawton mill.'],
  'e74cd24f':[5267,'A seasonal decoration is more than scenery.','Look for a vehicle at the Halloween house.'],
  'a32f03ec':[6160,'Follow the shape of a very unusual house.','Check the landing pad by the spaceship-shaped building.'],
  '744f55d4':[7875,'Look away from the mainland for an old structure.','Head to the marked island and look for the bunker entrance.'],
  'f71824bc':[1428,'A music shop has a playable history.','Try the keyboard demos at Simply Sound.']
 };
 const src='https://www.youtube.com/watch?v=gCN9vKCF_2E&t=';
 function guide(p){
  const tail=p.id.slice(-8),v=timed[tail],portal=/^Vice City Portal/.test(p.name),cave=tail==='6d0d808f',type=portal?'Portal':/Skunk Ape/.test(p.name)?'Skunk Ape':/Giant Crab/.test(p.name)?'Giant Crab':/Ghost Cat/.test(p.name)?'Ghost Cat':/Moreau Mysteries/.test(p.name)?'Moreau':'Standalone';
  const proof=v||cave?'Cross-checked':portal?'Theory':'Reported';
  return {p,id:p.id,name:p.name,area:p.near||p.area||'Leonida',kind:proof,series:type,sec:v?.[0],
   url:portal?'https://www.gtaviceguides.com/guides/gta-6-vice-city-portal-secret/':cave?'https://gtaafterdark.com/guides/easter-egg-092/':null,
   hint:v?.[1]||(portal?'Look at the electrical network. The portal outcome is disputed.':cave?'The trail continues lower than the marker suggests.':type==='Standalone'?'Look within '+Math.ceil(Math.hypot(p.x,p.y)/1000)+' km of the map origin. Check the direction in the next clue.':'Follow the '+type+' trail. This is one piece of a larger mystery.'),
   detail:v?.[2]||(portal?'Record the letters in station order before drawing conclusions.':cave?'Crouch and look beneath the rock shelf.':('Search near X '+(Math.round(p.x/500)*500)+' and Y '+(Math.round(p.y/500)*500)+' on the game grid.'))};
 }
 G.add('secrets','Secrets','M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM12 9v6M9 12h6',u=>{
  const {btn,row,note,b,kicker,div,title,pill,main}=u;
  const list=points.filter(p=>p.category==='easter-eggs'&&G.visible(p)).map(guide).sort((a,b)=>a.kind.localeCompare(b.kind)||a.name.localeCompare(b.name));
  const done=r=>!!G.get('secret:'+r.id),level=r=>G.get('clues:'+r.id)||0;
  const f=G.filters.secrets??={q:'',limit:15};
  const extra=div('ex-switch'),unseen=btn('Unsolved only',()=>{f.hide=!f.hide;unseen.setAttribute('aria-pressed',!!f.hide);paint()},'h-small');unseen.setAttribute('aria-pressed',!!f.hide);
  extra.append(unseen,btn('Hide all clues',()=>{const v={...G.snapshot()};for(const r of list)delete v['clues:'+r.id];G.restore(v);paint()},'h-small'),btn('Timed videos',()=>{f.timed=!f.timed;u.go('secrets')},'h-small'));
  extra.lastChild.setAttribute('aria-pressed',!!f.timed);
  const paint=G.browse('secrets',u,{tag:'FIELD GUIDE   /   04',name:'Mystery files',verb:'solved',info:'Cross-checked means a second guide or video chapter supports the map entry. Theories have disputed outcomes. Open the map only when ready to see the pins.',extra,rows:list,done,filters:[['kind','Evidence',G.unique(list,'kind')],['series','Mystery trail',G.unique(list,'series')],['area','All areas',G.unique(list,'area')]],test:r=>(!f.hide||!done(r))&&(!f.timed||r.sec!=null),
   draw:(el,r,refresh)=>{
    const n=level(r),update=x=>{G.put('clues:'+r.id,x);refresh()};
    if(n<3)el.querySelector('h3').textContent='Case '+String(list.indexOf(r)+1).padStart(2,'0')+'  ·  '+n+' / 3 clues';
    if(n>=1)el.append(note(r.hint));if(n>=2)el.append(note(r.detail));
    if(n===3){
     const t=r.sec,when=t==null?'':Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
     el.append(row(u.mapAction(r.p),u.tripAction(r.p),link('Map source',r.p.mapUrl),r.url?link('Read evidence',r.url):null,t==null?null:link('Watch at '+when,src+t+'s')));
     if(r.id.endsWith('77983c57'))el.append(btn('Explore the hotel',()=>u.openRoom(Estates.bySlug.get('marbelle')),'h-small'));
    }
    el.append(row(n<3?btn(n===2?'Reveal location':'Next clue',()=>update(n+1),'h-main'):null,n?btn('Hide',()=>update(0),'h-small'):null,n===3||done(r)?btn(done(r)?'Undo solved':'Mark solved',()=>{G.put('secret:'+r.id,!done(r));refresh()},'h-small'):null));
   }});
 });
})(AtlasGuide);
(function(G){
 const values={vamos:4200,futo:1500,crawler:1250,nightblade:6310,yosemite:1850,hellion:1400,bandito:3350,tempesta:16940,vitello:18150,paragon:16500,infernus:16200,coquette:8965,zorrusso:19030,banshee:7225,furia:18880,hellfire:9135};
 const src={Moses:'https://atlasgta6.com/vehicle-jobs/moses',Randy:'https://www.youtube.com/watch?v=nydqqAu1Se0'};
 const contacts={Moses:'game:contacts-40e4f5bd',Randy:'game:contacts-33044f07'};
 const usd=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US');
 const report=n=>values[Object.keys(values).find(k=>n.toLowerCase().includes(k))];
 const inventory=()=>Array.isArray(G.get('inventory'))?G.get('inventory').filter(v=>v&&typeof v.name==='string'&&typeof v.id==='string'&&v.id.length<80&&v.name.length<64):[];
 G.tradeData={report,contacts,src,usd,inventory};
 const modes=['Requests','Rare vehicles','Inventory','Properties','Buyers','Sales'];
 G.add('trade','Payouts','M3 7h18v13H3zM5 7V4h13v3M15 11h6v5h-6z',u=>{
  const {btn,b,div,pill,note,input,select,row,line,title,kicker,main,panel,vis,msg}=u;
  const f=G.filters.trade??={mode:'Requests',q:'',limit:15},mode=f.mode||'Requests';
  const switchTo=(mode,q='')=>{G.filters.trade={mode,q,limit:15};u.go('trade')};
  const nav=div('ex-switch',...modes.map(m=>{const t=btn(m,()=>switchTo(m),'h-small');t.setAttribute('aria-pressed',m===mode);return t}));nav.append(btn('Money routes',()=>u.go('money'),'h-small'));main.append(nav);
  let state=u.get(),garage=new Map(state.garage);
  const sales=()=>u.get().ledger.filter(o=>/^(job|sale):/.test(o.id));
  function book(el,id,name,category,vehicle){
   const existing=sales().find(o=>o.id===id);
   if(existing){el.append(row(pill('Received '+usd(existing.amount)),btn('Sales history',()=>switchTo('Sales'),'h-text')));return existing.amount}
   const form=make('form','ex-money'),amount=input('Actual payout','Actual $','number'),go=btn(vehicle?'Record delivery':'Record sale',()=>{},'h-main');
   amount.step=1;amount.min=1;amount.required=true;amount.max=999999999;go.type='submit';form.append(amount,go);el.append(form);
   form.onsubmit=e=>{
    e.preventDefault();state=u.get();if(sales().some(o=>o.id===id))return;
    if(state.ledger.length>=1200){msg('Earnings log full. Export a backup before removing old entries.');return}
    if(vehicle)state.garage=[...state.garage.filter(([i])=>i!==vehicle),[vehicle,'Delivered']];
    state.ledger.unshift({id,title:name,category,amount:Number(amount.value),at:Date.now()});u.save();u.go('trade');msg('Saved once in Earnings.');
   };
  }
  if(mode==='Inventory'){
   const items=inventory(),box=panel(title('Items on hand'),note('Enter one item or stack at a time. Reported card prices vary by rarity. Standard cards can bring about $20, while higher tiers can reach thousands. Check the offer first. Do not log amounts already entered as room payouts.'),row(link('Price reference','https://conquestcapped.com/guides/gta-6/keep-or-sell/'),btn('Find buyers',()=>switchTo('Buyers'),'h-text')));
   const name=input('Item name','Item or stack','text');name.maxLength=54;let kind='Cards';
   const group=select('Item type',['Cards','Jewelry','Luxury watch','Other'],kind,v=>kind=v);
   box.append(row(group,name,btn('Add item',()=>{if(!name.value.trim()){msg('Name your item first.');return}if(items.length>=500){msg('Inventory full.');return}G.put('inventory',[{id:crypto.randomUUID(),name:name.value.trim(),kind},...items]);u.go('trade')},'h-main')));main.append(box);
   for(const item of items){
    const id='sale:'+item.id,x=panel(line(b(item.name),pill(item.kind)));
    if(['Cards','Jewelry'].includes(item.kind)&&!sales().some(o=>o.id===id)){
     const quote=input('Buyer offer','Confirmed offer $','number');quote.value=item.offer||'';quote.min=1;quote.step=1;quote.max=999999999;
     x.append(note('Optional buyer offer for Money routes. Only enter an offer you have confirmed at a pawn shop.'),row(quote,btn('Save offer',()=>{if(!quote.checkValidity())return quote.reportValidity();item.offer=Number(quote.value);G.put('inventory',items);msg('Offer updated.');},'h-small')))
    }
    if(item.kind==='Luxury watch')x.append(note('Wardrobe collectible. The two Yasmani job watches are separate requests.'));
    else if(!sales().some(o=>o.id===id))book(x,id,item.name,'Collectible');
    else x.append(pill('Sold · '+usd(sales().find(o=>o.id===id).amount)));
    x.append(btn('Remove item',()=>{G.put('inventory',items.filter(v=>v.id!==item.id));u.go('trade')},'h-text'));main.append(x)
   }return
  }
  if(mode==='Sales'){
   const entries=sales();main.append(panel(title(usd(entries.reduce((s,v)=>s+v.amount,0))+' received'),note('Sales and deliveries appear once in Earnings. Removing an entry there allows you to log a replacement. Garage status remains editable.'),btn('Open earnings',()=>u.go('cash'),'h-main')));
   for(const item of entries)main.append(panel(line(b(item.title),pill(usd(item.amount))),note(new Date(item.at).toLocaleDateString()+' · '+item.category)));return
  }
  if(mode==='Properties'){
   const amounts=new Map(LXLoot.amounts()),checked=new Set(LXLoot.saved()),all=Estates.catalog.filter(o=>LXLoot.matches(o)&&(!LXSlots.guard||LXSlots.allowed(byId.get(o.id))));
   const total=o=>o.items.reduce((s,it)=>{const id=o.slug+'/'+it.spot;return s+(checked.has(id)?amounts.get(id)||0:0)},0);
   const list=div('ex-results');const sort=k=>{list.replaceChildren();for(const o of all.sort((a,b)=>k==='My receipts'?total(b)-total(a):(b.hi||0)-(a.hi||0)))list.append(panel(kicker(o.area),title(o.title),note('Guide · '+(o.value||o.kind)),line(b('My pickups · '+usd(total(o))),btn('Rooms',()=>u.openRoom(o),'h-small'))))};
   main.append(panel(title('Property comparison'),note('Guide amounts can cover an entire activity. Your receipts only include checked pickups with a saved value.'),select('Sort properties',['Reported high','My receipts'],'Reported high',sort)),list);sort('Reported high');return
  }
  if(mode==='Buyers'){
   const buyer=byId.get('game:contacts-2b3d0a5e');
   main.append(panel(title('Where to sell'),note('Check pawn shops for card offers. Ordinary luxury watches stay in the wardrobe. The two watch jobs use Yasmani in Little Cuba.'),row(link('Watch guide','https://gtadojo.com/guides/where-to-sell-watches'),link('Card values','https://conquestcapped.com/guides/gta-6/keep-or-sell/'),vis(buyer)?btn('Yasmani',()=>u.openPin(buyer),'h-small'):null)));
  }
  const jobs=mode==='Requests',buyers=mode==='Buyers',rows=points.filter(p=>vis(p)&&p.category===(jobs?'contact-cars':buyers?'pawn-shops':'standout-vehicles')&&!/gun\b/i.test(p.name)).map(p=>{
   const who=/^(Moses|Randy)/.exec(p.name)?.[1];return {p,id:p.id,name:p.name,area:p.area||p.near||'Area unlisted',kind:who||(jobs?'Scrapyard':buyers?'Pawn shop':'Standout'),value:who?report(p.name):0,status:garage.get(p.id)||'Untracked'}
  }).sort((a,b)=>(b.value||0)-(a.value||0));
  G.browse('trade',u,{tag:'FIELD GUIDE   /   06',name:jobs?'Vehicle deliveries':buyers?'Pawn shops':'Standout vehicles',rows,verb:buyers?'visited':jobs?'delivered':'tracked',info:jobs?'Compare the guide example with your payout. Routes end at the contact pin. Use the job marker for the exact handoff. Condition and bonuses affect your take.':buyers?'Check the shop in your save for accepted items.':'Browse special vehicle locations. Set status in Vehicles.',done:r=>buyers?found.has(r.id):jobs?r.status==='Delivered':r.status!=='Untracked',filters:[['kind','Contact or type',G.unique(rows,'kind')],...(buyers?[]:[['status','Garage status',G.unique(rows,'status')]])],
   draw:(el,r)=>{
    const p=r.p,target=byId.get(contacts[r.kind]);
    if(!r.value){el.append(row(u.mapAction(p),u.tripAction(p),!buyers?pill(r.status):null));return}
    el.append(line(b('Reported '+usd(r.value)),pill(r.status)),row(btn('Pickup',()=>u.openPin(p),'h-small'),vis(target)?btn(r.kind+' drop-off',()=>u.openPin(target),'h-small'):null,link('Source',src[r.kind])));
    if(vis(target))el.append(btn('Delivery route',()=>{u.close();closeSidebar();closeDetail();if(LX3D.on)$('btn-3d').click();LXField.navigate(p,target)},'h-small','trip'));
    else el.append(note('The contact pin is unavailable under current filters.'));
    const actual=book(el,'job:'+r.id,r.name,'Vehicle',r.id);
    if(actual)el.append(note(usd(actual-r.value)+' compared with the report.'));
   }});
 });
 G.questions.push((q,u)=>{if(!/sell.*(watch|card)|who buys.*(watch|card)/.test(q))return false;u.summary('Buyers',q.includes('watch')?'Regular luxury watches stay in your wardrobe. Yasmani has separate requests.':'Check your card offers at pawn shops.',u.btn('Buyer map',()=>{G.filters.trade={mode:'Buyers',q:'',limit:15};u.go('trade')},'h-main'));return true});
})(AtlasGuide);
(function(G){
 const C=LXCollections,groups=['Collectibles','Murals','Vehicles','Properties','Favorites','Missables'];
 let config={minutes:30,chapter:'',group:groups[0],dwell:2},auto=false,active;
 function roadSim(){
  let worker,stop=false,rejectWait,slow=false;
  const cache=new Map();
  try{worker=new Worker('/planner.js?v=7.0.0')}catch{slow=true}
  const cancel=()=>{stop=true;worker?.terminate();rejectWait?.()};
  async function leg(a,b){
   const k=[a.x,a.y,b.x,b.y].join(',');
   if(cache.has(k))return cache.get(k);
   const result=slow?null:await new Promise(resolve=>{
    const complete=x=>{clearTimeout(timer);resolve(x)};
    const timer=setTimeout(()=>{slow=true;worker.terminate();complete(null)},4000);
    rejectWait=()=>complete(null);
    worker.onmessage=e=>complete(e.data);worker.onerror=()=>{slow=true;complete(null)};
    worker.postMessage({a:[a.x,a.y],b:[b.x,b.y]});
   });
   if(stop)throw Error('Cancelled');
   const e=C.estimate([a,b],{mode:'drive',dwell:0},[result]).legs[0];cache.set(k,e);return e;
  }
  return {leg,cancel};
 }
 G.sim=roadSim;
 G.cancel=()=>{active?.cancel();active=null};
 function candidates(group,chapter){
  const fav=new Set(LXField.favorites()),garage=new Map(LXHub.snapshot().garage),checks=new Set(LXLoot.saved());
  return points.filter(p=>{
   if(!G.visible(p)||found.has(p.id)||chapter&&!chapterPass(p.chapterInfo,chapter,'through',false))return false;
   if(group==='Favorites')return fav.has(p.id);
   if(group==='Vehicles')return LXEngine.vehicle(p)&&!['Collected','Delivered'].includes(garage.get(p.id));
   if(group==='Properties')return p.estateMain&&Estates.bySlug.get(p.estate)?.items.some(it=>!checks.has(p.estate+'/'+it.spot));
   if(group==='Murals')return /mural/i.test(p.category+' '+p.name);
   if(group==='Missables')return !!C.risk(p);
   return C.collectible(p);
  })
 }
 async function compare(u,output){
  G.cancel();const {title,note,btn,row,b,kicker,div,panel,pill,line}=u;
  const {minutes,dwell,chapter,group}=config,origin=LXCompanion.center(),pool=candidates(group,chapter);
  output.replaceChildren();
  if(!pool.length){output.append(u.empty('No unfinished stops in this view','Change the activity or chapter. Map and spoiler filters still apply.'));return}
  const ordered=pool.slice().sort((a,b)=>C.dist(a,origin)-C.dist(b,origin)),next=C.nearest(ordered,origin),cluster=ordered.slice(0,20);
  const options=[['Nearby loop',LXEngine.optimize(cluster).list],['Nearest next',next]];
  const hot=ordered.filter(C.risk);
  if(hot.length)options.push(['Missables first',C.nearest(hot,origin)]);
  const ui=note('Comparing roads from the map center…');output.append(ui);
  const sim=active=roadSim(),routes=[];
  try{
   for(const [name,items] of options){
    let duration=0,meters=0,gaps=0,approach=0,from=origin;const stops=[];
    for(const p of items){
     const e=await sim.leg(from,p);
     if(active!==sim)return;
     if(duration+e.time+dwell>minutes)continue;
     if(!stops.length)approach=e.time;
     if(!e.road)gaps++;stops.push(p);duration+=e.time+dwell;meters+=e.m;from=p;
     if(duration+dwell>minutes)break;
    }
    if(stops.length)routes.push({name,duration,stops,meters,approach,gaps});
   }
   if(active!==sim)return;
   routes.sort((a,b)=>b.stops.length-a.stops.length||a.duration-b.duration);
   output.replaceChildren();
   if(!routes.length){output.append(note('No stop fits that time limit. Increase the time or move the map center.'));return}
   const seen=new Set();
   for(const r of routes){
    const key=r.stops.map(v=>v.id).join('|'),same=seen.has(key);seen.add(key);
    const box=panel(line(kicker(r.name),pill(r.stops.length+(r.stops.length===1?' stop':' stops'))),title(Math.ceil(r.duration)+' min · '+(r.meters/1000).toFixed(1)+' km'),note('Includes '+Math.ceil(r.approach)+' min to the first stop and '+dwell+' min per stop. '+r.gaps+' direct estimates. '+(same?'Same order as another option.':'')));
    box.classList.add('timed-route');box.dataset.minutes=Math.ceil(r.duration);
    const details=make('details','ex-journal');details.append(make('summary','','Starts at '+r.stops[0].name));
    r.stops.forEach((p,i)=>details.append(note((i+1)+'. '+p.name+' · '+C.area(p))));
    const use=btn(LXTracker.backup().ids.length?'Replace draft':'Use this trip',()=>{
     if(LXTracker.backup().ids.length&&use.dataset.ok!=='yes'){use.dataset.ok='yes';use.textContent='Confirm replacement';return}
     if(LXTracker.timePlan(r.stops,dwell))u.journey();else u.msg('These places are no longer in your filter.')
    },'h-main','trip');
    box.append(details,row(use,btn('First stop',()=>u.openPin(r.stops[0]),'h-small')));output.append(box)
   }
  }catch(e){if(active===sim)output.replaceChildren(note('Road comparison unavailable. Try a different location.'))}
  finally{sim.cancel();if(active===sim)active=null}
 }
 G.add('timed','Plan by time','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',u=>{
  const {main,title,note,panel,btn,row,input,select,div,kicker}=u,output=div('ex-results');
  const time=input('Available minutes','Minutes','number');time.min=1;time.max=240;time.step=1;time.value=config.minutes;time.required=true;
  const controls=make('form','ex-controls');const reset=()=>{G.cancel();output.replaceChildren()};controls.oninput=reset;
  const start=btn('Compare trips',()=>{},'h-main');start.type='submit';
  const max=LXSlots.guard||5;
  if(+config.chapter>max)config.chapter='';
  controls.append(time,select('Activity group',groups,config.group,v=>config.group=v),select('Available through',[['','Map filters'],...Array.from({length:max},(_,i)=>[i+1,'Through Ch. '+(i+1)])],config.chapter,v=>config.chapter=v),select('Minutes per stop',[1,2,3,5].map(i=>[i,i+' min per stop']),config.dwell,v=>config.dwell=+v),start);
  controls.onsubmit=e=>{e.preventDefault();config.minutes=+time.value;compare(u,output)};
  main.append(div('ex-hero',kicker('TRIP PLANNER   /   07'),title('How much time do you have?'),note('Enter 1 to 240 minutes. Compare up to 20 unfinished stops from your map center. Chapter limits exclude untagged stops. Changing filters never replaces a draft.')),controls,
   note('Times include the approach, mapped roads and estimated search time. The regular planner counts from the first stop. A direct estimate can cross water or unmapped roads.'),output);
  if(auto&&hasDataset){auto=false;controls.requestSubmit()}
 });
 G.questions.unshift((q,u)=>{
  const m=q.match(/\b(\d{1,3})\s*(minutes?|mins?|hours?|hrs?)\b/),ch=q.match(/chapter ([1-5])/);
  if(!m&&!/time limit|route through unfinished|before the next mission|what should i complete before|what am i missing|which (cars|vehicles).*not (collected|found)/.test(q))return false;
  if(ch&&LXSlots.guard&&Number(ch[1])>LXSlots.guard){u.summary('Chapter hidden','Check your spoiler limit first.',u.btn('Playthroughs',()=>u.go('saves'),'h-small'));return true}
  const group=/mural/.test(q)?'Murals':/vehicle|cars? /.test(q)?'Vehicles':/propert|interior|mansion/.test(q)?'Properties':/saved|favorite/.test(q)?'Favorites':/missable|before/.test(q)?'Missables':'Collectibles';
  const minutes=m?Number(m[1])*(m[2].startsWith('h')?60:1):30;
  if(minutes<1||minutes>240){u.summary('Choose 1 to 240 minutes','Set the time available in the planner.',u.btn('Plan by time',()=>u.go('timed'),'h-small'));return true}
  const chapter=ch?.[1]||'',list=candidates(group,chapter),opts={minutes,chapter,group,dwell:2};
  u.summary(group+' · '+list.length+' remaining',minutes+' min from your map center'+(chapter?' through Chapter '+chapter:'')+'. Compare driving times and pick a route.',u.btn('Compare trips',()=>{config=opts;auto=true;u.go('timed')},'h-main'));
  for(const p of C.nearest(list,u.origin,4))u.response.append(u.row(u.btn(p.name,()=>u.openPin(p),'h-small'),u.tripAction(p)));
  return true
 });
})(AtlasGuide);
