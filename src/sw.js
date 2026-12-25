const OPENMAP="gta6.fbritoferreira.com",VERSION="lx-7.0.0",SHELL=VERSION+"-shell",DATA="lx-3.0.0-data",TILES="lx-3.0.0-tiles";
const APP=["/","/roam.js?v=7.0.0","/roam.css?v=7.0.0","/source.js?v=7.0.0","/names.js?v=7.0.0","/spots.js?v=7.0.0","/pins.json?v=6.1.0","/browse.js?v=7.0.0","/browse.css?v=7.0.0","/qr.js?v=7.0.0","/play.js?v=7.0.0","/play.css?v=7.0.0","/expedition.js?v=7.0.0","/review.js?v=7.0.0","/expedition.css?v=7.0.0","/engine.js?v=7.0.0","/slots.js?v=7.0.0","/hundred.js?v=7.0.0","/story.js?v=7.0.0","/packs.js?v=7.0.0","/hub.js?v=7.0.0","/hub.css?v=7.0.0","/skyline.webp?v=5.9.0","/roads.bin?v=5.9.0","/collect.js?v=7.0.0","/tracker.js?v=7.0.0","/tracker.css?v=7.0.0","/hotspots.js?v=7.0.0","/cutaway.js?v=7.0.0","/studio.js?v=7.0.0","/studio.css?v=7.0.0","/vendor/three.min.js","/vendor/maplibre-gl.js","/vendor/maplibre-gl.css","/estates.css?v=7.0.0","/floors.js?v=7.0.0","/interiors.js?v=7.0.0","/properties.js?v=7.0.0","/estates.js?v=7.0.0","/field.css?v=7.0.0","/guides.js?v=7.0.0","/field.js?v=7.0.0","/connect.js?v=7.0.0","/planner.js?v=7.0.0","/blocks.json?v=5.9.0","/walk.js?v=7.0.0","/films.js?v=7.0.0","/streets.css?v=7.0.0","/extras.js?v=7.0.0","/core.js?v=7.0.0","/companion.js?v=7.0.0","/companion.css?v=7.0.0","/models.json","/city.js?v=7.0.0","/city.css?v=7.0.0","/vendor/leaflet.js","/vendor/leaflet.css","/manifest.webmanifest","/icon-192.png","/icon-512.png","/favicon.ico","/apple-touch-icon.png","/leonida-maskable-512.png","/leonida-16.png","/leonida-32.png","/leonida-48.png","/leonida-96.png","/leonida-180.png","/leonida-192.png","/leonida-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(APP)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("lx-")&&!k.startsWith("lx-area4-")&&![SHELL,DATA,TILES].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function trim(c,max){const k=await c.keys();
 if(k.length<=max)return;
 const keep=new Set(APP.map(p=>new URL(p,self.location.origin).href));
 for(const r of k.filter(r=>!keep.has(r.url)).slice(0,k.length-max))await c.delete(r);}
async function network(req,key,max,fallback){const c=await caches.open(key);try{const r=await fetch(req);if(r.ok||r.type==="opaque"){try{await c.put(req,r.clone());await trim(c,max);}catch(e){}}return r;}catch(e){const h=await c.match(req);if(h)return h;const region=await packed(req);if(region)return region;if(fallback){const f=await c.match(fallback);if(f)return f;}return new Response("Offline: resource not cached",{status:503});}}
async function packed(req){
 if(!req.url.includes('/room-')&&!req.url.includes('/tiles/')&&!req.url.endsWith('/map/data/places.json')&&!req.url.includes('/roads.bin'))return;
 // The tile source moved to its own domain in December 2026. Areas saved before then keep the old address.
 const at=new URL(req.url),moved=at.hostname===OPENMAP?'https://fbritoferreira.github.io/gta6'+at.pathname:'';
 for(const n of (await caches.keys()).filter(k=>k.startsWith('lx-area4-')).reverse()){
  const c=await caches.open(n),hit=await c.match(req)||(moved&&await c.match(moved));if(hit)return hit;
  // The room assets from 4.9 are byte-identical in this release.
  if(n.startsWith('lx-area4-room-')&&req.url.includes('/room-')){
   const old=new URL(req.url);old.searchParams.set('v',['4','9','0'].join('.'));
   const previous=await c.match(old.href);if(previous)return previous;
  }
 }
}
async function regional(req){
 const area=await packed(req);
 if(area&&area.type!=='opaque')return area;
 // Leaflet loads cross-origin images in no-cors mode. Never supply those
 // opaque responses when the area downloader needs to inspect a tile.
 if(req.mode==='cors')return fetch(req);
 return cached(req,TILES,180);
}
async function cached(req,key,max){const c=await caches.open(key),h=await c.match(req);return h||network(req,key,max);}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin===self.location.origin){if(/^\/places?\//.test(u.pathname))return;if(/^\/room-[a-z]+\.(?:webp|json)$/.test(u.pathname)){e.respondWith(packed(r).then(hit=>hit||cached(r,SHELL,220)));return;}if(u.pathname==='/skyline.webp'||u.pathname==='/roads.bin'||u.pathname==='/city.bin'||u.pathname==='/landmarks.bin'||u.pathname==='/shops.bin'||u.pathname==='/footprints.bin'||u.pathname==='/heights.json'||u.pathname.startsWith('/map-')||u.pathname==='/pins.json'||u.pathname==='/coastal.webp'||u.pathname.startsWith('/vendor/')){e.respondWith(cached(r,SHELL,220));return;}if(r.mode==="navigate"){e.respondWith(network(r,SHELL,220,"/"));return;}if(/\.(?:js|css|json|webmanifest|ico|png)$/.test(u.pathname)&&u.pathname!=="/sw.js"){e.respondWith(network(r,SHELL,220));return;}}if((u.hostname==="gta6help.com"&&u.pathname.startsWith("/map/data/"))||(u.hostname===OPENMAP&&u.pathname.startsWith("/data/"))){e.respondWith(network(r,DATA,18));return;}if((u.hostname===OPENMAP&&u.pathname.startsWith("/tiles/"))||(u.hostname==="raw.githubusercontent.com"&&u.pathname.startsWith("/fbritoferreira/gta6/main/public/tiles/"))){e.respondWith(regional(r));return;}if(u.hostname==="unpkg.com"&&/^\/(?:leaflet@1\.9\.4|maplibre-gl@4\.7\.1|three@0\.158\.0)\//.test(u.pathname))e.respondWith(cached(r,DATA,18));});
