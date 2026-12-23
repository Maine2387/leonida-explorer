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
 // id, group, name, needed, total in the game, how it is counted, options
 const L=(id,group,name,need,total,tip,o={})=>({id,group,name,need,total,tip,count:'each',step:1,...o});
 const lines=[
  L('story','story','Story',1,1,'Finish the main story. The checklist itself only appears in the pause menu after the credits.',{count:'story'}),
  L('tasks','story','Optional tasks',100,100,'Side missions and purple map markers. Main missions do not count.'),
  L('gangs','story','Gang operations',39,39,'Yellow map icons. Take every key valuable or the operation stays open.',{near:['illegal-operations','criminal-compounds']}),
  L('banks','story','Bank jobs',22,22,'Empty both the cash drawer and the safe.',{near:['banks'],ch:3}),
  L('payday','story','Payday Loan jobs',7,7,'Mark a store’s pin found once you have robbed it.',{pins:['payday-loans'],ch:3}),
  L('smash','story','Smash ’n’ Grabs',34,35,'Pawn shops and jewelry stores. The back room safe has to be emptied too.',{near:['jewelry-stores','pawn-shops']}),
  L('stickups','story','Stick Ups',50,91,'Convenience stores, liquor stores and fast food.',{near:['convenience-stores','liquor-stores','fast-food']}),
  L('narcotics','story','Narcotics fenced',100000,100000,'Sell to any fence. Stock you have not sold does not count.',{money:true,step:5000,near:['pawn-shops']}),
  L('jewelry','story','Jewelry fenced',100000,100000,'Sell jewelry store loot to any fence.',{money:true,step:5000,near:['jewelry-stores','pawn-shops']}),
  L('bills','story','Marked bills fenced',250000,250000,'Cash from banks and payday loan stores, sold to a fence.',{money:true,step:10000,near:['banks','payday-loans'],ch:3}),
  L('vaults','story','Vaults hit',8,8,'The large banks. They open during Chapter 4.',{near:['banks'],ch:4}),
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
 const title=p=>String(p.name).replace(/\s*\([^)]*\)\s*$/,'').normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
 const max=l=>l.money?99999999:l.total;
 function auto(l,cats,found,logged){
  if(l.count==='story')return logged?.done&&logged.done>=logged.total?1:0;
  if(!l.pins)return 0;
  if(l.count==='sets')return l.pins.filter(c=>{const a=cats.get(c)||[];if(!a.length)return false;const got=new Set(a.filter(p=>found.has(p.id)).map(p=>p.name));return a.every(p=>got.has(p.name));}).length;
  const hit=l.pins.flatMap(c=>cats.get(c)||[]).filter(p=>found.has(p.id));
  return l.count==='titles'?new Set(hit.map(title)).size:hit.length;
 }
 // The higher of the pins you marked and the number you typed wins, so neither one can undo the other.
 function status({points=[],found=new Set(),counts=new Map(),logged=null}={}){
  const cats=new Map();for(const p of points){if(!byPin.has(p.category))continue;if(!cats.has(p.category))cats.set(p.category,[]);cats.get(p.category).push(p);}
  return lines.map(l=>{
   const a=Math.min(max(l),auto(l,cats,found,logged)),typed=Math.min(max(l),counts.get(l.id)||0),value=Math.max(a,typed);
   return {...l,auto:a,typed,value,done:value>=l.need,left:Math.max(0,l.need-value),pct:Math.min(1,value/l.need)};
  });
 }
 function summary(rows){return {done:rows.filter(r=>r.done).length,total:rows.length,pct:Math.floor(rows.reduce((s,r)=>s+r.pct,0)/rows.length*100)};}
 // Unfinished lines, nearest to done first. Lines you have not started come last.
 function closest(rows,n=3){return rows.filter(r=>!r.done&&r.value>0).sort((a,b)=>b.pct-a.pct||a.left-b.left).slice(0,n);}
 const clean=x=>[...new Map((Array.isArray(x)?x:[]).filter(v=>Array.isArray(v)&&byId.has(v[0])&&Number.isSafeInteger(v[1])&&v[1]>0).map(v=>[v[0],Math.min(v[1],max(byId.get(v[0])))]))];
 const api={lines,groups,refs,byId,byPin,status,summary,closest,clean,max};
 if(typeof module==='object')module.exports=api;else global.LXHundred=api;
})(globalThis);
