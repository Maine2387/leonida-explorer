'use strict';
window.LXConnect=(()=>{
 const key='lx-33-pair',cache='lx-33-baseline',autoKey='lx-33-auto',stampKey='lx-33-stamp';
 const el=make,B=button,notice=(p,t)=>p.append(el('p','hint lx-hint',t));
 const params=new URL(location.href).searchParams,enc=new TextEncoder(),dec=new TextDecoder();
 const read=k=>{try{return LXSlots.store.getItem(k)||''}catch{return ''}};
 let code=read(key),busy=false,msg='',timer,rerun=false,dirty=false;
 const base64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s)};
 const hex=a=>[...new Uint8Array(a)].map(b=>b.toString(16).padStart(2,'0')).join('');
 const digest=s=>crypto.subtle.digest('SHA-256',enc.encode(s));
 async function token(c){
  const auth=hex(await digest('atlas-access/'+c)),secret=await crypto.subtle.importKey('raw',await digest('atlas-vault/'+c),'AES-GCM',false,['encrypt','decrypt']);
  return {auth,secret};
 }
 async function lock(secret,data){
  const iv=crypto.getRandomValues(new Uint8Array(12)),block=await crypto.subtle.encrypt({name:'AES-GCM',iv},secret,enc.encode(JSON.stringify(data)));
  return base64(new Uint8Array([...iv,...new Uint8Array(block)]));
 }
 async function unlock(secret,payload){
  const b=Uint8Array.from(atob(payload),s=>s.charCodeAt(0)),raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},secret,b.slice(12));
  const obj=JSON.parse(dec.decode(raw));if(obj.v!==1||!['found','favorites','videos'].every(k=>Array.isArray(obj[k])))throw Error('Invalid save');return obj;
 }
 async function call(data){
  const r=await fetch('/api/atlas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(22500)});
  if(!r.ok)throw Object.assign(Error('Request failed'),{status:r.status});
  return await r.json();
 }
 const expanded=()=>read('lx40-private-extras')==='yes';
 const snapshot=()=>({v:1,atlas4:expanded()?{...window.LXHub?.snapshot(),routes:window.LXTracker?.backup()}:undefined,found:[...found],favorites:LXField.favorites(),videos:PinFilms.backup(),pickups:window.LXLoot?.saved()||[]});
 function merge(local,cloud,base){
  const values=k=>{const input=v=>Array.isArray(v?.[k])?v[k]:[];const before=new Set(input(base)),now=new Set(input(local)),shared=new Set(input(cloud));for(let id of before)if(!now.has(id))shared.delete(id);for(let id of now)if(!before.has(id))shared.add(id);return [...shared]};
  const videos=new Map(cloud.videos),was=new Map(base.videos),current=new Map(local.videos);
  for(let [id,url] of was)if(!current.has(id)&&videos.get(id)===url)videos.delete(id);
  for(let [id,url] of current)if(url!==was.get(id))videos.set(id,url);
  return {v:1,atlas4:LXEngine.mergeExtra(local.atlas4,cloud.atlas4,base?.atlas4),found:values('found'),favorites:values('favorites'),videos:[...videos],pickups:values('pickups')};
 }
 function invalidate(){
  if(document.querySelector('#sync-page'))LXCompanion.open();
 }
 function update(v){
  if(expanded()&&v.atlas4){window.LXHub?.restore(v.atlas4);if(v.atlas4.routes)window.LXTracker?.restore(v.atlas4.routes)}
  window.LXLoot?.restore(v.pickups,true);found=new Set(v.found);saveProgress();LXField.restore(v.favorites,true);PinFilms.replaceSaved(v.videos);
  updateProgress();queueRender();if(selected)renderDetail();
 }
 const explain=err=>({400:'This save could not be accepted.',404:'No save found. Check the pairing code.',409:'Another device changed this save. Sync again.',429:'Too many requests. Try again in a minute.'})[err.status]||'Sync unavailable. Your local data is still here. Try again online.';
 let pending;
 const fmt=JSON.stringify,pretty=v=>v===undefined?'removed':v?.ids?v.ids.length+' stops · '+v.mode+' · '+v.dwell+' min at each · '+v.ids.map(k=>byId.get(k)?.title||k).join(' / '):v?.amount?v.title+' $'+v.amount:Array.isArray(v)?v[1]:String(v);
 function differences(a,b,p,result){
  const rows=[],diff=(x,y,z)=>fmt(x)!==fmt(y)&&fmt(x)!==fmt(z)&&fmt(y)!==fmt(z);
  function group(title,left,right,prev,list,pk=x=>x[0]){
   const map=x=>new Map((x||[]).map(v=>[pk(v),v]));
   const A=map(left),B=map(right),P=map(prev);
   for(const k of new Set([...A.keys(),...B.keys()])){
    const x=A.get(k),y=B.get(k);if(!diff(x,y,P.get(k)))continue;
    rows.push({label:title+' · '+(byId.get(k)?.title||k),x,y,apply:v=>{
     const i=list.findIndex(e=>pk(e)===k);
     if(i>=0)list.splice(i,1);if(v!==undefined)list.push(v)
    }});
   }
  }
  group('Video',a.videos,b.videos,p.videos,result.videos);
  if(a.atlas4&&b.atlas4){
   const A=a.atlas4,B=b.atlas4,P=p.atlas4||{},R=result.atlas4;
   group('Garage',A.garage,B.garage,P.garage,R.garage);
   group('Earnings',A.ledger,B.ledger,P.ledger,R.ledger,v=>v.id);
   group('Route',A.routes?.saved,B.routes?.saved,P.routes?.saved,R.routes.saved,v=>v.name.toLowerCase());
   const draft=r=>{const {ids,dwell,mode}=LXCollections.plans(r.routes);return {ids,dwell,mode}};
   const x=draft(A),y=draft(B);
   if(diff(x,y,draft(P)))rows.push({label:'Current trip',x,y,apply:v=>Object.assign(R.routes,v)});
  }
  return rows;
 }
 function review(p,btn){
  const box=el('section','sync-review'),s=pending;
  box.append(el('h3','',s.rows.length+' conflicting changes'));
  notice(box,'Compare the two saves. Your choice affects only these changes. Other progress merges normally.');
  for(const c of s.rows){box.append(el('b','',c.label));notice(box,'This device · '+pretty(c.x));notice(box,'Paired save · '+pretty(c.y))}
  const buttons=el('div','lx-actions');
  buttons.append(btn('Keep device changes',()=>sync(s.mode,s.c,'x'),'primary'),btn('Use paired changes',()=>sync(s.mode,s.c,'y')),btn('Cancel merge',()=>{pending=null;clearTimeout(timer);msg='Merge canceled. Both copies are unchanged.';invalidate()}));
  box.append(buttons);p.append(box)
 }
 async function sync(mode='sync',input='',pick){
  if(pending&&!pick)return;
  if(!hasDataset){msg='Wait for map locations to load.';invalidate();return;}
  if(busy){rerun=true;return}
  let c=mode==='create'?base64(crypto.getRandomValues(new Uint8Array(32))).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''):mode==='join'?input.trim():code;
  if(!/^[A-Za-z0-9_-]{43}$/.test(c)){msg='Enter the full pairing code from your other device.';invalidate();return}
  busy=true;dirty=false;msg='Syncing…';invalidate();
  try{
   const {auth,secret}=await token(c),empty={v:1,found:[],favorites:[],videos:[]};
   let cloud=empty,version;
   if(mode!=='create'){
    const response=await call({op:'load',auth});cloud=await unlock(secret,response.payload);version=response.version;
    if(!version)throw Error('Missing revision');
   }
   if(mode==='remove'){
    await call({op:'remove',auth,version});unlink();msg='Cloud save deleted. Local progress kept.';return;
   }
   const base=mode==='sync'&&read(key)===c?JSON.parse(read(cache)||'null')||empty:empty;
   const before=snapshot(),combined=merge(before,cloud,base);
   const rows=differences(before,cloud,base,combined);
   if(rows.length){
    if(!pick||!pending||pending.version!==version||pending.c!==c||pending.signature!==fmt([before,cloud,base])){
     pending={mode,c,version,signature:fmt([before,cloud,base]),rows};
     msg=pick?'A save changed. Review the new differences.':'Sync paused for your review.';
     if(!document.querySelector('#sync-page'))toast('Open Manage sync to review conflicts.');
     return;
    }
    for(const row of rows)row.apply(row[pick]);
   }
   pending=null;
   if(mode==='create'||JSON.stringify(combined)!==JSON.stringify(cloud)){
    const payload=await lock(secret,combined);
    await call({op:'save',auth,payload,version});
   }
   // Only use extras already applied here as the baseline. Otherwise a
   // device enabling them for the first time appears to delete the cloud log.
   const baseline=expanded()?combined:{...combined,atlas4:base.atlas4};
   LXSlots.store.setItem(key,c);code=c;LXSlots.store.setItem(cache,JSON.stringify(baseline));LXSlots.store.setItem(stampKey,Date.now());
   const after=snapshot();rerun=rerun||JSON.stringify(before)!==JSON.stringify(after);
   update(merge(after,combined,before));msg=mode==='create'?'Created. Copy your code to pair another device.':'Synced successfully.';
  }catch(e){dirty=true;msg=explain(e)}
  finally{busy=false;invalidate();if(rerun&&code){rerun=false;clearTimeout(timer);timer=setTimeout(()=>sync(),900)}}
 }
 function unlink(){pending=null;clearTimeout(timer);rerun=false;code='';for(const k of [cache,autoKey,key,stampKey,'lx40-private-extras'])LXSlots.store.removeItem(k);msg='Disconnected. Local progress kept.';invalidate()}
 function schedule(){
  if(busy||pending||!code||read(autoKey)!=='yes')return;
  clearTimeout(timer);timer=setTimeout(()=>sync(),4500);
 }
 function panel(body){
  const p=el('section','lx-card sync-card');p.id='sync-page';body.append(p);
  p.append(el('div','eyebrow','Private cloud save'),el('h3','',code?'Paired device':'Play across devices'));
  notice(p,'This code pairs one playthrough. Sync discoveries, room checks, favorites and saved video links. Your profile, room amounts and personal codes stay here.');
  const more=el('label','toggle lx-toggle'),extra=el('input');extra.type='checkbox';extra.checked=expanded();extra.disabled=busy||!!pending;
  extra.onchange=()=>{LXSlots.store.setItem('lx40-private-extras',extra.checked?'yes':'no');schedule()};
  more.append(extra,document.createTextNode('Also sync missions, garage, manual earnings and trip plans'));p.append(more);
  notice(p,'Enable on both devices. Conflicting edits pause sync for review. Turning this off keeps the last online copy.');
  const btn=(s,fn,style='')=>{const b=B(s,fn,style);b.disabled=busy;return b};
  if(msg){const m=el('p','sync-msg',msg);m.setAttribute('role','status');p.append(m)}
  if(pending){review(p,btn);return}
  if(!code){
   notice(p,'Create a save here, then enter its code on another device. Data is encrypted in this browser before upload. Only someone with the code can read or change a save.');
   p.append(btn('Create private save',()=>sync('create'),'primary'));
   const input=el('input','lx-input');input.type='password';input.autocomplete='off';input.spellcheck=false;input.placeholder='Pairing code from another device';input.setAttribute('aria-label','Pairing code');
   p.append(el('label','lx-label','Already have a save?'),input,btn('Pair & merge',()=>sync('join',input.value)));
   notice(p,'Pairing merges both devices. You can choose which conflicting links to keep.');
  }else{
   const time=+read(stampKey);if(time)notice(p,'Last sync · '+new Date(time).toLocaleString());
   p.append(btn('Sync now',()=>sync(),'primary'));
   const label=el('label','toggle lx-toggle'),cb=el('input');cb.type='checkbox';cb.checked=read(autoKey)==='yes';cb.disabled=busy;
   cb.onchange=()=>{LXSlots.store.setItem(autoKey,cb.checked?'yes':'no');if(cb.checked)schedule();else clearTimeout(timer)};
   label.append(cb,document.createTextNode('Auto-sync after changes or returning to this tab'));p.append(label);
   const input=el('input','lx-input');input.type='password';input.autocomplete='off';input.readOnly=true;input.setAttribute('aria-label','Private pairing code');input.value=code;
   const buttons=el('div','lx-actions');buttons.append(btn('Copy code',async()=>{try{await navigator.clipboard.writeText(code);toast('Private pairing code copied.')}catch{input.type='text';input.select()}}),btn('Show / hide',()=>{input.type=input.type==='password'?'text':'password'}));
   p.append(input,buttons);
   notice(p,'Keep this code private and save a copy. There is no reset by email. Disconnect on shared devices. Your code is excluded from exported backups.');
   const end=el('div','lx-actions');
   end.append(btn('Disconnect',()=>{if(confirm('Disconnect this device? Keep your pairing code to reconnect.'))unlink()}),btn('Delete cloud save',()=>{if(confirm('Permanently remove this cloud save for all paired devices? Each local copy stays on its device.'))sync('remove')},'linkbutton'));
   p.append(end)
  }
  if(!busy&&code&&read(autoKey)==='yes'&&dirty)notice(p,'Pending changes. Use Sync now to retry.');
 }
 async function recommend(p,url,b,n){
  const parsed=PinFilms.parse(url);
  if(!parsed){n.textContent='Enter a direct YouTube or TikTok video URL first.';return}
  b.disabled=true;n.textContent='Sending for review…';
  try{await call({op:'suggest',id:p.id,url:parsed[1]});n.textContent='Submitted for review. Your suggestion stays private until the owner approves it.';}
  catch(e){n.textContent=e.status===429?'Please wait a minute and try again.':'Could not submit. Check your connection and link.'}
  finally{b.disabled=false}
 }
 function suggest(p,form,field){
  const m=el('details','suggest-film');m.append(el('summary','','Suggest a public guide'));
  const n=el('p','film-foot','Only the link above and this pin ID go to the owner for review. Suggestions are never auto-published.');n.setAttribute('aria-live','polite');
  const submit=B('Submit for review',()=>recommend(p,field.value,submit,n));m.append(n,submit);form.after(m);
 }
 for(let k of ['online','focus'])window.addEventListener(k,()=>{if(hasDataset&&Date.now()-(+read(stampKey)||0)>20000)schedule()});
 window.addEventListener('atlasdataready',()=>{if(params.get('sync')==='1')LXCompanion.show('sync');schedule()});
 window.addEventListener('storage',e=>{if(e.key===LXSlots.key(key)&&read(key)!==code){pending=null;code=read(key);clearTimeout(timer);invalidate()}});
 return {panel,schedule,suggest,report:(id,kind,detail)=>call({op:'report',id,kind,detail}),paired:()=>!!code};
})();
