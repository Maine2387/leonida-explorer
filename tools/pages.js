'use strict';
// Plain pages that search engines and link previews can read: one per category and
// one per place worth its own page, plus the sitemap. build.js writes them to dist/.
(function(global){
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’"]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'');
 const n=v=>String(v).replace(/\B(?=(\d{3})+$)/g,',');
 const EDGE={left:-10400,top:10400,width:13600,height:18600};
 const SOURCE={gtavimap:['GTAVIMap by jeanropke','https://jeanropke.github.io/GTAVIMap/'],gtadb:['GTADB (CC BY 4.0)','https://map.gtadb.org'],gta6help:['GTA6Help (CC BY 4.0)','https://gta6help.com/map/data/'],openmap:['Open GTA 6 Map (CC BY 4.0)','https://github.com/fbritoferreira/gta6']};
 const HIDE=new Set(['landmark-unnamed']);

 function build({pins,updated,names,hundred,site}){
  const out={},urls=[];
  const all=names.apply(pins.map(p=>({...p,id:p.key})));
  const cats=new Map();for(const p of all){if(!cats.has(p.category))cats.set(p.category,{id:p.category,name:p.categoryName,group:p.group,list:[]});cats.get(p.category).list.push(p)}
  const area=p=>p.area||p.near||'';
  const repeats={};for(const p of all)repeats[p.name]=(repeats[p.name]||0)+1;
  // A place gets a page when there is something to say about it beyond its position.
  const special=p=>!HIDE.has(p.category)&&!p.unnamed&&!names.VAGUE.test(p.sourceName||p.name)&&!p.id.endsWith(':w')&&repeats[p.name]<=3&&!/^cards-/.test(p.category)&&(p.photoUrl||(p.note||'').length>40||names.real(p)||['banks','airports','sights','safehouses','public-services','criminal-compounds','illegal-operations'].includes(p.category));
  const taken=new Set(),page=new Map();
  for(const p of all.filter(special).sort((a,b)=>a.id<b.id?-1:1)){
   let s=slug(p.name)||'place';if(taken.has(s))s=slug(p.name+' '+(area(p).split(',')[0]||p.categoryName));
   if(taken.has(s))s+='-'+slug(p.id).slice(-6);
   if(taken.has(s))continue;taken.add(s);page.set(p.id,'/place/'+s+'/');
  }
  const paged=all.filter(p=>page.has(p.id)),near=names.grid(paged,400);
  const catUrl=c=>'/places/'+c+'/',mapUrl=p=>'/?place='+encodeURIComponent(p.id);
  const goal=c=>hundred.lines.find(l=>[...l.pins||[],...l.near||[]].includes(c));
  const one=c=>c.name.toLowerCase().replace(/^atms$/,'ATM').replace(/ies$/,'y').replace(/([^s])s$/,'$1');
  const crumb=list=>({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:list.map(([name,u],i)=>({'@type':'ListItem',position:i+1,name,item:site+u}))});

  function shell(path,{title,about,body,trail,data=[]}){
   urls.push(path);
   const ld=[...data,...trail?[crumb([...trail,[title.split(' | ')[0],path]])]:[]];
   out[path.slice(1)+'index.html']=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(about)}">
<link rel="canonical" href="${site+path}"><meta name="theme-color" content="#0a1d37">
<meta property="og:type" content="website"><meta property="og:site_name" content="Leonida Explorer"><meta property="og:title" content="${esc(title.split(' | ')[0])}"><meta property="og:description" content="${esc(about)}"><meta property="og:url" content="${site+path}"><meta property="og:image" content="${site}/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Vice City in 3D on Leonida Explorer"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/places.css">
${ld.map(d=>'<script type="application/ld+json">'+JSON.stringify(d).replace(/</g,'\\u003c')+'</script>').join('\n')}
</head><body>
<header><a class="logo" href="/">Leonida Explorer</a><nav><a href="/places/">All places</a><a class="go" href="/">Open the map</a></nav></header>
<main>
${trail?'<p class="trail">'+trail.map(([t,u])=>`<a href="${u}">${esc(t)}</a>`).join(' <span aria-hidden="true">/</span> ')+'</p>':''}
${body}
</main>
<footer><p>An unofficial fan map. Grand Theft Auto and its names belong to Rockstar Games and Take-Two Interactive. Locations come from community sources and can be approximate.</p><p>Data: <a href="https://gta6help.com/map/data/">GTA6Help</a>, including GTAVIMap and GTADB. Map: <a href="https://github.com/fbritoferreira/gta6">Open GTA 6 Map</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</p></footer>
</body></html>
`;
  }
  // Every pin of a category over the whole state.
  function overview(list,label){
   const r=list.length>150?70:list.length>40?95:130;
   return `<a class="state" href="/" aria-label="Open the map"><img src="/leonida.webp" width="900" height="1231" alt="Map of Leonida showing ${esc(label)}"><svg viewBox="0 0 ${EDGE.width} ${EDGE.height}" aria-hidden="true">${list.filter(p=>p.x>EDGE.left&&p.x<EDGE.left+EDGE.width&&p.y<EDGE.top&&p.y>EDGE.top-EDGE.height).map(p=>`<circle cx="${Math.round(p.x-EDGE.left)}" cy="${Math.round(EDGE.top-p.y)}" r="${r}"/>`).join('')}</svg></a>`;
  }
  // The map tiles around one spot, 1 metre per pixel, with the spot in the middle.
  function closeup(p){
   const W=960,H=440,S=512,X=p.x+16384,Y=16384-p.y,imgs=[];
   for(let x=Math.floor((X-W/2)/S);x*S<X+W/2;x++)for(let y=Math.floor((Y-H/2)/S);y*S<Y+H/2;y++)if(x>=0&&y>=0&&x<64&&y<64)imgs.push(`<img loading="lazy" alt="" src="https://gta6.fbritoferreira.com/tiles/day/4/4,${y},${x}.webp" onerror="this.remove()" style="left:calc(50% + ${Math.round(x*S-X)}px);top:calc(50% + ${Math.round(y*S-Y)}px)">`);
   return `<a class="closeup" href="${mapUrl(p)}" aria-label="Open ${esc(p.name)} on the map">${imgs.join('')}<span class="spot"></span></a>`;
  }
  const row=p=>`<li><a href="${page.get(p.id)||mapUrl(p)}">${esc(p.name)}</a>${area(p)?`<small>${esc(area(p))}</small>`:''}</li>`;

  const shown=[...cats.values()].filter(c=>!HIDE.has(c.id));
  for(const c of shown){
   const g=goal(c.id),list=c.list.filter(p=>!p.unnamed),groups=new Map();
   for(const p of list){const a=area(p).split(',').pop().trim()||'Elsewhere in Leonida';if(!groups.has(a))groups.set(a,[]);groups.get(a).push(p)}
   const order=[...groups].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]));
   const counts=g?.pins?.includes(c.id)?`These count toward the ${g.name} line of the 100% checklist, which asks for ${n(g.need)}${g.total>g.need?' of '+n(g.total):''}. ${g.tip}`:g?`They go with the ${g.name} line of the 100% checklist. ${g.tip}`:'';
   const top=order.filter(([a,l])=>a!=='Elsewhere in Leonida'&&l.length>1&&list.length>8).slice(0,3).map(([a,l])=>a+' ('+l.length+')').join(', ');
   shell(catUrl(c.id),{title:`${c.name} in GTA 6: ${list.length===1?'location':'all '+n(list.length)+' locations'} | Leonida Explorer`,
    about:`${n(list.length)} mapped ${list.length===1&&!/ and |&/.test(c.name)?one(c):c.name.toLowerCase()} in GTA 6, listed by area with an interactive map.${top?' Most are in '+top+'.':''}`.slice(0,300),
    trail:[['Map','/'],['All places','/places/']],
    body:`<h1>${esc(c.name)} in GTA 6</h1><p class="lead">${n(list.length)} mapped ${list.length===1?'location':'locations'} across Leonida.${top?' Most are in '+esc(top)+'.':''}</p>${counts?`<p>${esc(counts)}</p>`:''}
<div class="split"><div>${order.map(([a,l])=>`<section><h2>${esc(a)} <small>${l.length}</small></h2><ul class="list">${l.sort((x,y)=>x.name.localeCompare(y.name)).map(row).join('')}</ul></section>`).join('\n')}</div><aside>${overview(list,c.name.toLowerCase())}<p class="cap">${esc(c.name)} on the map of Leonida</p></aside></div>`});
  }
  const groups=new Map();for(const c of shown){if(!groups.has(c.group))groups.set(c.group,[]);groups.get(c.group).push(c)}
  shell('/places/',{title:'Every GTA 6 location by category | Leonida Explorer',about:`Browse ${n(all.length)} mapped GTA 6 locations in ${shown.length} categories: banks, safes, collectibles, cards, stunts, shops, cars and landmarks across Leonida.`,trail:[['Map','/']],
   body:`<h1>Every location in Leonida</h1><p class="lead">${n(all.length)} mapped spots in ${shown.length} categories. Lists contain spoilers.</p>${[...groups].map(([g,l])=>`<section><h2>${esc(g)}</h2><ul class="cats">${l.sort((a,b)=>a.name.localeCompare(b.name)).map(c=>`<li><a href="${catUrl(c.id)}">${esc(c.name)}<small>${n(c.list.filter(p=>!p.unnamed).length)}</small></a></li>`).join('')}</ul></section>`).join('\n')}`});

  for(const p of paged){
   const c=cats.get(p.category),how=names.HOW[p.verification],g=goal(p.category),src=SOURCE[p.source],around=[];
   const skip=new Set([p.id]);for(let i=0;i<6;i++){const hit=near(p,1500,q=>skip.has(q.id)||q.name===p.name);if(!hit)break;skip.add(hit[0].id);around.push(hit)}
   const facts=[['Area',area(p)],['Real-life place',p.realPlace],['How it was placed',how&&how[1]],['Last checked',p.lastChecked],['Game coordinates',`X ${Math.round(p.x)}, Y ${Math.round(p.y)}`],['100% checklist',g&&`${g.name}: ${n(g.need)} needed`]].filter(f=>f[1]);
   const mixed=/ and |&/.test(c.name),kind=/^landmark-/.test(c.id)?'Landmark':mixed?'':one(c).replace(/^./,x=>x.toUpperCase()),lead=kind?kind+(area(p)?' in '+area(p):''):c.name+(area(p)?', '+area(p):'');
   const near1=around[0]&&` It is ${Math.round(around[0][1])} m from ${around[0][0].name}.`;
   shell(page.get(p.id),{title:`${p.name}: GTA 6 location | Leonida Explorer`,
    about:`Where to find ${p.name} in GTA 6${area(p)?', in '+area(p):''}.${p.realPlace&&names.real(p)?' Based on '+names.real(p)+'.':''}${near1||''}`.slice(0,300),
    trail:[['Map','/'],['All places','/places/'],[c.name,catUrl(c.id)]],
    body:`<h1>${esc(p.name)}</h1><p class="lead">${esc(lead)}</p>
${p.photoUrl?`<figure><img src="${esc(p.photoUrl)}" width="320" height="180" alt="${esc(p.name)} in the game" onerror="this.closest('figure').remove()"><figcaption>In-game photo via GTA6Help. Game imagery © Rockstar Games.</figcaption></figure>`:''}
${p.note&&!/^code\s*\d+$/i.test(p.note.trim())?`<p>${esc(p.note)}</p>`:''}
<p><a class="go" href="${mapUrl(p)}">Open on the map</a>${Number.isFinite(p.x)?` <a class="go go-2" href="/?walk=${Math.round(p.x)},${Math.round(p.y)}">Walk there in 3D</a>`:''}</p>
${closeup(p)}
<dl>${facts.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
${around.length?`<h2>Nearby</h2><ul class="list">${around.map(([q,d])=>`<li><a href="${page.get(q.id)}">${esc(q.name)}</a><small>${esc(q.categoryName)} · ${Math.round(d)} m</small></li>`).join('')}</ul>`:''}
<p class="cap">Location from ${src?`<a href="${src[1]}">${esc(src[0])}</a>`:'community data'}.</p>`});
  }
  out['robots.txt']=`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`;
  out['sitemap.xml']=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/',...urls].map(u=>`<url><loc>${site+u}</loc>${updated?`<lastmod>${updated}</lastmod>`:''}</url>`).join('\n')}\n</urlset>\n`;
  out['404.html']=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Not on the map | Leonida Explorer</title><link rel="stylesheet" href="/places.css"></head><body><header><a class="logo" href="/">Leonida Explorer</a></header><main><h1>Not on the map</h1><p class="lead">That page does not exist. The place may have been renamed.</p><p><a class="go" href="/">Open the map</a> <a href="/places/">Browse all places</a></p></main></body></html>\n`;
  return out;
 }
 if(typeof module==='object')module.exports=build;else global.LXPages=build;
})(globalThis);
