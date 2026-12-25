'use strict';
// Clearer names for pins the sources leave blank or give one shared name.
// Used by the map and by tools/pages.js, so both always agree.
(function(global){
 const LANDCATS=new Set(['landmark-real','landmark-named','illegal-operations','criminal-compounds','convenience-stores','liquor-stores','pawn-shops','jewelry-stores','banks','bars-clubs','cafes','fast-food','gun-stores','garages','safehouses','contacts','gas-stations','electronics','barbers','tattoos','casual-street','footwear','sportswear','formal','thrift','souvenir-swimwear','mod-shops','pay-n-spray','payday-loans','car-washes','marinas','airports','public-services','sights','gyms','golf','mini-golf','train-stations','shooting-ranges']);
 const BADNAME=/^"?(Unnamed|ATMs?\b|Bus stops|Electric chargers|Basketball|Pool tables|Arcade|Safe$|Stunt jump|House [A-Z]")/i;
 // Too common to help anyone find a spot.
 const VAGUE=/^"?(Unnamed|Bridge|Bus Stop|Train Bridge|Marina|Airfield|Lake|Parking Lot|Lifeguard Tower|Tunnel|Road|House [A-Z]"?$|Building|Billboard|Parking Garage|Prison Building|Golf Carts|Water Tower|Train Crossing)/i;
 // Every pin in these categories shares one name: what to call a single one.
 const SHARED={atms:['ATMs','ATM'],'towable-atms':['ATM (Towable)','Towable ATM'],'bus-stops':['Bus stops','Bus stop'],'ev-chargers':['Electric chargers','EV charger'],basketball:['Basketball hoops','Basketball hoop'],pool:['Pool tables','Pool table'],arcade:['Arcade machines','Arcade machine'],'stunt-jumps':['Stunt jump','Stunt jump'],'under-the-bridge':['Under the Bridge','Bridge flight'],'knife-flights':['Knife Flight','Knife flight'],'base-jumps':['Base jump','Base jump'],meteorites:['Meteorite Fragment','Meteorite'],'cocaine-flamingos':['Cocaine Flamingo','Cocaine flamingo'],doubloons:['Doubloons','Doubloon'],murals:['1010 Murals','1010 mural'],'book-swaps':['Book Swaps','Book swap'],playlists:['Unique Playlists','Playlist'],marinas:['Marina','Marina'],airports:['Airfield','Airfield'],safes:['Safe','Safe']},CRATES={'Scoop Crate':'Scoop crate','Scoop Containers':'Scoop container'};
 const GENERIC={Bridge:'Bridge','Bus Stop':'Bus stop','Train Bridge':'Train bridge','Prison Building':'Prison building','Parking Lot':'Parking lot','Lifeguard Tower':'Lifeguard tower',Lake:'Lake'};
 const STREET=/\b(Ave|Avenue|St|Street|Dr|Drive|Rd|Road|Blvd|Way|Hwy|Highway|Causeway|Route \d+|Ln|Lane)$/;
 // "New World Center, 500 17th St, Miami Beach" gives "New World Center". Plain street addresses give nothing.
 function real(p){
  const first=String(p.realPlace||'').split(',')[0].trim();
  return p.realPlace?.includes(',')&&!/^[\d#]|^[A-Z0-9]{4}\+/.test(first)&&!STREET.test(first)&&first.length>3&&first.length<=48?first:'';
 }
 function grid(list,size=200){
  const cells=new Map();for(const p of list){const k=Math.floor(p.x/size)+','+Math.floor(p.y/size);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p)}
  return (p,reach,skip)=>{let best=null,d=reach;const cx=Math.floor(p.x/size),cy=Math.floor(p.y/size),n=Math.ceil(reach/size);
   for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const q of cells.get((cx+i)+','+(cy+j))||[]){if(q===p||skip?.(q))continue;const v=Math.hypot(q.x-p.x,q.y-p.y);if(v<=d){d=v;best=q}}
   return best?[best,d]:null};
 }
 const plain=s=>String(s).replace(/^"(.+?)"/,'$1').replace(/\s+/g,' ').trim();
 function where(p){
  const parts=String(p.area||p.near||'').split(',').map(s=>s.trim()).filter(Boolean);
  if(!parts.length)return '';
  return STREET.test(parts[0])?' on '+parts[0]:/ (Keys?|Islands?|County|Beach|Bay)$/.test(parts[0])||!parts[0].startsWith('The ')?' in '+parts[0]:' at '+parts[0];
 }
 // Changes p.name in place and keeps the source's own name in p.sourceName.
 function apply(points){
  const good=points.filter(p=>LANDCATS.has(p.category)&&!VAGUE.test(p.name)&&!p.ex?.ap),near=grid(good);
  const set=(p,name)=>{if(name!==p.name){p.sourceName=p.name;p.name=name}};
  // Open country has no area name in the source. Point at the closest known place instead.
  const far=p=>{const hit=near(p,1600);return hit?' '+Math.round(hit[1]/100)*100+' m from '+plain(hit[0].name):''};
  for(const p of points){
   for(const k of ['area','areaName'])if(p[k]?.includes(', '))p[k]=[...new Set(p[k].split(', '))].join(', ');
   if(p.ex)continue;
   if(/^Unnamed building$/i.test(p.name)){
    p.unnamed=true;const like=real(p);
    if(like)set(p,'Building based on '+like);
    else{const hit=near(p,90,q=>q.category===p.category&&q.name===p.name);set(p,hit?'Building near '+plain(hit[0].sourceName||hit[0].name):'Building'+(where(p)||far(p)))}
    continue;
   }
   const shared=SHARED[p.category],one=shared&&p.name===shared[0]?shared[1]:p.category==='landmark-named'||p.category==='landmark-real'?GENERIC[p.name]:p.category==='scoop-containers'?CRATES[p.name]:'';
   if(one){
    const hit=near(p,p.category==='safes'?150:110),d=hit?.[1];
    set(p,hit?(p.category==='safes'&&d<=40?one+' · ':one+' near ')+plain(hit[0].name):p.category==='safes'?one+' · '+(p.near||p.area||'unmarked spot'):one+(where(p)||far(p)));
    continue;
   }
   if(p.name.startsWith('"')){p.nickname=true;set(p,plain(p.name))}
  }
  return points;
 }
 const HOW={
  game_files:['From the game’s files','The position was read from the game’s own files.'],
  external_dataset:['Mapped by the community','Placed on the map by community mappers. Not checked in the game.'],
  screenshot_derived:['Matched to screenshots','Placed by comparing in-game screenshots with the map.'],
  description_derived:['Approximate','Placed from a written description, so look around the pin.'],
  verified_in_game:['Checked in the game','Someone visited this spot in the game.']
 };
 const api={apply,real,where,plain,grid,HOW,LANDCATS,BADNAME,VAGUE};
 if(typeof module==='object')module.exports=api;else global.LXNames=api;
})(globalThis);
