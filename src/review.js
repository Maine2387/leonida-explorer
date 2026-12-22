'use strict';
window.LXReview=(()=>{
 const G=AtlasGuide,store='lx49-approved',visible=p=>G.visible(p),baseline=new WeakMap();
 let entries=[],status='Checking for updates…',request,epoch=0;
 async function api(data){
  const r=await fetch('/api/atlas',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw Error(({400:'Check the fields, source link and coordinates.',403:'That reviewer key was not accepted.',404:'This report is no longer available.',409:'This item or the queue changed. Reload the queue and review again.',429:'Please wait a minute before trying again.'})[r.status]||'Review service unavailable. Try again online.');
  return r.json();
 }
 function link(label,src){
  const a=make('a','review-link',label);a.href=safeUrl(src);a.target='_blank';a.rel='noopener noreferrer nofollow';return a;
 }
 function apply(hist,cache){
  if(!Array.isArray(hist))return;
  for(const e of entries){
   const p=byId.get(e.id);
   if(p&&baseline.has(p)){Object.assign(p,baseline.get(p));delete p.review;delete p.redirect;delete p.reviewSource}
  }
  entries=hist;
  for(const e of entries){
   const p=byId.get(e.id);if(!LXEngine.usable(p))continue;
   if(!baseline.has(p)){const {x,y,lat,lng}=p;baseline.set(p,{x,y,lat,lng})}
   if(e.kind==='Restore'){Object.assign(p,baseline.get(p));delete p.review;delete p.redirect;delete p.reviewSource;continue}
   p.review=e;
   if(e.kind==='Location'&&[e.x,e.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=16384)){
    p.x=e.x;p.y=e.y;p.lat=(p.y-16384)/32;p.lng=(p.x+16384)/32;p.reviewSource=e;
   }
   if(e.kind==='Duplicate'&&LXEngine.usable(byId.get(e.duplicateOf)))p.redirect=e.duplicateOf;
  }
  if(cache)try{localStorage.setItem(store,JSON.stringify(entries))}catch{}
  if(hasDataset){queueRender();if(selected){highlight?.setLatLng([selected.lat,selected.lng]);renderDetail()}}
 }
 async function refresh(){
  if(request)return request;
  const seq=epoch;
  request=(async()=>{
   try{
    const r=await api({op:'updates'});if(seq!==epoch)return;
    apply(r.history,true);status='Revision history is up to date.'
   }catch{status=entries.length?'Showing the last saved revisions.':'Revision history is unavailable. Connect to retry.'}
   finally{request=null}
  })();
  return request;
 }
 function badge(p,parent){
  if(!p.review)return;
  const el=make('div','review-badge'),h=p.review;
  el.append(make('b','','Source checked · Revision '+h.revision),make('p','',h.summary),link(h.kind==='Video'?'Watch approved guide':'Review source',h.source));
  if(p.reviewSource&&h!==p.reviewSource)el.append(link('Location evidence',p.reviewSource.source));
  const other=byId.get(p.redirect);
  if(visible(other))el.append(button('Go to matching pin',()=>selectPoint(other,true),'h-text'));
  parent.append(el)
 }
 window.addEventListener('atlasdataready',()=>{
  try{apply(JSON.parse(localStorage.getItem(store)||'[]'),false)}catch{}
  refresh();
 });
 function community(u){
  const {main,btn,title,kicker,div,row,line,note,pill,input,b,panel,select,mapAction}=u;
  const notice=note(status),log=div('ex-results review-log'),controls=panel(),stats=div('ex-status');
  const intro=div('ex-hero',kicker('Community review'),title('Map corrections'),note('Open any available pin and choose Report a map issue. Reports stay private. Each published correction includes a source and a revision number.'),stats);
  main.append(intro,controls,log);
  let limit=12,moderator='',queue='reports',version='',batch,resource=0;
  const draw=()=>{
   const items=entries.slice().reverse().filter(h=>visible(byId.get(h.id)));
   const updated=points.filter(p=>p.review&&visible(p)),seen=new Set();
   const label=(n,v)=>pill(n+' '+v+(n===1?'':'s'));
   stats.replaceChildren(row(label(updated.length,'reviewed pin'),label(updated.filter(p=>p.redirect).length,'duplicate'),label(items.length,'revision')));
   notice.textContent=status;
   log.replaceChildren(line(title('Revision history'),btn('Refresh',async()=>{notice.textContent='Checking…';await refresh();draw()},'h-small')),notice);
   if(!items.length)log.append(note('No published changes for your current filters.'));
   for(const h of items.slice(0,limit)){
    const p=byId.get(h.id),primary=byId.get(h.duplicateOf),last=!seen.has(h.id);seen.add(h.id);
    const card=panel(line(kicker('Revision '+h.revision+' / '+h.kind),note(new Date(h.at).toLocaleDateString())),title(p.name),note(h.summary));
    card.classList.add('review-history');
    if(h.kind==='Location')card.append(note('X '+h.x+' · Y '+h.y));
    card.append(row(mapAction(p),visible(primary)?btn('Matching pin',()=>u.openPin(primary),'h-small'):null,h.source?link('Evidence',h.source):null));
    if(moderator&&last&&h.kind!=='Restore'){
     const undo=btn('Restore original',async()=>{
      if(undo.textContent!=='Confirm restore'){undo.textContent='Confirm restore';return}
      await decide({op:'revert',id:h.id,revision:h.revision},undo,notice)
     },'h-text');card.append(undo)
    }
    log.append(card)
   }
   if(items.length>limit)log.append(btn('More revisions',()=>{limit+=12;draw()},'h-small'))
  };
  function lock(){
   resource++;batch=null;moderator='';version='';
   const key=input('Reviewer key','Private reviewer key','password'),msg=note('');key.autocomplete='off';key.spellcheck=false;
   const load=btn('Open queue',async()=>{const s=key.value.trim();if(s.length!==43){msg.textContent='Enter the complete reviewer key.';return}
    moderator=s;key.value='';load.disabled=true;msg.textContent='Checking…';await getPage('',msg);load.disabled=false
   },'h-small');
   controls.replaceChildren(title('Reviewer access'),div('h-slotform',key,load),msg);draw()
  }
  async function getPage(cursor='',error){
   const seq=++resource;
   try{
    const data=await api({op:'review',reviewer:moderator,queue,cursor});
    if(!controls.isConnected||seq!==resource)return;
    batch=data;version=data.version;paintQueue();draw()
   }catch(e){if(seq!==resource)return;if(!batch)moderator='';if(error)error.textContent=e.message;else u.msg(e.message)}
  }
  async function decide(data,button,info){
   const seq=++resource;button.disabled=true;info.textContent='Saving decision…';
   try{
    const result=await api({...data,queue,reviewer:moderator,version});
    epoch++;apply(result.history,true);status='Revision history is up to date.';
    if(!controls.isConnected||seq!==resource)return;
    version=result.version;draw();await getPage();u.msg(data.op==='revert'?'Original restored.':data.action==='dismiss'?'Dismissed privately.':'Published with source.')
   }catch(e){info.textContent=e.message;button.disabled=false}
  }
  function paintQueue(){
   const tabs=select('Queue',[['reports','Map issues'],['suggestions','Video suggestions']],queue,v=>{queue=v;getPage()});
   controls.replaceChildren(line(title('Private queue'),btn('Lock queue',lock,'h-small')),row(tabs,btn('Reload queue',()=>getPage(),'h-small')));
   if(!batch.items.length)controls.append(note('No pending entries on this page.'));
   for(const report of batch.items){
    const p=byId.get(report.id),valid=visible(p);
    const card=div('review-case'),message=note('');message.setAttribute('role','status');
    const action=(mode,extra)=>({op:'decide',key:report.key,action:mode,...extra});
    const dismiss=btn('Dismiss',()=>{if(dismiss.textContent==='Dismiss'){dismiss.textContent='Confirm dismissal';return}decide(action('dismiss'),dismiss,message)},'h-text');
    card.append(line(kicker(report.kind),note(new Date(report.received).toLocaleDateString())),title(valid?p.name:'Unavailable or filtered pin'));
    controls.append(card);
    if(!valid){card.append(note('Check the chapter filter or map data before reviewing this item.'),dismiss,message);continue}
    card.append(note(p.id+' · X '+p.x+' · Y '+p.y),note(report.detail||'Player-submitted video'));
    const sources=row();if(safeUrl(p.mapUrl))sources.append(link('Map reference',p.mapUrl));
    if(safeUrl(p.pageUrl))sources.append(link('Guide reference',p.pageUrl));
    if(report.url)sources.append(link('Watch submission',report.url));
    card.append(sources);
    const summary=input('Public summary','Write a public correction','text'),source=input('Evidence URL','https://…','url');
    source.value=report.url||'';source.readOnly=!!report.url;summary.maxLength=300;
    const x=input('Corrected X','X','number'),y=input('Corrected Y','Y','number');
    let other;
    if(report.kind==='Location'){x.step=y.step='any';card.append(note('New game coordinates'),div('review-xy',x,y))}
    if(report.kind==='Duplicate'){
     const term=input('Find matching pin','Search by pin ID or name'),matches=div('review-matches');
     const search=()=>{
      const q=term.value.trim().toLowerCase(),list=points.filter(v=>v!==p&&!v.redirect&&visible(v)&&(!q||v.name.toLowerCase().includes(q)||v.id.toLowerCase().includes(q))).map(v=>[Math.hypot(v.x-p.x,v.y-p.y),v]);
      const options=list.sort((a,b)=>a[0]-b[0]).slice(0,15).map(([d,v])=>[v.id,v.name+' · '+Math.round(d)+' m · '+v.id]);
      other=select('Primary pin',[['','Choose matching pin'],...options],'',()=>{});matches.replaceChildren(other)
     };
     term.oninput=search;search();card.append(note('Nearest candidates appear first. Saved progress will stay on both IDs.'),term,matches)
    }
    const check=make('input');check.type='checkbox';const confirm=make('label','review-check');confirm.append(check,document.createTextNode('I checked the source against this pin.'));
    const preview=div('review-preview'),open=btn('Check link',()=>{
     if(safeUrl(source.value))preview.replaceChildren(link('Open evidence in a new tab',source.value));else preview.textContent='Enter a valid HTTPS address.'
    },'h-small');
    const reset=()=>{check.checked=false;preview.replaceChildren()};source.oninput=reset;
    const submit=btn('Publish correction',()=>{
     if(!check.checked||summary.value.trim().length<8||!safeUrl(source.value)||other&&!other.value||report.kind==='Location'&&(!x.value||!y.value)){message.textContent='Add the correction, verify the source and complete all fields.';return}
     decide(action('approve',{summary:summary.value,source:source.value,checked:true,x:x.valueAsNumber,y:y.valueAsNumber,duplicateOf:other?.value}),submit,message)
    },'h-main');
    card.append(summary,source,row(open,preview),confirm,row(submit,dismiss),message)
   }
   if(batch.cursor)controls.append(btn('Next page',()=>getPage(batch.cursor),'h-small'));
  }
  lock();if(hasDataset)refresh().then(()=>{if(log.isConnected)draw()});
 }
 G.add('community','Community','M12 2 4 5v6c0 5 3 9 8 11 5-2 8-6 8-11V5z M8 11l3 3 5-6',community);
 return {badge,refresh};
})();
