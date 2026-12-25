'use strict';
// Where the pins and map tiles come from, and what to use when a source is down.
// Pins: GTA6Help live, then the copy in this site. Tiles: the project's own site,
// then its public GitHub repo, then the wide-zoom copy in this site.
window.LXSource=(()=>{
 const PINS='https://gta6help.com/map/data/places.json',OWN='/pins.json?v=6.1.0';
 const hosts=['https://gta6.fbritoferreira.com/tiles/','https://raw.githubusercontent.com/fbritoferreira/gta6/main/public/tiles/'];
 const own={day:'/map-day.bin?v=6.1.0',night:'/map-night.bin?v=6.1.0'},DEEP=2;
 let at=0,moved=0,usingOwn=false;const checked=[],packs={};
 const path=(theme,z,x,y)=>(theme==='day'?'day':'night')+'/'+z+'/'+z+','+y+','+x+'.webp';
 const picture=r=>r.ok&&/^image\//.test(r.headers.get('content-type')||'');
 function limit(ms){const c=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal}

 // Every tile at the widest zoom has land in it, so a missing one means the source is broken, not open water.
 function works(i){
  const old=checked[i];if(old&&Date.now()-old.at<60000)return old.ok;
  const ok=fetch(hosts[i]+path('day',0,1,2),{signal:limit(9000),cache:'no-store'}).then(picture).catch(()=>false);
  checked[i]={at:Date.now(),ok};return ok;
 }
 function state(){return {pins:pinState,tiles:usingOwn?'own':at?'mirror':'live'}}
 const tell=()=>window.dispatchEvent(new Event('lxsource'));
 function step(i){if(at===i){at=i+1;moved=Date.now();tell()}}
 function first(){
  if(at&&Date.now()-moved>300000){at=0;checked.length=0}
  // Saved areas are stored under the first address, so look there when offline.
  return navigator.onLine?at:0;
 }
 // Bytes of one tile. null means open water. Throws only when no source has it.
 async function tile(theme,z,x,y){
  for(let i=first();i<hosts.length;i++){
   let status=0;
   try{const r=await fetch(hosts[i]+path(theme,z,x,y),{signal:limit(20000)});status=r.status;if(r.headers.get('x-lx-water'))return null;if(picture(r))return await r.arrayBuffer()}catch{}
   if(await works(i)){if(status===404)return null}
   else step(i);
  }
  const copy=await saved(theme,z,x,y);
  if(copy&&!usingOwn){usingOwn=true;tell()}
  return copy;
 }
 function pack(theme){
  const key=theme==='day'?'day':'night';
  return packs[key]||=fetch(own[key]).then(r=>{if(!r.ok)throw Error('No saved map');return r.arrayBuffer()}).then(b=>{
   const n=new DataView(b).getUint32(0,true);
   return {b,start:4+n,index:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))};
  }).catch(e=>{delete packs[key];throw e});
 }
 // Closer zooms are cut from the nearest wide tile. Blurry, but in the right place.
 async function saved(theme,z,x,y){
  const p=await pack(theme),d=Math.max(0,z-DEEP),at=p.index[[z-d,y>>d,x>>d]];
  if(!at)return null;
  const bytes=p.b.slice(p.start+at[0],p.start+at[0]+at[1]);
  if(!d)return bytes;
  const whole=await createImageBitmap(new Blob([bytes])),n=2**d,w=whole.width/n;
  const c=document.createElement('canvas');c.width=c.height=512;
  c.getContext('2d').drawImage(whole,(x%n)*w,(y%n)*w,w,w,0,0,512,512);whole.close?.();
  return (await new Promise(r=>c.toBlob(r,'image/webp',.8))).arrayBuffer();
 }

 // The flat map uses plain images, so a tile is replaced only after it fails.
 function layer(theme,options){
  const L=window.L,kind=L.TileLayer.extend({
   getTileUrl(c){const z=this._getZoomForUrl();return hosts[Math.min(first(),hosts.length-1)]+path(theme,z,c.x,c.y)},
   createTile(c,done){const img=L.TileLayer.prototype.createTile.call(this,c,done);img.dataset.at=[this._getZoomForUrl(),c.x,c.y].join();return img},
   _removeTile(key){const src=this._tiles[key]?.el.src;L.TileLayer.prototype._removeTile.call(this,key);if(src?.startsWith('blob:'))URL.revokeObjectURL(src)}
  }),out=new kind('',options);
  out.on('tileerror',async({tile:img})=>{
   if(img.dataset.retried)return;img.dataset.retried='1';
   try{const b=await tile(theme,...img.dataset.at.split(',').map(Number));if(b&&img.isConnected)img.src=URL.createObjectURL(new Blob([b]))}catch{}
  });
  return out;
 }

 let pinState='live';
 // A reply that is not a full pin list is treated the same as no reply.
 const rows=d=>Array.isArray(d)?d:d?.items||d?.places||[];
 function usable(d,least=5000){
  const list=rows(d);
  return list.length>=least&&list.filter(p=>p&&(p.key||p.id)&&p.category&&Number.isFinite(Number(p.x))&&Number.isFinite(Number(p.y))).length>=list.length*.95;
 }
 async function json(url,ms){const r=await fetch(url,{signal:limit(ms)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
 async function pins(){
  try{const d=await json(PINS,15000);if(!usable(d))throw Error('Pin list is incomplete');pinState='live';return {rows:rows(d),updated:d.updated||'',own:false}}
  catch(e){console.warn('Live pins unavailable, using the saved copy.',e.message);const d=await json(OWN,30000);if(!usable(d))throw Error('No pins available');pinState='own';tell();return {rows:rows(d),updated:d.updated||'',own:true}}
 }
 // Stands in for an open-water tile inside a saved area.
 const water=()=>new Response(Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png','x-lx-water':'1'}});
 window.addEventListener('online',()=>{at=0;usingOwn=false;checked.length=0});
 return {tile,layer,pins,usable,state,hosts,own,water};
})();
