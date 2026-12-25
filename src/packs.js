'use strict';
// Install deliberately small regions. Keep the latest four separate from transient tiles.
window.LXPacks=(()=>{
 const name='lx-area4-',meta='/offline-region.json',road='/roads.bin?v=5.9.0';
 let task=null;
 const supported=()=>window.isSecureContext&&'serviceWorker' in navigator&&'caches' in window;
 function tiles(center,theme){
  const urls=new Set();
  for(let z=0;z<=5;z++){
   const width=8192/(2**z),grid=4*2**z;
   const x=Math.floor((center.x+16384)/width),y=Math.floor((16384-center.y)/width);
   const n=z===5?3:z>=3?1:0;
   for(let dx=-n;dx<=n;dx++)for(let dy=-n;dy<=n;dy++){
    const i=x+dx,j=y+dy;
    if(i>=0&&i<grid&&j>=0&&j<grid)urls.add(OPEN+'/tiles/'+theme+'/'+z+'/'+z+','+j+','+i+'.webp');
   }
  }
  return [...urls];
 }
 const roomName=name+'room-',roomMeta='/offline-room.json',version='5.9.0';
 const size=n=>!Number.isFinite(n)?'Size unknown':n>=1048576?(n/1048576).toFixed(2)+' MB':Math.ceil(n/1024)+' KB';
 async function list(rooms=false){
  if(!supported())return [];
  const out=[];
  for(const k of (await caches.keys()).filter(k=>k.startsWith(name)&&k.startsWith(roomName)===rooms)){
   const c=await caches.open(k),r=await c.match(rooms?roomMeta:meta);
   if(!r)continue;
   const record={...await r.json(),key:k};
   const keys=new Set((await c.keys()).map(v=>v.url));
   if(rooms)record.stale=![version,['4','9','0'].join('.')].includes(record.version)||record.urls.some(u=>!keys.has(new URL(u,location.href).href));
   else{
    const urls=tiles(record.center,record.theme);
    record.missing=urls.filter(u=>!keys.has(u));record.total=urls.length;record.saved=urls.length-record.missing.length;
   }
   out.push(record);
  }
  return out;
 }
 async function execute(fn){
  if(!supported()||!hasDataset)throw Error('Load the map online first.');
  if(task)throw Error('Another download is running.');
  const t=task=new AbortController(),timer=setTimeout(()=>t.abort(),95000);
  try{
   await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Wait a moment for the app to install.')),20000))]);
   return await fn(t.signal);
  }finally{clearTimeout(timer);task=null}
 }
 async function save(cache,u,signal){
  let r=await fetch(u,{signal}).catch(e=>{if(signal.aborted)throw e});
  if(!r?.ok&&u.startsWith(LXSource.hosts[0]))r=await fetch(LXSource.hosts[1]+u.slice(LXSource.hosts[0].length),{signal});
  // Both sources say this tile does not exist: open water. Keep a marker, or a coastal area could never finish.
  if(r?.status===404&&u.startsWith(LXSource.hosts[0])){await cache.put(u,LXSource.water());return 0}
  if(!r?.ok||r.type==='opaque')throw Error('Unavailable file');
  const bytes=await r.clone().arrayBuffer();
  if(!bytes.byteLength)throw Error('Empty response');
  if(u===DATA&&!(await r.clone().json()).items?.length)throw Error('No live pins');
  if(u.endsWith('.json?v='+version)&&!(await r.clone().json()).id)throw Error('Invalid model');
  if(u.includes('.webp')&&!r.headers.get('content-type')?.includes('image/'))throw Error('Invalid image');
  await cache.put(u,r);return bytes.byteLength;
 }
 async function area(center,title,theme,progress=()=>{},old){
  return execute(async signal=>{
   if(!old&&(await list()).length>=4)throw Error('Remove an area to make space.');
   const key=old?.key||name+Date.now(),cache=await caches.open(key),urls=tiles(center,theme);
   const spec={center:{x:center.x,y:center.y},title:title.slice(0,40),theme,total:urls.length,at:Date.now()};
   let bytes=old?.bytes??0,finished=0,missing=old?old.missing:urls;
   try{
    if(!old){bytes+=await save(cache,DATA,signal);bytes+=await save(cache,road,signal)}
    const length=missing.length;
    for(let pass=0;pass<2&&missing.length;pass++){
     const work=missing.slice();missing=[];
     if(pass)await new Promise(r=>setTimeout(r,350));
     await Promise.all(Array.from({length:4},async()=>{
      while(work.length&&!signal.aborted){
       const u=work.shift();
       try{const n=await save(cache,u,signal);bytes+=n;finished++}catch{missing.push(u)}
       progress(finished,length,bytes,pass);
      }
     }));
     if(signal.aborted)throw Error('Download canceled.');
    }
    if(missing.length===urls.length)throw Error('No tiles available. Try again online.');
    Object.assign(spec,{saved:urls.length-missing.length,bytes:old&&!old.bytes?null:bytes,missing});
    await cache.put(meta,new Response(JSON.stringify(spec)));return spec;
   }catch(e){if(!old)await caches.delete(key);throw e}
  });
 }
 async function retry(key,progress){
  const pack=(await list()).find(p=>p.key===key);
  if(!pack)throw Error('This download was removed.');
  return area(pack.center,pack.title,pack.theme,progress,pack);
 }
 async function room(o,lev){
  return execute(async signal=>{
   const level=o.levels[lev],key=roomName+Date.now(),c=await caches.open(key);
   const art=new Set([level.model,...[...o.items,...o.waypoints||[]].filter(v=>v.level===level).map(v=>v.art).filter(Boolean)]);
   const urls=[...art].flatMap(k=>['json','webp'].map(ext=>'/room-'+k+'.'+ext+'?v='+version));
   let bytes=0;
   try{
    for(const u of urls)bytes+=await save(c,u,signal);
    const spec={slug:o.slug,lev,version,title:o.title+' · '+level.name,urls,bytes};
    await c.put(roomMeta,new Response(JSON.stringify(spec)));
    for(const p of await list(true))if(p.slug===o.slug&&p.lev===lev&&p.key!==key)await caches.delete(p.key);
    return spec;
   }catch(e){await caches.delete(key);throw e}
  });
 }
 window.addEventListener('online',async()=>{
  try{for(const p of await list())if(!task&&p.missing.length)await retry(p.key)}catch{}
  window.dispatchEvent(new Event('lxdownloads'));
 });

 // A manifest is written first. Cache entries themselves are the download log,
 // including after a reload, a connection loss or a stop partway through a batch.
 const tripName=name+'trip-',tripMeta='/offline-trip.json';
 function tripUrls(info){
  const out=new Set([DATA,road]);
  for(const item of info.rooms)for(const art of item.art)if(/^[a-z0-9-]+$/.test(art))
   for(const ext of ['json','webp'])out.add('/room-'+art+'.'+ext+'?v='+version);
  const theme=info.theme==='day'?'day':'night';
  for(const center of info.stops)for(const u of tiles(center,theme))out.add(u);
  return [...out]
 }
 async function inspect(key){
  const c=await caches.open(key),file=await c.match(tripMeta);
  if(!file)return;
  const record=await file.json();
  if(record.slot!==LXSlots.id)return;
  const keys=new Set((await c.keys()).map(r=>r.url)),urls=tripUrls(record);
  const missing=urls.filter(u=>!keys.has(new URL(u,location.href).href));
  // Recover byte totals after a reload, eviction or a previous uncounted transfer.
  const count=urls.length-missing.length;
  if(record.counted!==count){
   const gaps=new Set(missing);let bytes=0;
   for(const url of urls)if(!gaps.has(url)){
    const file=await c.match(url);if(file)bytes+=(await file.blob()).size
   }
   record.bytes=bytes;record.counted=count;
  }
  return {...record,key,total:urls.length,missing}
 }
 async function trips(){
  if(!supported())return [];
  const keys=(await caches.keys()).filter(k=>k.startsWith(tripName));
  return (await Promise.all(keys.map(inspect))).filter(Boolean).reverse()
 }
 async function downloadTrip(info,progress){
  return execute(async signal=>{
   const key=info.key||tripName+Date.now();
   if(!key.startsWith(tripName)||info.slot!==LXSlots.id)throw Error('Choose a trip for this save.');
   const c=await caches.open(key);
   const metadata=()=>c.put(tripMeta,new Response(JSON.stringify(record)));
   const record=info.key?(await (await c.match(tripMeta)).json()):info;
   if(record.slot!==LXSlots.id)throw Error('Switch to the original save.');
   await metadata();
   const r=await inspect(key),work=r.missing.slice();let done=r.total-work.length;
   record.bytes=r.bytes;progress(done,r.total,record.bytes);
   await Promise.all(Array.from({length:5},async()=>{
    while(work.length&&!signal.aborted){
     const path=work.shift();
     try{const bytes=await save(c,path,signal);record.bytes+=bytes;done++}catch{}
     progress(done,r.total,record.bytes)
    }
   }));
   record.counted=done;record.version=version;
   await metadata();
   return await inspect(key)
  })
 }

 return {tiles,list,trips,downloadTrip,size,download:area,retry,room,supported,running:()=>!!task,stop:()=>task?.abort(),remove:k=>k.startsWith(name)&&caches.delete(k)};
})();
