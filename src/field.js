'use strict';
window.LXField=(()=>{
 const el=make,B=button,params=new URL(location.href).searchParams,key='lx-33-favorites';
 let favorites=new Set(),worker=null,candidate=null,travel=null,layer=null,hud=null;
 try{favorites=new Set(JSON.parse(LXSlots.store.getItem(key)||'[]'))}catch{}
 const dist=d=>d>=1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m';
 const pos=p=>[p.x,p.y],latlng=([x,y])=>[(y-16384)/32,(x+16384)/32];
 const heading=([x,y],[u,v])=>['N','NE','E','SE','S','SW','W','NW'][Math.round((Math.atan2(u-x,v-y)*4/Math.PI+8))%8];
 function save(){try{LXSlots.store.setItem(key,JSON.stringify([...favorites]))}catch{toast('Storage unavailable. Export a backup before leaving.')}refresh();}
 function restore(items,replace=false){if(replace)favorites.clear();if(Array.isArray(items))for(const v of items)if(typeof v==='string'&&v.length<=160)favorites.add(v);save()}
 function refresh(){
  const b=$('fav-preset');if(b)b.textContent='Saved'+(favorites.size?' '+favorites.size:'');
  if(preset==='saved'&&hasDataset)LXBrowse.refreshSaved();
 }
 function fav(p,b){const current=favorites.has(p.id);b.textContent=current?'★ Saved':'☆ Save';b.setAttribute('aria-pressed',String(current));b.title=current?'Remove from favorites':'Save to favorites'}
 function dialog(label,k=''){
  const n=el('dialog','field-modal '+k),row=el('div','field-head'),t=el('div');n.setAttribute('aria-label',label);
  t.append(el('div','eyebrow','Leonida Explorer   /   7.0'),el('h2','',label));const x=B('×',()=>n.close(),'field-close');x.setAttribute('aria-label','Close');
  row.append(t,x);n.append(row);document.body.append(n);n.onclose=()=>n.remove();n.showModal();return n;
 }
 function decorate(p,d){
  if(!p||p.bucket==='weapons'||p.id.endsWith(':w'))return;
  const bar=el('div','field-tools'),saveBtn=B('',()=>{if(favorites.has(p.id))favorites.delete(p.id);else favorites.add(p.id);fav(p,saveBtn);save();window.LXConnect?.schedule()});
  fav(p,saveBtn);bar.append(B('Directions',()=>planner(p),'field-go'),saveBtn);
  if(p.film?.place)bar.append(B('Floor plan',()=>plan(p.film.place,p.film.room)));
  if(p.id==='game:standout-vehicles-0d8fe5df')bar.append(B('Street view',()=>LXWalk.open('yard')));
  d.querySelector('.detail-area')?.after(bar);
 }
 // The diagram uses relative room positions from the corresponding viewport studies.
 const places={
  kingpin:{title:'Kingpin Bowling',spots:[['office','Office safe','Northeast office · safe beside the desk','safes-113f5c42'],['watch','Luxury watch','Southeast office · watch on the desk','luxury-watches-4f725e60']]},
  pearl:{title:'Pearl House',spots:[['alley','Rear door','Service alley · look for the gray door','criminal-compounds-1ef30d7c'],['filing','Back room','Small safe beside the card table','safes-14ccb0e1']]},
  blanc:{title:'Blanc & Giroux',spots:[['blanc','Ground floor','Showroom · take the stairs to the upper office','jewelry-stores-ee9e5c2b'],['upstairs','Upper floor','Office · the safe is behind the desk','safes-7c4f685b']]}
 };
 function plan(k,room){if(LXSlots.guard){toast('Use the protected property directory to open a room.');return}
  if(!Object.hasOwn(places,k))return;
  const {title,spots}=places[k],n=dialog(title,'plan-modal'),body=el('div');n.append(body);
  let index=Math.max(0,spots.findIndex(z=>z[0]===room));
  function paint(){
   body.replaceChildren();let [v,name,tip,id]=spots[index];
   const nav=el('div','plan-tabs');spots.forEach((p,i)=>{let b=B(p[1],()=>{index=i;paint()});b.setAttribute('aria-pressed',String(i===index));nav.append(b)});body.append(nav);
   const frame=el('div','diagram');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 380 254');svg.setAttribute('role','group');svg.setAttribute('aria-label',title+' schematic floor plan');
   function create(t,attrs={},text){
    let a=document.createElementNS(svg.namespaceURI,t);for(let k in attrs)a.setAttribute(k,attrs[k]);if(text)a.textContent=text;svg.append(a);return a;
   }
   const line=(d,stroke='#9badb6',sw=2)=>create('path',{d,stroke,'stroke-width':sw,fill:'none','stroke-linejoin':'round'});
   const rect=(x,y,w,h,color='#233b49',s='#6f8794',r=3)=>create('rect',{x,y,width:w,height:h,rx:r,fill:color,stroke:s,'stroke-width':1.4});
   const label=(x,y,t,size=11,color='#c2d0dd')=>create('text',{x,y,'text-anchor':'middle','font-size':size,'font-weight':620,fill:color},t);
   function target(x,y,w,h,i,text){
    const active=i===index,a=rect(x,y,w,h,active?'#155550':'#223946',active?'#77f0ce':'#8196a5');
    a.setAttribute('tabindex','0');a.setAttribute('role','button');a.setAttribute('aria-label','Show '+spots[i][1]);a.style.cursor='pointer';a.onclick=()=>{index=i;paint()};a.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();a.onclick()}};
    label(x+w/2,y+h/2+4,text,11,active?'#adffde':'#c1d3dc');
   }
   let route,point;
   if(k==='kingpin'){
    rect(17,35,342,205);rect(28,50,183,129,'#162f3e');
    for(let j=0;j<10;j++){let y=59+j*12;rect(33,y,152,7,'#344e5e','none',1);line('M 43 '+(y+1)+' v 5','#b6a476',2)}
    rect(69,97,104,25,'#102636','none');label(121,113,'Bowling lanes');label(117,208,'Lobby');
    line('M177 35 h30','#142230',5);label(190,23,'Front doors');
    rect(225,132,27,96,'#223c4b');target(265,46,82,67,0,'Safe');target(265,157,82,69,1,'Watch');
    label(308,140,'Staff hall',10);route=index?'M192 34 V42 H237 V125 H258 V209 H306':'M192 34 V42 H237 V95 H306';point=[306,index?209:95];
   }else if(k==='pearl'){
    rect(61,26,261,205);rect(178,36,132,180,'#203645');label(241,132,'Salon');
    for(let y of [53,88,159,189])for(let x of [197,266]){rect(x,y,27,19,'#435f70');rect(x+6,y-4,15,6,'#78909e','none')}
    target(72,45,93,130,1,'Safe');rect(84,57,58,12,'#4b8280');label(113,85,'Files',10);
    target(10,181,152,36,0,'Service alley');line('M61 150 v20','#142230',6);
    route=index?'M23 162 H114 V130':'M23 162 H61';point=index?[114,130]:[61,162];
   }else{
    rect(24,37,318,194);
    if(!index){
     label(178,23,'Entrance');line('M162 37 h32','#142230',5);
     for(let t of [47,213])for(let y of [60,119,177])rect(t,y,68,29,'#345567');
     label(164,150,'Showroom');target(289,91,43,107,1,'Up');for(let j=0;j<5;j++)line('M296 '+(160+j*7)+' h30','#7daaaf');
     route='M178 37 V99 H307 V122';point=[307,122];
    }else{
     label(191,22,'Upper floor');rect(37,50,143,125);label(108,110,'Adjoining room');label(108,127,'Check the note',10,'#ffce8d');
     rect(53,64,60,20,'#426577');target(196,50,133,125,1,'Office safe');rect(206,64,58,18,'#41676a');
     label(99,208,'Hall');target(266,188,65,31,0,'Down');route='M265 204 H232 V149 H306 V81';point=[306,81];
    }
   }
   const trail=line(route,'#ffd38a',3);trail.setAttribute('stroke-dasharray','5 5');create('circle',{cx:point[0],cy:point[1],r:6,fill:'#ffda91',stroke:'#102634','stroke-width':2});
   label(359,15,'N',10);line('M359 29 V19 m-4 5 l4 -5 l4 5','#9cacbf',1.45);
   for(const child of svg.children)if(!child.hasAttribute('tabindex'))child.style.pointerEvents='none';
   frame.append(svg);const t=el('div','plan-caption');t.append(el('b','',name),el('p','',tip));body.append(frame,t);
   const buttons=el('div','plan-tabs');buttons.append(B('Open 3D view',()=>{n.close();LXWalk.open(v)},'primary'),B('Pin & videos',()=>{
    const p=byId.get('game:'+id);if(!p||!chapterAllowed(p)){t.lastChild.textContent=p?'This location is hidden by your chapter filter.':'Waiting for the live location feed.';return}
    n.close();closeSidebar();selectPoint(p,true);
   }));body.append(buttons,el('p','hint','Illustrated layout. The dashed line shows the suggested approach. Room sizes and door positions are approximate.'));
  }paint();
 }
 function choose(holder,initial,role,cb){
  const row=el('div','route-choose'),label=el('label','lx-label',role);
  const input=el('input','lx-input');input.type='search';input.autocomplete='off';input.setAttribute('aria-label',role);input.value=initial?.name||'';input.placeholder='Type a pin name or neighborhood';
  const list=el('div','matches');row.append(label,input,list);holder.append(row);
  const set=p=>{input.value=p?.name||'';cb(p);list.replaceChildren()};
  function search(){
   const words=normalize(input.value).trim().split(/\s+/).filter(Boolean);
   let rows=words.length?points.filter(p=>p.bucket!=='weapons'&&chapterAllowed(p)&&words.every(t=>p.search.includes(t))):points.filter(p=>(favorites.has(p.id)||p.film?.place||p.id==='game:standout-vehicles-0d8fe5df')&&chapterAllowed(p));
   if(words.length){const term=words.join(' ');rows=rows.sort((a,b)=>Number(normalize(b.name).startsWith(term))-Number(normalize(a.name).startsWith(term)))}
   list.replaceChildren();for(let p of rows.slice(0,7)){const b=B('',()=>set(p));b.append(el('b','',p.name),el('small','',p.areaName+' · '+p.categoryName));list.append(b)}
   if(!rows.length)list.append(el('p','hint','Try another name or check chapter filters.'));
  }
  input.oninput=()=>{cb(null);search()};input.onfocus=()=>{input.select();if(!input.value)search()};
  input.onkeydown=e=>{if(e.key==='Enter'&&list.querySelector('button')){e.preventDefault();list.querySelector('button').click()}};
  return set;
 }
 function planner(target,source){
  window.LXTracker?.end();
  if(target?.bucket==='weapons')target=null;
  if(!hasDataset){toast('Loading map locations…');return}
  const n=dialog('Directions'),blk=el('div','route-form');let a=source||candidate||travel?.a||null,b=target||travel?.b||null;
  const check=()=>{go.disabled=!a||!b||Math.hypot(a.x-b.x,a.y-b.y)<1};
  const setA=choose(blk,a,'From',p=>{a=p;check()});
  const quick=el('div','route-quick');quick.append(B('Map center',()=>setA(LXCompanion.center())),B('Kingpin',()=>setA(find('safes-113f5c42'))),B('Swap ends',()=>{const old=a;setA(b);setB(old)}));blk.append(quick);
  const setB=choose(blk,b,'To',p=>{b=p;check()});
  const go=B('Show route',()=>{n.close();navigate(a,b)},'primary');check();
  blk.append(go,el('p','hint','Roads are traced from the community map. Dashes mark off-road gaps. The atlas has no access to your in-game GPS or one-way street rules.'));
  const demos=el('div','route-quick');demos.append(B('Try Kingpin to Blanc & Giroux',()=>{setA(find('safes-113f5c42'));setB(find('safes-7c4f685b'))}));blk.append(demos);n.append(blk);
 }
 function find(id){const p=byId.get('game:'+id);if(p&&chapterAllowed(p))return p;toast('Pin unavailable. Check your chapter filters.');return null}
 function end(){
  if(worker){worker.terminate();worker=null}
  travel=null;layer?.remove();layer=null;hud?.remove();hud=null;
  document.querySelector('.map-area').classList.remove('routed');queueRender();
 }
 function navigate(a,b){
  window.LXTracker?.end();
  if(!a||!b)return;if(window.LX3D?.on)$('btn-3d').click();
  end();closeDetail();closeSidebar();travel={a,b};candidate=a;
  const area=document.querySelector('.map-area');area.classList.add('routed');hud=el('section','route-hud');hud.setAttribute('aria-label','Active directions');
  hud.append(el('b','','Tracing roads…'),B('Cancel',end));area.append(hud);
  const fallback=()=>draw({a:pos(a),b:pos(b),line:[],total:Math.hypot(a.x-b.x,a.y-b.y)});
  try{
   worker=new Worker('/planner.js?v=7.0.0');worker.onmessage=e=>draw(e.data);worker.onerror=fallback;
   worker.postMessage({a:pos(a),b:pos(b)});
  }catch{fallback()}
 }
 function draw(r){
  if(!travel)return;worker?.terminate();worker=null;
  layer=L.layerGroup().addTo(map);const {a,b}=travel,driving=r.line.length>1;
  const locs=[r.a,...r.line,r.b].map(latlng),outline={color:'#162333',weight:8,opacity:.93,lineCap:'round',lineJoin:'round',interactive:false};
  const dashed=q=>{L.polyline(q,{...outline,weight:5,opacity:.8}).addTo(layer);L.polyline(q,{color:'#ffd379',weight:3,dashArray:'5 6',interactive:false}).addTo(layer)};
  if(driving){const road=r.line.map(latlng);L.polyline(road,outline).addTo(layer);L.polyline(road,{...outline,color:'#54ffe1',opacity:1,weight:4}).addTo(layer);dashed(locs.slice(0,2));dashed(locs.slice(-2))}
  else dashed(locs);
  function visit(p){if(p.id)selectPoint(p,true);else map.setView(latlng(pos(p)),6)}
  for(const [p,letter] of [[a,'A'],[b,'B']]){
   const m=L.marker(latlng(pos(p)),{icon:L.divIcon({className:'route-letter letter-'+letter,html:letter,iconSize:[31,31],iconAnchor:[15,15]}),title:p.name,zIndexOffset:3700});
   m.on('click',()=>visit(p)).addTo(layer)
  }
  const controls=el('div','route-controls'),line=el('div','field-head'),stats=el('div');
  const fit=()=>map.fitBounds(L.latLngBounds(locs),{paddingTopLeft:[47,95],paddingBottomRight:[47,Math.max(146,hud.offsetHeight+42)],animate:false,maxZoom:6.4});
  const info=el('div','route-title');info.append(el('b','',a.name),el('span','','➜'),el('b','',b.name));
  stats.append(el('strong','',dist(r.total)+'  '+heading(r.a,r.b)),el('small','',driving?'Estimated · '+dist(r.gap)+' off road':'Direct estimate · road gap'));
  line.append(stats,B('End',end,'field-close'));controls.append(B('Edit',()=>planner(b,a)),B('Fit route',fit),B('Open destination',()=>visit(b),'primary'));
  hud.replaceChildren(line,info,controls);queueRender();requestAnimationFrame(()=>{if(hud)fit()});
 }
 const render=renderDetail;renderDetail=function(){render();if(selected)decorate(selected,$('detail'))};
 const orig=renderMap;renderMap=function(){
  orig();if(travel&&!LX3D.on){markerLayer.clearLayers();$('map-label').textContent='Directions';$('view-count').textContent='A  ·  Start     B  ·  Destination';}
 };
 const init=()=>{
  refresh();const id=params.get('plan');if(id)plan(id,params.get('room'));
  if(params.get('saved')==='1'){setPreset('saved');switchTab('results');openSidebar()}
  const route=params.get('route');if(route==='kingpin'){navigate(find('safes-113f5c42'),find('safes-7c4f685b'))}else if(route==='1')planner();
 };
 $('nav33').onclick=()=>planner();
 $('fav-preset').addEventListener('click',()=>{if(selected)closeDetail()});
 $('btn-3d').addEventListener('click',()=>{if(travel)end()});
 $('reset-map').addEventListener('click',end);
 $('presets').addEventListener('click',()=>{if(travel)end()});
 $('search').addEventListener('input',()=>{if(travel)end()});
 if(hasDataset)queueMicrotask(init);else window.addEventListener('atlasdataready',init);
 return {favorites:()=>[...favorites],restore,has:id=>favorites.has(id),plan,planner,navigate,end};
})();
