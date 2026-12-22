'use strict';
/* Leonida Explorer 5.9. Real-time materials over mesh data exported by Blender.
   Cartography and derived surface classes: Open GTA 6 Map contributors, CC BY 4.0.
   Landmark references: gtamaplib-vc, Robert Luxemburg (public domain). */
window.LeonidaCity=function({LX,BK,MD,BLD,SC,gameToMerc,gameToLL,llToGame,phone,el,placeModel}){
const preset={
 skyline:['Skyline pier',-35,130,15.24,62,-124],
 marbelle:['NW 8th Street',-648,658,15.98,58,-22],
 pizza:['Pizza Pete',-598,660,16.02,59,24],
 bayside:['Bayside Apartments',-478,1216,15.95,59,-18],
 shore:['Beach promenade',2131,1577,15.62,62,-57],
 patrol:['Patrol tower',2184,1561,16.42,65,-53],
 yard:['Stockyard market',-285,1780,15.7,59,31],
 kingpin:['Kingpin Bowling',-6387,3228,16.06,58,157],
 pearl:['Pearl House',-6331,3280,16.38,58,-68],
 blanc:['Blanc & Giroux',-286,2229,16.27,59,-156],
 porches:['Gellhorn homes',-6385,3151,15.65,58,38],
 ramps:['Midtown ramps',-948,560,13.22,57,36],
 bridge:['North channel',624,1936,14.16,64,157],
 baylink:['Bayfront crossing',-115,535,13.7,62,14],
 downtown:['Downtown',-514,-468,13.21,58,39],
 bayfront:['Bayfront',-364,873,13.17,58,-26],
 beach:['Vice Beach',1980,886,13.96,61,-19],
 gellhorn:['Port Gellhorn',-6321,4058,15.15,56,-38],
 airport:['Airport',-2375,-768,14.36,58,21],
 island:['Brickell Key',-55,-931,13.39,55,-29],
 port:['Cruise terminal',665,-434,14.65,53,30],
 ridge:['Northern peaks',-4665,5630,11.72,61,-12]
};
const params=new URL(location.href).searchParams,requested=params.get('view'),times=['Day','Sunset','Night'];
const state={mode:'city',time:Math.max(0,times.findIndex(x=>x.toLowerCase()===params.get('light'))),pins:true,view:'',loaded:false};
let overview=null;
function coast(){return overview??=fetch("/coastal.webp?v=5.9.0").then(r=>{if(!r.ok)throw Error("Missing coast");return r.arrayBuffer();}).then(d=>surface(d,0,0)).catch(()=>null);}
let spires=[],pack=null,header=null,offset=0,mat=null,cached=new Map(),ready;
const uni={uTime:{value:state.time},uEye:{value:null},uAim:{value:null},uPixel:{value:1}};
async function load(){
 if(ready)return ready;
 coast();
 ready=fetch('/city.bin?v=5.9.0').then(async r=>{
  if(!r.ok)throw Error('City mesh archive '+r.status);
  const d=new DataView(await r.arrayBuffer());const len=d.getUint32(0,true);
  const h=JSON.parse(new TextDecoder().decode(new Uint8Array(d.buffer,4,len)));
  if(h.version!==1||!BLD.every(([id])=>h.meshes[id]))throw Error('Invalid model index');
  for(const [k,[o,v,t]] of Object.entries(h.meshes))if(o<0||4+len+o+v*6+t*7>d.byteLength)throw Error('Incomplete mesh '+k);
  header=h;spires=h.places.filter(p=>p[5]==='tower');pack=d;offset=4+len;state.loaded=true;
 }).catch(e=>{console.warn('Using compact landmark models.',e);});
 return ready;
}
const vs=`
attribute vec4 surface;
uniform vec3 uEye;
uniform vec2 uAim;
varying vec3 vN;
varying vec3 vLook;
varying vec4 vSurf;
varying vec3 vP;
varying float vDist;
void main(){
 vec4 p=vec4(position,1.);
 vec3 localN=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 localN=mat3(instanceMatrix)*localN;
 #endif
 vec4 world=modelMatrix*p;
 vN=normalize(mat3(modelMatrix)*localN);
 vP=world.xyz;
 vSurf=surface;
 vLook=uEye-vP;
 vDist=length(vP.xy-uAim);
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const fs=`
uniform float uTime;
uniform float uPixel;
varying vec3 vN;
varying vec3 vLook;
varying vec4 vSurf;
varying vec3 vP;
varying float vDist;
float dice(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1257,.1031,.1791));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
void main(){
 vec3 n=normalize(vN),eye=normalize(vLook);
 float late=1.-step(.5,abs(uTime-1.));
 float night=step(1.5,uTime);
 vec3 sun=normalize(mix(vec3(-.81,.46,.98),vec3(-1.,.50,.38),late));
 float light=max(0.,dot(sun,n));
 float up=clamp(n.z,0.,1.);
 vec3 ambient=mix(vec3(.72,.8,.92),vec3(.67,.6,.73),late);
 vec3 direct=mix(vec3(.54,.45,.31),vec3(.78,.43,.19),late);
 vec3 irradiance=mix(ambient*.86+direct*light+vec3(.15)*up,vec3(.21,.30,.44)+.10*up+.09*light,night);
 vec3 c=vSurf.rgb*irradiance;
 float k=vSurf.a;
 if(k>.5 && k<2.5 && abs(n.z)<.45){
  float curtain=step(1.5,k);
  vec2 uv=vec2(dot(vP.xy,vec2(-n.y,n.x))/mix(3.25,2.62,curtain),vP.z/3.52);
  vec2 cell=floor(uv);
  float room=dice(cell+floor(dot(n.xy,vP.xy)*.061));
  float occ=dice(floor(cell*vec2(.32,.78)));
  vec2 tile=abs(fract(uv)-.5);
  vec2 inset=mix(vec2(.325,.334),vec2(.473,.445),curtain);
  vec2 aa=clamp(fwidth(uv)*.61,vec2(.009),vec2(.4));
  vec2 edges=1.-smoothstep(inset-aa,inset+aa,tile);
  float pane=edges.x*edges.y;
  float horiz=clamp(1.-(eye.z+.25)*.84,.1,.97);
  float angle=pow(1.-abs(dot(eye,n)),3.);
  float reflected=smoothstep(.01,.06,fract(uv.y))*.08 + .24*room;
  vec3 sky=mix(vec3(.18,.40,.50),vec3(.67,.87,.95),horiz+.1*angle);
  sky=mix(sky,mix(vec3(.22,.34,.51),vec3(1.,.64,.42),pow(horiz,1.6)),late*.9);
  vec3 glass=mix(vec3(.13,.25,.31),mix(vSurf.rgb,sky,.57),.42+.48*curtain);
  glass*=(.61+reflected+.12*angle+.21*light+.13*occ);
  glass+=pow(max(0.,dot(reflect(-eye,n),sun)),24.)*vec3(.96,.75,.50);
  float lit=step(.665,room*.74+occ*.36);
  vec3 lamps=mix(vec3(1.,.74,.39),vec3(.86,.94,1.),step(.90,occ))*(.73+.28*room);
  glass=mix(glass,mix(glass*vec3(.19,.27,.46),lamps,lit),night);
  glass=mix(glass,lamps,.54*late*lit);
  float farFade=smoothstep(.62,1.58,max(aa.x,aa.y)*2.55*uPixel);
  c=mix(c,glass,mix(pane,mix(.43,.84,curtain),farFade));
 }
 if(k>2.5)c=mix(vSurf.rgb*1.04,min(vec3(1.),vSurf.rgb*1.25+.03),max(late*.55,night));
 if(k<2.5)c*=.79+.21*smoothstep(0.,10.,vP.z);
 vec3 haze=mix(mix(vec3(.76,.86,.88),vec3(.93,.73,.62),late),vec3(.078,.133,.205),night);
 float mist=smoothstep(240.,2500.,vDist);
 c=mix(c,haze,mist*(.32-.14*night));
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
function init(){
 uni.uEye.value=new THREE.Vector3();uni.uAim.value=new THREE.Vector2();
 mat=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:uni,side:THREE.DoubleSide});
}
function color(s){
 const n=parseInt(s.slice(3),16);
 return [(n>>16)/255,((n>>8)&255)/255,(n&255)/255,({f:1,g:2,l:3})[s[0]]||0];
}
function buf(p,s){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('surface',new THREE.Float32BufferAttribute(s,4));g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function decode(id){
 if(cached.has(id))return cached.get(id);
 const [pos,n,t]=header.meshes[id],vs=new Float32Array(n*3),ps=new Float32Array(t*9),ss=new Float32Array(t*12),cols=header.palette.map(color);
 let a=offset+pos;
 for(let j=0;j<vs.length;j++,a+=2)vs[j]=pack.getInt16(a,true)/header.unit*(j%3===1?-1:1);
 for(let j=0;j<t;j++,a+=7){
  const rgba=cols[pack.getUint8(a+6)];
  for(let i=0;i<3;i++){
   const idx=pack.getUint16(a+(i===0?0:i===1?4:2),true)*3;
   const p=j*9+i*3;ps[p]=vs[idx];ps[p+1]=vs[idx+1];ps[p+2]=vs[idx+2];ss.set(rgba,j*12+i*4);
  }
 }
 const g=buf(ps,ss);cached.set(id,g);return g;
}
function model(id){if(!pack||!header.meshes[id])return null;const g=new THREE.Group();g.add(new THREE.Mesh(decode(id),mat));return g;}
// The coordinates and rotations here come from the same Blender scene as the shop meshes.
function reserved(x,y){
 return (Math.abs(x+648)<98&&Math.abs(y-665)<69)||(Math.abs(x+478)<98&&Math.abs(y-1221)<69)||spires.some(p=>Math.hypot(p[1]-x,p[2]-y)<p[7]+9)||(Math.abs(x-2117)<106&&Math.abs(y-1577)<149)||(Math.abs(x+285)<97&&Math.abs(y-1773)<91)||(Math.abs(x+6388)<139&&Math.abs(y-3209)<148)||(Math.abs(x+287)<122&&Math.abs(y-2221)<119);
}
const neighborhoods=[];
function addDistricts(scene){
 if(!header?.places)return;
 neighborhoods.length=0;
 for(const [id,x,y,z,r,kind,region,radius] of header.places){
  if(kind==='store'||kind==='room'||kind==='scenery')continue;
  const root=placeModel(model(id),x,y,r);root.position.z=z*SC;
  root.frustumCulled=false;scene.add(root);neighborhoods.push({root,x,y,kind,radius});
 }
}
function props(scene,points){
 if(!pack)return false;
 let count=0;
 for(const p of points){
  if(!/^landmark-/.test(p.category)||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
  const name=String(p.name).toLowerCase();
  const key=name.includes('lifeguard')?'$lifeguard'+count%3:name.includes('container crane')?'$crane0':name.includes('lighthouse')?'$lighthouse0':'';
  if(key){const ob=placeModel(model(key),p.x,p.y,Math.sin(p.x+p.y)*.25);ob.userData.prop=true;scene.add(ob);count++;}
 }
 return true;
}
function hull(points){
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const side=list=>{const line=[];for(const p of list){while(line.length>1){const b=line.at(-1),a=line.at(-2);if((b[0]-a[0])*(p[1]-a[1])>(p[0]-a[0])*(b[1]-a[1]))break;line.pop();}line.push(p);}line.pop();return line;};
 return side(points).concat(side(points.reverse()));
}
function shadows(){
 const m=LX.ml;if(!m?.getSource('shadows'))return;
 const cast=[],factor=state.time===1?1.72:.84;
 function add(r,h){
  const dx=h*factor,dy=h*factor*.52;
  const poly=hull([...r,...r.map(([x,y])=>[x+dx,y+dy])]);
  if(poly.length>2)cast.push({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[...poly,poly[0]].map(q=>gameToLL(...q))]}});
 }
 if(state.time!==2&&state.mode==='city'){
  for(const [i,b] of BLD.entries()){
   if(b[6]==='p')continue;
   const a=-(MD.groups.get(i)?.rotation.z||0),w=Math.min(50,MD.rad.get(i)*.64||b[5]/2),d=w*.68;
   add([[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>[b[2]+x*Math.cos(a)-y*Math.sin(a),b[3]+x*Math.sin(a)+y*Math.cos(a)]),b[4]);
  }
  for(const b of BK.list)if(!b.model&&!BK.hidden.has(b.kind)&&b.h>4)add(b.ring,b.h);
 }
 m.getSource('shadows').setData({type:'FeatureCollection',features:cast});
}
function contextMeshes(rows,group){
 const p=[],col=[];
 const add=(a,b,c,s)=>{p.push(...a,...b,...c);col.push(...s,...s,...s);};
 const loc=([x,y],z)=>[x-group.x,-y+group.y,z];
 for(const b of rows) {
  let ring=b.ring;
  const area=ring.reduce((a,v,i)=>{const u=ring[(i+1)%ring.length];return a+v[0]*u[1]-v[1]*u[0];},0);
  if(area>0)ring=ring.slice().reverse();
  const k=Math.abs(Math.round(b.cx*7+b.cy*3))%6;
  const c=color((b.h>27&&k%2?'g_':'f_')+['#dcd3bc','#b9c6c5','#e6ded5','#83a4b4','#eed4bb','#a6bfc4'][k]);
  const top=color(['s_#aab1ae','s_#c5bab1','s_#ccd0c9','s_#b3b6ac','s_#929e9a','s_#c6c2ae'][k]);
  const rim=color('s_#deddd2'),z=b.h;
  for(let i=0;i<ring.length;i++){
   const x=ring[i],y=ring[(i+1)%ring.length];
   const a=loc(x,0),d=loc(y,0),e=loc(x,z),f=loc(y,z);
   add(a,d,f,c);add(a,f,e,c);
   const g=loc(x,z+.45),h=loc(y,z+.45);
   add(e,f,h,rim);add(e,h,g,rim);
  }
  const outline=ring.map(v=>{const [x,y]=loc(v,0);return new THREE.Vector2(x,y);});
  const tris=THREE.ShapeUtils.triangulateShape(outline,[]);
  for(const [i,j,k] of tris)add(loc(ring[i],z),loc(ring[j],z),loc(ring[k],z),top);
 }
 const o=new THREE.Mesh(buf(p,col),mat);o.userData.context=true;return o;
}
const chunks=new Map();let shadowTimer=0;
function refresh(){
 clearTimeout(shadowTimer);shadowTimer=setTimeout(shadows,130);
 for(const g of chunks.values()){
  g.obj.visible=state.mode==='city';
  g.obj.children.forEach(mesh=>mesh.visible=!mesh.userData.kind||!BK.hidden.has(mesh.userData.kind));
 }
}
function buildChunk(cx,cy,rows,trees){
 trees=trees.filter(t=>!reserved(t[0],t[1]));
 if(LX.ml?.canvasMode){LX.ml.addTrees(cx+','+cy,trees);return;}
 if(!LX.layer?.scene||!mat)return;
 const key=cx+','+cy;if(chunks.has(key))return;
 const x=(cx+.5)*1024-16384,y=16384-(cy+.5)*1024;
 const group={x,y,obj:new THREE.Group()};const [mx,my]=gameToMerc(x,y);group.obj.scale.setScalar(SC);group.obj.position.set(mx,my,0);
 const byKind=new Map();
 for(const r of rows)if(!r.model){if(!byKind.has(r.kind))byKind.set(r.kind,[]);byKind.get(r.kind).push(r);}
 for(const [kind,list] of byKind){const mesh=contextMeshes(list,group);mesh.userData.kind=kind;group.obj.add(mesh);}
 if(pack)for(const key of ['$palm','$tree']){
  const set=trees.filter(t=>t[2]===key);
  if(!set.length)continue;
  const mesh=new THREE.InstancedMesh(decode(key),mat,set.length);
  const obj=new THREE.Object3D();
  set.forEach(([u,v,_,rot,s],i)=>{obj.position.set(u-x,-v+y,.05);obj.rotation.z=rot;obj.scale.setScalar(s);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.userData.tree=true;group.obj.add(mesh);
 }
 LX.layer.scene.add(group.obj);chunks.set(key,group);refresh();
}
function foliage(data,w,cx,cy,hrnd){
 const list=[],x0=cx*1024-16384,y0=16384-cy*1024;
 const green=o=>data[o+3]>200&&data[o+1]-data[o]>38&&data[o+1]-data[o+2]>21;
 const road=o=>data[o]>248&&data[o+1]>246&&data[o+2]>240;
 for(let y=6;y<1020;y+=17)for(let x=6;x<1020;x+=17){
  const n=hrnd(x0+x,y0-y,14),i=x+Math.floor(10*n),j=y+Math.floor(9*hrnd(x,y,75)),q=((j+256)*w+i+256)*4;
  const t=green(q)&&green(q+8)&&green(q-8);
  const verge=!t&&data[q]>225&&data[q]<242&&data[q+2]>235&&data[q+1]<235&&(road(q-24)||road(q+24)||road(q+w*24)||road(q-w*24));
  if((t&&n<.65)||(verge&&n<.39))list.push([x0+i,y0-j,t&&hrnd(i,j,2)<.64?'$tree':'$palm',n*37,.72+hrnd(i,j,47)*.58]);
 }
 return list.slice(0,550);
}
function frame(ml){
 if(!mat)return;
 const m=ml.getCenter(),[x,y]=llToGame(m.lng,m.lat),b=ml.getBearing()*Math.PI/180,p=ml.getPitch()*Math.PI/180;
 const z=ml.getZoom(),scale=2**(13-z),dist=ml.getCanvas().clientHeight*scale*1.5;
 uni.uAim.value.set(x,-y);uni.uEye.value.set(x-Math.sin(b)*dist*Math.sin(p),-y+Math.cos(b)*dist*Math.sin(p),dist*Math.cos(p));uni.uPixel.value=Math.min(2,scale*1.1);
 const cutoff=Math.max(1120,Math.min(4100,dist*2.3));
 for(const o of neighborhoods)o.root.visible=state.mode==='city'&&z>(o.kind==='road'?10.8:o.kind==='prop'?13.65:12.2)&&Math.hypot(x-o.x,y-o.y)<cutoff+o.radius;
 for(const group of chunks.values()){
  const d=Math.hypot(x-group.x,y-group.y);
  group.obj.visible=state.mode==='city'&&z>11.25&&d<cutoff+700;
  if(group.obj.visible)for(const m of group.obj.children)if(m.userData.tree)m.visible=z>=12.74&&d<Math.min(1680,cutoff);
 }
}
// Apply a natural map palette using only the supplied community tiles.
// One paint pass per source tile. Light changes reuse the same tile bitmaps.
// Use a secondary map layer outside the packaged shoreline if a daytime tile is missing.
async function nightFallback(z,x,y){
 const width=8192>>z;
 if(x*width-16384>=-1792&&(x+1)*width-16384<=2560&&16384-y*width<=2048&&16384-(y+1)*width>=-2048)return null;
 const r=await fetch(OPEN+'/tiles/night/'+z+'/'+z+','+y+','+x+'.webp');
 if(!r.ok)return null;
 const bm=await createImageBitmap(await r.blob()),c=document.createElement('canvas');
 c.width=bm.width;c.height=bm.height;const g=c.getContext('2d');g.drawImage(bm,0,0);bm.close();
 const p=g.getImageData(0,0,c.width,c.height),a=p.data;
 for(let i=0;i<a.length;i+=4){
  if(a[i+3]<15)continue;
  const R=a[i],G=a[i+1],B=a[i+2];
  const color=R>133&&G>97&&B<139?[106,112,111]:R<34&&G<47?[38,153,169]:G>R*1.52&&G>B?[107,146,91]:R>95?[106,112,114]:R<57?[191,188,169]:[159,157,147];
  a[i]=color[0];a[i+1]=color[1];a[i+2]=color[2];
 }
 g.putImageData(p,0,0);return (await new Promise(ok=>c.toBlob(ok))).arrayBuffer();
}
async function surface(raw,tx,ty){
 if(!window.createImageBitmap)return raw;
 let img;
 try{
  img=await createImageBitmap(new Blob([raw],{type:'image/webp'}));
  const c=document.createElement('canvas');const w=c.width=img.width,h=c.height=img.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
  const pix=ctx.getImageData(0,0,w,h),a=pix.data;
  let seed=64123+tx+ty;
  for(let j=0,p=0;j<h;j++)for(let i=0;i<w;i++,p+=4){
   const r=a[p],g=a[p+1],b=a[p+2];if(!a[p+3])continue;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const grain=(seed>>>24)/255-.5;
   let R,G,B,d=grain*5;
   if(r<135&&b>=g-10&&b>r+35){
    const v=Math.max(0,Math.min(1,(g-87)/140));
    d+=grain*4+Math.sin((i+tx*w)*.09+(j+ty*h)*1.4+4*Math.sin((i+tx*w)*.017))*2;
    R=16+48*v;G=84+105*v;B=115+60*v;
   }else if(g-r>31&&g-b>16){R=107;G=146;B=91;d+=grain*24;}
   else if(r>242&&g>242&&b>237){R=102;G=111;B=114;}
   else if(r>239&&g>195&&b<176){if(g<228&&b<145){R=223;G=203;B=154;d+=grain*10;}else{R=107;G=113;B=112;}}
   else if(r>238&&g>221&&b<228){R=181;G=186;B=147;d+=grain*13;}
   else if(b-r>13&&g<r&&b>196){R=160;G=159;B=150;}
   else if(b>r&&g<r){R=193;G=190;B=171;d+=grain*13;}
   else{R=r*.77;G=g*.78;B=b*.76;}
   a[p]=R+d;a[p+1]=G+d;a[p+2]=B+d;
  }
  ctx.putImageData(pix,0,0);
  const out=await new Promise(ok=>c.toBlob(ok,'image/png'));
  return out?await out.arrayBuffer():raw;
 }catch{return raw;}finally{img?.close?.();}
}
function getView(name){
 const choice=preset[name];if(!choice)return null;
 const [,x,y,z,pitch,bearing]=choice;
 const scale=Math.max(.46,Math.min(1.38,Math.min((document.querySelector('.map-area')?.clientWidth||900)/1010,(document.querySelector('.map-area')?.clientHeight||700)/690)));
 return {center:gameToLL(x,y),zoom:Math.min(16.5,z+Math.log2(scale)),pitch,bearing};
}
function jump(key,duration=900){
 const v=getView(key);if(!v||!LX.ml)return;
 closeDetail();state.view=key;if(['marbelle','pizza','bayside','skyline','bridge','ramps','baylink','kingpin','pearl','blanc','porches'].includes(key)){state.pins=false;apply();}
 LX.ml.easeTo({...v,duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:duration});
 updateUI();
}
function updateUI(){
 const wrap=document.getElementById('lx3d');
 if(!wrap)return;
 wrap.dataset.mode=state.mode;wrap.dataset.light=times[state.time];
 for(const b of wrap.querySelectorAll('[data-time]'))b.setAttribute('aria-pressed',String(+b.dataset.time===state.time));
 const pins=wrap.querySelector('#lx-pins');if(pins){pins.setAttribute('aria-pressed',String(state.pins));pins.title=state.pins?'Hide pins':'Show pins';}
 const types=wrap.querySelector('#lx-types');if(types)types.setAttribute('aria-pressed',String(state.mode==='types'));
 const street=document.getElementById('street-mode');
 if(street){
  const stop=window.LXWalk?.fromMap(state.view);
  street.title=stop?'Walk this area':'Explore modeled streets and bridges';
 }
 const menu=wrap.querySelector('#lx-views');if(menu)menu.value=state.view;
}
function apply(){
 const map=LX.ml;if(map?.canvasMode){map.triggerRepaint();updateUI();return;}if(!map?.getLayer('base'))return;
 uni.uTime.value=state.time;
 const night=state.time===2,sunset=state.time===1,natural=state.mode==='city';
 const target=natural?'coast':night?'night':'day';
 if(map._atlasBase!==target){map.getSource('base').setTiles(['lxt://'+target+'/{z}/{x}/{y}']);map._atlasBase=target;}
 for(const [name,value] of Object.entries({'raster-brightness-max':natural?(night?.24:sunset?.87:1):1,'raster-brightness-min':natural&&night?.015:0,'raster-saturation':natural&&night?-.26:0,'raster-hue-rotate':natural?(night?29:sunset?-8:0):0,'raster-contrast':natural&&night?-.05:0})){map.setPaintProperty('base',name,value);if(map.getLayer('coastal-overview'))map.setPaintProperty('coastal-overview',name,value);}
 map.setPaintProperty('bg','background-color',night?'#102536':sunset?'#45898d':'#38a7ae');
 map.setPaintProperty('lx-blocks','fill-extrusion-opacity',natural?.001:.94);
 if(map.getLayer('pins'))map.setLayoutProperty('pins','visibility',state.pins?'visible':'none');
 LX.updateNight?.(night);refresh();map.triggerRepaint();updateUI();
}
function controls(wrap,key){
 state.view=key||'';if(['marbelle','pizza','bayside','skyline','bridge','ramps','baylink','kingpin','pearl','blanc','porches'].includes(key))state.pins=false;
 const c=el('div','city-dock');c.setAttribute('aria-label','3D map controls');
 const view=el('select');view.id='lx-views';view.setAttribute('aria-label','Jump to a scenic view');
 const first=new Option('3D views','');first.disabled=true;view.add(first);
 for(const [k,[label]] of Object.entries(preset))view.add(new Option(label,k));
 view.onchange=()=>jump(view.value);c.append(view);
 const lights=el('div','city-lights');lights.setAttribute('role','group');lights.setAttribute('aria-label','Time of day');
 times.forEach((t,i)=>{const b=el('button','',t);b.type='button';b.dataset.time=i;b.onclick=()=>{state.time=i;apply();};lights.append(b);});
 const pins=el('button',null,'Pins');pins.type='button';pins.id='lx-pins';pins.onclick=()=>{
  if(!enabled.size&&!selected&&!LXBrowse.tour()){LXBrowse.open('filters');return}
  state.pins=!state.pins;apply();
 };
 const cat=el('button',null,'Types');cat.type='button';cat.id='lx-types';cat.title='Show buildings by category';cat.onclick=()=>{state.mode=state.mode==='city'?'types':'city';const legend=wrap.querySelector('.legend3d');if(!legend&&state.mode==='types')toast('Zoom in for building categories.');if(legend&&state.mode==='types')legend.classList.remove('closed');apply();};
 const tip=el('div','city-hint',phone()?'Use two fingers to tilt. Tap a building for details.':'Right-drag to orbit or tilt. Select a landmark to inspect it.');
 c.append(lights,pins,cat);wrap.append(c,tip);updateUI();
 const hide=()=>tip.remove();setTimeout(hide,6300);
 LX.ml.on('movestart',e=>{if(e.originalEvent){state.view='';updateUI();hide();}});
 LX.ml.on('resize',hide);
}
function mode3D(on){const area=document.querySelector('.map-area');area.classList.toggle('using-city',on);if(on)updateUI();}
// Orthographic software renderer. Reuses the Blender triangles, Leaflet coordinates,
// category filters and tile cache when a device cannot initialize WebGL.
function canvasMap(wrap,start,helpers){
 const {pinsGeo,scheduleBlocks,showBuilding,showBlock,clickPin,kinds,modelRadius}=helpers;
 let atlas=null;coast().then(data=>data?createImageBitmap(new Blob([data])):null).then(img=>{atlas=img;request();}).catch(()=>{});
 const cv=el('canvas','city-canvas');wrap.append(cv);cv.setAttribute('aria-label','3D map of Leonida');cv.tabIndex=0;
 const ctx=cv.getContext('2d',{alpha:false}),clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
 const events={},tiles=new Map(),textures=new Map(),geo=new Map(),sources={},pointers=new Map(),scenery=new Map();
 const camera={x:0,y:0,z:13,pitch:55,bearing:0};
 let W,H,ratio,scale,co,si,ct,st,gx,gy,dirty=false,moving=false,hits=[],pins=[],busy=0,waiting=[],endTimer=0;
 const emit=(name,e={})=>{for(const f of events[name]||[])f(e);};
 const rad=deg=>deg*Math.PI/180;
 function request(){if(!dirty){dirty=true;requestAnimationFrame(()=>{dirty=false;if(LX.on&&cv.isConnected)draw();});}}
 function fit(){
  W=wrap.clientWidth;H=wrap.clientHeight;ratio=Math.min(window.devicePixelRatio||1,1.65);
  if(W<1||H<1)return;
  cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio);emit('resize');request();
 }
 function project(x,y,z=0){const dx=x-camera.x,dy=y-camera.y;return [gx+(dx*co-dy*si)*scale,gy-((dx*si+dy*co)*ct+z*st)*scale];}
 function unproject(u,v){const a=(u-gx)/scale,b=(gy-v)/scale/ct;return [camera.x+a*co+b*si,camera.y-a*si+b*co];}
 function motion(end=true){
  camera.z=clamp(camera.z,8.5,16.5);camera.pitch=clamp(camera.pitch,16,72);
  camera.x=clamp(camera.x,-16384,16384);camera.y=clamp(camera.y,-16384,16384);
  moving=!end;request();clearTimeout(endTimer);
  if(end){scheduleBlocks();emit('moveend');}
  else endTimer=setTimeout(()=>motion(true),160);
 }
 function jumpTo(v){
  if(v.center)[camera.x,camera.y]=llToGame(...v.center);
  for(const k of ['pitch','bearing'])if(v[k]!=null)camera[k]=v[k];
  if(v.zoom!=null)camera.z=v.zoom;
  motion();return api;
 }
 function fitBounds(coords,opts={}){
  const [a,b]=(coords.toArray?coords.toArray():coords).map(ll=>llToGame(...ll));
  return jumpTo({center:gameToLL((a[0]+b[0])*.5,(a[1]+b[1])*.5),zoom:Math.min(opts.maxZoom||14,13+Math.log2(Math.min(W,H)*.76/Math.max(10,Math.hypot(a[0]-b[0],a[1]-b[1]))))});
 }
 function addSource(name,opts){sources[name]={data:opts.data,setData(d){this.data=d;request();}};}
 addSource('pins',{data:pinsGeo()});
 const api={canvasMode:true,addSource,getSource:n=>sources[n],addLayer(){request();},getLayer:n=>n==='lx-blocks',setFilter(){request();},isStyleLoaded:()=>true,fitBounds,
  getZoom:()=>camera.z,getBearing:()=>camera.bearing,getPitch:()=>camera.pitch,getCanvas:()=>cv,
  getCenter(){const [lng,lat]=gameToLL(camera.x,camera.y);return {lng,lat};},
  addTrees:(id,list)=>{scenery.set(id,list);request();},resize:fit,remove(){observer.disconnect();cv.remove();},on(n,f){(events[n]||=[]).push(f);},once(n,f){if(n==='idle')requestAnimationFrame(f);else{const g=e=>{events[n]=events[n].filter(x=>x!==g);f(e);};api.on(n,g);}},
  flyTo:jumpTo,easeTo:jumpTo,jumpTo,triggerRepaint:request};
 const observer=new ResizeObserver(fit);observer.observe(wrap);
 const stack=el('div','city-tools');wrap.append(stack);
 for(const [sym,label,action] of [['+','Zoom in',()=>camera.z+=.5],['−','Zoom out',()=>camera.z-=.5],['↶','Rotate left',()=>camera.bearing-=20],['↷','Rotate right',()=>camera.bearing+=20],['N','Face north',()=>camera.bearing=0]]){
  const b=el('button',null,sym);b.type='button';b.title=label;b.setAttribute('aria-label',label);b.onclick=()=>{action();emit('movestart',{originalEvent:true});motion();};stack.append(b);
 }
 const credit=el('a','city-attribution','Open GTA 6 Map · CC BY 4.0');credit.href='https://github.com/fbritoferreira/gta6';credit.target='_blank';credit.rel='noopener';wrap.append(credit);
 function nextTiles(){
  while(busy<7&&waiting.length){
   const {x,y,z,key,natural}=waiting.shift();if(tiles.has(key))continue;
   busy++;tiles.set(key,null);
   const url=OPEN+'/tiles/day/'+z+'/'+z+','+y+','+x+'.webp';
   fetch(url).then(r=>{if(!r.ok)throw Error('tile');return r.arrayBuffer();}).then(d=>natural?surface(d,x,y):d).catch(()=>natural?nightFallback(z,x,y):null).then(d=>{if(!d)throw Error('tile');return createImageBitmap(new Blob([d]));})
   .then(img=>{
    tiles.set(key,img);
    if(tiles.size>215){for(const [k,v] of tiles){if(!v)continue;v.close?.();tiles.delete(k);break;}}
    if(!waiting.length||tiles.size%6===1||tiles.size<4)request();
   }).catch(()=>tiles.set(key,false)).finally(()=>{busy--;nextTiles();if(!busy)request();});
  }
 }
 function ground(){
  const nat=state.mode==='city',z=clamp(Math.ceil(camera.z-8.36),0,5),w=8192>>z,n=4<<z;
  const corners=[[0,0],[W,H],[W,0],[0,H]].map(([x,y])=>unproject(x,y));
  const xx=corners.map(p=>(16384+p[0])/w),yy=corners.map(p=>(16384-p[1])/w);
  ctx.fillStyle='#3e9ead';ctx.fillRect(0,0,W,H);
  const [u,v]=project(-16384,16384);
  ctx.save();ctx.transform(scale*co,-scale*ct*si,scale*si,scale*ct*co,u,v);
  if(atlas)ctx.drawImage(atlas,16384-1792,16384-2048,4352,4096);
  waiting=[];
  for(let x=Math.max(0,Math.floor(Math.min(...xx)));x<=Math.min(n-1,Math.max(...xx));x++)
   for(let y=Math.max(0,Math.floor(Math.min(...yy)));y<=Math.min(n-1,Math.max(...yy));y++){
    const key=[nat,z,x,y].join('/'),img=tiles.get(key);
    if(img)ctx.drawImage(img,x*w,y*w,w+.9/scale,w+1.4/scale);
    else if(img===undefined)waiting.push({x,y,z,key,natural:nat,d:Math.hypot(x+.5-(16384+camera.x)/w,y+.5-(16384-camera.y)/w)});
   }
  waiting.sort((a,b)=>a.d-b.d);nextTiles();ctx.restore();
  if(state.time){ctx.fillStyle=state.time===2?'rgba(3,16,37,.83)':'rgba(205,119,76,.21)';ctx.fillRect(0,0,W,H);}
 }
 function path(ps){
  ctx.beginPath();for(let i=0;i<ps.length;i++){const p=ps[i];if(!i)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}ctx.closePath();
 }
 function rgbString(v){return 'rgb('+v.map(n=>clamp(Math.round(n),0,255)).join(',')+')';}
 function shaded(col,nx,ny,nz){
  const lit=Math.max(0,-nx*.66-ny*.4+nz*.62),k=col[3];
  const vals=state.time===2?[.22+.075*lit,.31+.08*lit,.46+.12*lit]:state.time===1?[.7+.63*lit,.55+.4*lit,.54+.28*lit]:[.7+.5*lit,.76+.44*lit,.84+.33*lit];
  return col.slice(0,3).map((v,i)=>clamp(v*255*(k>2.5?(state.time?1.35:1):vals[i]),0,255));
 }
 function wall(col,k,nx,ny,px,py,z){
  const paint=rgbString(col),night=state.time===2;
  if(k<.5||k>2.5||moving||scale<.48||z<4)return paint;
  const dx=-ny*co-nx*si,dy=(ny*si-nx*co)*ct;
  if(Math.abs(dx)<.08)return paint;
  const key=paint+'|'+state.time+'|'+k;
  let pat=textures.get(key);
  if(!pat){
   const c=document.createElement('canvas');c.width=c.height=128;const a=c.getContext('2d');
   a.fillStyle=paint;a.fillRect(0,0,128,128);
   let seed=91;
   for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    seed=seed*16807%2147483647;const t=seed/2147483647;
    const blue=k===2?[.65,.79,.88]:[.33,.51,.62],lum=.69+.51*t;
    a.fillStyle=night?(t<.34?(t<.055?'#addef9':'#ffd395'):'#132842'):state.time===1&&t<.22?'#ffcf89':rgbString(col.map((v,q)=>v*blue[q]*lum));
    a.fillRect(i*16+(k===2?0:3),j*16+(k===2?1:3),k===2?15:10,k===2?14:10);
   }
   pat=ctx.createPattern(c,'repeat');if(textures.size>180)textures.clear();textures.set(key,pat);
  }
  pat.setTransform(new DOMMatrix([dx*scale*.19,dy*scale*.19,0,-st*scale*.22,px,py]));return pat;
 }
 function triangles(key){
  if(geo.has(key))return geo.get(key);
  const g=decode(key),p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.surface.array,rows=[];
  for(let i=0,k=0;i<p.length;i+=9,k+=12){
   const pts=[];for(let j=i;j<i+9;j+=3)pts.push([p[j],-p[j+1],p[j+2]]);
   const mean=s=>pts.reduce((a,b)=>a+b[s],0)/3;
   rows.push({pts,x:mean(0),y:mean(1),z:mean(2),nx:n[i],ny:-n[i+1],nz:n[i+2],col:[c[k],c[k+1],c[k+2],c[k+3]]});
  }
  geo.set(key,rows);return rows;
 }
 // Use a local depth buffer per detailed mesh. Long walls and projecting cornices
 // cannot be ordered accurately using the centers of their triangles alone.
 const previews=new Map();let stamp='';
 function hero(o){
  const {b,angle,x,y}=o;
  const sig=[camera.pitch,camera.bearing,camera.z,state.time,ratio].join('/');
  if(stamp!==sig){previews.clear();stamp=sig;}
  const key=b[0]+'/'+angle;
  const [u,v]=project(x,y,o.floorZ||0);
  let p=previews.get(key);
  if(!p){
   const A=Math.cos(angle),S=Math.sin(angle),ca=co*A-si*S,sa=si*A+co*S;
   const tris=triangles(b[0]),vis=[];
   let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
   const ss=Math.min(2.4,Math.max(1.4,ratio*1.45)),k=ss*scale;
   for(const t of tris){
    if(t.nz*ct-(t.nx*sa+t.ny*ca)*st<.0001)continue;
    const q=t.pts.map(([x,y,z])=>{
     const r=x*ca-y*sa,d=-x*sa-y*ca,X=r*k,Y=(d*ct-z*st)*k;
     minX=Math.min(minX,X);minY=Math.min(minY,Y);maxX=Math.max(maxX,X);maxY=Math.max(maxY,Y);
     return [X,Y,d*st+z*ct,z,x*(-t.ny)+y*t.nx];
    });
    vis.push([t,q]);
   }
   minX=Math.max(Math.floor(minX)-1,Math.floor((-u-16)*ss));minY=Math.max(Math.floor(minY)-1,Math.floor((-v-16)*ss));
   const w=Math.min(Math.ceil(maxX)+2,Math.ceil((W-u+16)*ss))-minX,h=Math.min(Math.ceil(maxY)+2,Math.ceil((H-v+16)*ss))-minY;
   if(w<1||h<1)return;
   const complete=minX>Math.floor((-u-16)*ss)&&minY>Math.floor((-v-16)*ss)&&w+minX>maxX&&h+minY>maxY;
   const tile=document.createElement('canvas');tile.width=w;tile.height=h;
   const c=tile.getContext('2d'),im=c.createImageData(w,h),px=im.data,zbuf=new Float32Array(w*h).fill(-Infinity);
   for(const [t,q] of vis){
    const [a,b,d]=q,Vx=b[0]-a[0],Vy=b[1]-a[1],Wx=d[0]-a[0],Wy=d[1]-a[1],den=Vx*Wy-Vy*Wx;
    if(Math.abs(den)<1e-6)continue;
    const nx=t.nx*A-t.ny*S,ny=t.nx*S+t.ny*A,nz=t.nz;
    const shade=shaded(t.col,nx,ny,nz),type=t.col[3];
    const facade=type>.5&&type<2.5&&Math.abs(nz)<.4,glass=type>1.5;
    const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))-minX),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))-minY);
    const x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],d[0]))-minX),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],d[1]))-minY);
    for(let j=y0;j<=y1;j++){
     const dy=j+minY+.5-a[1];
     for(let i=x0;i<=x1;i++){
      const dx=i+minX+.5-a[0],r=(dx*Wy-dy*Wx)/den,s=(Vx*dy-Vy*dx)/den;
      if(r<-.00001||s<-.00001||r+s>1.00001)continue;
      const z=(1-r-s)*a[2]+r*b[2]+s*d[2],idx=i+j*w;
      if(z<=zbuf[idx])continue;zbuf[idx]=z;
      let R=shade[0],G=shade[1],B=shade[2];
      if(facade){
       const height=(1-r-s)*a[3]+r*b[3]+s*d[3],U=((1-r-s)*a[4]+r*b[4]+s*d[4])/(glass?2.68:3.20),V=height/3.52;
       const I=Math.floor(U),J=Math.floor(V),f=U-I,g=V-J;
       const rand=((Math.imul(I+97,31767)^Math.imul(J+733,69349)^Math.imul(I*J,26443))&65535)/65535;
       const pane=glass?f>.041&&f<.959&&g>.09:g>.22&&g<.85&&f>.16&&f<.84;
       if(pane){
        const t=.63+.37*rand+.14*Math.min(height/175,1);
        if(state.time===2&&rand<.32||state.time===1&&rand<.13){R=rand<.03?161:255;G=192+rand*94;B=rand<.03?245:110+rand*230;}
        else if(state.time===2){R=17+rand*14;G=31+rand*20;B=48+rand*28;}
        else if(glass){
         const sky=state.time===1?[225,156,123]:[120,183,212];
         R=(R*.57+sky[0]*.38)*t;G=(G*.65+sky[1]*.37)*t;B=(B*.68+sky[2]*.34)*t;
        }else{R*=.30*t;G*=.51*t;B*=.66*t;}
       }
      }
      const addr=idx*4;px[addr]=R;px[addr+1]=G;px[addr+2]=B;px[addr+3]=255;
     }
    }
   }
   c.putImageData(im,0,0);p={tile,x:minX/ss,y:minY/ss,w:w/ss,h:h/ss};
   if(complete&&w*h<1600000){if(previews.size>=64)previews.delete(previews.keys().next().value);previews.set(key,p);}
  }
  ctx.drawImage(p.tile,u+p.x,v+p.y,p.w,p.h);
 }
 function building(o){
  const {ring,h}=o;
  const up=h*st*scale,p=ring.map(v=>project(...v)),cat=state.mode==='types';
  let fill=cat?o.color:['#e3d4bc','#becaca','#e2dacc','#87a4b1','#efe0c6','#a1b8c1'][Math.abs(Math.round(o.x*7+o.y*3))%6];
  const surface=color('f_'+fill);
  let clockwise=0;
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];clockwise+=a[0]*b[1]-b[0]*a[1];}
  for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length,a=p[i],b=p[j];
   if((b[0]-a[0])*clockwise<0)continue;
   const dx=ring[j][0]-ring[i][0],dy=ring[j][1]-ring[i][1],len=Math.hypot(dx,dy)*Math.sign(clockwise);if(!len)continue;
   const nx=dy/len,ny=-dx/len,v=shaded(surface,nx,ny,0);
   ctx.fillStyle=wall(v,cat?0:h>28?2:1,nx,ny,a[0],a[1],h);
   path([a,b,[b[0],b[1]-up],[a[0],a[1]-up]]);ctx.fill();
  }
  ctx.fillStyle=cat?fill:rgbString(shaded(surface,0,0,1));path(p.map(([u,v])=>[u,v-up]));ctx.fill();
  ctx.lineWidth=.65;ctx.strokeStyle=state.time===2?'#516074':'#edf1e588';ctx.stroke();
 }
 function draw(){
  if(!W||!H)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineJoin='round';
  scale=2**(camera.z-13);co=Math.cos(rad(camera.bearing));si=Math.sin(rad(camera.bearing));ct=Math.cos(rad(camera.pitch));st=Math.sin(rad(camera.pitch));gx=W/2;gy=H*(phone()?.565:.56);
  ground();hits=[];pins=[];
  const rows=[],sun=state.time===1?1.56:.72;
  function add(o){
   const [u,v]=project(o.x,o.y),sz=o.radius*scale;
   if(u+sz<0||u-sz>W||v+sz<0||v-sz-o.h*scale*st>H)return;
   o.u=u;o.v=v;o.s=sz;rows.push(o);
  }
  if(state.mode==='city'&&header?.places)for(const [key,x,y,z,angle,kind,reg,radius,height] of header.places){
   if(kind==='store'||kind==='room'||kind==='scenery'||camera.z<(kind==='road'?10.8:kind==='prop'?13.65:12.2))continue;
   const [X,Y]=project(x,y),sz=radius*scale;
   if(X+sz<0||X-sz>W||Y+sz<0||Y-sz-height*scale>H)continue;
   const a=radius*.54,ring=[[-a,-a],[a,-a],[a,a],[-a,a]].map(([u,v])=>[x+u,y+v]);
   const obj={b:[key],x,y,radius,h:height,angle,ring,extra:kind,floorZ:z};
   if(kind==='road'||kind==='scene'){
    if(!moving||kind==='road'&&camera.z<14.32)hero(obj);
   }else add(obj);
  }
  if(camera.z>11.25)for(const b of BK.list){
   if(b.model||BK.hidden.has(b.kind))continue;
   add({x:b.cx,y:b.cy,h:b.h,block:b,ring:b.ring,radius:Math.max(b.bb[2]-b.bb[0],b.bb[3]-b.bb[1]),color:kinds[b.kind].color});
  }
  for(const [i,b] of BLD.entries()){
   const radius=MD.rad.get(i)||b[5]/2;
   const x=b[2],y=b[3],angle=-(MD.groups.get(i)?.rotation.z||0),a=radius*.62,d=a*.68;
   const ring=[[-a,-d],[a,-d],[a,d],[-a,d]].map(([u,v])=>[x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle)]);
   add({x,y,radius,h:b[4],b,angle,ring,color:'#aec2cb'});
  }
  if(state.time!==2&&state.mode==='city'){
   ctx.fillStyle=state.time===1?'rgba(44,37,59,.31)':'rgba(27,48,59,.26)';
   for(const o of rows){
    if(o.extra==="prop"||o.b?.[6]==='p'||o.h*scale<1)continue;
    const r=o.ring;
    const pts=hull([...r,...r.map(([x,y])=>[x+o.h*sun,y+o.h*sun*.54])]);
    path(pts.map(p=>project(...p)));ctx.fill();
   }
  }
  if(!moving&&state.mode==='city'&&camera.z>12.05)for(const list of scenery.values())for(const [x,y,key,rot,s] of list){
   const [u,v]=project(x,y);if(u<0||v<0||u>W||v>H)continue;
   const top=v-6.5*scale*s*st;ctx.strokeStyle='#715942';ctx.lineWidth=Math.max(.5,.37*scale);ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u,top);ctx.stroke();
   for(let i=0;i<5;i++){
    const t=i*2.39+rot;
    ctx.fillStyle=state.time===2?'#173a36':i<2?'#467450':'#658846';
    ctx.beginPath();ctx.ellipse(u+1.1*Math.cos(t)*scale,top+Math.sin(t)*scale,2.1*scale*s,key==='$tree'?2*scale*s:.68*scale*s,t,0,Math.PI*2);ctx.fill();
   }
  }
  rows.sort((a,b)=>a.v-b.v);
  for(const o of rows){
   if(o.b&&pack&&(o.extra||o.h*scale>9)&&!moving)hero(o);else if(!o.extra)building(o);if(o.extra)continue;
   hits.push(o);
  }
  const route=sources['lx-route-v3']?.data?.features||[];
  for(const f of route){
   if(f.properties.kind==='line'){
    ctx.beginPath();for(const ll of f.geometry.coordinates)ctx.lineTo(...project(...llToGame(...ll)));
    ctx.strokeStyle='#ffd166';ctx.lineWidth=3;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);
   }else{ctx.beginPath();ctx.arc(...project(...llToGame(...f.geometry.coordinates)),9,0,Math.PI*2);ctx.fillStyle='#ffd166';ctx.fill();}
  }
  const busyCells=new Set();
  if(state.pins)for(const f of sources.pins.data.features){
   const [u,v]=project(...llToGame(...f.geometry.coordinates));
   if(u<0||u>W||v<0||v>H)continue;
   const id=Math.floor(u/16)+','+Math.floor(v/16);if(camera.z<12.3&&busyCells.has(id))continue;busyCells.add(id);
   const q=f.properties;ctx.globalAlpha=q.f?.55:.99;ctx.fillStyle=q.c;ctx.strokeStyle=q.ex?'#ffd166':'#fff';ctx.lineWidth=q.ex?2.3:1.25;
   ctx.beginPath();ctx.arc(u,v,clamp(4+(camera.z-11)*.92,3,8),0,2*Math.PI);ctx.fill();ctx.stroke();pins.push([u,v,q.id]);
  }
  ctx.globalAlpha=1;
 }
 function tap(a,b){
  for(const [u,v,id] of pins.slice().reverse())if(Math.hypot(u-a,v-b)<13){clickPin(id);return;}
  for(let i=hits.length-1;i>=0;i--){
   const o=hits[i],r=Math.max(6,o.s*(o.b?.[6]==='p'?.7:o.b?.[6]==='b'?.72:.45));
   if(Math.abs(a-o.u)>r||b<o.v-o.h*scale*st-r*ct||b>o.v+r*ct)continue;
   if(o.b)showBuilding(o.b);else showBlock(o.block);return;
  }
  closeDetail();
 }
 let dragged=false;
 function point(e){const b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
 cv.oncontextmenu=e=>e.preventDefault();
 cv.onpointerdown=e=>{
  if(!pointers.size)dragged=false;
  cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));cv.style.cursor='grabbing';
 };
 cv.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  const [x,y]=point(e),[u,v]=pointers.get(e.pointerId);
  if(Math.hypot(x-u,y-v)<(dragged?1:3))return;
  dragged=true;emit('movestart',{originalEvent:e});
  if(pointers.size>1){
   const [,p]=[...pointers].find(([id])=>id!==e.pointerId);
   const [a,b]=p;
   camera.z+=Math.log2(Math.max(5,Math.hypot(x-a,y-b))/Math.max(5,Math.hypot(u-a,v-b)));
   camera.bearing-=(Math.atan2(y-b,x-a)-Math.atan2(v-b,u-a))*180/Math.PI;
   camera.pitch-=(y-v)*.18;
  }else if(e.buttons===2||e.shiftKey){camera.bearing-=(x-u)*.37;camera.pitch-=(y-v)*.33;}
  else{const [a,b]=unproject(u,v),[c,d]=unproject(x,y);camera.x+=a-c;camera.y+=b-d;}
  pointers.set(e.pointerId,[x,y]);motion(false);
 };
 cv.onpointerup=e=>{if(pointers.has(e.pointerId)&&!dragged&&e.button===0)tap(...point(e));pointers.delete(e.pointerId);cv.style.cursor='grab';motion();};
 cv.onpointercancel=()=>{pointers.clear();motion();};
 cv.addEventListener('wheel',e=>{
  e.preventDefault();const [x,y]=point(e),a=unproject(x,y);camera.z=clamp(camera.z-clamp(e.deltaY*.003,-.6,.6),8.5,16.5);scale=2**(camera.z-13);
  const b=unproject(x,y);camera.x+=a[0]-b[0];camera.y+=a[1]-b[1];emit('movestart',{originalEvent:e});motion(false);
 },{passive:false});
 cv.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','=','+','-'].includes(e.key))return;
  e.preventDefault();if(e.key==='ArrowLeft')camera.bearing-=10;else if(e.key==='ArrowRight')camera.bearing+=10;else if(e.key==='ArrowUp')camera.pitch+=5;else if(e.key==='ArrowDown')camera.pitch-=5;else camera.z+=e.key==='-'?-.5:.5;
  emit('movestart',{originalEvent:e});motion();
 };
 for(const [i,b] of BLD.entries()){
  MD.groups.set(i,{rotation:{z:0}});
  MD.rad.set(i,MD.data?.models[b[0]]?modelRadius(MD.data.models[b[0]]):Math.max(9,b[5]*.72));
 }
 fit();jumpTo(start);return api;
}
function streets(){
 return {decks:header.decks,walls:header.walls,lights:header.lights,
  skyline:BLD.filter(([id])=>id.startsWith('L')&&header.meshes[id]).map(([id,name,x,y,h,r])=>[id,x,y,0,0,'landmark','sky',r,h])};
}
return {streets,nightFallback,decode,places:()=>header?.places||[],reserved,addDistricts,coast,canvasMap,load,init,model,props,refresh,controls,apply,buildChunk,foliage,frame,surface,state,preset,getView,jump,mode3D,requested:Object.hasOwn(preset,requested)?requested:''};
};
