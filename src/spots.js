'use strict';
// What you tell the map about a pin: robbed, vault emptied, or not there.
// Robbery marks live in the found list as "<pin id>~rob", so backups and sync carry them.
window.LXSpots=(()=>{
 const KEY='lx63-missing',H=LXHundred;
 let missing=new Map();
 function load(){
  let list=[];try{list=JSON.parse(LXSlots.store.getItem(KEY)||'[]')}catch{}
  missing=new Map((Array.isArray(list)?list:[]).filter(v=>Array.isArray(v)&&typeof v[0]==='string'&&Number.isFinite(v[1])).slice(-2000));
 }
 load();
 const save=()=>{try{LXSlots.store.setItem(KEY,JSON.stringify([...missing]))}catch{toast('Browser storage unavailable.')}};
 const refresh=()=>{updateProgress();if(selected)renderDetail();queueRender()};
 const has=(p,kind)=>found.has(p.id+'~'+kind);
 const kinds=p=>H.robbery(p).map(r=>r.mark);
 // A robbed place is finished once everything the checklist wants from it is taken.
 const done=p=>{const k=kinds(p);return k.length>0&&k.every(m=>has(p,m))};
 const isMissing=p=>missing.has(p.id);
 function toggle(p,kind){
  const id=p.id+'~'+kind,yes=!found.has(id);
  if(yes){found.add(id);missing.delete(p.id);save()}else found.delete(id);
  saveProgress();refresh();
  const line=H.robbery(p).find(r=>r.mark===kind)?.line,row=line&&window.LXTracker?.line(line.id);
  toast(!yes?'Mark removed.':row?row.name+': '+row.value+' of '+row.need:'Marked robbed.');
 }
 const LABEL={rob:['Mark robbed','✓ Robbed · undo'],vault:['Vault emptied','✓ Vault emptied · undo']};
 // Chapter-gated lines stay quiet while spoiler protection is on.
 function robbery(p){
  const list=H.robbery(p).filter(r=>!(LXSlots.guard&&r.line.ch>LXSlots.guard));if(!list.length)return null;
  const box=make('div','spot-rob');
  for(const {mark} of list){const yes=has(p,mark),b=button(LABEL[mark][+yes],()=>toggle(p,mark),yes?'':'primary');b.setAttribute('aria-pressed',String(yes));b.dataset.mark=mark;box.append(b)}
  return box;
 }
 function placed(p){
  const how=LXNames.HOW[p.how];if(!how)return null;
  const el=make('details','spot-how spot-'+p.how),when=p.checked&&new Date(p.checked+'T12:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
  el.append(make('summary','',how[0]),make('p','',how[1]+(when?' Last checked '+when+'.':'')+(p.nickname?' The name is a community nickname.':'')+(p.unnamed?' The source has no name for it, so this one describes where it is.':'')));
  return el;
 }
 // Weapon pins cannot be reported: the server refuses them.
 const canSend=p=>!/weapons|gun-stores|:w$/i.test(p.id);
 const REASONS=[['Nothing here','Availability','Nothing at this spot in my game.'],['Close, but off','Location','It is close by, but the pin is off.'],['Already gone','Availability','It was here earlier but is gone now.']];
 function notThere(p){
  if(!isMissing(p))return button('Not there',()=>{missing.set(p.id,Date.now());save();refresh()},'');
  const box=make('div','spot-missing');box.append(make('b','','Marked as not there'),make('p','','The pin is faded on your map.'+(canSend(p)?' Tell the map owner what you saw?':'')));
  const row=make('div','spot-row'),status=make('p','spot-status');status.setAttribute('role','status');
  if(canSend(p))for(const [label,kind,detail] of REASONS)row.append(button(label,async()=>{
   for(const b of row.querySelectorAll('button'))b.disabled=true;status.textContent='Sending…';
   try{await LXConnect.report(p.id,kind,detail);status.textContent='Sent. Thank you.'}
   catch(e){status.textContent=e.status===429?'Try again in a minute.':'Could not send. Check your connection.'}
   for(const b of row.querySelectorAll('button'))b.disabled=status.textContent==='Sent. Thank you.'&&!b.dataset.undo;
  }));
  const undo=button('Undo',()=>{missing.delete(p.id);save();refresh()},'subtle');undo.dataset.undo='1';row.append(undo);
  box.append(row,status);return box;
 }
 return {done,isMissing,robbery,placed,notThere,toggle,has,finished:p=>found.has(p.id)||done(p)};
})();
