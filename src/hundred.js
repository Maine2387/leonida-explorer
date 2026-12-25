'use strict';
// The game's own 100% checklist: 35 lines, each with the amount it asks for.
// Targets come from the guides in refs. Pins you mark found fill a line in when one
// pin equals one step. Everything else is a number you copy from the pause menu.
(function(global){
 const refs=[
  ['Output Lag: all 35 lines','https://outputlag.com/guides/gta-6-100-percent-completion/'],
  ['Push Square: 100% checklist','https://www.pushsquare.com/guides/gta-6-100percent-completion-checklist']
 ];
 const groups=[['story','Story & jobs'],['world','Exploration & activities'],['find','Discovery']];
 const cards=['jack-of-hearts','nine1nine','delights','hooker','ratface','eduni','amhero','bywrestling','clubfutbol','flamingos','manatees','narcos','penetrators','swingers','wrath','corkers','panic','pounders'].map(s=>'cards-'+s);
 // The 22 bank jobs in the game's own order. Jobs 15 to 22 also have a vault.
 const jobs=['game:banks-56f225cb','game:banks-c788f3eb','gtadb:L2842','game:banks-95c0d869','game:banks-8281a7a5','game:banks-0fe0d05e','game:banks-4269382a','game:banks-db248371','game:banks-56e036dd','game:banks-e5c5b2b5','game:banks-9990c3b6','game:banks-3a63f575','gtadb:L3860','game:banks-61636255','game:banks-30c7458c','game:banks-03523498','game:banks-7c4e6d30','game:banks-ebad63c5','game:banks-97d69e02','game:banks-dfaaf86e','game:banks-b7916e5c','game:banks-250d47ee'];
 // Robbery lines: rob lists the pin categories, or ids lists exact pins. mark is what you tick on the pin.
 // id, group, name, needed, total in the game, how it is counted, options
 const L=(id,group,name,need,total,tip,o={})=>({id,group,name,need,total,tip,count:'each',step:1,...o});
 const lines=[
  L('story','story','Story',1,1,'Finish the main story. The checklist itself only appears in the pause menu after the credits.',{count:'story'}),
  L('tasks','story','Optional tasks',100,100,'Side missions and purple map markers. Main missions do not count.'),
  L('gangs','story','Gang operations',39,39,'Yellow map icons. Take every key valuable or the operation stays open.',{rob:['illegal-operations','criminal-compounds'],mark:'rob'}),
  L('banks','story','Bank jobs',22,22,'Empty both the cash drawer and the safe.',{ids:jobs,mark:'rob',ch:3}),
  L('payday','story','Payday Loan jobs',7,7,'Rob each store once.',{pins:['payday-loans'],rob:['payday-loans'],mark:'rob',ch:3}),
  L('smash','story','Smash ’n’ Grabs',34,35,'Pawn shops and jewelry stores. The back room safe has to be emptied too.',{rob:['jewelry-stores','pawn-shops'],mark:'rob'}),
  L('stickups','story','Stick Ups',50,91,'Convenience stores, liquor stores and fast food.',{rob:['convenience-stores','liquor-stores','fast-food'],mark:'rob'}),
  L('narcotics','story','Narcotics fenced',100000,100000,'Sell to any fence. Stock you have not sold does not count.',{money:true,step:5000,near:['pawn-shops']}),
  L('jewelry','story','Jewelry fenced',100000,100000,'Sell jewelry store loot to any fence.',{money:true,step:5000,near:['jewelry-stores','pawn-shops']}),
  L('bills','story','Marked bills fenced',250000,250000,'Cash from banks and payday loan stores, sold to a fence.',{money:true,step:10000,near:['banks','payday-loans'],ch:3}),
  L('vaults','story','Vaults hit',8,8,'The large banks. They open during Chapter 4.',{ids:jobs.slice(14),mark:'vault',ch:4}),
  L('vehicles-sold','story','Vehicles fenced',200000,200000,'Vehicle sales, including wish list jobs and Pay ’n’ Spray.',{money:true,step:10000,near:['pay-n-spray'],ch:2}),
  L('kenton','world','Kenton sets',5,7,'Listed under Progress, Characters, Kenton Rees. Underwater discoveries need all seven.',{near:['kenton-relics','kenton-treasures']}),
  L('cards','world','Collectible card sets',15,18,'Only full sets count. A set is complete here once you mark one copy of each of its cards.',{pins:cards,count:'sets'}),
  L('scans','world','WAiNK locations scanned',100,100,'Any 100 scan locations.',{pins:['waink-scans']}),
  L('underwater','world','Underwater discoveries',33,33,'Every dive site counts.',{pins:['underwater']}),
  L('reading','world','Magazines, books & comics',30,34,'Duplicates do not count, so copies of one title count once here.',{pins:['reading'],near:['book-swaps'],count:'titles'}),
  L('meditation','world','Meditation spots',15,18,'Outdoor spots count once for Jason and once for Lucia. Add the second visit with +.',{pins:['meditations']}),
  L('flamingos','world','Cocaine flamingos',100,125,'Look for black and white beaks. The lawn decorations do not count.',{pins:['cocaine-flamingos']}),
  L('playlists','world','Unique playlists',2,2,'Shown under Progress, Collections, Exploration once you find the first.',{near:['playlists']}),
  L('styles','world','Discovered styles',70,79,'Listed under Progress, Collections, Discovered Styles.'),
  L('races','world','Unique races won',30,40,'Mark a race pin found when you win it.',{pins:['races']}),
  L('race-golds','world','Race challenge golds',10,13,'Mark a challenge pin found when you have gold. One guide lists 30, but there are only 13 challenges.',{pins:['race-challenges']}),
  L('range-golds','world','Shooting range golds',42,42,'Each range has several challenges. Buy the waiver pass first.',{near:['shooting-ranges']}),
  L('games','world','Video games played',4,4,'Starting a game is enough. Three are on Jason’s console and one is in the arcades.',{near:['arcade']}),
  L('pool','world','Pool opponents beaten',5,7,'Listed under Progress, Activities, Sports, Pool.',{near:['pool']}),
  L('minigolf','world','Mini golf courses',2,3,'Full-size golf courses do not count.',{pins:['mini-golf']}),
  L('hoops','world','Basketball hoops',90,100,'Each hoop counts once.',{pins:['basketball']}),
  L('drones','world','Drone time trials',42,42,'Beat par on the first two at a site to open the third.',{pins:['drone-races']}),
  L('stunts','world','Stunts',300,397,'Stunt jumps, flights under bridges, knife flights and base jumps, in any mix.',{pins:['stunt-jumps','under-the-bridge','knife-flights','base-jumps']}),
  L('challenges','world','Challenges',70,80,'Many finish on their own, so check these late.'),
  L('decks','world','Bret’s target decks',15,15,'Jason only. Clean head or heart shots keep a carcass pristine.'),
  L('base-vehicles','find','Base model vehicles scanned',200,277,'Scan with the WAiNK app. Boats and aircraft count. Standout vehicles do not.'),
  L('weapons','find','Standard issue weapons',50,66,'Holding a weapon once is enough.',{near:['gun-stores']}),
  L('animals','find','Animals studied',100,255,'Watch them through binoculars. No hunting needed.')
 ];
 const byId=new Map(lines.map(l=>[l.id,l])),byPin=new Map();
 for(const l of lines)for(const c of l.pins||[])byPin.set(c,l);
 const byRob=new Map(),byJob=new Map(),put=(m,k,l)=>{if(!m.has(k))m.set(k,[]);m.get(k).push({line:l,mark:l.mark})};
 for(const l of lines){for(const c of l.rob||[])put(byRob,c,l);for(const id of l.ids||[])put(byJob,id,l)}
 // Which robbery lines a pin belongs to, and the mark each one needs.
 const robbery=p=>byJob.get(p.id)||(p.id.endsWith(':w')?[]:byRob.get(p.category))||[];
 // Two pins on one shop count once.
 function robbed(list){const kept=[];for(const p of list)if(!kept.some(q=>q.category===p.category&&Math.hypot(q.x-p.x,q.y-p.y)<20))kept.push(p);return kept.length}
 const title=p=>String(p.name).replace(/\s*\([^)]*\)\s*$/,'').normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
 const max=l=>l.money?99999999:l.total;
 function auto(l,cats,found,logged){
  if(l.count==='story')return logged?.done&&logged.done>=logged.total?1:0;
  if(l.ids)return l.ids.filter(id=>found.has(id+'~'+l.mark)).length;
  if(l.rob)return robbed(l.rob.flatMap(c=>cats.get(c)||[]).filter(p=>found.has(p.id+'~'+l.mark)||l.pins&&found.has(p.id)));
  if(!l.pins)return 0;
  if(l.count==='sets')return l.pins.filter(c=>{const a=cats.get(c)||[];if(!a.length)return false;const got=new Set(a.filter(p=>found.has(p.id)).map(p=>p.name));return a.every(p=>got.has(p.name));}).length;
  const hit=l.pins.flatMap(c=>cats.get(c)||[]).filter(p=>found.has(p.id));
  return l.count==='titles'?new Set(hit.map(title)).size:hit.length;
 }
 // The higher of the pins you marked and the number you typed wins, so neither one can undo the other.
 function status({points=[],found=new Set(),counts=new Map(),logged=null}={}){
  const cats=new Map();for(const p of points){if(!byPin.has(p.category)&&!byRob.has(p.category))continue;if(!cats.has(p.category))cats.set(p.category,[]);cats.get(p.category).push(p);}
  return lines.map(l=>{
   const a=Math.min(max(l),auto(l,cats,found,logged)),typed=Math.min(max(l),counts.get(l.id)||0),value=Math.max(a,typed);
   return {...l,auto:a,typed,value,done:value>=l.need,left:Math.max(0,l.need-value),pct:Math.min(1,value/l.need)};
  });
 }
 function summary(rows){return {done:rows.filter(r=>r.done).length,total:rows.length,pct:Math.floor(rows.reduce((s,r)=>s+r.pct,0)/rows.length*100)};}
 // Unfinished lines, nearest to done first. Lines you have not started come last.
 function closest(rows,n=3){return rows.filter(r=>!r.done&&r.value>0).sort((a,b)=>b.pct-a.pct||a.left-b.left).slice(0,n);}
 const clean=x=>[...new Map((Array.isArray(x)?x:[]).filter(v=>Array.isArray(v)&&byId.has(v[0])&&Number.isSafeInteger(v[1])&&v[1]>0).map(v=>[v[0],Math.min(v[1],max(byId.get(v[0])))]))];
 const api={lines,groups,refs,byId,byPin,jobs,robbery,status,summary,closest,clean,max};
 if(typeof module==='object')module.exports=api;else global.LXHundred=api;
})(globalThis);
