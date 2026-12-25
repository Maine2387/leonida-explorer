'use strict';
// Collection progress uses the same map discoveries as the Found tab. A room
// checklist and a discovery are different actions, even at the same building.
window.LXTracker=(()=>{
 const C=LXCollections,E=make,B=button,root=document.querySelector('.map-area'),storeKey='lx-39-collection-routes';
 const url=new URL(location.href).searchParams;
 const H=LXHundred,tabs={hundred:'100%',overview:'Pins',list:'Checklist',missables:'Missables',route:'Route'};
 const N=n=>Number(n).toLocaleString('en-US'),km=m=>m>=1000?(m/1000).toFixed(1)+' km':Math.round(m)+' m';
 const duration=m=>m>=60?Math.floor(m/60)+'h '+m%60+'m':m+' min';
 const badge=(str,cl='')=>E('span','ct-pill '+cl,str),note=s=>E('p','ct-note',s),kicker=t=>E('small','ct-kicker',t);
 const wrap=(cls,...kids)=>{const el=E('div',cls);el.append(...kids.filter(Boolean));return el};
 const simple=(tag,txt)=>E(tag,'',txt),title=s=>simple('h3',s),big=s=>simple('strong',s);
 const action=(txt,fn,cls,label)=>{const b=B(txt,fn,'ct-button '+(cls||''));if(label){b.title=label;b.setAttribute('aria-label',label)}return b};
 const ctrl=(label,choices,value,change,cls='')=>{
  const select=E('select',cls);select.setAttribute('aria-label',label);
  for(const [id,name] of choices)select.add(new Option(name,id));
  if([...select.options].some(o=>o.value===String(value)))select.value=String(value);
  select.onchange=()=>change(select.value);return select;
 };
 const input=(label,hint)=>{const t=E('input','ct-search');t.type='search';t.placeholder=hint;t.setAttribute('aria-label',label);return t};
 const empty=(name,body)=>wrap('ct-empty',big(name),note(body));
 const filterInit=()=>({set:'',area:'',status:'remaining',word:'',risk:'',evidence:'',sort:'near'});
 let plan=C.plans(),filter=filterInit(),take=50,limit=8,tab='hundred',rows=[],pool=[],index=new Map(),ready=false;
 let modal,stage,main,toolbar,nav,notice,active=null,layer,hud,worker,job=0,routeKey='',paths=[],tracing=false,routeError=false,changedTimer,undo;
 let categoriesPage=0,areasPage=0,catWord='',areaWord='',sort='remaining';
 try{plan=C.plans(JSON.parse(LXSlots.store.getItem(storeKey)))}catch{}
 function flash(s){if(!modal?.open){toast(s);return}notice.textContent=s;notice.hidden=false;clearTimeout(flash.timer);flash.timer=setTimeout(()=>{if(notice)notice.hidden=true},3400)}
 function persist(){window.LXConnect?.schedule();try{LXSlots.store.setItem(storeKey,JSON.stringify(plan));return true}catch{flash('Storage unavailable. Export a backup before leaving.');return false}}
 function restore(data){if(!data||!Array.isArray(data.ids))return;plan=C.plans(data);restoreDraft=null;draft='';persist();changed()}
 function allowedRows(){return rows.filter(chapterAllowed)}
 function center(){return LXCompanion.center()||{x:0,y:0}}
 function current(){return plan.ids.map(id=>index.get(id)).filter(p=>p&&chapterAllowed(p)&&!found.has(p.id))}
 function listOf(scope=pool,search=filter){
  const a=center(),q=normalize(search.word||'').trim().split(/\s+/).filter(Boolean);
  const out=scope.filter(p=>(!search.set||p.category===search.set)&&(!search.area||C.area(p)===search.area)
   &&(!search.evidence||search.evidence===(!p.chapterInfo?'unknown':p.chapterInfo.series?'series':'place'))
   &&(!search.risk||C.risk(p)?.id===search.risk)
   &&(search.status==='all'||(search.status==='found')===found.has(p.id))
   &&(!q.length||q.every(t=>normalize([p.name,p.categoryName,C.area(p),p.id].join(' ')).includes(t))));
  out.sort(search.sort==='name'?(a,b)=>a.name.localeCompare(b.name):
   search.sort==='risk'?(a,b)=>(C.risk(a)?.chapter||9)-(C.risk(b)?.chapter||9)||a.name.localeCompare(b.name):
   (b,c)=>C.dist(b,a)-C.dist(c,a));
  return out;
 }
 function open(page='hundred'){
  if(active)end();
  if(!modal){
   modal=E('dialog','ct');modal.setAttribute('aria-label','Progress tracker');
   const closeButton=action('×',close,'ct-close','Close tracker');
   stage=wrap('ct-frame');
   const heading=wrap('ct-heading',wrap('ct-brand',kicker('LEONIDA  /  7.0'),simple('h2','Progress & trips')),closeButton);
   nav=wrap('ct-nav');toolbar=wrap('ct-bar');main=E('section','ct-main');
   notice=E('div','ct-flash');notice.hidden=true;notice.setAttribute('role','status');
   stage.append(heading,nav,toolbar,main,notice);modal.append(stage);document.body.append(modal);
   modal.oncancel=e=>{e.preventDefault();close()};modal.onclick=e=>{if(e.target===modal)close()};
  }
  if(!modal.open)modal.showModal();
  tab=Object.hasOwn(tabs,page)?page:'hundred';paint();
 }
 function close(){if(modal?.open)modal.close();if(!active)cancelTrace()}
 function go(page){tab=page;take=50;paint()}
 function selectGroup(key,value){filter={...filterInit(),[key]:value};if(!modal?.open)open('list');else go('list')}
 function drawNav(){
  nav.replaceChildren();
  for(const [key,text] of Object.entries(tabs)){
   const b=action(key==='route'?text+' ('+plan.ids.length+')':text,()=>go(key),'ct-tab');b.dataset.page=key;
   if(key===tab)b.setAttribute('aria-current','page');nav.append(b);
  }
 }
 function chapterBar(){
  toolbar.replaceChildren();
  const target=$('chapter-select'),mode=target.value;
  const chapter=ctrl('Story chapter in tracker',[['all',LXSlots.guard?'All allowed chapters':'All chapters'],...[1,2,3,4,5].slice(0,LXSlots.guard||5).map(i=>[i,'Chapter '+i]),...(LXSlots.guard?[]:[['6','Post-story']]),['unknown','Untagged']],mode,value=>{
   target.value=value;target.dispatchEvent(new Event('change'));filter=filterInit();categoriesPage=areasPage=0;paint();
  });
  toolbar.append(chapter);
  if(!['all','unknown'].includes(mode)){
   const scope=$('chapter-scope'),unk=$('include-unknown');
   toolbar.append(ctrl('Chapter availability',[['through','Through this chapter'],['exact','This chapter only']],scope.value,v=>{
    scope.value=v;scope.dispatchEvent(new Event('change'));filter=filterInit();paint();
   }));
   const label=E('label','ct-tick'),c=E('input');c.type='checkbox';c.checked=unk.checked;
   c.onchange=()=>{unk.checked=c.checked;unk.dispatchEvent(new Event('change'));filter=filterInit();paint()};
   label.append(c,document.createTextNode('Include untagged'));toolbar.append(label);
  }
  const f=LXCompanion.profile().filter;
  toolbar.append(E('span','ct-meta',N(pool.length)+' in scope'+(f?' · Profile on':'')+(LXSlots.guard?' · Protected through Ch. '+LXSlots.guard:' · Shared chapter filter')));
 }
 function paint(keep=false){
  if(!modal?.open)return;
  const y=keep?main.scrollTop:0,focused=document.activeElement?.dataset?.focusId;
  drawNav();main.replaceChildren();toolbar.replaceChildren();toolbar.hidden=tab==='hundred';
  if(tab==='hundred'){
   hundred();main.scrollTop=y;
   if(focused)Array.from(main.querySelectorAll('[data-focus-id]')).find(el=>el.dataset.focusId===focused)?.focus({preventScroll:true});
   return;
  }
  if(!ready){
   main.append(empty('Loading the collection list','Waiting for the live atlas. If the feed is unavailable, close this window and use Retry on the map.'));return;
  }
  pool=allowedRows();chapterBar();
  if(tab==='overview')overview();else if(tab==='list')checklist();else if(tab==='missables')missables();else routes();
  main.scrollTop=y;
  if(focused)Array.from(main.querySelectorAll('[data-focus-id]')).find(el=>el.dataset.focusId===focused)?.focus({preventScroll:true});
 }
 function ring(s){
  const pct=C.pct(s.done,s.total),box=wrap('ct-ring',wrap('',big(s.total?pct+'%':'–'),simple('span','Found')));
  box.style.setProperty('--pct',pct+'%');box.setAttribute('aria-label',pct+' percent found');return box;
 }
 function chart(data){
  const canvas=E('canvas','ct-chart');canvas.width=400;canvas.height=330;canvas.setAttribute('aria-label','Distribution of collectible pins in this chapter filter');
  const c=canvas.getContext('2d');if(!c)return canvas;
  const origin=[-10300,10200],scale=.015;
  c.fillStyle='#7eddd212';
  for(let i=0;i<400;i+=24){c.fillRect(i,0,1,330);c.fillRect(0,i,400,1)}
  for(const p of data){
   const x=86+(p.x-origin[0])*scale,y=13+(origin[1]-p.y)*scale;
   c.fillStyle=found.has(p.id)?'#e6fff3':C.risk(p)?'#ffb27e':'#64d4c5a3';
   c.beginPath();c.arc(x,y,found.has(p.id)?3.6:1.9,0,Math.PI*2);c.fill();
  }
  return canvas;
 }
 function bar(a){
  const p=C.pct(a.done,a.total),b=E('div','ct-meter'),v=E('i');v.style.width=p+'%';b.append(v);return b;
 }
 function overview(){
  const s=C.stats(pool,found),r=current(),total=C.stats(rows,found),collected=total.done;
  const hero=wrap('ct-hero',chart(pool),ring(s),wrap('ct-summary',kicker('Collectible pins'),
   simple('h3',N(s.left)+' remaining'),E('div','ct-count',N(s.done)+' of '+N(s.total)+' found'),
   wrap('ct-actions',action('Show remaining',()=>showMap('remaining',pool),'ct-primary','Show remaining on map'),
     action('Plan route',()=>go('route'),'ct-ghost'))));
  hero.querySelector('.ct-primary').disabled=!s.left;
  const alerts=wrap('ct-card ct-deadlines',wrap('ct-line',kicker('Time-sensitive'),badge(N(s.urgent)+' left','ct-gold')));
  for(const w of C.windows){
   const a=s.alerts.get(w.id);if(!a)continue;
   const b=action('',()=>selectGroup('risk',w.id),'ct-alert-line');
   b.append(simple('span','Ch. '+w.chapter),big(w.title),simple('span',a.done+' / '+a.total));alerts.append(b);
  }
  if(!s.alerts.size)alerts.append(note('No documented deadlines in this view. Untagged pins may have additional conditions.'));
  alerts.append(action('Review missables',()=>go('missables'),'ct-link'));
  const stat=(label,n,detail,fn)=>{const b=action('',fn,'ct-mini');b.append(kicker(label),big(n),simple('span',detail));return b};
  const small=wrap('ct-stats',stat('All chapters',N(collected)+' / '+N(total.total),'Collectible pins found',()=>{filter={...filterInit(),status:'found'};if($('chapter-select').value!=='all'){$('chapter-select').value='all';$('chapter-select').dispatchEvent(new Event('change'))}go('list')}),
   stat('Sets complete',s.sets.filter(v=>!v.left).length+' / '+s.sets.length,'In this chapter filter',()=>jumpRank('set')),
   stat('Areas complete',s.areas.filter(v=>!v.left).length+' / '+s.areas.length,'In this chapter filter',()=>jumpRank('area')),
   stat('Route',r.length+' active',plan.ids.length?'Edit your saved stops':'Create a custom trip',()=>go('route')));
  main.append(wrap('ct-top',hero,alerts),small);
  const types=wrap('ct-ranks'),sorter=ctrl('Sort progress',[['remaining','Most remaining'],['progress','Closest to done'],['name','Name A to Z']],sort,v=>{sort=v;categoriesPage=areasPage=0;paint(true)});
  main.append(wrap('ct-line ct-break',title('Progress breakdown'),sorter));
  for(const key of ['set','area']){
   const isSet=key==='set',a=isSet?s.sets:s.areas,body=wrap('ct-rank-list'),box=wrap('ct-card ct-rank'),heading=title(isSet?'Collections':'Neighborhoods');
   const search=input('Find '+(isSet?'a collection':'a neighborhood'),isSet?'Find a set':'Find an area');
   search.value=isSet?catWord:areaWord;box.dataset.rank=key;
   const draw=()=>{
    const query=normalize(search.value).trim(),setPage=v=>{if(isSet)categoriesPage=v;else areasPage=v};
    const list=a.filter(t=>normalize(t.title).includes(query));
    list.sort((a,b)=>Number(a.key==='Unassigned area')-Number(b.key==='Unassigned area')||(sort==='remaining'?b.left-a.left:sort==='progress'?Number(!a.left)-Number(!b.left)||b.done/b.total-a.done/a.total:0)||a.title.localeCompare(b.title));
    const n=Math.max(1,Math.ceil(list.length/6)),page=Math.min(n-1,isSet?categoriesPage:areasPage);
    body.replaceChildren();
    if(!list.length)body.append(note('No matches. Check the search or chapter filter.'));
    for(const t of list.slice(page*6,page*6+6)){
     const b=action('',()=>{filter={...filterInit(),[key]:t.key,status:t.left?'remaining':'found'};go('list')},'ct-rankrow');
     b.append(wrap('ct-line',big(t.title),simple('span',N(t.done)+' / '+N(t.total)),simple('b',C.pct(t.done,t.total)+'%')),bar(t));body.append(b);
    }
    const prev=action('Previous',()=>{setPage(page-1);draw()},'ct-link'),next=action('Next',()=>{setPage(page+1);draw()},'ct-link');
    prev.disabled=page===0;next.disabled=page>=n-1;
    if(n>1)body.append(wrap('ct-paging',prev,simple('span',(page+1)+' of '+n),next));
   };
   search.oninput=()=>{if(isSet){catWord=search.value;categoriesPage=0}else{areaWord=search.value;areasPage=0}draw()};
   box.append(wrap('ct-line',heading,badge(N(a.length))),search,body);types.append(box);draw();
  }
  main.append(types,note('Each discovery counts one map location. Duplicate copies can share a title. Room checks and official game completion are separate. Neighborhoods use community labels, with county or unassigned groups where detail is missing. '+N(total.tagged)+' pins have a chapter or series tag.'));
 }
 // 100% tracker: the game's checklist, line by line.
 let goalView='all',goalTip='';
 const goalRows=()=>H.status({points:hasDataset?points.filter(LXSlots.allowed):[],found,counts:window.LXHub?.counts(),logged:window.LXHub?.logged()});
 const goal=()=>H.summary(goalRows());
 const amount=(l,n)=>(l.money?'$':'')+N(n);
 // Robbery lines list places you have not robbed. Every other line lists pins you have not found.
 const robLeft=l=>points.filter(p=>index.has(p.id)&&chapterAllowed(p)&&!LXSpots.isMissing(p)&&!found.has(p.id+'~'+l.mark)&&!(l.pins&&found.has(p.id))&&H.robbery(p).some(r=>r.line.id===l.id));
 const pinsFor=(l,cats)=>points.filter(p=>cats?.includes(p.category)&&index.has(p.id)&&chapterAllowed(p)&&!found.has(p.id));
 function setGoal(l,n){
  const v=Math.max(0,Math.min(H.max(l),Math.round(n)||0));
  if(v<l.auto)flash(N(l.auto)+' come from pins you marked. Unmark a pin to go lower.');
  window.LXHub?.setCount(l.id,v>l.auto?v:0);paint(true);
 }
 function nearbyRun(rows){
  const cats=rows.filter(l=>!l.done).flatMap(l=>l.pins||[]),list=C.nearest(pinsFor(null,cats),center(),Math.min(8,C.lim-plan.ids.length));
  if(!list.length){flash(plan.ids.length>=C.lim?'Your route is full. Clear a stop first.':'No matching pins left in this chapter filter.');return}
  const n=addStops(list);go('route');flash(n?n+' nearby stops added to your route.':'Those stops are already on your route.');
 }
 function goalRow(l){
  const el=wrap('ct-goal'+(l.done?' ct-goal-done':'')),left=l.mark?robLeft(l):pinsFor(l,l.pins||l.near),open=goalTip===l.id,late=LXSlots.guard&&l.ch>LXSlots.guard;
  el.dataset.line=l.id;
  const check=action('',()=>setGoal(l,l.done?0:l.need),'ct-check',l.done?'Clear '+l.name:'Mark '+l.name+' complete');
  check.setAttribute('aria-pressed',String(l.done));check.dataset.focusId='goal-'+l.id;
  const name=action('',()=>{goalTip=open?'':l.id;paint(true)},'ct-place',l.name+', show tip');name.setAttribute('aria-expanded',String(open));name.dataset.focusId='tip-'+l.id;
  const need=l.id==='story'?(window.LXHub?N(LXHub.logged().done)+' of '+N(LXHub.logged().total)+' missions logged':''):amount(l,l.need)+' needed'+(l.total>l.need?' · '+N(l.total)+' in the game':'');
  name.append(big(l.name),simple('small',need));
  const mid=wrap('ct-goal-mid',name,wrap('ct-goal-bar',bar({done:Math.round(l.pct*1000),total:1000}),simple('span',l.done?'Done':l.id==='story'?'To do':amount(l,l.left)+' left')));
  el.append(check,mid);
  const tools=wrap('ct-goal-tools');
  if(l.id!=='story'){
   const minus=action('−',()=>setGoal(l,l.value-l.step),'ct-move','Lower '+l.name),plus=action('+',()=>setGoal(l,l.value+l.step),'ct-move','Raise '+l.name);
   minus.disabled=!l.value;plus.disabled=l.value>=H.max(l);minus.dataset.focusId='minus-'+l.id;plus.dataset.focusId='plus-'+l.id;
   const box=E('input','ct-goal-count');box.type='text';box.inputMode='numeric';box.autocomplete='off';box.value=amount(l,l.value);box.setAttribute('aria-label',l.name+' count');box.dataset.focusId='count-'+l.id;
   box.onfocus=()=>{box.value=l.value||'';box.select()};box.onblur=()=>{const v=Number(box.value.replace(/[^0-9]/g,''));if(v!==l.value)setTimeout(()=>setGoal(l,v),0);else box.value=amount(l,l.value)};
   box.onkeydown=e=>{if(e.key==='Enter')box.blur()};
   tools.append(minus,box,plus);
  }else tools.append(action('Missions',()=>{close();LXHub.open('story')},'ct-quiet','Open the story checklist'));
  if(l.pins||l.near||l.mark){
   const b=action('Map',()=>showMap('remaining',left,null,l.mark),'ct-quiet ct-goal-map',(l.pins?'Show what is left of ':'Show places for ')+l.name+' on the map');b.disabled=!left.length;tools.append(b);
  }
  el.append(tools);
  if(open){
   const src=l.mark?(l.auto?N(l.auto)+' counted from places you marked. ':'')+'Tick a place here, or open its pin and choose '+(l.mark==='vault'?'Vault emptied':'Mark robbed')+'.'+(left.length+l.auto>l.total?' The map has more places than the '+N(l.total)+' the game counts, so a few may not add to your total.':''):l.pins?(l.auto?N(l.auto)+' counted from pins you marked. ':'Pins you mark found count here. ')+(l.typed>l.auto?'You entered '+amount(l,l.typed)+'.':''):l.id==='story'?'Log missions in the story checklist, or tick this line yourself.':'The map has no one-to-one pins for this line, so copy the number from the game.';
   el.append(wrap('ct-goal-tip',note(late?'This tip mentions Chapter '+l.ch+'. It is hidden while spoiler protection is on.':l.tip),note(src),l.mark&&!late?robList(l,left):null));
  }
  return el;
 }
 let robShown=8,robLine='';
 // The closest places first, each with a tick, so a session can be logged in one go.
 function robList(l,left){
  if(robLine!==l.id){robLine=l.id;robShown=8}
  const c=center(),far=p=>Math.hypot(p.x-c.x,p.y-c.y),list=left.slice().sort((a,b)=>far(a)-far(b)),box=wrap('ct-rob');
  if(!list.length)return note('Nothing left to rob in this chapter filter.');
  for(const p of list.slice(0,robShown)){
   const tick=action('',()=>{LXSpots.toggle(p,l.mark);paint(true)},'ct-check',(l.mark==='vault'?'Vault emptied: ':'Robbed: ')+p.name),go=action('',()=>{close();fly(p)},'ct-place','Show '+p.name+' on the map');
   tick.dataset.focusId='rob-'+p.id;go.append(big(p.name),simple('small',p.areaName));box.append(wrap('ct-rob-row',tick,go));
  }
  if(list.length>robShown)box.append(action('Show '+Math.min(12,list.length-robShown)+' more',()=>{robShown+=12;paint(true)},'ct-link'));
  return box;
 }
 function hundred(){
  const rows=goalRows(),s=H.summary(rows),near=H.closest(rows,4);
  const ringBox=wrap('ct-ring',wrap('',big(s.pct+'%'),simple('span','Overall')));ringBox.style.setProperty('--pct',s.pct+'%');ringBox.setAttribute('aria-label','About '+s.pct+' percent overall');
  const hero=wrap('ct-hero',ringBox,wrap('ct-summary',kicker('100% completion'),simple('h3',s.done+' of '+s.total+' lines done'),
   E('div','ct-count',s.done===s.total?'Every line is complete.':'Same 35 lines as Progress, Stats, 100% Completion in the game.'),
   wrap('ct-actions',action('Plan a nearby run',()=>nearbyRun(rows),'ct-primary','Add the closest remaining stops to your route'),
    action('Show what’s left',()=>{const list=pinsFor(null,rows.filter(l=>!l.done).flatMap(l=>l.pins||[]));if(list.length)showMap('remaining',list);else flash('No matching pins left in this chapter filter.')},'ct-ghost','Show remaining pins on the map'))));
  for(const b of hero.querySelectorAll('button'))b.disabled=!hasDataset;
  const next=wrap('ct-card ct-deadlines ct-next',wrap('ct-line',kicker('Closest to done')));
  for(const l of near){const b=action('',()=>{goalView='all';paint();const t=main.querySelector('[data-line="'+l.id+'"]');t?.scrollIntoView({block:'center'});t?.querySelector('.ct-place')?.focus({preventScroll:true})},'ct-alert-line');b.append(big(l.name),simple('span',amount(l,l.left)+' left'));next.append(b)}
  if(!near.length)next.append(note(s.done===s.total?'Nothing left. Enjoy the trophy.':'Mark pins on the map or enter your numbers below, and your closest lines show up here.'));
  main.append(wrap('ct-top',hero,next));
  if(!hasDataset)main.append(note('Map pins are still loading. Numbers from pins appear when they arrive.'));
  if(LXSlots.guard)main.append(note('Spoiler protection is on. Pins past Chapter '+LXSlots.guard+' are not counted.'));
  const views=wrap('ct-goal-views');
  for(const [k,t] of [['all','All '+s.total],['left','To do '+(s.total-s.done)],['done','Done '+s.done]]){const b=action(t,()=>{goalView=k;paint(true)},goalView===k?'ct-chosen':'ct-quiet');b.setAttribute('aria-pressed',String(goalView===k));b.dataset.focusId='view-'+k;views.append(b)}
  main.append(wrap('ct-line ct-break',title('Checklist'),views));
  for(const [k,name] of H.groups){
   const all=rows.filter(l=>l.group===k),list=all.filter(l=>goalView==='all'||(goalView==='done')===l.done);if(!list.length)continue;
   main.append(wrap('ct-card ct-goals',wrap('ct-line',title(name),badge(all.filter(l=>l.done).length+' / '+all.length)),...list.map(goalRow)));
  }
  if(goalView!=='all'&&!rows.some(l=>(goalView==='done')===l.done))main.append(empty(goalView==='done'?'No finished lines yet':'All lines done',goalView==='done'?'Tick a line or raise its number to finish it.':'You have everything the checklist asks for.'));
  const links=wrap('ct-goal-refs',simple('span','Targets from'));for(const [t,u] of H.refs)links.append(link(t,u));
  main.append(note('The overall figure averages the 35 lines. Rockstar has not published how the game weighs them. This page cannot read your save file. Your numbers go into backups, and into private sync when extra progress is turned on.'),links);
 }
 function jumpRank(k){main.querySelector('[data-rank="'+k+'"] input')?.focus()}
 function mark(p){
  const yes=found.has(p.id);if(yes)found.delete(p.id);else found.add(p.id);
  undo={p,yes};saveProgress();updateProgress();if(selected?.id===p.id)renderDetail();queueRender();
 }
 function undoMark(){
  if(!undo)return;const {p,yes}=undo;undo=null;if(yes)found.add(p.id);else found.delete(p.id);
  saveProgress();updateProgress();if(selected?.id===p.id)renderDetail();queueRender();
 }
 function toggleRoute(p){
  const at=plan.ids.indexOf(p.id);if(at<0){
   if(plan.ids.length>=C.lim){flash('Route full. Remove a stop or create a new route.');return}
   plan.ids.push(p.id);
  }else plan.ids.splice(at,1);
  persist();if(modal?.open)paint(true);else if(active)refreshMap();
  if(selected?.id===p.id)renderDetail();
 }
 function row(p){
  const yes=found.has(p.id),inRoute=plan.ids.includes(p.id);
  const check=action('',()=>mark(p),'ct-check',yes?'Undo discovery of '+p.name:'Mark '+p.name+' found');
  check.setAttribute('aria-pressed',String(yes));check.dataset.focusId='mark-'+p.id;
  const b=action('',()=>showMap('remaining',tab==='missables'?pool.filter(t=>C.risk(t)):listOf(pool,{...filter,status:'all'}),p),'ct-place',p.name+' on map');
  b.append(big(p.name),simple('small',C.area(p)+' · '+p.categoryName));
  const w=C.risk(p),c=p.chapterInfo;
  const ch=badge(w?'Ch. '+w.chapter+(w.trigger?' · Trigger':' · Limited'):c?(c.chapter===6?'Post-story':'Ch. '+c.chapter+(c.series?' series':'')):'Untagged',w?'ct-gold':'');
  if(c)ch.title=c.reason;
  const add=action(inRoute?'Added':'+ Route',()=>toggleRoute(p),inRoute?'ct-chosen':'ct-quiet',inRoute?'Remove '+p.name+' from route':'Add '+p.name+' to route');
  add.setAttribute('aria-pressed',String(inRoute));add.dataset.focusId='route-'+p.id;
  const info=wrap('ct-place-info',b,ch);
  const item=wrap('ct-entry',check,info,add);item.dataset.id=p.id;
  if(yes){item.classList.add('ct-found');add.disabled=!inRoute}
  return item;
 }
 function checklist(){
  const stats=C.stats(pool,found);
  const filterSelect=(k,all,list)=>{
   if(filter[k]&&!list.some(x=>x.key===filter[k]))filter[k]='';
   return ctrl(all,[[ '',all],...list.sort((a,b)=>a.title.localeCompare(b.title)).map(o=>[o.key,o.title])],filter[k],v=>{filter[k]=v;take=50;paint()})
  };
  const search=input('Search collectible pins','Search item, area or pin ID');search.value=filter.word;
  const actions=wrap('ct-filters',search,filterSelect('set','All sets',stats.sets),filterSelect('area','All areas',stats.areas),
   ctrl('Discovery status',[['remaining','Remaining'],['found','Found'],['all','All pins']],filter.status,v=>{filter.status=v;take=50;paint()}),
   ctrl('Chapter evidence',[['','All evidence'],['place','Location tags'],['series','Series starts'],['unknown','Untagged']],filter.evidence,v=>{filter.evidence=v;take=50;paint()}),
   action('Clear',()=>{filter=filterInit();take=50;paint()},'ct-link'));
  const group=C.windows.find(w=>w.id===filter.risk);
  if(group)main.append(wrap('ct-line ct-banner',big(group.title+' · '+group.before),action('Remove filter',()=>{filter.risk='';paint()},'ct-link')));
  const sub=wrap('ct-filtered'),body=wrap('ct-card ct-list');main.append(actions,note('Location tags refer to a specific pin. Series starts show when collecting begins. Individual locations can open later.'),sub,body);
  const render=()=>{
   const a=listOf(),left=a.filter(p=>!found.has(p.id));
   const show=action('Show remaining',()=>showMap('remaining',left),'ct-primary');
   const add=action('Build route',()=>build(left),'ct-action');show.disabled=add.disabled=!left.length;
   sub.replaceChildren(wrap('ct-line',big(N(a.length)+' pins'),
    ctrl('Checklist order',[['near','Near map center'],['risk','Time-sensitive first'],['name','Name A to Z']],filter.sort,v=>{filter.sort=v;render()})),
    wrap('ct-actions',undo?action('Undo',undoMark,'ct-link'):null,show,add));
   body.replaceChildren();
   if(!a.length)body.append(empty('No matching pins','Try another set, change the discovery status or include untagged locations.'));
   for(const p of a.slice(0,take))body.append(row(p));
   if(a.length>take)body.append(action('Show 50 more',()=>{take+=50;render()},'ct-link'));
  };
  search.oninput=()=>{filter.word=search.value;take=50;render()};render();
  main.append(note('Use the circle to mark a location found. Select its name to open the map. Build route adds up to '+limit+' nearby remaining pins.'));
 }

 function missables(){
  const work=wrap('ct-windows'),checks=new Set(LXLoot.saved());
  const urgent=pool.filter(p=>C.risk(p)&&!found.has(p.id));
  const show=action('Show remaining',()=>showMap('remaining',urgent),'ct-primary');
  show.disabled=!urgent.length;
  main.append(wrap('ct-line ct-alerts-heading',wrap('',title('Time-sensitive locations'),note('Community reports cover specific locations and triggers. A title may still have other copies. Review warnings before advancing the story.')),show));
  for(const w of C.windows){
   const pins=pool.filter(p=>C.risk(p)?.id===w.id);
   if(!pins.length)continue;
   const left=pins.filter(p=>!found.has(p.id));
   const card=wrap('ct-card ct-window',wrap('ct-line',kicker('Chapter '+w.chapter+'  /  '+w.area),badge(left.length+' left',left.length?'ct-gold':'')),title(w.title),
    simple('b',w.before),note(w.note),wrap('ct-list',...pins.map(row)));
   const footer=wrap('ct-line ct-foot',link('Read guide',C.refs[w.id]));
   if(w.guide){
    const o=Estates.bySlug.get(w.guide);
    if(o){
     const checked=it=>checks.has(o.slug+'/'+it.spot);
     const guide=action('Room guide · '+o.items.filter(checked).length+'/'+o.items.length,()=>{close();LXLoot.show(o,0,'explore')},'ct-quiet');
     footer.append(guide);
     if(w.guide==='starlet')card.append(wrap('ct-copy',kicker('Motel card copies'),
      ...o.items.filter(it=>it.kind==='Card').map(it=>action((checked(it)?'Checked · ':'')+it.name,()=>{close();LXLoot.show(o,o.items.indexOf(it),'explore')},'ct-link'))));
    }
   }
   card.append(footer);work.append(card);
  }
  if(!work.childElementCount)main.append(empty('No reported deadlines in this view','Check your chapter selection to review other chapters. Untagged locations can have additional conditions.'));
  else main.append(work,note('Room guide checkmarks count room visits separately. A trigger warning refers to starting an activity. The exact deadline may be unknown.'));
 }
 function build(left){
  const add=C.nearest(left.filter(p=>!found.has(p.id)&&!plan.ids.includes(p.id)),current().at(-1)||center(),Math.min(limit,C.lim-plan.ids.length));
  if(!add.length){flash(plan.ids.length>=C.lim?'20 stops saved. Clear finished stops or start a new route.':'No other remaining pins in this selection.');return}
  plan.ids.push(...add.map(p=>p.id));persist();go('route');flash('Added '+add.length+' nearby '+(add.length===1?'stop':'stops')+'.');
 }
 let deadline;
 function cancelTrace(){
  job++;clearTimeout(deadline);worker?.terminate();worker=null;
  if(tracing){routeKey='';paths=[]}tracing=false;
 }
 // Use the atlas road mask for driving. Stale results cannot update a changed trip.
 function trace(list){
  const key=JSON.stringify([plan.mode,...list.map(p=>p.id)]);
  if(routeKey===key)return;
  cancelTrace();routeKey=key;paths=[];routeError=false;
  if(list.length<2||plan.mode!=='drive')return;
  const generation=job;tracing=true;
  const finish=failed=>{
   if(generation!==job||!tracing)return;
   routeError=failed;tracing=false;cancelTrace();
   if(active?.kind==='route')refreshMap();
   else if(modal?.open&&tab==='route')updateTime();
  };
  try{
   worker=new Worker('/planner.js?v=7.0.0');
   worker.onerror=()=>finish(true);
   const pt=p=>[p.x,p.y];
   const send=()=>{
    if(generation!==job)return;
    const i=paths.length;clearTimeout(deadline);
    if(i+1>=list.length){finish(false);return}
    deadline=setTimeout(()=>finish(true),6000);
    worker.postMessage({a:pt(list[i]),b:pt(list[i+1])});
   };
   worker.onmessage=e=>{if(generation===job){paths.push(e.data);send()}};send();
  }catch{queueMicrotask(()=>finish(true))}
 }
 function updateTime(){
  const panel=main?.querySelector('.ct-time');if(!panel)return;
  const list=current(),e=C.estimate(list,plan,paths);
  panel.replaceChildren(kicker(tracing?'Checking roads · preliminary estimate':'Estimated completion time'),big(duration(e.minutes)),
   simple('span',km(e.meters)+' · '+list.length+' stops left'));
  const detail=main.querySelector('.ct-trace');
  if(detail)detail.textContent=tracing?'Calculating routes between stops…':!e.legs.length?'Travel time starts at the first stop.':
   plan.mode==='walk'?'Direct walking distances. Check paths and crossings on the map.':
   (routeError?'Road tracing interrupted. ':'')+(e.legs.length-e.direct)+' traced road legs · '+e.direct+' direct estimates. Dashed lines show approximations.';
 }
 let draft='',restoreDraft=null;
 function routes(){
  const list=current(),n=plan.ids.length,done=plan.ids.filter(id=>found.has(id)).length;
  const hidden=n-done-list.length,time=wrap('ct-time');
  const changes=()=>{persist();paint(true);if(selected)renderDetail()};
  const mode=ctrl('Travel mode',[['drive','Drive'],['walk','Walk']],plan.mode,v=>{plan.mode=v;changes()});
  const dwell=ctrl('Search time per stop',[0,1,2,3,5].map(n=>[n,n+' min per stop']),plan.dwell,v=>{plan.dwell=Number(v);changes()});
  const start=action('Start route',()=>showMap('route',list),'ct-primary');start.disabled=!list.length;
  const head=wrap('ct-hero ct-journey',time,wrap('ct-route-options',action('Share trip',()=>{close();LXPlay.shareDraft()},'ct-link'),action('Plan by time',()=>{close();LXHub.open('timed')},'ct-link'),wrap('ct-actions',mode,dwell),start));
  main.append(head,wrap('ct-line ct-route-status',big(n+' / '+C.lim+' stops saved'),simple('span',done+' found · '+hidden+' hidden or unavailable')),
   E('div','ct-note ct-trace'),note('Times include your search allowance at each remaining stop. The trip starts at the first pin. Estimates use 40 km/h driving and 5 km/h walking, including walks to the road. Terrain, detours and missions can add time.'));
  trace(list);updateTime();
  const source=listOf(pool,{...filter,status:'remaining'}),available=source.filter(p=>!plan.ids.includes(p.id)).length;
  const num=ctrl('Nearby stops to add',[1,3,5,8,10,15,20].map(i=>[i,'Up to '+i]),limit,v=>{limit=Number(v)});
  const buildNow=action('Add nearby',()=>build(source),'ct-action');buildNow.disabled=!available||n>=C.lim;
  const label=[filter.set&&pool.find(p=>p.category===filter.set)?.categoryName,filter.area,filter.word,({place:'Location tags',series:'Series starts',unknown:'Untagged'})[filter.evidence],C.windows.find(w=>w.id===filter.risk)?.title].filter(Boolean).join(' · ');
  const options=wrap('ct-card ct-builder',wrap('ct-line',title('Add stops'),action('Pick from checklist',()=>{filter.status='remaining';go('list')},'ct-link')),
   note(N(available)+' candidates · '+(label||'All sets and areas')+'. Nearest to '+(list.length?'your last stop.':'the map center.')),
   wrap('ct-actions',num,buildNow,label?action('Reset filters',()=>{filter=filterInit();paint(true)},'ct-link'):null));
  const stopList=wrap('ct-card ct-stops',wrap('ct-line',title('Itinerary'),badge(list.length+' left')));
  const move=(i,j)=>{[plan.ids[i],plan.ids[j]]=[plan.ids[j],plan.ids[i]];changes()};
  for(let i=0;i<n;i++){
   const id=plan.ids[i],p=index.get(id),yes=found.has(id),can=p&&chapterAllowed(p);
   const ordinal=list.findIndex(o=>o.id===id)+1;
   const txt=can?p.name:'Unavailable stop '+(i+1);
   const zoom=action('',()=>showMap('route',current(),p),'ct-place',txt+' on map');zoom.disabled=!can||yes;
   zoom.append(big(txt),simple('small',can?C.area(p)+(yes?' · Found':''):'Check chapter or data feed'));
   const up=action('',()=>move(i,i-1),'ct-move ct-up','Move stop '+(i+1)+' up'),down=action('',()=>move(i,i+1),'ct-move ct-down','Move stop '+(i+1)+' down');
   up.disabled=i===0;down.disabled=i===n-1;
   const remove=action('×',()=>{plan.ids.splice(i,1);changes()},'ct-move','Remove stop '+(i+1));
   const tick=action(yes?'':ordinal?String(ordinal):'·',()=>mark(p),'ct-ord',yes?'Undo discovery of '+txt:'Mark '+txt+' found');tick.disabled=!can;
   stopList.append(wrap('ct-stop'+(yes?' ct-found':''),tick,zoom,wrap('ct-moves',up,down,remove)));
  }
  if(!n)stopList.append(empty('Choose your first destination','Add individual pins from the checklist or fill a route with nearby locations.'));
  const ops=wrap('ct-actions');
  if(list.length>2){
   const order=action('Optimize order',()=>{
    const improved=LXEngine.optimize(list),ids=improved.list.map(p=>p.id);
    if(improved.old-improved.total<.1){flash('No shorter direct order found with this first stop.');return}
    const included=new Set(ids);restoreDraft={ids:plan.ids.slice(),mode:plan.mode,dwell:plan.dwell};
    plan.ids=plan.ids.map(id=>included.has(id)?ids.shift():id);changes();
    flash('Direct distance reduced by '+km(improved.old-improved.total)+'. Travel estimate recalculated.');
   },'ct-action');
   stopList.firstElementChild.after(wrap('ct-actions',order,action('Add other pins',()=>{close();LXHub.open('ask')},'ct-link')),note('Keeps the first open stop and shortens straight-line distance. Roads are checked after ordering.'));
  }else stopList.firstElementChild.after(action('Add other pins',()=>{close();LXHub.open('ask')},'ct-link'));
  const replaceIds=ids=>{restoreDraft={ids:plan.ids.slice(),mode:plan.mode,dwell:plan.dwell};plan.ids=ids;changes()};
  if(n)ops.append(action('Clear route',()=>replaceIds([]),'ct-link'));
  if(done)ops.append(action('Clear found',()=>replaceIds(plan.ids.filter(id=>!found.has(id))),'ct-link'));
  if(restoreDraft)ops.append(action('Undo replacement',()=>{Object.assign(plan,restoreDraft);restoreDraft=null;changes()},'ct-link'));
  stopList.append(ops);
  const saveBox=wrap('ct-card ct-saved',title('My routes'),note('Your draft saves on this device. Name a copy to keep it for later. Export routes from Intel with your backup.'));
  const name=input('Route name','Route name');name.type='text';name.value=draft;name.maxLength=48;name.oninput=()=>draft=name.value;
  const save=action('Save copy',()=>{
   const v=draft.trim();if(!v){name.focus();flash('Enter a route name.');return}
   if(plan.saved.some(x=>normalize(x.name)===normalize(v))){flash('Choose a different name for this copy.');return}
   if(plan.saved.length>=24){flash('24 routes saved. Remove an old copy first.');return}
   plan.saved.push({name:v,ids:plan.ids.slice(),mode:plan.mode,dwell:plan.dwell});draft='';changes();
  },'ct-action');save.disabled=!n;
  name.onkeydown=e=>{if(e.key==='Enter')save.click()};
  saveBox.append(wrap('ct-savebar',name,save));
  plan.saved.forEach((v,i)=>{
   const load=action('Load',()=>{
    restoreDraft={ids:plan.ids.slice(),mode:plan.mode,dwell:plan.dwell};plan.ids=v.ids.slice();plan.mode=v.mode;plan.dwell=v.dwell;changes();flash('Loaded '+v.name);
   },'ct-link');
   const del=action('Delete',()=>{if(del.textContent!=='Confirm'){del.textContent='Confirm';return}plan.saved.splice(i,1);changes()},'ct-link');
   saveBox.append(wrap('ct-line ct-copy-row',big(v.name+' · '+v.ids.length),load,del));
  });
  main.append(wrap('ct-route-grid',wrap('ct-side',options,saveBox),stopList));
 }


 function remaining(){
  if(!active)return [];
  return active.kind==='route'?current():active.ids.map(id=>index.get(id)).filter(p=>p&&chapterAllowed(p)&&!found.has(active.mark?p.id+'~'+active.mark:p.id));
 }
 function visible(){return !active?null:active.kind==='route'?[]:remaining()}
 function fly(p){if(p){closeSidebar();selectPoint(p,true)}}
 function fit(){
  const list=remaining();if(!list.length)return;
  closeDetail();const bounds=L.latLngBounds(list.map(p=>[p.lat,p.lng]));
  map.fitBounds(bounds,{paddingTopLeft:[38,78],paddingBottomRight:[38,133],maxZoom:6,animate:false});
 }
 function showMap(kind,items,focus,mark){
  if(!map)return;
  end();if(window.LX3D?.on)$('btn-3d').click();
  LXField.end();closeDetail();closeSidebar();
  active={kind,ids:items.map(p=>p.id),page:tab,mark};
  close();LXCompanion.draw();
  root.classList.add('ct-on');layer=L.layerGroup().addTo(map);
  hud=wrap('ct-hud');root.append(hud);
  refreshMap();fit();if(focus)fly(focus);
 }
 function drawTrip(list,est){
  const loc=p=>[p.lat,p.lng],xy=([x,y])=>[(y-16384)/32,(x+16384)/32];
  function stroke(pts,direct){
   if(pts.length<2)return;
   L.polyline(pts,{weight:direct?3:7,color:'#0a2632',opacity:.76,interactive:false}).addTo(layer);
   L.polyline(pts,{color:direct?'#ffcd85':'#5df6d1',weight:direct?3:4,dashArray:direct?'5 7':null,interactive:false}).addTo(layer);
  }
  for(const leg of est.legs){
   const road=leg.road?.map(xy);if(road){
    stroke([loc(leg.a),road[0]],true);stroke(road,false);stroke([road.at(-1),loc(leg.b)],true);
   }else stroke([loc(leg.a),loc(leg.b)],true);
  }
  list.forEach((p,i)=>{
   const icon=L.divIcon({className:'ct-stop-icon'+(C.risk(p)?' ct-risk':''),html:'<b>'+(i+1)+'</b>',iconAnchor:[15,15],iconSize:[30,30]});
   const title='Stop '+(i+1)+' · '+p.name;
   const m=L.marker(loc(p),{icon,keyboard:true,alt:title,title,riseOnHover:true,zIndexOffset:1000-i});
   m.bindTooltip(simple('span',title),{direction:'top',offset:[0,-14]});
   m.on('click',()=>selectPoint(p,false));m.addTo(layer);
  });
 }
 function refreshMap(){
  if(!active||!hud)return;
  const route=active.kind==='route',list=remaining();
  layer.clearLayers();
  let sub='Mint pins · amber for time-sensitive';
  if(route){
   trace(list);const est=C.estimate(list,plan,paths);drawTrip(list,est);
   sub=km(est.meters)+' · about '+duration(est.minutes)+(tracing?' · tracing…':est.direct?' · includes direct legs':'');
  }
  const nearby=()=>fly(route?list[0]:C.nearest(list,center(),1)[0]);
  const next=action(route?'Next stop':'Nearest',nearby,'ct-primary'),fitAll=action('Fit',fit);
  next.disabled=fitAll.disabled=!list.length;
  const status=wrap('ct-hud-count',big(list.length?N(list.length)+(route?' stops left':' remaining'):'No remaining stops in view'),simple('span',sub));
  status.setAttribute('role','status');
  const back=action(route?'Edit route':'Progress',()=>open(active.page),'ct-quiet');
  hud.replaceChildren(status,wrap('ct-actions',next,fitAll,back,action('End',end)));
  queueRender();
 }
 function end(){
  if(!active)return;
  const redraw=active.kind==='route'&&selected;active=null;layer?.remove();layer=null;hud?.remove();hud=null;
  root.classList.remove('ct-on');cancelTrace();LXCompanion.draw();if(redraw)renderDetail();queueRender();
 }
 function changed(){
  clearTimeout(changedTimer);
  changedTimer=setTimeout(()=>{if(modal?.open)paint(true);if(active)refreshMap()},0);
 }
 function addStops(pins){
  let added=0;
  for(const p of pins)if(p&&index.has(p.id)&&chapterAllowed(p)&&!found.has(p.id)&&!plan.ids.includes(p.id)&&plan.ids.length<C.lim){plan.ids.push(p.id);added++}
  if(added){persist();if(active)refreshMap();if(modal?.open)paint(true);if(selected)renderDetail()}
  return added;
 }
 function init(){
  rows=points.filter(p=>C.collectible(p)&&LXSlots.allowed(p));index=new Map(points.filter(LXEngine.usable).map(p=>[p.id,p]));ready=true;
  if(url.has('completion')&&!modal)open(url.get('completion'));else if(modal?.open)paint();
 }
 const previousDetail=renderDetail;renderDetail=function(){
  previousDetail();const p=selected;if(!p||!index.has(p.id))return;
  const w=C.risk(p),c=p.chapterInfo,chosen=plan.ids.includes(p.id);
  const block=wrap('ct-pin-info');
  if(w)block.append(wrap('ct-pin-warning',big('Ch. '+w.chapter+' · '+w.before),simple('span',w.trigger?'Time-sensitive trigger':w.title+' · Limited window')));
  else if(c?.series)block.append(note('Chapter '+c.chapter+' series · '+c.reason));
  const line=H.robbery(p)[0]?.line||H.byPin.get(p.category);if(line&&!(LXSlots.guard&&line.ch>LXSlots.guard)){const l=goalRows().find(r=>r.id===line.id);block.append(note('Counts toward 100% · '+l.name+' '+N(l.value)+' of '+N(l.need)))}
  // The robbery buttons sit right under the line they fill in.
  const rob=$('detail').querySelector('.spot-rob');if(rob)block.append(rob);
  const add=action(chosen?'Remove stop':'+ Route',()=>toggleRoute(p),chosen?'ct-chosen':'ct-action');add.disabled=found.has(p.id)&&!chosen;
  const more=!C.collectible(p)?action('Edit trip',()=>open('route'),'ct-quiet'):action(w?'Review missables':'View set',()=>{if(w)open('missables');else{filter={...filterInit(),set:p.category,status:'all'};open('list')}},'ct-quiet');
  block.append(wrap('ct-actions',add,more));
  if(active)$('detail').querySelector('.lx-actions')?.remove();
  const d=$('detail');(d.querySelector('.field-tools')||d.querySelector('.detail-area'))?.after(block);
  if(active?.kind==='route'){
   const next=d.querySelector('.details-buttons button:nth-child(2)');
   if(next){
    const list=current(),i=list.findIndex(o=>o.id===p.id),q=list[i+1];
    const b=action(q?'Next stop':'Review route',()=>q?fly(q):open('route'));next.replaceWith(b);
   }
  }
 };
 $('completionOpen').onclick=()=>open();
 $('completionOpen').setAttribute('aria-label','Progress and 100% tracker');
 for(const id of ['btn-3d','clear-search','region-select','hide-found','only-notes','search']){
  $(id)?.addEventListener(id==='search'?'input':id==='btn-3d'||id==='clear-search'?'click':'change',end,true);
 }
 window.addEventListener('atlasdataready',init);if(hasDataset)queueMicrotask(init);
 function timePlan(pins,dwell){
  const ids=pins.filter(p=>index.has(p.id)&&chapterAllowed(p)&&!found.has(p.id)).map(p=>p.id);
  if(!ids.length)return false;
  restoreDraft={ids:plan.ids.slice(),mode:plan.mode,dwell:plan.dwell};
  plan=C.plans({...plan,ids,mode:'drive',dwell});persist();end();return true
 }
 return {open,goal,line:id=>goalRows().find(l=>l.id===id),end,visible,timePlan,addStops,current,selectGroup,mode:()=>active?.kind,pinClass:p=>active?(C.risk(p)?' ct-lit ct-risk':' ct-lit'):'',changed,
  roomChanged(){if(modal?.open&&tab==='missables')changed()},backup:()=>plan,restore};
})();

