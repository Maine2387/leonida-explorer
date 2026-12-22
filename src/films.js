'use strict';
/* Pin-specific guides. The cut points below come from the creators' public chapter lists.
   These links launch at the original publisher, with no third-party player on the atlas. */
window.PinFilms=(()=>{
 const tag='leonida-explorer-videos-v1';
 const library={...window.Estates?.videos,...window.LXGuides?.videos,
  watches:['5jycXM-xi4g','ViperMoose'],cars:['45CJWXIzx8U','Beeru TV'],safes:['NjHIDN66bLQ','WoW Quests'],
  king:['AGCNYt1KFGY','TRC Gameplay'],salon:['i7BjBA22zdQ','LaazrGaming'],alley:['g350XyVG74s','TheProfessional'],
  job:['T59X0NOEvo8','Bawsarnold'],watch:['p218tvUdTow','Decrepit Gamer'],novak:['V33ZKjBiuOU','GosuNoob'],
  ruby:['GmEi75p03HY','Chill Will Arcade'],hat:['IhgiYHMK6og','Shacknews']
 };
 const reports={
  kingpin:['https://allthings.how/gta-6-kingpin-bowling-safe-code/','Follow the lanes east toward the rear exit. The safe is in the northeast office. The luxury watch is in a separate office to the southeast.'],
  pearl:['https://www.gta6zoom.com/en/guides/gta-6-pearl-house-hair-salon-backroom-safe/','Go around the salon to the gray service door in the alley. In the back room, check the filing cabinets beside the card table. The small safe uses the Break Open prompt. No keypad code is needed.'],
  blanc:['https://allthings.how/gta-6-blanc-giroux-robbery/','Head upstairs from the showroom. The safe is in the office. In free roam, check the green note by the computer in the adjoining room. For Yasmani’s Crowex job, the reported code is 1632. The target store can vary.']
 };
 const kingSafe=['king',193,'Office safe'],kingWatch=['king',836,'Crowex Octane watch'],pearl=['alley',127,'Back room and safe'],bg=['watch',100,'Blanc & Giroux · Crowex job'],sell=['watch',482,'Handing in the job watch'];
 const hits=[
  ['illegal-operations-49a74196',-6388,3216,'Kingpin Bowling','kingpin','office',[['king',32,'Back entrance'],kingSafe,kingWatch]],
  ['safes-113f5c42',-6368,3226,'Kingpin Bowling safe','kingpin','office',[kingSafe]],
  ['luxury-watches-4f725e60',-6378,3204,'Crowex Octane ‘Orca’ · Kingpin Bowling','kingpin','watch',[kingWatch]],
  ['barbers-6c53764a',-6329,3282,'Pearl House Hair Salon','pearl','filing',[['salon',1857,'Salon and front entrance'],pearl]],
  ['criminal-compounds-1ef30d7c',-6336,3281,'Pearl House · Barbershop Weed Front','pearl','filing',[['alley',0,'Finding the service alley'],pearl]],
  ['safes-14ccb0e1',-6338,3282,'Pearl House · Back room safe','pearl','filing',[pearl]],
  ['jewelry-stores-ee9e5c2b',-287,2227,'Blanc & Giroux','blanc','upstairs',[bg,sell]],
  ['safes-7c4f685b',-289,2214,'Blanc & Giroux · Upstairs safe','blanc','upstairs',[bg,['job',0,'Blanc & Giroux · second guide']]]
 ];
 const salons=[['salonperez',69],['hairbyclair',1767],['crosstowncutz',589],['clipfade',709],['onyxsalon',908],['abetteryou',1028],['bellissima',1148],['aucourant',1208],['sarasunisex',1292],['kurtsbarber',1492],['loriscott',1589],['barnaclebeauties',1673],['captainstarlings',2015],['gabrielwexler',2095]];
 const signature=s=>normalize(s).replace(/[^a-z0-9]/g,'');
 // These keys require the finish or nickname, since several watches have near-identical names.
 const watches={
  novaklaurentalcazarsteelopalinesalmon:12,novaklaurentargonauthautefantaisie:26,crowexoctanebobbyambrose:140,
  arkroyalashorechronographnavy:166,arkroyalashorecrocodialseafoam:194,crowexambassadordiamondsplatinum:216,
  novaklaurentargonautsteel:235,crowexambassadorsprunkplatinum:442,novaklaurenthautegrandeurplatinumlacqueredblue:478,
  arkroyalquantumnavy:599,crowexoctanekaleidoscopesapphiresgold:630,crowexambassadordiamondsgold:653,
  arkroyalashorechronographrose:671,crowexsubmergeratfacesteelblack:695,novaklaurenthautegrandeurplatinumlacqueredgreen:743,
  arkroyalashorecharlieoceanfog:778,crowexambassadorrosegold:837,crowexoctaneplutusplatinum:860,
  arkroyalashorecommodorebattleship:895,crowexambassadorbreakfastmarbellehotel:1010,crowexsubmergeyellowgoldgreen:1132,
  crowexoctanemidasleonidacarrierwarehouse:1175,arkroyalashoretitanicblackrose:1215,novaklaurenthautegrandeurplatinumlacqueredred:1244
 };
 const vehicles={diamondjubilee:895,dragongatefuria:1022,gentrifiercomet:1099,purpledrankemerus:1251,raulstempesta:1298,honeycombemerus:1190,dolcevitarsx:949,dragonflyvolatus:991,atlanticvolatus:758,avalanchesupervolito:788,typhoonsqualo:1372,preciosacheetah:1397};
 const safeTime={sunriserv:0,watsonsafe:58,palmer:113,brooks:294,cascara:397,janjak:516,guardia:555,saberyard:679,saberfac:739,carrier:856,chatfield:1003,nova:1076,farmfix:1175};
 const custom=new Map();
 const sections=['Safes','Watches','Cards','Dives','Cars','Banks','Mansions','Stashes','Salons','Places','Other'];let series='';
 let group='';
 function type(p){
  if(p.film?.group)return p.film.group;
  if(p.category==='safes'||p.category==='jewelry-stores'||p.film?.clips.some(c=>c[0]==='safes')||p.film?.place&&p.category!=='luxury-watches'&&p.category!=='barbers')return 'Safes';
  if(p.category==='luxury-watches')return 'Watches';
  if(p.category==='barbers')return 'Salons';
  if(p.bucket==='vehicles')return 'Cars';
  return 'Other';
 }
 function allows(p){return !!p.film&&(!group||group==='Mansions'&&p.estate&&Estates.bySlug.get(p.estate)?.group==='Mansions'||group==='Mine'&&custom.has(p.id)||type(p)===group&&(!series||p.category===series));}
 function filters(parent){
  const nav=make('div','film-filter');nav.setAttribute('aria-label','Filter video guides');
  for(const name of ['',...sections,'Mine']){
   if(name==='Mine'&&!custom.size)continue;
   const b=button(name||'All',()=>{series='';group=name;resultLimit=100;queueRender();updateResults();$('results-panel').scrollTop=0;});
   b.setAttribute('aria-pressed',String(name===group));nav.append(b);
  }
  parent.append(nav);
  if(group==='Cards'){
   const s=make('select','regionselect film-series');s.setAttribute('aria-label','Collectible card set');
   s.add(new Option('All card sets',''));
   for(const c of [...cats.values()].filter(c=>c.id.startsWith('cards-')&&points.some(p=>p.category===c.id&&p.film)).sort((a,b)=>a.name.localeCompare(b.name))){
    const cards=points.filter(p=>p.category===c.id&&p.film);s.add(new Option(c.name+' · '+cards.filter(p=>found.has(p.id)).length+'/'+cards.length+' found',c.id));
   }
   s.value=series;s.onchange=()=>{series=s.value;resultLimit=100;queueRender();updateResults();$('results-panel').scrollTop=0;};parent.append(s);
  }
 }

 function parse(raw){
  try{
   const u=new URL(String(raw).trim());if(u.protocol!=='https:'||u.username||u.password||u.port||u.href.length>1000)return null;
   const h=u.hostname.replace(/^www\./,''),p=u.pathname;
   if(['youtube.com','m.youtube.com','youtu.be'].includes(h)){
    const id=h==='youtu.be'?p.slice(1).split('/')[0]:p==='/watch'?u.searchParams.get('v'):p.match(/^\/(?:shorts|live|embed)\/([\w-]{11})(?:\/|$)/)?.[1];
    if(!/^[a-zA-Z0-9_-]{11}$/.test(id||''))return null;
    const t=(u.searchParams.get('t')||u.searchParams.get('start')||'').match(/^(?:(\d+)h)?(?:(\d+)m)?(\d+)s?$/);
    const secs=t?Math.min(86400,(Number(t[1])||0)*3600+(Number(t[2])||0)*60+Number(t[3])):0;
    return ['YouTube','https://www.youtube.com/watch?v='+id+(secs?'&t='+secs+'s':'')];
   }
   if((h==='tiktok.com'&&/^\/(?:@[\w.]+\/video\/\d{10,25}|t\/[\w-]+)\/?$/.test(p))||(['vm.tiktok.com','vt.tiktok.com'].includes(h)&&/^\/[\w-]+\/?$/.test(p)))return ['TikTok',u.origin+p];
  }catch{}
  return null;
 }
 function read(rows){
  if(!Array.isArray(rows))return;
  for(const row of rows.slice(0,3000)){
   if(!Array.isArray(row)||typeof row[0]!=='string'||row[0].length>160)continue;
   const ok=parse(row[1]);if(ok)custom.set(row[0],ok[1]);
  }
 }
 try{read(JSON.parse(LXSlots.store.getItem(tag)||'[]'));}catch{}
 function persist(){window.LXConnect?.schedule();
  try{LXSlots.store.setItem(tag,JSON.stringify([...custom]));return true;}catch{toast('Storage unavailable. The change lasts for this session.');return false;}
 }
 function updateCount(){
  if(group==='Mine'&&!custom.size)group='';const b=document.getElementById('video-preset');if(b)b.textContent='Videos';
 }
 function match(p){
  if(p.bucket==='weapons'||p.id.endsWith(':w'))return;
  const item=window.LXGuides?.entries[p.id];
  if(item&&Math.hypot(p.x-item[3],p.y-item[4])<5){
   const [ref,sec,name,x,y,group]=item;
   return {clips:[[ref,sec,name]],alias:name+' '+group+' '+library[ref][1],group};
  }
  const n=signature(p.name),cat=p.category,safe=cat==='safes';
  const row=hits.find(([id,x,y])=>p.id==='game:'+id||(id.startsWith(cat+'-')&&Math.hypot(p.x-x,p.y-y)<3));
  if(row){
   const [id,x,y,label,place,room,clips]=row;
   const old=p.name;p.name=label;
   return {clips,place,room,alias:old+' '+(place==='pearl'?'Pearl House Hair Salon backroom barbershop filing cabinet':place==='blanc'?'Blanc and Giroux jewelry Crowex 1632 Yasmani':'Kingpin Bowling')};
  }
  if(cat==='luxury-watches'){
   const id=n.replace(/^bgark/,'ark');if(Object.hasOwn(watches,id))return {clips:[['watches',watches[id],p.name]],alias:'Luxury watch location'};
  }
  if(cat==='standout-vehicles'&&Object.hasOwn(vehicles,n))return {clips:[['cars',vehicles[n],p.name+' location']]};
  if(Object.hasOwn(safeTime,p.ex?.id)&&(safe||cat==='illegal-operations'||cat==='criminal-compounds'))return {clips:[['safes',safeTime[p.ex.id],p.ex.n+' · safe']]};
  if(n==='carterminingboathouse'||n==='safecarterminingboathouse')return {clips:[['safes',1227,'Carter Mining Boathouse · safe']]};
  if(cat==='jewelry-stores'||safe){
   if(n==='rovaljewelry'||n==='saferovaljewelry')return {clips:[['job',265,'Roval Jewelry · Crowex job'],sell],alias:'Yasmani Crowex'};
   if(n==='covgari'||n==='safecovgari')return {clips:[['watch',338,'Covgari · Crowex job'],sell],alias:'Yasmani Crowex'};
   if(n==='rococorich')return {clips:[['novak',60,'Where to find the safe'],['novak',114,'Novak watch'],['novak',260,'Job payout']],alias:'Yasmani Novak watch'};
  }
  if(p.ex?.id==='yardsale'||n.includes('arthurmorganshat')&&n.includes('orchardavenue'))return {clips:[['hat',0,'Orchard Avenue yard sale']]};
  if(p.ex?.id==='emerus'||n.includes('royalrubyemerus'))return {clips:[['ruby',0,'Royal Ruby Emerus location'],['cars',1340,'Royal Ruby · second guide']]};
  if(cat==='barbers'){
   const s=salons.find(([name])=>n.startsWith(name));if(s)return {clips:[['salon',s[1],p.name+' · salon visit']]};
  }
 }
 function attach(p){
  let f=match(p);
  if(p.estate){
   const o=Estates.bySlug.get(p.estate), t=o.items[p.pick];
   const more=p.estateMain?o.clips:[t.video];
   const ids=new Set();let clips=[...more,...(f?.clips||[])].filter(([k,s])=>{let v=library[k][0]+'@'+s;if(ids.has(v))return false;ids.add(v);return true;});
   f={...f,clips,alias:(f?.alias||'')+' '+p.estateAlias,group:o.group==='Banks'||o.group==='Stashes'?o.group:f?.group};
  }
  p.film=f||custom.has(p.id)&&{clips:[]}||null;
  p.videoAlias=f?f.alias||'':'';
 }
 function loadSaved(rows){
  read(rows);persist();for(const p of points)if(custom.has(p.id)&&!p.film)p.film={clips:[]};updateCount();
  if(selected)renderDetail();
 }
 function filmLink(title,src,who){
  const a=link('',src);a.className='film-play';
  a.append(make('span','film-go','▶'));
  const line=make('span','film-name');line.append(make('b','',title),make('small','',who));a.append(line,make('span','outbound','↗'));return a;
 }
 function decorate(p,d){
  if(p.bucket==='weapons'||p.id.endsWith(':w'))return;
  const f=p.film,reportsFor=reports[f?.place],section=make('section',f?'films matched':'films');
  const more=make('details','more-films'),own=parse(custom.get(p.id)),name=p.name;
  if(f){
   section.append(make('div','film-caption','Video walkthroughs'));
   for(const [id,t,title] of f.clips){
    const [ref,channel]=library[id],label=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
    section.append(filmLink(title,'https://www.youtube.com/watch?v='+ref+(t?'&t='+t+'s':''),'YouTube · '+channel+' · '+label));
   }
   if(own)section.append(filmLink('My saved walkthrough',own[1],own[0]+' · This browser'));
   if(reportsFor){
    d.querySelector('.note.empty')?.remove();
    if(f.place==='blanc'||f.place==='pearl')d.querySelector('.flag.warn')?.remove();
    const path=make('div','film-steps');path.append(make('p','',reportsFor[1]),link('Guide source ↗',reportsFor[0]));
    const nav=make('div','film-nav');
    nav.append(button('Street view',()=>window.LXWalk.open(f.place)),button('Inside',()=>window.LXWalk.open(f.room)),button('3D map',()=>window.LXWalk.overview(f.place)));
    section.append(nav,path);
   }
  }
  more.append(make('summary','',f?'Find or save another video':'Find or save a walkthrough'));
  const search=make('div','video-search');
  const term=encodeURIComponent(['GTA 6',name,p.areaName,'walkthrough'].filter(Boolean).join(' '));
  search.append(link('Search YouTube ↗','https://www.youtube.com/results?search_query='+term),link('Search TikTok ↗','https://www.tiktok.com/search?q='+term));more.append(search);
  const form=make('form','save-film'),field=make('input'),submit=make('button','',own?'Update':'Save');
  field.type='url';field.inputMode='url';field.placeholder='YouTube or TikTok link';field.setAttribute('aria-label','Video URL for this pin');field.required=true;field.maxLength=1000;field.value=own?.[1]||'';
  form.append(field,submit);more.append(form,make('p','film-foot','Saved here and in your Intel backup. Sync is optional.'));
  const refresh=()=>{const ok=persist();if(!f?.clips?.length)p.film=custom.has(p.id)?{clips:[]}:null;updateCount();renderDetail();queueRender();if(ok)toast(custom.has(p.id)?'Video saved to this pin.':'Saved video removed.');};
  form.onsubmit=e=>{e.preventDefault();const ok=parse(field.value);if(!ok){field.setCustomValidity('Enter a direct HTTPS YouTube or TikTok video link.');field.reportValidity();return;}custom.set(p.id,ok[1]);refresh();};
  field.oninput=()=>field.setCustomValidity('');
  window.LXConnect?.suggest(p,form,field);
  if(own)more.append(button('Remove my video',()=>{custom.delete(p.id);refresh();},'linkbutton'));
  section.append(more);
  const codes=d.querySelector('.codes');
  if(f&&codes)codes.after(section);else if(f)(d.querySelector('.detail-area')||d.querySelector('h3')).after(section);
  else (d.querySelector('.meta')||d.querySelector('.detail-area')).after(section);
 }
 function pin(place){
  const p=points.find(q=>q.film?.place===place&&q.category!=='safes'&&q.category!=='luxury-watches'&&q.category!=='criminal-compounds');
  if(!p||!chapterAllowed(p))return false;selected=p;renderDetail();return true;
 }
 function restoreFilters(value){
  const valid=sections.includes(value?.group)||(value?.group==='Mine'&&custom.size);
  group=valid?value.group:'';
  series=group==='Cards'&&typeof value.series==='string'&&value.series.startsWith('cards-')&&cats.has(value.series)?value.series:'';
 }
 return {library,parse,attach,decorate,pin,updateCount,filters,allows,restoreFilters,filterState:()=>({group,series}),clear(){group='';series='';},choose(s){group=sections.find(n=>n.toLowerCase()===s)||'';series='';},replaceSaved(list){custom.clear();read(list);persist();for(const p of points)attach(p);updateCount();},backup:()=>[...custom],loadSaved};
})();

