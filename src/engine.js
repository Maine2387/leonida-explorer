'use strict';
(function(root){
 const coords=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function distance(a){let sum=0;for(let i=1;i<a.length;i++)sum+=coords(a[i-1],a[i]);return sum}
 // Fixed start, open end. Compare a nearest-neighbor seed with the user's
 // sequence, then improve both with 2-opt, including suffix reversals.
 function optimize(list){
  const old=distance(list),input=list.slice();
  if(list.length<3)return {list:input,old,total:old};
  const left=input.slice(1),nearest=[input[0]];
  while(left.length){let j=0,p=nearest.at(-1);for(let i=1;i<left.length;i++)if(coords(p,left[i])<coords(p,left[j]))j=i;nearest.push(...left.splice(j,1))}
  function improve(seq){
   for(let n=0;n<100;n++){
    let i0=0,j0=0,best=.01;
    for(let i=1;i<seq.length-1;i++)for(let j=i+1;j<seq.length;j++){
     const [a,b,c,d]=[seq[i-1],seq[i],seq[j],seq[j+1]];
     const saving=coords(a,b)-coords(a,c)+(d?coords(c,d)-coords(b,d):0);
     if(saving>best){i0=i;j0=j;best=saving}
    }
    if(!j0)break;seq.splice(i0,j0-i0+1,...seq.slice(i0,j0+1).reverse());
   }return seq;
  }
  improve(nearest);improve(input);const opt=distance(nearest)<distance(input)?nearest:input;
  return {list:opt,old,total:distance(opt)};
 }
 const categories=['Mission','Vehicle','Collectible','Property','Other','Expense'];
 const statuses=['Wanted','Collected','Delivered'];
 const cleanId=s=>typeof s==='string'&&s.length>0&&s.length<=180;
 const array=a=>Array.isArray(a)?a:[];
 function career(x){
  const ledger=new Map(),cars=new Map();
  for(const v of array(x?.garage))if(Array.isArray(v)&&cleanId(v[0])&&statuses.includes(v[1]))cars.set(v[0],v[1]);
  for(const r of array(x?.ledger)){
   if(!r||!cleanId(r.id)||!Number.isInteger(r.at)||r.at<0||r.at>9e12||!categories.includes(r.category)||!Number.isSafeInteger(r.amount)||r.amount<1||r.amount>999999999)continue;
   ledger.set(r.id,{id:r.id,at:r.at,category:r.category,amount:r.amount,title:typeof r.title==='string'?r.title.slice(0,65):''});
  }
  return {missions:[...new Set(array(x?.missions).filter(k=>typeof k==='string'&&/^[1-5]-[0-9]{1,2}$/.test(k)))],garage:[...cars],hundred:window.LXHundred?LXHundred.clean(x?.hundred):[],ledger:[...ledger.values()].sort((a,b)=>b.at-a.at).slice(0,1200)};
 }
 function earnings(career,take,picked){
  const room=array(take).filter(v=>Array.isArray(v)&&picked.has(v[0])&&Number.isSafeInteger(v[1])&&v[1]>=0&&v[1]<=99999999).reduce((s,r)=>s+r[1],0);
  let income=0,spent=0;for(const r of career.ledger)if(r.category==='Expense')spent+=r.amount;else income+=r.amount;
  return {income,room,spent,net:income+room-spent};
 }
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function combine(a,b,base,pk){
  const now=new Map(a.map(o=>[pk(o),o])),out=new Map(b.map(o=>[pk(o),o])),was=new Map(base.map(o=>[pk(o),o]));
  for(const [id,v] of was)if(!now.has(id)&&same(out.get(id),v))out.delete(id);
  for(const [id,v] of now)if(!same(was.get(id),v))out.set(id,v);
  return [...out.values()];
 }
 function mergeExtra(a,b,base){
  if(!a)return b;
  if(!b)return a;
  const left=career(a),right=career(b),prev=career(base),merge=(k,pk)=>combine(left[k],right[k],prev[k],pk);
  // Two devices that both raised a checklist number keep the higher one.
  const pick=(rows,id)=>rows.find(v=>v[0]===id)?.[1]||0;
  const higher=rows=>rows.map(([id,v])=>[id,pick(left.hundred,id)!==pick(prev.hundred,id)&&pick(right.hundred,id)!==pick(prev.hundred,id)?Math.max(pick(left.hundred,id),pick(right.hundred,id)):v]);
  const plans=window.LXCollections.plans,A=plans(a.routes),B=plans(b.routes),P=plans(base?.routes);
  const current=z=>[z.ids,z.dwell,z.mode],selected=same(current(A),current(P))?B:A;
  return {...career({missions:merge('missions',s=>s),garage:merge('garage',v=>v[0]),ledger:merge('ledger',v=>v.id),hundred:higher(merge('hundred',v=>v[0]))}),
   routes:plans({...selected,saved:combine(A.saved,B.saved,P.saved,s=>s.name.toLowerCase())})};
 }
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 // Local text classifier. Train on small, purpose-specific utterances. Smooth
 // each token count and normalize by class frequency (multinomial naive Bayes).
 const examples={
  earnings:['what is my net balance','how much have i earned','how much money did i make','how much did i spend','show me earnings income expenses bank balance','what is my profit total'],
  story:['what story mission is next','next mission','what quest should i do next','which chapter am i in','mission progress','did i finish chapter two','what do i do next'],
  deadline:['what can i miss','any missables','missable items this chapter','time sensitive pickups','what should i get before leaving','before i advance the story','what can expire'],
  completion:['how many collectibles are left','what percentage have i discovered','collection progress','how many pins remaining','my completion stats','show my discoveries','how many items found'],
  car:['where is the vamos for moses','show contact cars for randy','find a vehicle','which cars are in my garage','car delivery','find the nearest car','where are the rare vehicles'],
  building:['show me the mansions','nearest bank branches','find a hotel','what is inside the villa','apartment floor plan','find a property','show interiors','where are houses'],
  trip:['build a route','make a trip with stops','optimize my route','plan a drive','add stops to my trip','directions to nearby points','route through five places'],
  place:['find a location','closest map pin','which locations are nearby','show on the map','where can i find it','find places near here','where is this','where are my saved places']
 };
 const tokenize=q=>norm(q).split(' ').filter(w=>w&&!/^(a|an|the|my|is|are|for|to|me|i|you|do|show|please|this|on|in|of|what|at|where|can|did|it|have|any|get)$/.test(w));
 const corpus=new Set(),counts={};
 for(const [tag,docs] of Object.entries(examples)){
  const words=docs.flatMap(tokenize),hist=new Map();for(const w of words){corpus.add(w);hist.set(w,(hist.get(w)||0)+1)}
  counts[tag]={hist,n:words.length};
 }
 function predict(q){
  const words=tokenize(q).filter(w=>corpus.has(w));
  if(!words.length)return 'place';
  return Object.entries(counts).map(([k,v])=>[k,words.reduce((s,w)=>s+Math.log(((v.hist.get(w)||0)+.32)/(v.n+.32*corpus.size)),0)]).sort((a,b)=>b[1]-a[1])[0][0];
 }
 function nearWord(a,b){
  if(a===b)return true;
  if(a.length<5||Math.abs(a.length-b.length)>1)return false;
  if(a.length>b.length)return nearWord(b,a);
  let e=0;for(let i=0,j=0;i<a.length;i++,j++)if(a[i]!==b[j]){
   if(e++)return false;
   if(a.length!==b.length)i--;else if(a[i]===b[j+1]&&a[i+1]===b[j]){i++;j++}
  }return true;
 }
 const ignore=new Set('where how all what whats tell give please show now my around near here closest nearest find help located location locations pins pin before leaving advance chapter leaving story best get look need any a for the can could visit me grab collect take i do which are there map you we go to in on with at is of by that from pick it nearby want some have does did plan build make route trip stops stop next first this another new still missing left remaining found unfound only not yet km m meters within drive walking car cars vehicles vehicle place places saved favorites current open want can would like would through and one two three four five six seven eight nine ten'.split(' '));
 const alias={banks:'bank',mansions:'mansion',hotels:'hotel',apartments:'apartment',murals:'mural',properties:'property',interiors:'interior',watches:'watch',containers:'container',cards:'card',shops:'shop',garages:'garage',safes:'safe',collectibles:'collectible',flamingos:'flamingo',codes:'code',meteorites:'meteorite',scans:'scan',eggs:'egg',jewellery:'jewelry',gellahan:'gellhorn',gellhorm:'gellhorn',gellhom:'gellhorn',combination:'code',keypad:'code',janjak:'janjaks',jewels:'jewelry',blanche:'blanc'};
 const word=w=>Object.hasOwn(alias,w)?alias[w]:w;
 const vehicle=p=>['contact-cars','standout-vehicles'].includes(p.category);
 const usable=p=>p&&p.bucket!=='weapons'&&!p.id.endsWith(':w')&&Number.isFinite(p.x)&&Number.isFinite(p.y);
 const memo=new WeakMap();
 function index(p){
  if(!memo.has(p)){
   const words=v=>norm(v).split(' ').map(word),n=words([p.name,p.ex?.n,p.film?.name].join(' ')),other=words([p.categoryName,p.category,p.group,p.near,p.area,p.ex?.a,p.estateAlias,p.videoAlias,(p.ex?.code||p.codes||[]).map(c=>c[1]).join(' '),p.ex?.code?.length||p.codes?.length?'code':''].join(' '));
   memo.set(p,{n,other});
  }return memo.get(p);
 }
 function retrieve(q,rows,origin,discovered,favs){
  const s=norm(q).replace(/\bpawnshops?\b/g,'pawn shop').replace(/\bbowling alley\b/g,'bowling'),tokens=[...new Set(s.split(' ').filter(x=>x&&!ignore.has(x)&&!/^\d{1,3}$/.test(x)).map(word))].slice(0,9);
  const radius=s.match(/\bwithin (\d{1,5}) (km|m|meters)\b/),range=radius?Number(radius[1])*(radius[2]==='km'?1000:1):Infinity;
  const wantCar=/\b(cars?|vehicles?|vamos|randy|moses)\b/.test(s)&&!/\b(garage|shop|wash|rental|store|pay)\b/.test(s);
  const wantProp=/\b(properties|property|interiors?|floor plan)\b/.test(s);
  const codes=tokens.includes('code');
  const wanted=tokens.filter(t=>!['property','interior','floor','plan','code'].includes(t));
  const phrase=wanted.join(' ');
  let out=[];
  const onlyNew=/\b(remaining|unfound|missing|not found|still need|left|undiscovered)\b/.test(s),onlyFav=/\b(saved|favorites)\b/.test(s);
  for(const p of rows){
   if(!usable(p)||codes&&!p.ex?.code?.length&&!p.codes?.length||wantCar&&!vehicle(p)||wantProp&&!p.estate||onlyNew&&discovered.has(p.id)||onlyFav&&!favs.has(p.id))continue;
   const dist=coords(origin,p);if(dist>range)continue;
   let score=0,match=true;
   if(wanted.length){
    const {n,other}=index(p);
    for(const t of wanted){
     if(n.includes(t))score+=5;else if(other.includes(t))score+=3;
     else if(n.some(w=>nearWord(t,w))||other.some(w=>nearWord(t,w)))score+=1;
     else{match=false;break}
    }
   }
   if(match){
    const exact=phrase&&(norm(p.name)===phrase||norm(p.ex?.n)===phrase||p.estateMain&&norm(p.estateAlias).startsWith(phrase+' '));
    out.push({p,dist,score:score+(p.estateMain?1:0),exact:exact?(p.estateMain?3:norm(p.name)===phrase?2:1):0});
   }
  }
  const local=/\b(nearest|close|closest|nearby|within|near|route|trip)\b/.test(s);
  out.sort((a,b)=>b.exact-a.exact||(local?a.dist-b.dist||b.score-a.score:b.score-a.score||a.dist-b.dist));
  return out;
 }
 function tripCount(query){
  const words='zero one two three four five six seven eight nine ten'.split(' ');
  const unitless=norm(query).replace(/\b(?:within )?\d+ (?:km|meters|m)\b/g,' ').replace(/\bchapter [1-5]\b/g,' ');
  const count=unitless.match(/\b(\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten)\b/)?.[1];
  return !count?5:Math.min(20,Math.max(1,/^\d/.test(count)?Number(count):words.indexOf(count)));
 }
 root.LXEngine={norm,tripCount,career,earnings,categories,statuses,mergeExtra,combine,usable,vehicle,predict,retrieve,optimize,distance};
})(typeof window==='object'?window:globalThis);

