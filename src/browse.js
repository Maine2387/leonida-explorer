'use strict';
// Map controls use the existing location, chapter and playthrough data. Search is
// deliberately separate from selecting categories or choosing a destination.
window.LXBrowse=(()=>{
 const icons={
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15.2 15.2 21 21',
  filters:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  layers:'m12 3 10 5-10 5L2 8Z M2 12l10 5 10-5 M2 16l10 5 10-5',
  down:'m6 9 6 6 6-6',more:'M5 12h.1M12 12h.1M19 12h.1',
  close:'M6 6l12 12M6 18 18 6',
  tune:'M5 4v9m0 4v3M12 4v3m0 4v9M19 4v7m0 4v5M3 15h4M10 9h4M17 13h4',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  list:'M4 6h.1M8 6h12M4 12h.1M8 12h12M4 18h.1M8 18h12',
  map:'M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15',
  cube:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10',
  street:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M6 13l2-4 4-1 4 4 3 1M12 8l-2 7 5 2 1 5M10 15l-2 4-4 2',
  inside:'M3 21h18M5 21V5l10-3v19M15 5h4v16M11 12v1',
  day:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.3 1.3M17.7 17.7 19 19M5 19l1.3-1.3M17.7 6.3 19 5',
  night:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
  fit:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  route:'M10 20 3 13a2 2 0 0 1 0-3l7-7a2 2 0 0 1 3 0l8 8a2 2 0 0 1 0 2l-8 7a2 2 0 0 1-3 0Z M9 15v-4h7m-2-2 2 2-2 2',
  trip:'M8 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M21 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M8 6h9a3 3 0 0 1 0 6H7a3 3 0 1 0 0 6h9',
  play:'M8 4v16l12-8z',
  spot:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5',
  grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  ask:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 3V6a2 2 0 0 1 2-2ZM8 9h8m-8 4h5',
  codes:'M10 4 7 20M17 4l-3 16M4 9h16M3 15h16',
  book:'M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1v14',
  chart:'M5 20v-7m7 7V4m7 16V9',check:'m4 12 5 5L20 6',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5'
 };
 function glyph(node,name){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','atlas-icon');
  path.setAttribute('d',icons[name]);svg.append(path);node.prepend(svg)
 }
 const search=$('search'),drawer=$('sidebar'),more=$('more-panel'),mode=$('mode-panel');
 const titles={filters:'Filters',results:'Search results',found:'Discoveries',codes:'Codes',intel:'Intel & sync'};
 const buttons=[$('filters-open'),$('mode-toggle'),$('more-toggle')];
 const limits=['region-select','chapter-select','chapter-scope','include-unknown','hide-found','only-notes'];
 const themeButtons=document.querySelectorAll('[data-theme]');
 let clusterRows=null,previewRows=null,lastState='',loaded=false;
 const mobile=()=>matchMedia('(max-width:720px)').matches;
 function fit(){
  map.fitBounds(LEONIDA_BOUNDS,{paddingTopLeft:[12,74],paddingBottomRight:[12,mobile()?82:38],animate:false});
 }
 function dismiss(focus=false){
  const current=buttons.find(b=>b.getAttribute('aria-expanded')==='true');
  const origin=current||((!drawer.hidden&&currentTab==='results')?search:null);
  for(const b of buttons)b.setAttribute('aria-expanded','false');
  drawer.hidden=mode.hidden=more.hidden=true;
  drawer.classList.remove('open');clusterRows=null;
  if(focus)(origin||$('map')).focus({preventScroll:true})
 }
 function panel(tab){
  const title=tab==='results'?(clusterRows?'Locations here':search.value.trim()?'Search results':'Places'):titles[tab];
  $('drawer-title').textContent=title;
  drawer.setAttribute('aria-label',title);drawer.dataset.page=tab;
  for(const name of Object.keys(titles))$(name==='filters'?'filter-panel':name+'-panel').classList.toggle('hidden',name!==tab);
  $('filter-foot').hidden=tab!=='filters';
 }
 function reveal(){
  mode.hidden=more.hidden=true;
  buttons.forEach((b,i)=>b.setAttribute('aria-expanded',String(i===0&&currentTab==='filters')));
  drawer.hidden=false;drawer.classList.add('open');
  if(currentTab!=='results'&&currentTab!=='codes')search.blur();
 }
 function open(tab){
  dismiss();closeDetail();switchTab(tab);reveal()
 }
 function cluster(rows){
  dismiss();closeDetail();clusterRows=rows;switchTab('results');reveal()
 }
 function menu(target,key){
  const show=target.hidden;dismiss();if(!show)return;
  target.hidden=false;key.setAttribute('aria-expanded','true');
  if(target===mode)theme();
 }
 function theme(){
  document.querySelector('.map-area').dataset.style=style;
  themeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===style)));
  const city=!!window.LX3D?.on;
  $('mode-label').textContent=city?'3D map':'2D map';
  $('flat-mode').setAttribute('aria-pressed',String(!city));$('map-style').hidden=city
 }
 function modes(city,street){
  $('flat-mode').after(city,street);
  city.setAttribute('aria-label','3D map');street.textContent='Street view';
  glyph(street,'street');
  const update=()=>{
   // Keep the loading state from the 3D renderer.
   if(!city.querySelector('svg')){if(!city.disabled)city.textContent='3D map';glyph(city,'cube')}
   city.setAttribute('aria-pressed',String(!!window.LX3D?.on));theme()
  };
  new MutationObserver(update).observe(city,{childList:true,attributes:true,attributeFilter:['class','disabled']});
  city.addEventListener('click',e=>{
   if(e.isTrusted&&window.LX3D?.on){e.stopImmediatePropagation();dismiss()}
  },true);
  $('flat-mode').onclick=()=>{if(window.LX3D?.on)city.click()};
  mode.addEventListener('click',e=>{
   if(e.target.closest('.map-actions button'))dismiss()
  },true);
  update()
 }
 function changed(){
  clusterRows=null;window.LXTracker?.end();window.LXField?.end();
  closeDetail();
  if(window.LX3D?.on&&!LX3D.city.state.pins){LX3D.city.state.pins=true;LX3D.city.apply()}
 }
 function unfocus(){
  if(!previewRows)return;
  preset=previewRows.previous;previewRows=null;selection();queueRender()
 }
 function preview(kind,pins){
  unfocus();changed();dismiss();previewRows={pins,previous:preset};preset=kind;queueRender()
 }
 function manual(){
  unfocus();changed();window.PinFilms?.clear();
  // Leaving a special subset must not expose its other, unrelated locations.
  if(preset==='videos'||preset==='saved')enabled.clear();
  preset=''
 }
 function populate(id){
  enabled.clear();preset=id;
  if(!id)return;
  if(id==='videos'||id==='saved'){
   for(const p of points)if(id==='videos'?p.film:window.LXField?.has(p.id))enabled.add(p.category);
  }else for(const c of cats.values())if(id==='all'||id===c.bucket)enabled.add(c.id);
 }
 function choose(id){
  if(!hasDataset)return;
  manual();populate(id);buildGroups();queueRender()
 }
 function refreshSaved(){populate('saved');buildGroups();queueRender()}
 function selection(){
  const n=enabled.size;
  $('selection-count').textContent=n?(n===cats.size?'All '+n:n+' of '+cats.size)+' selected':'No categories selected';
  const badge=$('filter-count');
  badge.hidden=!n;badge.textContent=n;
  for(const btn of $('presets').querySelectorAll('button')){
   btn.disabled=!hasDataset;
   const on=btn.dataset.preset===(previewRows?.previous??preset);
   btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on))
  }
  $('select-none').disabled=!n&&!preset&&!selected;
  $('select-all').disabled=!hasDataset||(preset==='all'&&n===cats.size);
  remember();
 }
 // Deliberate choices survive reloading the same history entry. A new visit
 // starts clean. No searches or private save fields are copied into links.
 function remember(){
  if(!loaded)return;
  const state={slot:LXSlots.id,query:search.value,preset:previewRows?.previous??preset,ids:[...enabled],expanded:[...expanded],
   region,notes:$('only-notes').checked,hide:$('hide-found').checked,style,names:$('map-names').checked};
  if(state.preset==='videos')state.video=window.PinFilms?.filterState();
  const key=JSON.stringify(state);if(key===lastState)return;
  try{history.replaceState({...history.state,leonidaView:state},'');lastState=key}catch{}
 }
 function restore(){
  // Chromium can carry history.state over when a user opens the same URL
  // again. Only a reload or history traversal resumes this view.
  const entry=performance.getEntriesByType('navigation')[0];
  const v=entry?.type==='navigate'?null:history.state?.leonidaView;
  if(v?.slot===LXSlots.id&&Array.isArray(v.ids)){
   if(!search.value&&typeof v.query==='string')search.value=v.query;
   if(areas.includes(v.region))region=$('region-select').value=v.region;
   if(Array.isArray(v.expanded))expanded=new Set(v.expanded.filter(id=>Object.hasOwn(GROUP,id)));
   $('hide-found').checked=!!v.hide;$('only-notes').checked=!!v.notes;$('map-names').checked=v.names!==false;
   if(v.style==='day'&&v.style!==style){style=v.style;setTiles()}
   if(['videos','saved','vehicles','safes','collectibles','all'].includes(v.preset))populate(v.preset);
   else enabled=new Set(v.ids.filter(id=>cats.has(id)));
   if(preset==='videos')window.PinFilms?.restoreFilters(v.video)
  }
  loaded=true;buildGroups();searchState();remember()
 }
 function searchState(){
  const empty=!search.value;
  $('clear-search').hidden=empty;document.querySelector('.search kbd').hidden=!empty;
 }
 function summary(visible,count){
  const controls=Number(!!region)+Number($('chapter-select').value!=='all')+Number($('only-notes').checked)+Number($('hide-found').checked);
  $('refine-count').textContent=controls?String(controls):'';
  $('filters-open').classList.toggle('limited',!!controls);
  const empty=!enabled.size&&!preset;
  const text=previewRows?(preset==='interiors'?'Properties':'Street art'):empty?'No pins selected':preset==='saved'?'Saved pins':preset==='videos'?'Videos':region||'Leonida';
  document.querySelector('.map-summary').classList.toggle('preview',!!previewRows);
  $('map-label').textContent=text;$('view-count').textContent=empty?'':format(visible)+' in view';
  $('pin-action').textContent=previewRows?'Back to map':empty?'Show all':'Clear pins';
  $('map-apply').textContent=empty?'View map':'View map · '+format(count);
  $('list-places').disabled=!hasDataset||(!queryWords().length&&empty);
  $('selection-summary').title=empty?'Choose categories in Filters':format(count)+' matches'+chapterHeading();
  $('selection-summary').dataset.empty=String(empty);
  $('pin-action').disabled=!hasDataset;
  if(drawer.hidden&&empty)$('select-none').disabled=true;
  remember()
 }
 function searchUpdate(){
  searchState();unfocus();clusterRows=null;
  if(currentTab==='codes'&&!drawer.hidden)renderCodes();
  else{open('results');$('results-panel').scrollTop=0}
  remember();queueRender()
 }
 function toggleResults(){
  if(!drawer.hidden&&['results','codes'].includes(currentTab))return;
  unfocus();open('results')
 }
 function applyLimits(){
  unfocus();changed();remember();queueRender()
 }
 function detail(card){
  const secondary=make('details','atlas-extra');
  secondary.append(make('summary','','Waypoints & sources'));
  for(const item of card.querySelectorAll(':scope > .lx-actions,:scope > .meta,:scope > .detail-links'))secondary.append(item);
  if(secondary.childElementCount>1)card.append(secondary);
  const go=card.querySelector('.field-go');
  if(go)glyph(go,'route');
 }
 function mount(){
  document.querySelectorAll('[data-glyph]').forEach(el=>glyph(el,el.dataset.glyph));
  $('filters-open').onclick=()=>{if(!drawer.hidden&&currentTab==='filters')return dismiss(true);unfocus();open('filters')};
  $('more-toggle').onclick=()=>menu(more,buttons[2]);
  $('mode-toggle').onclick=()=>menu(mode,buttons[1]);
  $('drawer-close').onclick=()=>dismiss(true);
  $('map-apply').onclick=()=>dismiss(true);
  $('list-places').onclick=()=>open('results');
  $('selection-summary').onclick=()=>open(enabled.size||preset?'results':'filters');
  $('pin-action').onclick=()=>{if(previewRows)unfocus();else choose(!enabled.size&&!preset?'all':'');dismiss()};
  $('select-all').onclick=()=>choose('all');$('select-none').onclick=()=>choose('');
  $('presets').onclick=e=>{
   const id=e.target.closest('button')?.dataset.preset;
   if(!hasDataset||!id)return;
   const selected=id!==preset;choose(selected?id:'');
   if(selected&&['videos','saved'].includes(id))open('results')
  };
  $('region-select').onchange=()=>{
   region=$('region-select').value;applyLimits();
   const pins=points.filter(p=>chapterAllowed(p)&&(p.area===region||p.near===region));
   if(!region)fit();
   else if(pins.length)map.fitBounds(L.latLngBounds(pins.map(p=>[p.lat,p.lng])),{padding:[55,85],maxZoom:5.5});
  };
  for(const id of ['hide-found','only-notes'])$(id).onchange=applyLimits;
  $('reset-limits').onclick=()=>{
   region=$('region-select').value='';$('chapter-select').value='all';$('chapter-scope').value='through';
   for(const id of ['include-unknown','only-notes','hide-found'])$(id).checked=false;
   $('chapter-select').dispatchEvent(new Event('change'));applyLimits()
  };
  for(const btn of themeButtons)btn.onclick=()=>{if(style!==btn.dataset.theme){style=btn.dataset.theme;setTiles();remember()}};
  more.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;dismiss();
   if(b.dataset.panel)open(b.dataset.panel);
   if(b.dataset.hub)window.LXHub.open(b.dataset.hub)
  },true);
  search.addEventListener('input',searchUpdate);
  search.addEventListener('click',toggleResults);
  search.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault();toggleResults();
    const first=$(currentTab==='codes'?'codes-list':'result-list').querySelector('button.result');
    if(first){first.click();search.blur()}
   }
   if(e.key==='ArrowDown'){e.preventDefault();toggleResults();drawer.querySelector('.scroll:not(.hidden) button.result')?.focus()}
  });
  drawer.addEventListener('keydown',e=>{
   if(!e.target.matches('.result')||!['ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();const dir=e.key==='ArrowUp'?-1:1;
   const next=dir===1?e.target.nextElementSibling:e.target.previousElementSibling;
   if(next?.matches('button.result'))next.focus();else if(dir===-1)search.focus()
  });
  $('clear-search').onclick=()=>{search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));search.focus()};
  document.addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]')||e.defaultPrevented)return;
   if(e.key==='Escape'){
    e.preventDefault();if(!drawer.hidden||!mode.hidden||!more.hidden)dismiss(true);
    else{closeDetail();search.blur()}
   }
   if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){
    e.preventDefault();search.focus();search.select();toggleResults()
   }
  });
  document.addEventListener('focusin',e=>{
   if(e.target.closest('dialog,.header,.atlas-menu,#sidebar'))return;
   if(!drawer.hidden||!mode.hidden||!more.hidden)dismiss()
  });
  document.addEventListener('pointerdown',e=>{
   if(e.target.closest('dialog,.header,.atlas-menu,#sidebar'))return;
   if(!drawer.hidden||!mode.hidden||!more.hidden)dismiss()
  },true);
  $('map-names').onchange=()=>{geography();remember()};
  map.on('zoomend moveend resize',geography);geography();
  $('pin-action').disabled=true;selection();
 }
 const labels=[['Mount Kalaga',-3480,7260],['Port Gellhorn',-6710,3430],['Ambrosia',-2600,3730],['Vice City',-850,90],['Key Lento',-2510,-5750]];
 function geography(){
  const area=document.querySelector('.map-area'),z=map.getZoom(),scale=area.querySelector('.atlas-scale');
  const span=90*32/2**z,step=10**Math.floor(Math.log10(span)),d=[5,2,1].find(x=>x*step<=span)*step;
  scale.style.width=(d*2**z/32)+'px';scale.textContent=d>=1000?d/1000+' km':d+' m';
  let layer=$('region-labels');
  if(!layer){
   layer=map.createPane('atlasNames');layer.id='region-labels';
   for(const [t] of labels)layer.append(make('span','atlas-name',t))
  }
  layer.hidden=!$('map-names').checked||z>3;
  const placed=[];
  labels.forEach(([,x,y],i)=>{
   const el=layer.children[i],pt=map.latLngToLayerPoint([(y-16384)/32,(x+16384)/32]);
   el.style.transform='translate('+pt.x+'px, '+pt.y+'px) translate(-50%,-50%)';
   el.hidden=placed.some(([p,w])=>Math.abs(pt.y-p.y)<23&&Math.abs(pt.x-p.x)<(el.textContent.length*8+w)/2+12);
   if(!el.hidden)placed.push([pt,el.textContent.length*8])
  })
 }
 return {mount,detail,fit,theme,restore,selection,summary,panel,reveal,dismiss,open,modes,manual,preset:choose,refreshSaved,
  preview,unfocus,tour:()=>previewRows,cluster,overlap:()=>clusterRows}
})();

