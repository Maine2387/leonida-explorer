'use strict';
window.LXLoot=(()=>{
 const {catalog,bySlug,refs,videos}=Estates,el=make,B=button,params=new URL(location.href).searchParams;
 const shown=new Set(),PICK='lx-34-pickups',valid=new Set(),modelCache=new Map(),tags=['All','Mansions','Banks','Hotels','Apartments','Shops','Businesses','High value','Vaults','Watches','Jewelry','Vehicles','Cards','Stashes','Street art'];
 let pinsOnMap=new Map(),picked=new Set(),mode='All',query='',remaining=false,modal,stage,cleanup=()=>{},listY=0,lastView=null,mapRows=[],activeGuide=null;
 const id=(o,it)=>o.slug+'/'+it.spot,done=o=>o.items.filter(it=>picked.has(id(o,it))).length;
 for(const o of catalog)for(const it of o.items)valid.add(id(o,it));
 try{const saved=JSON.parse(LXSlots.store.getItem(PICK));if(Array.isArray(saved))picked=new Set(saved.filter(k=>valid.has(k)))}catch{}
 const take=new Map();
 try{for(const [k,n] of JSON.parse(LXSlots.store.getItem('lx-35-take')||'[]'))if(valid.has(k)&&Number.isSafeInteger(n)&&n>=0&&n<=99999999)take.set(k,n)}catch{}
 const codeBook=new Map(),codeKey='lx-36-game-codes';
 try{
  const codes=JSON.parse(LXSlots.store.getItem(codeKey)||'[]');
  for(const [k,n] of codes){
   const entry=bySlug.get(k);
   if(entry?.codeTip&&typeof n==='string'&&n.length===(entry.digits||4)&&/^[0-9]+$/.test(n))codeBook.set(k,n);
  }
 }catch{}
 const typeLabel={Watches:'Watch',Vehicles:'Vehicle',Cards:'Card',Jewelry:'Jewelry'};
 function pickFor(o){
  if(typeLabel[mode]){const match=o.items.findIndex(v=>v.kind===typeLabel[mode]);if(match>=0)return match}
  if(query.trim()){
   const words=normalize(query).trim().split(/\s+/).filter(Boolean);
   const i=o.items.findIndex(v=>words.every(q=>normalize([v.name,v.room,v.tip,v.kind].join(' ')).includes(q)));
   if(i>=0)return i;
  }
  if(remaining&&picked.has(id(o,o.items[o.first]))){const i=o.items.findIndex(v=>!picked.has(id(o,v)));if(i>=0)return i}
  return o.first;
 }
 const subset=o=>typeLabel[mode]?o.items.filter(v=>v.kind===typeLabel[mode]):o.items;
 const checks=o=>subset(o).filter(v=>picked.has(id(o,v))).length;
 const targetPin=o=>{
  if(typeLabel[mode]||query.trim()){
   const p=byId.get(o.items[pickFor(o)].pin);
   if(p?.estate===o.slug&&chapterAllowed(p))return p;
  }
  return at(o);
 };
 function save(){window.LXTracker?.roomChanged();try{LXSlots.store.setItem(PICK,JSON.stringify([...picked]));return true}catch{return false}}
 function restore(data,replace=false){if(!Array.isArray(data))return;if(replace)picked.clear();for(const s of data)if(valid.has(s))picked.add(s);save();if(modal?.open&&lastView)lastView()}
 const url=k=>'/room-'+k+'.webp?v=5.9.0';
 function buttonIcon(label,txt,click,cls=''){
  const b=B(txt,click,cls);b.title=label;b.setAttribute('aria-label',label);return b;
 }
 const at=o=>byId.get(o.id);
 const video=v=>{const [k,t]=v;return 'https://www.youtube.com/watch?v='+videos[k][0]+(t?'&t='+t+'s':'')};
 const time=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 function getDlg(){
  cleanup();cleanup=()=>{};lastView=null;
  if(!modal||!modal.open){
   const d=el('dialog','est');modal=d;document.body.append(d);d.setAttribute('aria-labelledby','estateTitle');
   d.addEventListener('close',()=>{if(modal===d){cleanup();lastView=null;activeGuide=null;modal=null}d.remove()});
   d.addEventListener('cancel',e=>{if(d.classList.contains('in-studio')){e.preventDefault();d.querySelector('.st-back')?.click()}else if(activeGuide){e.preventDefault();home()}});
   d.addEventListener('click',e=>{if(e.target===d){const box=d.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close()}});
   d.showModal();
  }
  modal.replaceChildren();modal.scrollTop=0;return modal;
 }
 const close=()=>modal?.close();
 function bar(title,o){
  const r=el('div','eg-head'),left=el('div','eg-left');
  if(o)left.append(buttonIcon('All locations','‹',()=>home(),'eg-back'));
  const stack=el('div'),h=el('h2','',title);h.id='estateTitle';
  stack.append(el('small','eg-kicker',o?o.kind+'   /   '+o.area:'Leonida Explorer   /   Loot guide'),h);left.append(stack);
  r.append(left,buttonIcon('Close loot guide','×',close,'eg-close'));return r;
 }
 function match(o){if(LXSlots.guard&&!LXSlots.allowed(at(o)))return false;
  if(o.limited&&$('chapter-select').value!=='all'&&$('chapter-select').value!==String(o.chapter))return false;
  const p=at(o);
  if(hasDataset&&p&&!chapterAllowed(p))return false;
  if(o.group==='Stashes'&&o.slug==='jason'&&$('chapter-select').value==='1')return false;
  if(remaining&&checks(o)===subset(o).length)return false;
  if(mode==='High value'&&!(o.hi>=20))return false;
  if(mode!=='All'&&mode!=='High value'&&mode!==o.group&&!(mode==='Vaults'&&o.big)&&!o.items.some(v=>v.kind===typeLabel[mode]))return false;
  const s=normalize([o.title,o.kind,o.area,o.alias,o.value,o.locator,o.codeTip,o.chapter?'chapter '+o.chapter:'',o.slug,...o.items.flatMap(v=>[v.name,v.room,v.tip])].join(' '));
  return normalize(query).trim().split(/\s+/).every(w=>s.includes(w));
 }
 const groups=['marbelle','bayside201','starlet','carrier','dolphin','bank-17','blanc','vespucci','bank-3','kingpin','watsonhouse','bank-13','pearl','casanova','bank-19','palladia','crablab','node','catalan'];
 function rows(){
  const list=catalog.filter(match);
  if(mode==='High value')list.sort((a,b)=>b.hi-a.hi||(b.lo||0)-(a.lo||0));
  if(mode==='All')list.sort((a,b)=>((groups.indexOf(a.slug)+1)||99)-((groups.indexOf(b.slug)+1)||99));
  return list;
 }
 function mapOnly(list){
  const locs=list.map(targetPin).filter(p=>p&&chapterAllowed(p));
  if(!locs.length)return;
  pinsOnMap=new Map(locs.map(p=>[p.id,pickFor(bySlug.get(p.estate))]));mapRows=locs.map(p=>p.estate);if(LX3D.on)$('btn-3d').click();LXField.end();close();closeDetail();
  LXBrowse.preview('interiors',locs);
  map.fitBounds(L.latLngBounds(locs.map(p=>[p.lat,p.lng])),{paddingTopLeft:[38,76],paddingBottomRight:[38,90],maxZoom:6,animate:false});queueRender();
 }
 function streetList(){
  const pins=points.filter(p=>p.category==='ahol-street-art'&&chapterAllowed(p));
  const d=getDlg();activeGuide=null;
  const shell=el('section','eg-home lxv-wall'),head=bar('Street art'),controls=el('div','eg-control'),note=el('div','eg-indexnote'),links=el('div','lxv-artlinks');
  const out=el('div','eg-list'),results=el('div','lxv-artlist'),total=el('div','eg-results'),search=el('input','eg-search');
  search.type='search';search.setAttribute('aria-label','Find street art');search.placeholder='Search a district or object';
  let part='',leftOnly=false;
  const chips=el('div','eg-tabs'),pick=el('div','eg-tools'),back=B('‹ All guides',()=>home('All'));
  links.append(back,link('All 112 locations ↗',video(['art35',0])),link('How to scan · 0:42 ↗',video(['scan35',42])));
  const kind=p=>p.name.split(' - ').at(-1), groups=[...new Set(pins.map(kind))].sort();
  for(const term of ['',...groups]){let z=B(term||'All',()=>{part=term;paint()});z.dataset.term=term;chips.append(z)}
  const filtered=()=>pins.filter(p=>(!part||kind(p)===part)&&(!leftOnly||!found.has(p.id))&&normalize([p.name,p.area,p.near].join(' ')).includes(normalize(search.value).trim()));
  const todo=B('Undiscovered',()=>{leftOnly=!leftOnly;paint()});
  const mapButton=B('Show on map',()=>{
   const pts=filtered();if(!pts.length)return;
   close();closeDetail();LXField.end();if(LX3D.on)$('btn-3d').click();LXBrowse.preview('art35',pts);
   map.fitBounds(L.latLngBounds(pts.map(p=>[p.lat,p.lng])),{padding:[42,89],maxZoom:6,animate:false});queueRender()
  },'eg-mapbtn');
  const tools=el('div','eg-filters');tools.append(todo,mapButton);controls.append(total,tools);
  note.textContent='Outdoor scans use the map’s Discovered check. Select a pin for its coordinates and directions.';
  search.oninput=paint;pick.append(search,chips);out.append(results);shell.append(head,links,pick,controls,note,out);d.append(shell);
  function paint(){
   const group=filtered();total.textContent=group.length+' pins · '+group.filter(p=>found.has(p.id)).length+' found';mapButton.disabled=!group.length;
   todo.setAttribute('aria-pressed',String(leftOnly));for(let b of chips.children)b.setAttribute('aria-pressed',String(part===b.dataset.term));
   results.replaceChildren();out.scrollTop=0;
   for(const p of group){
    const b=B('',()=>{close();closeSidebar();LXField.end();if(LX3D.on)$('btn-3d').click();selectPoint(p,true)});
    b.append(el('small','eg-kicker',found.has(p.id)?'✓ Found':'Street art'),el('b','',kind(p)),el('span','',p.area||p.near||'Leonida'),el('small','',Math.round(p.x)+' / '+Math.round(p.y)));results.append(b)
   }
   if(!group.length)results.append(el('p','eg-empty',pins.length?'No pin matches these filters.':'Street art is unavailable in the active data feed or chapter.'));
  }
  paint();lastView=paint;d.querySelector('.eg-close').focus({preventScroll:true});
 }
 function home(category){
  if(category==='Street art'){streetList();return}if(category){mode=tags.includes(category)?category:'All';query='';listY=0;remaining=false}
  const d=getDlg();activeGuide=null;
  const shell=el('section','eg-home'),head=bar('Interior Explorer'),tools=el('div','eg-tools'),tabs=el('div','eg-tabs'),wrap=el('div','eg-list');
  const search=el('input','eg-search');search.type='search';search.setAttribute('aria-label','Find a property or item');search.placeholder='Search a property, room or item';search.value=query;
  const control=el('div','eg-control'),label=el('span','eg-results'),cards=el('div','eg-grid'),filters=el('div','eg-filters');
  const sum=[...take.values()].reduce((a,b)=>a+b,0);
  if(sum)head.querySelector('.eg-kicker').textContent='My take · $'+format(sum)+' across all locations';
  const todo=B('Unchecked',()=>{remaining=!remaining;paint(true)});
  const onMap=B('Show on map',()=>mapOnly(rows()),'eg-mapbtn');
  for(const k of tags){let b=B(k,()=>{if(k==='Street art'){streetList();return}mode=k;paint(true)});b.dataset.mode=k;tabs.append(b)}
  search.oninput=()=>{query=search.value;paint(true)};tools.append(tabs,search);filters.append(todo,onMap);control.append(label,filters);
  const tip=el('p','eg-indexnote');wrap.append(cards);shell.append(head,tools,control,tip,wrap);d.append(shell);
  function paint(reset=false){
   const list=rows();if(reset)listY=0;
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
   todo.setAttribute('aria-pressed',String(remaining));onMap.disabled=!list.some(o=>at(o));label.textContent=list.length+(list.length===1?' location':' locations')+' · '+list.reduce((n,o)=>n+checks(o),0)+' / '+list.reduce((n,o)=>n+subset(o).length,0)+' checked';
   tip.textContent=(mode==='High value'?'Reported upper estimates of $20K or more, highest first. Actual payouts vary. Bank ranges are before exchange.':mode==='Shops'?'Check the safe, other pickups and any code clues separately. Store estimates cover the entire visit.':mode==='Banks'||mode==='Vaults'?'Highest estimated branch take first. Values are marked bills before exchange.':mode==='Watches'?'Watches unlock styles. Select a watch to see its room and the nearest furniture.':mode==='Jewelry'?'Deposit boxes can contain jewelry. Values vary. The branch estimate covers marked bills.':mode==='Cards'?'Check the name and edition. The listed pawn price is for the selected card.':mode==='Vehicles'?'A vehicle can move between visits. Select a car for its reported parking spot.':'Select a location and choose Explore 3D to tour rooms, follow clues and track finds.')+($('chapter-select').value!=='all'?' Chapter filter on.':'');
   cards.replaceChildren();
   if(!list.length)cards.append(el('p','eg-empty','No matching locations. Try All, clear your search or review your chapter filter.'));
   for(const o of list){
    const c=B('',()=>{listY=wrap.scrollTop;show(o,pickFor(o))},'eg-card'),div=el('div','eg-thumb'),im=el('img');
    im.src=url(typeLabel[mode]?o.items[pickFor(o)].art:o.cover);im.loading=cards.childElementCount<6?'eager':'lazy';im.alt='';im.decoding='async';div.append(im);
    const num=checks(o),count=subset(o).length,a=el('div','eg-meta'),focus=typeLabel[mode]?o.items[pickFor(o)]:null;
    const isBank=!!o.big;
    a.append(el('small','eg-kicker',(focus?focus.kind:o.kind)+(o.chapter?'  /  CH '+o.chapter:'')),el('b','',focus&&!isBank?focus.name:o.title),el('span','eg-area',(focus&&!isBank?o.title+' · ':'')+o.area));
    const details=el('div','eg-floor');details.append(el('strong','',focus?focus.price:o.value),el('span',num===count?'is-done':'',num===count?'✓ Done':num+' / '+count));
    c.append(div,a,details);cards.append(c);
   }
   wrap.scrollTop=listY;
  }
  paint();lastView=()=>paint();d.querySelector('.eg-close').focus({preventScroll:true});
 }
 function share(o,it,btn,view){
  const u=new URL(location.origin+location.pathname);u.searchParams.set('loot',o.slug);u.searchParams.set('spot',it.spot);if(['room','compare','explore','walk','exterior'].includes(view))u.searchParams.set('view',view);
  const done=()=>{btn.textContent='Copied';setTimeout(()=>btn.textContent=btn.classList.contains('st-copy')?'':'Copy link',1900)};
  const fallback=()=>{let row=modal.querySelector('.eg-copy');if(!row){row=el('input','eg-copy');row.readOnly=true;row.setAttribute('aria-label','Link to this pickup');btn.parentElement.after(row)}row.value=u.href;row.focus();row.select()};
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(u.href).then(done,fallback);else fallback();
 }
 function show(o,idx=o.first,firstView='plan'){
  if((LXSlots.guard&&!LXSlots.allowed(at(o)))||(hasDataset&&!matchChapter(o))){const d=getDlg(),s=el('div','eg-blocked');s.append(bar('Chapter filter'),el('p','','The location is hidden by your current chapter or profile. Check your filters on the map.'),B('Browse visible locations',()=>home('All')));d.append(s);return}
  const d=getDlg();activeGuide=o;idx=idx>=0&&idx<o.items.length+(o.waypoints?.length||0)?idx:o.first;
  const s=el('section','eg-property'),head=bar(o.title,o),body=el('div','eg-body'),left=el('div','eg-main'),right=el('div','eg-side');
    // A waypoint can describe an approach or a second view of an existing pickup.
  const items=o.items.concat(o.waypoints||[]), steps=items.map((v,i)=>i);
  const actual=i=>items[i].aliasIndex??i;
  const here=()=>items[idx];
  const hasPlan=()=>here().level.model!==here().art||!!here().inspect;
  const modeBar=el('div','lxv-controls'),levels=el('div','lxv-levels'),switcher=el('div','lxv-switch');
  const overview=B('Floor plan',()=>view('plan')),room=B('Room',()=>view('room')),compare=B('Compare',()=>view('compare'));
  const prev=buttonIcon('Previous stop','‹',()=>step(-1),'lxv-prev'),next=buttonIcon('Next stop','›',()=>step(1),'lxv-next'),pager=el('span','lxv-page'),pagerWrap=el('div','lxv-pages');
  switcher.append(overview,room,compare);pagerWrap.append(prev,pager,next);
  modeBar.append(switcher,pagerWrap);
  for(const lv of o.levels){
    const tab=B(lv.name,()=>{const target=items.findIndex(v=>v.spot===lv.spots[0]);set(target,'plan')});
    tab.title=lv.name+' · '+lv.spots.map(z=>items.find(v=>v.spot===z).name).join(' / ');levels.append(tab);
  }
  let stageMode=firstView==='room'?'room':firstView==='compare'?'compare':'plan';
  function step(dir){
    const index=steps.indexOf(idx);
    set(steps[(index+steps.length+dir)%steps.length],stageMode);
  }
  function view(mode){set(idx,mode)}
  const split=el('div','lxv-split'),refsBox=el('aside','lxv-reference'),sourceLine=el('div','lxv-source'),coverImage=el('img','lxv-external'),refState=el('p','lxv-help'),fig=el('div','lxv-fig'),refTitle=el('b','lxv-ref-title'),fileBox=el('label','lxv-local','Choose screenshot'),input=el('input'),dropFile=B('Remove',()=>{releasePhoto();showRef()});
  input.type='file';input.accept='image/jpeg,image/png,image/webp,image/avif';input.setAttribute('aria-label','Compare a local gameplay screenshot');fileBox.append(input);
  const srcActions=el('div','lxv-ref-actions'),localActions=el('div','lxv-ref-actions');
  coverImage.alt='Reference';coverImage.referrerPolicy='no-referrer';coverImage.hidden=true;coverImage.decoding='async';
  fig.append(coverImage,refState);localActions.append(fileBox,dropFile);
  refsBox.append(refTitle,fig,sourceLine,srcActions,localActions,el('small','lxv-help','Your screenshot stays in this tab. It clears when you leave this property.'));
  let shot='',refKey='',loadId=0;
  function releasePhoto(){if(shot)URL.revokeObjectURL(shot);shot='';input.value='';refKey=''}
  input.onchange=()=>{
    const f=input.files[0];if(!f)return;
    if(!/^image\/(?:png|jpeg|webp|avif)$/i.test(f.type)||f.size>25*1024*1024){refState.hidden=false;refState.textContent='Choose a PNG, JPEG, WebP or AVIF under 25 MB.';return}
    releasePhoto();shot=URL.createObjectURL(f);showRef();
  };
  function showRef(){
   const v=here(),rr=v.ref||o.ref,seq=++loadId;
   const stageImage=(src,caption)=>{
    coverImage.hidden=true;refState.hidden=false;refState.textContent='Loading comparison…';
    coverImage.onload=()=>{if(seq===loadId){coverImage.hidden=false;refState.hidden=true}};
    coverImage.onerror=()=>{if(seq===loadId)refState.textContent=shot?'This screenshot could not be read. Choose another.':'Open the source in a new tab, or choose a screenshot from your game.'};
    coverImage.alt=caption;coverImage.src=src;
   };
   sourceLine.replaceChildren();srcActions.replaceChildren();dropFile.hidden=!shot;
   refTitle.textContent=shot?'Your screenshot':rr?rr.what:'Compare your game';
   coverImage.hidden=true;refState.hidden=false;
   refState.textContent=rr?'Open the published reference or load it here to compare the landmarks.':'Choose a screenshot from this room to compare it with the Blender view.';
   if(rr){
    sourceLine.append(link(rr.who+' · open reference ↗',rr.url));
    if(!shot)srcActions.append(B('Load reference',()=>{refKey=rr.url;stageImage(rr.url,rr.what)}));
   }else sourceLine.append(link('Open walkthrough ↗',video(v.video)));
   if(shot)stageImage(shot,'Your local gameplay screenshot');
   else if(rr&&rr.url===refKey)stageImage(rr.url,rr.what);
   else coverImage.removeAttribute('src');
  }
  const itemInfo=el('div','lxv-data'),estimate=el('strong'),finePrice=el('span');itemInfo.append(estimate,finePrice);
  const altVideo=el('a','lxv-alt');altVideo.target='_blank';altVideo.rel='noopener noreferrer';
  const pocket=el('details','lxv-log'),summary=el('summary'),logName=el('small'),amount=el('input'),moneyRow=el('form','lxv-row'),saveCash=el('button','','Save'),eraseCash=B('Clear',()=>{amount.value='';storeCash()});
  const subtotal=el('span'),valueNote=el('p','eg-foot'),cashState=el('small','lxv-live');
  cashState.setAttribute('role','status');summary.append(el('span','','My take'),subtotal);
  amount.type='number';amount.min='0';amount.max='99999999';amount.step='1';amount.inputMode='numeric';amount.placeholder='Amount';amount.setAttribute('aria-label','Amount in game dollars');saveCash.type='submit';
  moneyRow.append(el('b','','$'),amount,saveCash,eraseCash);
  valueNote.textContent='Enter each pickup once, after exchange or sale. Saved on this device. Checking a location does not add an estimate.';
  pocket.append(summary,logName,moneyRow,cashState,valueNote);moneyRow.onsubmit=e=>{e.preventDefault();storeCash()};
  function storeCash(){
   if(here().nav)return;
   let key=id(o,items[actual(idx)]),n=Number(amount.value);
   if(!amount.validity.valid||!Number.isSafeInteger(n)||n<0||n>99999999){cashState.textContent='Enter a whole amount from 0 to 99,999,999.';return}
   if(amount.value==='')take.delete(key);else take.set(key,n);
   try{LXSlots.store.setItem('lx-35-take',JSON.stringify([...take]));cashState.textContent=amount.value===''?'Amount cleared.':'Amount saved.'}
   catch{cashState.textContent='Changes will last for this visit.'}
   fillLog();
  }
  function fillLog(){
   const v=items[actual(idx)];
   subtotal.textContent='$'+format(o.items.reduce((n,z)=>n+(take.get(id(o,z))||0),0));
   const disabled=here().nav||v.kind==='Watch'||v.kind==='Reading';
   amount.disabled=saveCash.disabled=eraseCash.disabled=disabled;
   moneyRow.hidden=disabled;logName.textContent=disabled?'Select a cash pickup or a salable item.':v.name;
   amount.value=take.get(id(o,v))??'';
   for(const [i,node] of [...list.children].entries()){
    const t=o.items[i],p=take.get(id(o,t));node.lastChild.textContent=p!=null?'$'+format(p)+' saved':t.kind;
   }
  }
  function refreshControls(){
   const v=here(),photoMode=stageMode==='compare',onPlan=stageMode==='plan';
   
   const planHere=hasPlan();
   overview.hidden=!planHere;room.textContent=planHere?'Room':'Detail';
   for(const [b,sel] of [[overview,onPlan&&planHere],[room,!photoMode&&(!onPlan||!planHere)],[compare,photoMode]])b.setAttribute('aria-pressed',String(sel));
   split.classList.toggle('is-split',photoMode);refsBox.hidden=!photoMode;
   s.classList.toggle('comparing',photoMode);s.classList.toggle('planning',onPlan&&planHere);
   if(photoMode)showRef();
   levels.hidden=o.levels.length<=1;
   for(const [i,b] of [...levels.children].entries())b.setAttribute('aria-pressed',String(v.level===o.levels[i]));
   pagerWrap.hidden=steps.length===1;pager.textContent=v.nav?(v.icon==='?'?'Clue':'Route'):(actual(idx)+1)+' / '+o.items.length;
   pager.title=v.nav?v.name:v.aliasIndex!=null?'Alternate location for the same pickup':'Pickup number in the checklist';
   prev.title=items[steps[(steps.indexOf(idx)+steps.length-1)%steps.length]].name;next.title=items[steps[(steps.indexOf(idx)+1)%steps.length]].name;
   estimate.textContent=v.price||'Route only';finePrice.textContent=v.detail||'Use the stairs for the upstairs pickups.';
   altVideo.hidden=!v.alt;
   if(v.alt){altVideo.href=video(v.alt);altVideo.textContent=videos[v.alt[0]][1]+' · '+v.alt[2]+(v.alt[1]?' '+time(v.alt[1]):'')+' ↗'}
   cashState.textContent='';fillLog();
   if(!orbit)instruction.textContent=photoMode&&o.big?'Numbers on the model follow this checklist. The reference uses its own numbering.':onPlan?v.level.note:'Blender room study · approximate placement';
  }

  const intro=el('div','eg-intro'),top=el('div','eg-summary'),price=el('strong','eg-price',o.value),mark=el('small','eg-kicker',o.chapter?'Chapter '+o.chapter:o.group==='Mansions'?'Property':o.group==='Special'?'Collectible':o.group==='Shops'?'Visit estimate':'Cash find');
  top.append(price,mark);intro.append(top,el('p','eg-loc',o.locator),el('p','eg-note',o.note));
  const nav=el('div','eg-nav'),pin=B('Map pin',()=>go(false),'eg-mapbtn'),route=B('Directions',()=>go(true)),copy=B('Copy link',()=>share(o,here(),copy,stageMode));
  nav.append(pin,route,copy);
  if(['marbelle','bayside201','kingpin','pearl','blanc'].includes(o.slug)){
   const street=B('Street view',()=>{close();window.LXWalk.open(o.slug==='bayside201'?'bayside':o.slug)});
   street.style.flexBasis='100%';nav.style.flexWrap='wrap';nav.append(street);
  }
  intro.append(nav);
  function point(){let p=byId.get(here().pin);if(!p?.estate||!chapterAllowed(p))p=at(o);return p}
  function go(plan){
   const p=point();if(!p||!chapterAllowed(p))return;
   close();closeSidebar();if(plan){LXField.planner(p);return}
   LXField.end();if(LX3D.on)$('btn-3d').click();selectPoint(p,true)
  }
  const topRow=el('div','eg-list-title'),counts=el('span','eg-meter'),tools=el('div','eg-pick-tools'),select=el('select','eg-select');
  select.setAttribute('aria-label','Room and pickup');items.forEach((v,i)=>select.add(new Option((v.nav?'Route':v.aliasIndex!=null?'Alt.':i+1)+' · '+v.name,i)));select.onchange=()=>set(+select.value);
  const list=el('div','eg-pick-list');topRow.append(el('h3','','Pickup checklist'),counts);
  const cite=el('details','eg-cite');cite.append(el('summary','','Sources & accuracy'),el('p','','Based on community pins, guides and published video chapters. These Blender views illustrate the named objects. Room sizes, facing and connecting doors are estimates. Some locations share a model.'));
  for(const ref of o.refs){const [n,href]=refs[ref];cite.append(link(n+' ↗',href))}
  if(o.group==='Banks')cite.append(link('Map chapter · Clipd by Nato ↗',video(o.clips.find(v=>v[0]==='atlasBank'))));
  const fine=el('p','eg-foot','Checks track items in this guide. The map’s Discovered button tracks a visit separately.');
  const skip=B('Next unchecked',()=>{
    for(let d=1;d<=o.items.length;d++){
     const k=((here().nav?-1:actual(idx))+d)%o.items.length;
     if(!picked.has(id(o,o.items[k]))){set(k,'plan');body.scrollTop=0;left.scrollTop=0;return}
    }
  },'eg-skip');
  topRow.insertBefore(skip,counts);
  function notebook(){
   const digits=o.digits||4;
   const box=el('details','lxv-log lxv-code'),title=el('summary'),saved=el('span'),clue=el('p','lxv-hint',o.codeTip);
   const line=el('form','lxv-row'),field=el('input'),commit=el('button','','Save'),notice=el('small','lxv-live');
   const caption=o.codeTitle||'Safe code';
   title.append(el('span','',caption+' & clue'),saved);box.append(title,clue);
   const marker=items.findIndex(v=>v.spot===o.clue);
   if(marker>=0)box.append(B('Show clue on plan',()=>{set(marker,'plan');left.scrollTop=0;body.scrollTop=0},'lxv-jump'));
   field.type='text';field.inputMode='numeric';field.autocomplete='off';field.setAttribute('aria-label','Game code for '+o.title);field.placeholder=digits+' digits';
   const refresh=()=>{field.value=codeBook.get(o.slug)||'';saved.textContent=field.value||'View clue'};
   function update(clear){
    const value=field.value.trim();
    if(!clear&&(value.length!==digits||!/^[0-9]+$/.test(value))){notice.textContent='Enter exactly '+digits+' digits, including any leading zeros.';field.focus();return}
    if(clear)codeBook.delete(o.slug);else codeBook.set(o.slug,value);
    try{LXSlots.store.setItem(codeKey,JSON.stringify([...codeBook]));notice.textContent=clear?'Code cleared.':'Code saved for this location.'}
    catch{notice.textContent='Storage unavailable. This change lasts for this visit.'}
    refresh();
   }
   commit.type='submit';line.onsubmit=e=>{e.preventDefault();update(false)};notice.setAttribute('role','status');
   line.append(field,commit,B('Clear',()=>update(true)));box.append(line,notice,el('p','eg-foot','Game codes only. Saved in this browser. Update the number if your save changes.'));
   refresh();return box;
  }
  right.append(intro);if(o.codeTip)right.append(notebook());right.append(pocket,topRow,list,fine,cite);
  const viewport=el('div','eg-scene'),board=el('div','eg-board'),img=el('img','eg-pic'),dots=el('div','eg-dots');
  img.draggable=false;const warning=el('span','eg-fail');img.onerror=()=>{warning.textContent='Illustration unavailable. Try 3D or open the guide video.'};img.onload=()=>{warning.textContent=''};
  const blurb=el('div','eg-blurb'),level=el('b','eg-level'),status=el('span','eg-tag'),sub=el('div','eg-where'),name=el('h3','eg-name'),text=el('p','eg-tip'),credit=el('small','eg-credit');
  const widgets=el('div','eg-actions'),check=B('',markItem,'eg-check'),watch=el('a','eg-play');
  watch.target='_blank';watch.rel='noopener noreferrer';widgets.append(check,watch);sub.append(level,status);blurb.append(sub,name,text,itemInfo,widgets,credit,altVideo);
  const msg=el('p','eg-live');msg.setAttribute('role','status');
  const magnify=buttonIcon('Zoom in','+',()=>zoomBy(.6)),reduce=buttonIcon('Zoom out','−',()=>zoomBy(-.6)),reset=B('Reset',()=>{hold=1;cx=.5;cy=.5;orbit?.reset();position()});
  const launch=B('Explore 3D',()=>launchStudio('explore'),'st-launch');
  const spin=B('Rotate 3D',()=>toggle3D(),'eg-spin'),instruction=el('div','eg-instruction','Blender illustration · approximate layout');
  tools.append(launch,spin,reduce,magnify,reset);
  board.append(img,dots);viewport.append(board,warning,tools);split.append(viewport,refsBox);left.append(modeBar,levels,select,split,instruction,blurb,msg);body.append(left,right);s.append(head,body);d.append(s);
  let studio=null,orbit=null,stamp=0,hold=1,cx=.5,cy=.5,art='',drag=null;
  function imageDots(){
   dots.replaceChildren();
   for(const [i,it] of items.entries()){
    if(it.level!==here().level||!Object.hasOwn(StudyUV[art],it.aliasIndex!=null?'car':it.spot))continue;
    const dot=buttonIcon('Locate '+it.name,it.nav?(it.icon||'↑'):String(actual(i)+1),()=>{if(it.nav){if(idx===i){markItem()}else set(i,'plan');return}if(stageMode==='plan'&&hasPlan()){set(i,'room');return}set(i);if(hold<1.8)zoomBy(1.22);else focusTarget()},'eg-point');
    dot.setAttribute('aria-pressed',String(i===idx));dot.classList.toggle('tick',picked.has(id(o,items[actual(i)])));
    if(it.nav)dot.classList.add('lxv-waypoint');dot.dataset.spot=it.aliasIndex!=null?'car':it.spot;dots.append(dot);
   }
  }
  function project(fn){
   const w=board.clientWidth,h=board.clientHeight;
   for(const b of dots.children){
    const [x,y]=fn(b.dataset.spot);
    b.hidden=x<0||x>1||y<0||y>1;
    const top=Math.max(32,y*h),left=Math.min(w-15,Math.max(15,x*w));
    b.style.setProperty('--dy',(top-y*h)+'px');b.style.setProperty('--dx',(left-x*w)+'px');
    b.style.left=(x*w)+'px';b.style.top=(y*h)+'px';
   }
  }
  function position(){
   if(!art)return;
   reduce.disabled=hold<=1;magnify.disabled=hold>=3.4;
   if(orbit){orbit.render();return}
   const lim=.5/hold;
   cx=Math.max(lim,Math.min(1-lim,cx));cy=Math.max(lim,Math.min(1-lim,cy));
   img.style.transform='translate('+(50-100*cx*hold)+'%,'+(50-100*cy*hold)+'%) scale('+hold+')';
   board.classList.toggle('can-drag',hold>1);
   project(k=>{let uv=StudyUV[art][k];return [.5+(uv[0]-cx)*hold,.5+(uv[1]-cy)*hold]});
  }
  function focusTarget(){
   const key=items[actual(idx)].spot;if(orbit){reduce.disabled=hold<=1;magnify.disabled=hold>=3.4;orbit.focus(key,hold)}else{[cx,cy]=StudyUV[art][key];position()}
  }
  function zoomBy(amount){
   hold=Math.max(1,Math.min(3.4,hold+amount));reduce.disabled=hold<=1;magnify.disabled=hold>=3.4;
   focusTarget();
  }
  board.onpointerdown=e=>{
   if(e.target.closest('button')||(!orbit&&hold<=1))return;
   board.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
  };
  board.onpointermove=e=>{if(!drag)return;const [x,y]=drag;drag=[e.clientX,e.clientY];if(orbit){orbit.turn(e.clientX-x,e.clientY-y);return}
   cx+=(x-e.clientX)/(board.clientWidth*hold);cy+=(y-e.clientY)/(board.clientHeight*hold);position()};
  board.onpointerup=board.onpointercancel=board.onlostpointercapture=()=>drag=null;
  board.onkeydown=e=>{if(!orbit)return;const r={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[e.key];if(r){e.preventDefault();orbit.turn(...r)}};
  const ro=new ResizeObserver(position);ro.observe(board);
  const caption='Blender illustration · approximate layout';
  function stop(){
   ++stamp;orbit?.dispose();orbit=null;img.hidden=false;board.removeAttribute('tabindex');board.classList.remove('eg-drag');
   spin.textContent='Rotate 3D';spin.disabled=false;instruction.textContent=stageMode==='plan'?here().level.note:stageMode==='compare'&&o.big?'Marker numbers follow this checklist. The reference uses its own numbering.':caption;
  }
  async function toggle3D(){
   if(orbit){stop();position();return}
   const token=++stamp;spin.disabled=true;spin.textContent='Loading…';
   try{
    let model=modelCache.get(art);
    if(!model){model=fetch('/room-'+art+'.json?v=5.9.0').then(r=>{if(!r.ok)throw Error();return r.json()});modelCache.set(art,model)}
    const [spec]=await Promise.all([model,window.LX3D.libs()]);if(stamp!==token||!d.open)return;
    orbit=miniature(spec,board,project);img.hidden=true;board.classList.add('eg-drag');board.tabIndex=0;
    spin.textContent='Still view';instruction.textContent='Drag or use arrow keys to turn · illustrative 3D model';focusTarget();
   }catch(err){
    if(stamp!==token)return;modelCache.delete(art);stop();position();instruction.textContent='3D unavailable in this browser. The illustrated view still supports zoom.';
   }finally{if(stamp===token)spin.disabled=false}
  }
  function markItem(){
   if(here().nav){if(here().goIndex!=null)set(here().goIndex,'plan');else step(1);body.scrollTop=0;left.scrollTop=0;return}const it=items[actual(idx)],k=id(o,it);picked.has(k)?picked.delete(k):picked.add(k);
   msg.textContent=save()?(picked.has(k)?'Checked · '+done(o)+' of '+o.items.length:'Check removed'):'Storage unavailable. This check lasts for this visit.';
   if(window.LXConnect)window.LXConnect.schedule();record();if(selected?.estate===o.slug)renderDetail();
  }
  function record(){
   const it=items[actual(idx)],n=done(o);counts.textContent=n+' / '+o.items.length;counts.classList.toggle('is-done',n===o.items.length);
   const yes=picked.has(id(o,it));skip.hidden=o.items.length===1;skip.disabled=n===o.items.length;skip.textContent=skip.disabled?'All checked':'Next unchecked';check.textContent=here().nav?(here().goLabel||'Go upstairs'):yes?'✓ Checked · undo':'Mark checked';check.setAttribute('aria-pressed',String(yes));
   pin.disabled=route.disabled=!point();
   for(const [j,node] of [...list.children].entries()){
    const found=picked.has(id(o,o.items[j]));node.classList.toggle('checked',found);node.setAttribute('aria-pressed',String(actual(idx)===j));node.firstChild.textContent=found?'✓':String(j+1);select.options[j].text=(found?'✓ ':j+1+' · ')+o.items[j].name;
   }
   imageDots();position();studio?.refresh();
  }
  o.items.forEach((it,i)=>{const b=B('',()=>{
    set(i);
    if(matchMedia('(max-width: 780px)').matches){
     body.scrollTop=0;
     if(!select.classList.contains('single'))select.focus({preventScroll:true});
    }else left.scrollTop=0;
   },'eg-pick'),line=el('span');line.append(el('b','',it.name),el('small','',it.room));b.append(el('span','eg-index'),line,el('em','lxv-type'));list.append(b)});
  function set(i,which=stageMode){
   const switchMode=which!==stageMode;
   if(i!==idx||switchMode)left.scrollTop=0;idx=i;stageMode=which;select.value=String(i);select.classList.toggle('single',items.length===1);msg.textContent='';s.querySelector('.eg-copy')?.remove();
   const v=here();level.textContent=v.room;status.textContent=({'Room cue':'Room identified','Object cue':'Object identified'}[v.accuracy]||v.accuracy);name.textContent=v.name;text.textContent=v.tip;
   const [k,t,title]=v.video;watch.href=video(v.video);watch.textContent='▶  YouTube'+(t?'  '+time(t):'');credit.textContent=videos[k][1]+' · '+title;
   const used=stageMode==='room'?v.art:stageMode==='compare'?(v.ref?v.art:v.level.model):v.level.model;
   const other=art!==used,rotated=!!orbit||spin.disabled;
   if(other){stop();art=used;img.src=url(art);hold=1;cx=.5;cy=.5;}
   if(v.inspect){
    if(stageMode==='room'){hold=2.36;[cx,cy]=StudyUV[art][v.spot]}
    else if(switchMode||other||hold>1){hold=1;cx=cy=.5;orbit?.focus(v.spot,1)}
   }
   img.alt='Illustrated '+(stageMode==='room'?v.room:v.level.name)+' at '+o.title;refreshControls();record();if(hold>1)focusTarget();if(other&&rotated)toggle3D();
  }
  function launchStudio(mode){
   if(studio)return;
   stop();hold=1;cx=.5;cy=.5;
   s.hidden=true;d.classList.add('in-studio');d.setAttribute('aria-labelledby','st-title');
   const leave=(target='plan')=>{
    studio?.dispose();studio=null;s.hidden=false;d.classList.remove('in-studio');d.setAttribute('aria-labelledby','estateTitle');
    set(idx,target);left.scrollTop=body.scrollTop=0;launch.focus({preventScroll:true});
   };
   studio=LXStudio.open({d,o,items,mode,idx,leave,linkTo:video,
    has:i=>picked.has(id(o,items[actual(i)])),count:()=>done(o),
    choose:i=>{idx=i;set(i,'plan')},mark:()=>{markItem();return msg.textContent},
    copy:(btn,m)=>share(o,here(),btn,m),
    getModel:k=>{
      if(!modelCache.has(k))modelCache.set(k,fetch('/room-'+k+'.json?v=5.9.0').then(r=>{
       if(!r.ok)throw Error('Model unavailable');return r.json()
      }).catch(e=>{modelCache.delete(k);throw e}));
      return modelCache.get(k)
    }});
  }
  cleanup=()=>{studio?.dispose();studio=null;s.hidden=false;d.classList.remove('in-studio');d.setAttribute('aria-labelledby','estateTitle');ro.disconnect();stop();releasePhoto();loadId++};
  lastView=record;set(idx);
  if(hasDataset&&!at(o))msg.textContent='This map pin is absent from the current data feed. You can still use the room guide.';
  if(['walk','explore','exterior'].includes(firstView))launchStudio(firstView);else d.querySelector('.eg-close').focus({preventScroll:true});
 }
 function matchChapter(o){if(o.limited&&$('chapter-select').value!=='all'&&$('chapter-select').value!==String(o.chapter))return false;const p=at(o);return (!p||chapterAllowed(p))&&!(o.slug==='jason'&&$('chapter-select').value==='1')}
 function decorate(p){
  if(!p?.estate)return;
  const o=bySlug.get(p.estate),root=$('detail');root.querySelector('.note.empty')?.remove();
  const i=preset==='interiors'?(pinsOnMap.get(p.id)??p.pick):p.pick;
  const a=B('',()=>show(o,i),'eg-teaser'),im=el('img');im.alt='';im.src=url(o.items[i].art);
  const span=el('span');span.append(el('small','eg-kicker','3D loot guide  /  '+done(o)+' of '+o.items.length),el('b','',o.group==='Banks'&&i===o.first?o.value:o.items[i].name),el('small','',o.group==='Banks'&&i===o.first?'Estimated marked bills':o.items[i].room));
  a.append(im,span,el('span','eg-next','›'));(root.querySelector('.field-tools')||root.querySelector('.detail-area'))?.after(a);
 }
 const render=renderDetail;renderDetail=function(){render();decorate(selected)};
 $('estateOpen').onclick=()=>home('All');
 function start(){const k=params.get('loot'),o=bySlug.get(k);if(k==='art'||k==='street-art'){streetList();return}
  if(o){let n=o.items.concat(o.waypoints||[]).findIndex(v=>v.spot===params.get('spot'));show(o,n,params.get('view'))}
  else if(k==='high-value')home('High value');
  else if(k){home(tags.find(t=>t.toLowerCase()===k.toLowerCase())||'All')}
 }
 if(hasDataset)queueMicrotask(start);else{
   const direct=!LXSlots.guard&&bySlug.has(params.get('loot'))&&$('chapter-select').value==='all';
   if(direct)queueMicrotask(start);
   window.addEventListener('atlasdataready',()=>{if(!modal?.open&&!direct)start();else lastView?.()},{once:true});
  }
 return {show,home,onMap:p=>pinsOnMap.has(p.id),mapPick:p=>pinsOnMap.get(p.id),rank:k=>mapRows.indexOf(k),saved:()=>[...picked],amounts:()=>[...take],matches:matchChapter,restore};
 // Same object dimensions and anchors as the Blender render. Relight the models
 // in WebGL only on request. Normal browsing needs no GPU or remote player.
 function miniature(model,board,project){
  const T=window.THREE,canvas=el('canvas','eg-gl');canvas.setAttribute('aria-hidden','true');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
  const sc=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.1,130);
  cam.up.set(0,0,1);const hemi=new T.HemisphereLight(0xfff5dd,0xa0b3c0,1.64);hemi.position.set(0,0,1);sc.add(hemi);
  const sun=new T.DirectionalLight(0xffecd3,2.38);sun.position.set(-5,-6,9);sc.add(sun);
  const fill=new T.DirectionalLight(0xd1e8ff,1.3);fill.position.set(4,3,5);sc.add(fill);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;
  const edge=Math.max(7,model.scale*.63);Object.assign(sun.shadow.camera,{left:-edge,right:edge,top:edge,bottom:-edge,near:.1,far:40});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;sun.shadow.bias=-.00017;
  const mats=new Map(),grouped=new Map(),geos=new Set(),pool=[];
  function paint(c){
   if(!mats.has(c)){
    let type=c.length===7?c[0]:'',color='#'+c.slice(-6);
    const mat=new T.MeshStandardMaterial({color,roughness:type==='g'?.16:type==='m'?.29:.64,metalness:type==='m'?.29:.035});
    if(type==='l')mat.emissive.set(color);mats.set(c,mat);
   }
   return mats.get(c);
  }
  for(const rec of model.objs){
   const [t,c]=rec;
   if(t==='v'){
    const geom=new T.BufferGeometry(),p=[];for(const face of rec[3])for(let i=2;i<face.length;i++)for(const j of [face[0],face[i-1],face[i]])p.push(...rec[2][j]);
    geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.computeVertexNormals();geos.add(geom);paint(c).side=T.DoubleSide;pool.push(new T.Mesh(geom,paint(c)));continue;
   }
   const id=t+c;if(!grouped.has(id))grouped.set(id,[]);grouped.get(id).push(rec)
  }
  const shapes={b:new T.BoxGeometry(),s:new T.SphereGeometry(.5,16,12),c:new T.CylinderGeometry(.5,.5,1,28).rotateX(Math.PI/2),y:new T.CylinderGeometry(.31,.5,1,18).rotateX(Math.PI/2)};
  Object.values(shapes).forEach(g=>geos.add(g));
  for(const list of grouped.values()){
   const [t,c]=list[0],mesh=new T.InstancedMesh(shapes[t],paint(c),list.length);
   list.forEach((row,i)=>{const [t,c,x,y,z,w,d,h,rx,ry,rz]=row;
    let q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'ZYX'));
    mesh.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,d,h)))});
   pool.push(mesh)
  }
  for(const mesh of pool){mesh.castShadow=true;mesh.receiveShadow=true;sc.add(mesh)}
  let az=model.angle,alt=model.el,zoom=1,hot=null,cache='';
  const render=()=>{
   const width=board.clientWidth,height=board.clientHeight;if(!height||!width)return;
   if(cache!==width+','+height){renderer.setSize(width,height,false);cache=width+','+height}
   let r=az*Math.PI/180,e=alt*Math.PI/180,sz=model.scale/zoom;
   const dir=new T.Vector3(Math.sin(r)*Math.cos(e),-Math.cos(r)*Math.cos(e),Math.sin(e));
   let ctr=new T.Vector3(...model.center);
   if(hot)ctr.lerp(new T.Vector3(...model.hot[hot]),Math.min(.96,1.5*(zoom-1)/zoom));
   cam.position.copy(ctr).addScaledVector(dir,33);cam.lookAt(ctr);
   cam.left=-sz/2;cam.right=sz/2;cam.top=sz*height/width/2;cam.bottom=-cam.top;cam.updateProjectionMatrix();
   renderer.render(sc,cam);
   project(k=>{const p=new T.Vector3(...model.hot[k]).project(cam);return [(p.x+1)*.5,(1-p.y)*.5]});
  };
  board.insertBefore(canvas,board.querySelector('.eg-dots'));render();
  return {render,turn(x,y){az=Math.min(84,Math.max(-69,az+x*.34));alt=Math.max(14,Math.min(88,alt+y*.32));render()},
   reset(){az=model.angle;alt=model.el;zoom=1;hot=null;render()},
   focus(k,v){hot=k;zoom=v;render()},
   dispose(){canvas.remove();for(const g of geos)g.dispose();for(const a of mats.values())a.dispose();for(const o of pool)o.dispose?.();sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss?.()}
  };
 }
})();
