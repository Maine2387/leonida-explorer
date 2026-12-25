// Logic checks that need no browser. Run with: node tests/unit.js
'use strict';
const inNode=typeof process==='object'&&typeof require==='function';
const text=f=>inNode?require('node:fs').readFileSync(require('node:path').join(__dirname,'..',f),'utf8'):readFile(f);
const say=inNode?console.log:print;
globalThis.window=globalThis;globalThis.addEventListener||=()=>{};
const run=f=>(0,eval)(text(f));
let failed=0,passed=0;
function test(name,fn){try{fn();passed++}catch(e){failed++;say('FAILED  '+name+'\n        '+e.message)}}
const ok=(v,why)=>{if(!v)throw Error(why||'expected true')};
const same=(a,b,why='')=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(why+' expected '+JSON.stringify(b)+' but got '+JSON.stringify(a))};

run('src/hundred.js');run('src/story.js');run('src/collect.js');run('src/engine.js');
const pins=JSON.parse(text('assets/pins.json')).items;

test('the saved pins are complete and valid',()=>{
 ok(pins.length>10000,pins.length+' pins');
 same(new Set(pins.map(p=>p.key)).size,pins.length,'pin ids are unique:');
 ok(pins.every(p=>p.name&&p.category&&Math.abs(p.x)<=16384&&Math.abs(p.y)<=16384),'a pin has no name, category or position');
});
test('every tracker line points at pin categories that exist',()=>{
 const have=new Set(pins.map(p=>p.category));
 for(const l of LXHundred.lines)for(const c of [...l.pins||[],...l.near||[]])ok(have.has(c),l.id+' uses missing category '+c);
});
test('tracker has 35 lines and starts at zero',()=>{
 const rows=LXHundred.status({points:pins.map(p=>({...p,id:p.key}))});
 same(rows.length,35);same(rows.reduce((s,r)=>s+r.value,0),0);same(LXHundred.summary(rows).pct,0);
});
test('marked pins fill in a line, and a typed number never lowers it',()=>{
 const all=pins.map(p=>({...p,id:p.key})),seven=all.filter(p=>p.category==='payday-loans').map(p=>p.id);
 const row=(found,counts)=>LXHundred.status({points:all,found:new Set(found),counts:new Map(counts)}).find(r=>r.id==='payday');
 same(row(seven,[]).value,7);ok(row(seven,[]).done);same(row(seven,[['payday',2]]).value,7);same(row([],[['payday',2]]).value,2);
});
test('bad saved tracker numbers are dropped',()=>same(LXHundred.clean([['banks',3],['nope',4],['banks','x'],['gangs',-1],['smash',9999]]),[['banks',3],['smash',35]]));
test('routes never get longer when optimized',()=>{
 const list=[0,5,2,9,1,7,3].map((x,i)=>({x:x*100,y:(i%3)*50}));const r=LXEngine.optimize(list);
 ok(r.total<=r.old);same(r.list.length,list.length);same(r.list[0],list[0],'start is kept:');
});
test('two devices that both raised a number keep the higher one',()=>{
 const side=n=>({missions:[],garage:[],ledger:[],hundred:n?[['banks',n]]:[],routes:LXCollections.plans({})});
 same(LXEngine.mergeExtra(side(5),side(8),side(2)).hundred,[['banks',8]]);
 same(LXEngine.mergeExtra(side(5),side(2),side(2)).hundred,[['banks',5]]);
});
test('the offline list matches the page',()=>{
 const app=new Set(JSON.parse(/const APP=(\[.*?\]);/s.exec(text('src/sw.js'))[1])),html=text('src/index.html');
 for(const [,u] of html.matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css)[^"]*)"/g))ok(app.has(u),u+' is on the page but not in the offline list');
});
test('version numbers agree',()=>{
 const v=JSON.parse(text('package.json')).version,short=v.split('.').slice(0,2).join('.');
 ok(text('src/sw.js').includes('VERSION="lx-'+v+'"'),'sw.js is not '+v);
 ok(text('src/index.html').includes('Leonida Explorer '+short+' '),'page title is not '+short);
});
test('robbery marks fill in the right checklist lines',()=>{
 const list=pins.map(p=>({...p,id:p.key})),by=new Map(list.map(p=>[p.id,p])),value=(id,found)=>LXHundred.status({points:list,found}).find(l=>l.id===id).value,line=id=>LXHundred.byId.get(id);
 same(LXHundred.jobs.length,22);same(new Set(LXHundred.jobs).size,22);for(const id of LXHundred.jobs)ok(by.has(id),id+' is not on the map');
 const every=k=>new Set(list.flatMap(p=>LXHundred.robbery(p).map(r=>p.id+'~'+r.mark)).filter(v=>v.endsWith('~'+k)));
 const rob=every('rob'),vault=every('vault');same(vault.size,8);
 for(const id of ['gangs','banks','smash','stickups','payday']){same(value(id,new Set()),0);ok(value(id,rob)>=line(id).need,id+' cannot be finished from pins: '+value(id,rob)+' of '+line(id).need);ok(value(id,rob)<=line(id).total,id+' goes over the total in the game')}
 same(value('banks',rob),22);same(value('vaults',rob),0);same(value('vaults',vault),8);same(value('banks',vault),0);
 const shop=list.find(p=>p.category==='payday-loans');same(value('payday',new Set([shop.id])),1,'an older found mark still counts:');same(value('payday',new Set([shop.id,shop.id+'~rob'])),1,'one shop counts once:');
});
run('src/names.js');run('tools/pages.js');
test('pins get clear names without losing any',()=>{
 const list=LXNames.apply(pins.map(p=>({...p,id:p.key})));
 same(list.length,pins.length);ok(!list.some(p=>/^Unnamed|^(Safe|ATMs|Building|Bridge|Bus stops)$/.test(p.name)),'a vague name is left: '+list.find(p=>/^Unnamed|^(Safe|ATMs|Building|Bridge|Bus stops)$/.test(p.name))?.name);
 ok(!list.some(p=>/undefined|null|NaN|  /.test(p.name)));
 for(const p of list)if(/^cards-|^reading$/.test(p.category))same(p.sourceName,undefined,p.name+' must keep its name, sets are counted by it:');
});
test('search pages link only to pages that exist',()=>{
 const pages=LXPages({pins,updated:'2026-01-01',names:LXNames,hundred:LXHundred,site:'https://example.com'}),have=new Set(Object.keys(pages)),links=new Set();
 ok(have.size>800,have.size+' pages');
 for(const [name,html] of Object.entries(pages)){
  ok(!/undefined|NaN|\[object/.test(html),name+' has a broken value');
  if(!name.endsWith('index.html'))continue;
  ok(html.includes('rel="canonical" href="https://example.com/'+name.replace('index.html','')+'"'),name+' has no canonical address');
  ok(/<h1>[^<]+<\/h1>/.test(html)&&/<title>[^<]{10,}<\/title>/.test(html),name+' has no heading or title');
  for(const [,u] of html.matchAll(/href="(\/place[^"]*\/)"/g))links.add(u);
 }
 for(const u of links)ok(have.has(u.slice(1)+'index.html'),u+' does not exist');
 const map=pages['sitemap.xml'].match(/<loc>[^<]+/g);same(new Set(map).size,map.length,'sitemap has no repeats:');same(map.length,[...have].filter(n=>n.endsWith('index.html')).length+1);
});
test('real heights were matched against the outlines we ship',()=>{
 const real=JSON.parse(text('assets/heights.json')),size=inNode?require('node:fs').statSync(require('node:path').join(__dirname,'../assets/footprints.bin')).size:read('assets/footprints.bin','binary').length;
 same(real.for,size,'run tools/blender/heights.py again, the outlines changed:');
 const all=[];(function dig(v){if(typeof v==='number')all.push(v);else if(v&&typeof v==='object')Object.values(v).forEach(dig)})(real.roofs);ok(all.length>600&&all.every(Number.isFinite));
});
if(text('src/source.js')){
 globalThis.navigator||={onLine:true};run('src/source.js');
 test('a cut-off or malformed pin list is refused',()=>{
  ok(LXSource.usable({items:pins}));ok(!LXSource.usable({items:pins.slice(0,500)}));ok(!LXSource.usable({}));ok(!LXSource.usable({items:pins.map(p=>({name:p.name}))}));
 });
}
say(passed+' passed, '+failed+' failed');
if(failed){if(inNode)process.exit(1);else throw Error('Tests failed')}
