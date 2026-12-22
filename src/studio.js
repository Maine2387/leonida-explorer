'use strict';
window.LXStudio=(()=>{
 const icons={checked:'m4 12 5 5L20 6',
   back:'M18 12H5m7-7-7 7 7 7',full:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
   restore:'M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5',reset:'M3 5v6h6M4 10a8.5 8.5 0 1 1 2 8',
   in:'M12 5v14M5 12h14',out:'M5 12h14',walk:'M14 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM7 22l4-7 2-7-5 2-2 4m7-6 3 4 4 1m-9 2 5 2 1 5',
   exterior:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
   explore:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10',
   layers:'m3 7 9-5 9 5-9 5ZM3 12l9 5 9-5M3 17l9 5 9-5',
   pin:'M12 21C8 17 5 13 5 9a7 7 0 1 1 14 0c0 4-3 8-7 12ZM9.6 9a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0',
   door:'M3 21h18M5 20V4l10-2v19m0-16h4v15m-8-8h.4',
   stairs:'M2 19h5v-5h5V9h5V4h5M3 9l6-6H4m5 0v5',
   next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',focus:'M4 12h4m8 0h4m-8-8v4m0 8v4M5 12a7 7 0 1 1 14 0 7 7 0 1 1-14 0',
   top:'M3 4h18v16H3ZM9 4v6H3m6 10v-5h5m2-11v6h5',
   copy:'M9 9h11v12H9ZM5 16H4V3h11v2',close:'M5 5l14 14M19 5 5 19'
 };
 const E=make,B=button;
 function icon(k){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',icons[k]);s.append(p);return s
 }
 function control(k,label,action,text='',cls=''){
  const b=B(text,action,cls);b.title=label;b.setAttribute('aria-label',label);b.prepend(icon(k));return b
 }
 const pressed=(b,on)=>b.setAttribute('aria-pressed',String(!!on));
 // Paired route anchors in each local scene. These links are schematic, not survey data.
 const paths={
  'bank-3':[[0,1,[-5.31,.08,1.16],[-5.21,.47,.71],'stairs']],
  'bank-13':[[0,1,[-5.42,2.76,1.3],[-5.28,2.85,.65],'stairs']],
  vespucci:[[0,1,[0,-2.46,1.43],[.04,-2.5,.63],'stairs'],[0,2,[-7.08,-3,.83],[.07,2.2,1.38]],[2,3,[-3.64,1.53,1.2],[2.31,1.97,1.13]]],
  casanova:[[0,1,[0,-2.38,1.82],[0,-2.45,.62],'stairs']],
  leaf:[[0,1,[-2.62,-1.44,.7],[-4.39,-2.91,1.19]]],
  dolphin:[[0,1,[0,-2.95,.59],[-3.43,2.53,1.016],'stairs']],
  watsonhouse:[[0,1,[.34,-2.62,.63],[-3.221,1.93,1.09],'stairs']],
  blanc:[[0,1,[.25,-2.33,.65],[3.56,1.92,1.14],'stairs']],
  marbelle:[[0,1,[2.41,.56,1.65],[2.68,-1.51,.73],'stairs'],[1,2,[2.866,2.24,1.43],[-2.23,.015,1.41]]],
  starlet:[[0,1,[.2,2.31,1.51],[2.32,1.868,1.44]],[1,2,[-2.57,-1.94,.55],[-.62,-2.31,.56]]],
  bayside201:[[0,1,[3.39,2.55,1.57],[-.08,-2.4,.74]]]
 };
 // Approximate floor regions in the coordinate space of each cutaway.
 // Unknown rooms get a bounded search area around the reported object.
 function areaBounds(model,spot){
  const [W,D]=model.dims,[x,y]=model.hot[spot];
  const left=[-W/2,-D/2,0,D/2],right=[0,-D/2,W/2,D/2];
  const suite=[-8.13,-.56,-1.56,4.48],other=[1.66,-.56,8.13,4.48];
  const zones={
   garden:{table:[1.05,-.52,4.8,4.34],pool:[4.8,-.5,8.85,4.34]},
   upper:{window:other,shelf:other,cash:suite,bath:[-8.16,-4.52,-3.92,-.71]},
   casaup:{chair:suite,signed:other},northup:{screen:suite,otherSafe:other,jcard:other,magazine:other},
   dolphin:{alcazar:[-5.92,-.46,-1.11,3.4],mag:[-5.92,-.46,-1.11,3.4],taber:[2.38,-.05,5.93,3.39],photo:[2.6,-2.14,5.95,-.09]},
   waterside:{kitchen:left,email:left,watch:right},
   giroux:{note:left,safe:right,clutch:right},ravella:{chair:left,leon:right},
   mamey:{watch:left,shelf:right},seaside:{side:left,turner:right},
   beauty:{till:left,table:right,safe:right},lanes:{office:[3.15,.44,7.6,5.16],orca:[3.15,-5.16,7.6,.44]},
   frontdesk:{help:[-4.2,-2.7,1.38,2.7],vicki:[1.53,-1.18,4.2,2.68]},
   cafeteria:{victor:left,wizard:right},baysuite:{passion:[.23,-2.79,4.41,2.78]},
   carrier:{midas:[-4.1,-2.7,.6,2.68],mail:[-4.1,-2.7,.6,2.68],tall:[.7,-2.7,4.09,2.66]},
   marhall:{breakfast:[-3.91,-2.66,1.09,2.67]},marbed:{swallow:[-3.9,-2.66,2.23,2.68]}
  };
  const bounds=zones[model.id]?.[spot]||[x-2.04,y-1.72,x+2.04,y+1.72];
  return [Math.max(-W/2,bounds[0]),Math.max(-D/2,bounds[1]),Math.min(W/2,bounds[2]),Math.min(D/2,bounds[3])];
 }
 function route(o,items){
  const seq=o.tour||({
   'bank-3':['drawer','laptop','office'],dolphin:['alcazar','mag','taber','photo','panel','car'],
   watsonhouse:['email','kitchen','watch','box','car'],blanc:['case','note','safe','clutch'],
   'bank-13':['drawer','stairs','office','return']
  })[o.slug]||o.levels.flatMap(l=>l.spots);
  return [...new Set([...seq.map(s=>items.findIndex(i=>i.spot===s)),...items.map((_,i)=>i)])].filter(i=>i>=0);
 }
 function open({d,o,items,mode,idx,leave,linkTo,has,count,choose,mark,copy,getModel}){
  const root=E('section','st'),header=E('header','st-head'),main=E('div','st-main'),area=E('div','st-area'),dock=E('aside','st-dock');
  const back=control('back','Return to guide',()=>leave(),'','st-back'),title=E('div','st-title'),h=E('h2','',o.title);
  h.id='st-title';title.append(E('small','',o.area),h);
  const share=control('copy','Copy link to this view',()=>copy(copyState,mode)),expand=control('full','Full screen',toggleFull),quit=control('close','Close explorer',()=>d.close());
  const copyState=E('span','st-copy');copyState.setAttribute('role','status');header.append(back,title,share,copyState,expand,quit);root.append(header,main);main.append(area,dock);d.append(root);
  let alive=true,seq=0,model,engine,ready=false,closed=false,run=0,last=0,panStart,overhead=false;
  const order=route(o,items),current=()=>items[idx],lv=()=>current().level,key=i=>items[items[i].aliasIndex??i].spot;
  const state={zones:false,walls:true,ceiling:mode==='walk',pins:true};
  const tabs=E('nav','st-tabs'),levels=E('nav','st-floors'),view=E('div','st-view'),canvas=E('canvas','st-canvas'),marks=E('div','st-marks');
  tabs.setAttribute('aria-label','Scene view');levels.setAttribute('aria-label','Rooms and floors');
  const modes=[['exterior','Exterior'],['explore','Explore'],['walk','Walk']];
  for(const [id,label] of modes){
   const b=control(id,label,()=>changeMode(id),label);b.dataset.mode=id;tabs.append(b)
  }
  const plan=B('Floor plan',()=>leave('plan')),compare=B('Compare',()=>leave('compare'));
  tabs.append(plan,compare);
  const streetStop=({marbelle:'marbelle',blanc:'blanc',bayside201:'bayside',pearl:'pearl',kingpin:'kingpin'})[o.slug];
  if(streetStop&&!window.LXSlots?.guard){
   const exit=B('To street',()=>{d.close();requestAnimationFrame(()=>window.LXWalk.open(streetStop))},'st-to-street');
   tabs.append(exit);
  }
  const side=E('div','st-tools'),flags=E('div','st-flags'),strip=E('div','st-strip');
  const areaSwitch=B('Area',()=>{
   state.zones=!state.zones;pressed(areaSwitch,state.zones);
   if(state.zones){state.ceiling=false;applyLayers();if(ready)engine.reset(point())}
   if(ready)engine.render()
  });
  areaSwitch.title='Highlight the selected room or search area';areaSwitch.setAttribute('aria-label',areaSwitch.title);
  const region=E('div','st-zone');region.hidden=true;
  const pinSwitch=control('pin','Highlight collectibles',()=>{state.pins=!state.pins;paint()},'Finds');
  const wallSwitch=B('Walls',()=>{state.walls=!state.walls;applyLayers()}),lid=B('Ceiling',()=>{state.ceiling=!state.ceiling;applyLayers()});
  flags.append(pinSwitch,areaSwitch,wallSwitch,lid);
  const compass=E('span','st-compass'),rose=E('span','st-rose');
  compass.append(rose);compass.title='Model orientation only';
  rose.setAttribute('aria-hidden','true');
  const hint=E('span','st-hint'),accuracy=E('small','st-accuracy'),feedback=E('div','st-load'),loading=E('div','st-loader');
  feedback.setAttribute('role','status');
  const center=control('focus','Focus on selected stop',()=>focus(true)),top=control('top','Look straight down',()=>{if(!ready)return;overhead=true;if(state.ceiling){state.ceiling=false;applyLayers()}engine.top()}),
   reset=control('reset','Reset camera',()=>{if(ready){overhead=false;engine.reset(point())}});
  const scale=n=>{if(ready)engine.zoom(n)};
  side.append(control('in','Zoom in',()=>scale(1.27)),control('out','Zoom out',()=>scale(1/1.27)),center,top,reset);
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive room. Drag to look, use arrow keys to turn. In Walk use W A S D to move.');
  const pad=E('div','st-pad');
  strip.append(accuracy,hint);
  view.append(canvas,region,marks,side,compass,pad,feedback);
  const tools=E('div','st-options');tools.append(levels,flags);area.append(tabs,tools,view,strip);
  const status=E('div','st-progress'),progress=E('progress'),countText=E('span'),walkLabel=E('small','','WALKTHROUGH');
  progress.max=o.items.length;progress.setAttribute('aria-label','Pickups checked');status.append(walkLabel,countText,progress);
  const entry=E('div','st-entry'),tag=E('small'),name=E('h3'),blurb=E('p'),cert=E('small','st-cert'),act=E('div','st-act');
  name.setAttribute('aria-live','polite');
  const confirm=B('',()=>{
   if(mode==='exterior'){return toLevel(entrance())}
   if(current().nav){if(current().goIndex!=null)select(current().goIndex,true);else step(1);return}
   notice.textContent=mark();refresh();
  },'st-check');
  const movie=E('a','st-movie','Video ↗');movie.target='_blank';movie.rel='noopener noreferrer';
  const notice=E('span','st-notice');notice.setAttribute('role','status');act.append(confirm,movie);
  const callout=E('div','st-callout'),code=B('Code & clue',()=>{leave('plan');const box=d.querySelector('.lxv-code');if(box){box.open=true;box.scrollIntoView({block:'nearest'});box.querySelector('input')?.focus({preventScroll:true})}});
  callout.append(cert,code);
  entry.append(tag,name,blurb,callout,act,notice);
  const steps=E('div','st-steps'),stepName=E('span'),prev=control('prev','Previous stop',()=>step(-1)),next=control('next','Next stop',()=>step(1),'Next');
  steps.append(prev,stepName,next);
  const list=E('div','st-list');list.setAttribute('aria-label','Walkthrough stops');
  const all=E('div','st-all');all.append(E('b','','Stops'),B('Next unchecked',()=>{
   let n=order.indexOf(idx);for(let j=1;j<=order.length;j++){
    const i=order[(n+j)%order.length];if(!items[i].nav&&!has(i)){select(i,true);return}
   }
  }));
  const ref=E('details','st-refs');ref.append(E('summary','','Sources & accuracy'),E('p','','Community reports identify the finds. The models, walls, exterior sketches and routes between rooms are approximate. Arrows show model orientation only.'));
  for(const k of o.refs){const [label,url]=Estates.refs[k];ref.append(link(label+' ↗',url))}
  dock.append(status,steps,entry,all,list,ref);
  for(const [j,l] of o.levels.entries()){
   const tab=B(l.name,()=>toLevel(j));tab.title=l.name;levels.append(tab)
  }
  for(const i of order){
   const v=items[i],b=B('',()=>select(i,true),'st-row'),t=E('span');
   t.append(E('b','',v.name),E('small','',v.room));
   b.append(E('span','st-dot'),t,icon('next'));list.append(b)
  }
  function step(n){select(order[(order.indexOf(idx)+n+order.length)%order.length],true)}
  function point(){return mode==='exterior'?model.hot.entry:model.hot[key(idx)]}
  function focus(detail){if(ready){overhead=false;engine.focus(point(),detail)}}
  function refresh(){
   countText.textContent=count()+' / '+o.items.length+' found';progress.value=count();
   all.lastChild.disabled=count()===o.items.length;
   if(mode!=='exterior'&&!current().nav){
    confirm.textContent=has(idx)?'✓ Checked · undo':'Mark checked';pressed(confirm,has(idx))
   }
   Array.from(list.children).forEach((b,j)=>{
    const i=order[j],v=items[i],done=!v.nav&&has(i);pressed(b,i===idx&&mode!=='exterior');
    b.classList.toggle('done',done);b.firstChild.textContent=v.nav?(v.icon||'↑'):done?'✓':String((v.aliasIndex??i)+1);if(done)b.firstChild.replaceChildren(icon('checked'))
   });
   for(const {b,i} of anchors)if(i!==undefined){
    const done=!items[i].nav&&has(i);b.classList.toggle('done',done);pressed(b,i===idx);
    b.textContent=items[i].nav?'?':String((items[i].aliasIndex??i)+1);if(done)b.replaceChildren(icon('checked'))
   }
  }
  function paint(){
   const ex=mode==='exterior',walk=mode==='walk',v=current();
   root.dataset.mode=mode;notice.textContent='';dock.scrollTop=0;main.scrollTop=0;levels.hidden=ex||o.levels.length<2;
   for(const b of tabs.querySelectorAll('[data-mode]'))pressed(b,b.dataset.mode===mode);
   Array.from(levels.children).forEach((b,j)=>pressed(b,o.levels[j]===lv()));
   tag.textContent=ex?'Exterior sketch':v.room;
   name.textContent=ex?'Find the entrance':v.name;
   blurb.textContent=ex?o.locator:v.tip;
   cert.textContent=ex?'Illustrative façade':v.nav?'Route marker':({'Object cue':'Reported object','Room cue':'Reported room','Shared layout':'Approximate position'}[v.accuracy]||v.accuracy||'Guide location');
   code.hidden=ex||!o.codeTip;
   movie.href=linkTo(v.video);
   confirm.removeAttribute('aria-pressed');
   if(ex||v.nav)confirm.textContent=ex?'Enter building':v.goLabel||'Continue tour';
   steps.hidden=ex||order.length===1;stepName.textContent='Stop '+(order.indexOf(idx)+1)+' of '+order.length;
   next.lastChild.textContent=order.indexOf(idx)===order.length-1?'Restart':'Next';
   hint.textContent=walk?'Drag to look · WASD or arrows to move':'Drag to rotate · Pinch to zoom';
   accuracy.textContent=ex?'Concept exterior · approximate':'Illustrated layout · approximate';
   pressed(pinSwitch,state.pins);pressed(wallSwitch,state.walls);pressed(lid,state.ceiling&&closed);
   areaSwitch.hidden=ex||walk;pressed(areaSwitch,state.zones);wallSwitch.hidden=ex;lid.hidden=ex||!closed;flags.hidden=ex;top.hidden=walk;pad.hidden=!walk;center.hidden=ex;
   marks.classList.toggle('quiet',!state.pins);refresh()
  }
  function applyLayers(){
   if(!ready)return;
   if(state.ceiling&&mode!=='walk'){state.zones=false;pressed(areaSwitch,false)}
   pressed(wallSwitch,state.walls);pressed(lid,state.ceiling);
   engine.layers(state.walls,state.ceiling)
  }
  function changeMode(id){
   if(mode===id)return;
   mode=id;state.ceiling=id==='walk';load(false)
  }
  function entrance(){return o.slug==='blanc'?1:0}
  function toLevel(j){
   const l=o.levels[j],i=order.find(n=>items[n].level===l);
   if(i!==undefined)select(i,false)
  }
  function select(i,detail){
   const old=lv(),wasExterior=mode==='exterior';
   if(wasExterior)mode='explore';
   idx=i;choose(i);
   if(old!==lv()||wasExterior||!ready){load(false);return}
   paint();focus(detail&&!state.zones)
  }
  let anchors=[];
  function rebuild(){
   anchors=[];marks.replaceChildren();
   const portal=(p,label,to,shape='door')=>{
    const b=control(shape,label,()=>toLevel(to),label,'st-portal');
    marks.append(b);anchors.push({b,p});
   };
   if(mode==='exterior'){
    portal(model.hot.entry,'Enter',entrance());return
   }
   for(const i of order){
    const v=items[i];if(v.level!==lv()||!model.hot[key(i)])continue;
    const jump=v.nav&&v.icon!=='?'&&(!v.goIndex&&v.goIndex!==0||items[v.goIndex]?.level!==v.level);
    if(jump&&paths[o.slug])continue;
    const b=B('',()=>select(i,true),'st-hot');b.setAttribute('aria-label','Locate '+v.name);b.title=v.name;
    b.classList.toggle('clue',!!v.nav);
    const glow=E('i','st-glow');glow.setAttribute('aria-hidden','true');
    anchors.push({i,b,p:model.hot[key(i)],glow});marks.append(glow,b);
   }
   const j=o.levels.indexOf(lv());
   for(const [a,b,p,q,shape] of paths[o.slug]||[]){
    if(j===a)portal(p,o.levels[b].name,b,shape);else if(j===b)portal(q,o.levels[a].name,a,shape);
   }
  }
  function project(screen,w,h,angle){
   region.hidden=!state.zones||mode!=='explore';
   if(!region.hidden){
    const [x,y,X,Y]=areaBounds(model,key(idx)),poly=[[x,y],[X,y],[X,Y],[x,Y]].map(([a,b])=>screen([a,b,.082]));
    region.style.clipPath='polygon('+poly.map(([a,b])=>a+'px '+b+'px').join(',')+')'
   }
   rose.style.transform='rotate('+angle+'deg)';
   const boxes=[],walk=mode==='walk';
   for(const {b,p,glow,i} of anchors){
    const v=screen(p),portal=i===undefined;
    b.hidden=!v||v[0]<-4||v[1]<-4||v[0]>w+4||v[1]>h+4;
    if(glow)glow.hidden=b.hidden;
    if(portal && b.hidden){
     b.hidden=false;const l=boxes.filter(z=>z[2]>17).length;
     const left=(v&&v[0]<w/2)?65:w-70,top=22+l*40;
     b.style.transform='translate3d('+left+'px,'+top+'px,0) translate(-50%,-50%)';
     boxes.push([left,top,55]);continue
    }
    if(b.hidden)continue;
    const [px,py]=v;
    const hw=portal?Math.min(74,24+b.textContent.length*3.6):16;
    let x=Math.max(hw+3,Math.min(w-hw-5,px)),y=Math.max(20,Math.min(h-19,py-22));
    if(x>w-72&&y<h/2+125&&y>h/2-125)x=w-58-hw;
    if(walk&&x<138&&y>h-124)x=153+hw;
    for(let j=0;j<5&&boxes.some(([a,t,r])=>Math.abs(a-x)<hw+r+5&&Math.abs(t-y)<36);j++)y=y>=60?y-38:y+76;
    boxes.push([x,y,hw]);b.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)';
    if(glow){
     const z=screen([p[0]+.65,p[1],p[2]]),size=walk?46:Math.max(40,Math.min(156,z?Math.hypot(z[0]-px,z[1]-py)*2.2:50));
     glow.classList.toggle('active',idx===i);glow.style.width=size+'px';glow.style.height=(size*.68)+'px';
     glow.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0) translate(-50%,-50%)'
    }
   }
  }
  async function load(detail){
   const id=++seq;ready=false;overhead=false;clear();view.classList.add('busy');
   feedback.hidden=false;feedback.replaceChildren(loading,E('span','','Opening '+(mode==='exterior'?'entrance':lv().name)+'…'));paint();
   try{
    const outside={vespucci:'courtyard',fatstaks:'fat',bigcat:'bigcat'}[o.slug];
    const [m]=await Promise.all([mode==='exterior'?(outside?getModel(outside).then(a=>({...a,id:'outside',hot:{entry:[0,.6,1.64]}})):Cutaway.facade(o)):getModel(lv().model),LX3D.libs()]);
    if(id!==seq||!alive)return;
    model=m;rebuild();
    if(!engine)engine=Cutaway.mount(canvas,project,new URL(location.href).searchParams.get('render')==='canvas');
    ready=true;closed=engine.load(model,mode,point(),state);
    if(detail&&mode!=='walk')engine.focus(point(),true);
    feedback.hidden=true;paint();view.classList.remove('busy')
   }catch(e){
    if(id!==seq||!alive)return;
    ready=false;console.warn('Interior unavailable',e);
    feedback.replaceChildren(E('p','','This model could not load. Your illustrated guide is still available.'),B('Try again',()=>load(false)),B('Illustrated guide',()=>leave('plan')));
   }
  }
  let wide=false;
  function fullUI(){
   root.classList.toggle('st-wide',wide);expand.replaceChildren(icon(wide?'restore':'full'));
   expand.title=wide?'Exit full screen':'Full screen';expand.setAttribute('aria-label',expand.title);pressed(expand,wide)
  }
  async function toggleFull(){
   if(wide){
    if(document.fullscreenElement===root)await document.exitFullscreen().catch(()=>{});
    wide=false;fullUI();return
   }
   wide=true;fullUI();
   try{if(document.fullscreenEnabled)await root.requestFullscreen({navigationUI:'hide'})}catch{}
  }
  function fullscreenChange(){wide=document.fullscreenElement===root;fullUI()}
  document.addEventListener('fullscreenchange',fullscreenChange);
  const held=new Set(),touch=new Map(),direction={w:[0,1],s:[0,-1],a:[-1,0],d:[1,0]};
  function loop(t){
   run=0;if(!alive||!ready||!held.size)return;
   const dt=Math.min(.06,(t-last)/1000);last=t;
   let x=0,y=0;for(const k of held){x+=direction[k][0];y+=direction[k][1]}
   if(mode==='walk'){const speed=dt*2.69/Math.max(1,Math.hypot(x,y));engine.move(x*speed,y*speed)}
   else engine.rotate(x*dt*203,-y*dt*146);
   run=requestAnimationFrame(loop)
  }
  function down(k){
   if(!ready||!direction[k])return;
   held.add(k);if(!run){last=performance.now()-27;run=requestAnimationFrame(loop)}
  }
  function clear(){held.clear();touch.clear();panStart=null;cancelAnimationFrame(run);run=0}
  const keys={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'};
  root.onkeydown=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return;
   const n=e.key.toLowerCase(),k=keys[n]||n;
   if(direction[k]){e.preventDefault();down(k)}
   if(n==='escape'&&wide){e.preventDefault();toggleFull()}
   if(['+','=','-'].includes(n))scale(n==='-'?.85:1.17)
  };
  root.onkeyup=e=>{const n=e.key.toLowerCase();held.delete(keys[n]||n)};
  for(const [k,label,txt] of [['w','Move forward','↑'],['a','Move left','←'],['s','Move back','↓'],['d','Move right','→']]){
   const b=B('',e=>{if(!e.detail&&ready)engine.move(...direction[k].map(v=>v*.12))});b.setAttribute('aria-label',label);b.dataset.dir=k;b.append(icon('next'));
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(ready)engine.move(...direction[k].map(v=>v*.075));down(k)};
   b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>held.delete(k);pad.append(b)
  }
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY]);panStart=null};
  canvas.onpointermove=e=>{
   if(!ready||!touch.has(e.pointerId))return;
   const [x,y]=touch.get(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY]);
   if(touch.size===2){
    const [a,b]=touch.values(),z=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(panStart&&z>2){engine.zoom(z/panStart);engine.pan((e.clientX-x)*.5,(e.clientY-y)*.5)}
    panStart=z;
   }else if(e.shiftKey||e.buttons===2)engine.pan(e.clientX-x,e.clientY-y);
   else{overhead=false;engine.rotate(e.clientX-x,e.clientY-y)}
  };
  canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>{touch.delete(e.pointerId);panStart=null};
  canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(Math.max(-.22,Math.min(.22,-e.deltaY*.0016))))},{passive:false});
  const resize=new ResizeObserver(()=>{if(ready)engine.render()});resize.observe(canvas);
  window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
  load(false);back.focus({preventScroll:true});
  return {refresh,dispose(){
   if(!alive)return;alive=false;seq++;clear();resize.disconnect();engine?.dispose();
   document.removeEventListener('fullscreenchange',fullscreenChange);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);
   if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});root.remove()
  }}
 }
 return {open,paths,route};
})();
