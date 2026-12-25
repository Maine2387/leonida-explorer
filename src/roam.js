'use strict';
/* Walk anywhere. The ground is the community map itself and every building stands on its real outline,
   with the same heights, landmarks and shops as the 3D map. Nothing here is a hand-built set.
   Scene axes are x east, y south, z up, like the 3D map, so the picture is mirrored back in the projection. */
window.LXRoam=(()=>{
const LX=window.LX3D,City=LX.city,pi=Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mod=(a,b)=>((a%b)+b)%b;
const EDGE=16384,CHUNK=1024,EYE=1.72,STEP=1.1,CELL=32,LIGHTS=['Day','Sunset','Night'],WORDS=['day','sunset','night'];
const WATER=1,ROAD=2,small=()=>Math.min(innerWidth,innerHeight)<=640||matchMedia('(pointer:coarse)').matches,calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const SUN=[[-.81,.46,.98],[-1,.5,.38],[-1,.5,.38]],CAST=[[.827,-.469],[1.72,-.89],[0,0]];
const SPOTS=[['Vice Beach',1985,1010],['Washington Beach',2100,1560],['Downtown',-500,-420],['Bayfront',-364,840],['Brickell Key',-55,-931],['Decor District',-287,2256],['Airport',-2375,-768],['Cruise terminal',665,-434],['Port Gellhorn',-6321,3900],['Kingpin Bowling',-6387,3228]];
let ui=null,S=null,turn=0;

// ---------- ground: map tiles, repainted off the main thread ----------
// What is underfoot, at 1 m a cell, read from the map's own colours.
function classify(a,w){
 const out=new Uint8Array(65536),s=w/256;
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const p=(Math.floor((j+.5)*s)*w+Math.floor((i+.5)*s))*4,r=a[p],g=a[p+1],b=a[p+2];
  out[j*256+i]=!a[p+3]||r<135&&b>=g-10&&b>r+35?1:r>242&&g>242&&b>237||r>239&&g>195&&b<176&&!(g<228&&b<145&&r*3+b>=872)?2:g-r>31&&g-b>16?3:0;
 }
 return out;
}
async function read(bytes,cap,x,y,canvas){
 const img=await createImageBitmap(new Blob([bytes])),w=Math.min(cap,img.width),c=canvas(w),g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(img,0,0,w,w);img.close?.();
 const d=g.getImageData(0,0,w,w).data,kinds=classify(d,w);naturalize(d,w,w,x,y,0);return {w,px:d,kinds};
}
const naturalize=City.naturalize;
let worker=null,asked=0;const waiting=new Map();
function paint(bytes,cap,x,y){
 if(worker===null)try{
  if(!window.OffscreenCanvas)throw 0;
  const code='const naturalize='+naturalize+';'+classify+';'+read+`;onmessage=async e=>{const {id,bytes,cap,x,y}=e.data;try{const r=await read(bytes,cap,x,y,w=>new OffscreenCanvas(w,w));postMessage({id,...r},[r.px.buffer,r.kinds.buffer])}catch(error){postMessage({id,error:String(error)})}}`;
  worker=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));
  worker.onmessage=({data})=>{const f=waiting.get(data.id);waiting.delete(data.id);f?.(data)};
  worker.onerror=()=>{worker=false;for(const f of waiting.values())f({error:'worker'});waiting.clear()};
 }catch{worker=false}
 const here=()=>read(bytes,cap,x,y,w=>{const c=document.createElement('canvas');c.width=c.height=w;return c});
 if(!worker)return here();
 return new Promise(done=>{const id=++asked;waiting.set(id,done);worker.postMessage({id,bytes,cap,x,y})}).then(r=>r.error?here():r);
}
const NOISE=`
float dice(vec2 p){vec3 q=fract(p.xyx*vec3(.1257,.1031,.1791));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dice(i),dice(i+vec2(1.,0.)),f.x),mix(dice(i+vec2(0.,1.)),dice(i+vec2(1.,1.)),f.x),f.y);}
uniform float uTime,uClock,uFog;
vec3 hazeAt(){float late=1.-step(.5,abs(uTime-1.)),night=step(1.5,uTime);return mix(mix(vec3(.76,.86,.88),vec3(.93,.73,.62),late),vec3(.078,.133,.205),night);}
`;
const skyShader={vs:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.9999;}',fs:NOISE+`
varying vec3 vD;uniform vec3 uSun;
void main(){
 vec3 d=normalize(vD);float late=1.-step(.5,abs(uTime-1.)),night=step(1.5,uTime),h=max(d.z,0.);
 vec3 top=mix(mix(vec3(.22,.49,.80),vec3(.36,.36,.62),late),vec3(.018,.036,.086),night);
 vec3 c=mix(hazeAt(),top,1.-exp(-h*3.4));
 float s=max(0.,dot(d,normalize(uSun)));
 c+=(1.-night)*(mix(vec3(1.,.95,.82),vec3(1.,.62,.30),late)*(pow(s,900.)*1.6+pow(s,24.)*.16+pow(s,5.)*.10*late));
 vec2 p=d.xy/(d.z+.16)*1.25+uClock*.0035;
 float f=soft(p)*.5+soft(p*2.1+7.)*.27+soft(p*4.3+3.)*.15+soft(p*8.7)*.08;
 float cover=smoothstep(.50,.78,f)*smoothstep(.015,.20,d.z);
 c=mix(c,mix(mix(vec3(.98,.985,1.),vec3(1.,.70,.60),late),vec3(.085,.12,.19),night),cover*mix(.86,.62,late));
 c+=night*(1.-cover)*smoothstep(.02,.3,d.z)*step(.9965,dice(floor(d.xy/(d.z+.35)*170.)))*.8;
 gl_FragColor=vec4(c,1.);
}`};
const groundShader={vs:'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fs:NOISE+`
uniform sampler2D map;uniform vec3 uEye,uSun;varying vec2 vU;varying vec3 vP;
void main(){
 vec3 c=texture2D(map,vU).rgb;float late=1.-step(.5,abs(uTime-1.)),night=step(1.5,uTime);
 vec3 look=uEye-vP;float dist=length(look.xy);vec3 eye=normalize(look);
 float water=smoothstep(.12,.24,c.b-c.r),grass=smoothstep(.06,.12,c.g-c.r)*(1.-water),near=1.-smoothstep(3.,48.,dist);
 float grain=soft(vP.xy*26.)*.6+soft(vP.xy*61.)*.4-.5,patch_=soft(vP.xy*.55)-.5,blade=soft(vP.xy*vec2(7.,5.))-.5;
 c*=1.+(1.-water)*((1.-smoothstep(2.,16.,dist))*grain*(.22+.2*grass)+near*(soft(vP.xy*3.1)-.5)*.10+patch_*.10*(1.-smoothstep(60.,260.,dist))+grass*blade*.30*(1.-smoothstep(8.,70.,dist)));
 c*=mix(mix(vec3(1.),vec3(.95,.79,.80),late),vec3(.25,.33,.47),night);
 if(water>.01){
  vec2 q=vP.xy*.42+vec2(uClock*.32,uClock*.21);float w1=soft(q)-.5,w2=soft(q*2.3-uClock*.4)-.5;
  float skim=pow(1.-clamp(eye.z,0.,1.),4.);vec3 sky=mix(hazeAt(),mix(vec3(.42,.68,.90),vec3(.70,.52,.62),late)*(1.-night*.86),.5);
  float calmer=1.-smoothstep(30.,420.,dist);
  vec3 wet=mix(c*(1.+(w1+w2)*.42*calmer),sky,clamp(skim*.72+(w1*.5+w2)*.22*calmer,0.,.9));
  vec3 n=normalize(vec3(w1*.9,w2*.9,1.));float glint=pow(max(0.,dot(reflect(-eye,n),normalize(uSun))),mix(90.,34.,late));
  wet+=(1.-night)*glint*mix(vec3(.7,.68,.58),vec3(1.,.55,.26),late)*.8;c=mix(c,wet,water);
 }
 c=mix(c,hazeAt(),.95*(1.-exp(-pow(dist/uFog,1.4))));
 gl_FragColor=vec4(c,1.);
}`};
// Every triangle is pressed flat onto the ground, away from the sun. The stencil keeps overlaps from doubling up.
const shadeShader={vs:'uniform vec2 uCast;varying float vR;uniform vec3 uEye;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec4 w=modelMatrix*p;w.xy+=uCast*max(w.z,0.);w.z=.03;vR=length(w.xy-uEye.xy);gl_Position=projectionMatrix*viewMatrix*w;}',
 fs:'varying float vR;uniform float uDark;void main(){float a=uDark*(1.-smoothstep(420.,880.,vR));if(a<.01)discard;gl_FragColor=vec4(.05,.10,.17,a);}'};

const tileAt=(x,y,w)=>[Math.floor((x+EDGE)/w),Math.floor((EDGE-y)/w)];
function layers(){return S.small?[[2,1,512,-6],[5,1,1024,-4]]:[[2,1,1024,-6],[4,1,1024,-5],[5,1,1024,-4]]}
function floorTiles(){
 const want=new Set();
 for(const [z,r,cap,order] of layers()){
  const w=8192>>z,n=4<<z,[tx,ty]=tileAt(S.eye.x,S.eye.y,w);
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
   const x=tx+i,y=ty+j,key=z+'/'+x+'/'+y;want.add(key);if(S.tiles.has(key))continue;
   const t={key,z,x,y,w,ready:null,mesh:null,kinds:null,mini:null};S.tiles.set(key,t);
   const here=S,inside=x>=0&&y>=0&&x<n&&y<n;
   t.ready=(inside?LXSource.tile('day',z,x,y):Promise.resolve(null)).then(b=>b&&paint(b,cap,x,y)).catch(()=>{t.failed=true;return null}).then(r=>{
    if(S!==here||!S.tiles.has(key))return;
    if(r)t.kinds=r.kinds;else if(!t.failed)t.sea=true;
    if(t.failed){if(z===5)S.missing=(S.missing||0)+1;S.dirty=true;return} // the wider tile underneath still shows
    lay(t,r,order);if(z===5)mini(t,r);S.told0=null;S.dirty=true;
   });
  }
 }
 for(const [key,t] of S.tiles)if(!want.has(key)&&(Math.abs((t.x+.5)*t.w-EDGE-S.eye.x)>t.w*2.1||Math.abs(EDGE-(t.y+.5)*t.w-S.eye.y)>t.w*2.1)){drop(t.mesh);t.tex?.dispose();S.tiles.delete(key)}
}
function lay(t,r,order){
 let tex=S.sea;
 if(r){tex=t.tex=new THREE.DataTexture(new Uint8Array(r.px.buffer),r.w,r.w,THREE.RGBAFormat);tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.anisotropy=S.aniso;tex.needsUpdate=true;}
 const mat=S.ground.clone();mat.uniforms={...S.ground.uniforms,map:{value:tex}};
 const g=new THREE.BufferGeometry(),w=t.w;
 g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,w,0,0,w,w,0,0,w,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
 const m=t.mesh=new THREE.Mesh(g,mat);m.position.set(t.x*w-EDGE,t.y*w-EDGE,0);m.renderOrder=order;m.userData.own=true;S.scene.add(m);
}
function mini(t,r){
 const c=t.mini=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 if(!r){g.fillStyle='#115674';g.fillRect(0,0,256,256);return}
 const im=g.createImageData(256,256),s=r.w/256;for(let j=0;j<256;j++)for(let i=0;i<256;i++){const q=(j*256+i)*4,p=(Math.floor(j*s)*r.w+Math.floor(i*s))*4;im.data[q]=r.px[p];im.data[q+1]=r.px[p+1];im.data[q+2]=r.px[p+2];im.data[q+3]=255}
 g.putImageData(im,0,0);
}
function under(x,y){
 const [tx,ty]=tileAt(x,y,256),t=S.tiles.get('5/'+tx+'/'+ty);if(!t)return -1;if(t.sea)return WATER;if(!t.kinds)return -1;
 return t.kinds[Math.min(255,Math.floor(mod(EDGE-y,256)))*256+Math.min(255,Math.floor(mod(x+EDGE,256)))];
}
function drop(o){if(!o)return;o.parent?.remove(o);o.traverse(m=>{if(m.userData.own){m.geometry.dispose();if(m.material!==S?.walls&&m.material!==S?.shade)m.material.dispose()}if(m.isInstancedMesh)m.dispose()})}

// ---------- buildings ----------
const COATS=['#dcd3bc','#b9c6c5','#e6ded5','#83a4b4','#eed4bb','#a6bfc4'],ROOFS=['s_#aab1ae','s_#c5bab1','s_#ccd0c9','s_#b3b6ac','s_#929e9a','s_#c6c2ae'],OPEN=new Set(['shop','food','bar','bank','hotel']);
// Same colours as the 3D map, with whole windows on every wall and glass at street level where a business is pinned.
function blockGeometry(list,X,Y){
 const P=[],C=[],W=[],none=[0,0,0];
 const tri=(a,b,c,s,p=none,q=none,r=none)=>{P.push(...a,...b,...c);C.push(...s,...s,...s);W.push(...p,...q,...r)};
 for(const b of list){
  let ring=b.ring;if(ring.reduce((a,v,i)=>{const u=ring[(i+1)%ring.length];return a+v[0]*u[1]-v[1]*u[0]},0)>0)ring=ring.slice().reverse();
  const k=Math.abs(Math.round(b.cx*7+b.cy*3))%6,glassy=b.h>27&&k%2,coat=City.color((glassy?'g_':'f_')+COATS[k]),bare=[...coat.slice(0,3),0],pane=[...coat.slice(0,3),7],top=City.color(ROOFS[k]),rim=City.color('s_#deddd2');
  const at=([x,y],z)=>[x-X,-y+Y,z],seed=1+Math.floor(LX.hash(b.cx,b.cy,77)*900),h=b.h,front=OPEN.has(b.kind)&&h>3.4?Math.min(h,3.9):0;
  const sides=ring.map((u,i)=>{const v=ring[(i+1)%ring.length];return [u,v,Math.hypot(v[0]-u[0],v[1]-u[1])]}),longest=Math.max(...sides.map(s=>s[2]));
  for(const [u,v,len] of sides){
   const wall=(z0,z1,c,nx,ny)=>{const w=[[0,0],[nx,0],[nx,ny],[0,ny]].map(([a,d])=>c===bare?none:[a,d,seed]),q=[at(u,z0),at(v,z0),at(v,z1),at(u,z1)];tri(q[0],q[1],q[2],c,w[0],w[1],w[2]);tri(q[0],q[2],q[3],c,w[0],w[2],w[3])};
   const shown=front&&len>longest*.8&&len>5?front:0,rest=h-shown,rows=Math.max(1,Math.round(rest/3.45)),cols=Math.max(1,Math.round(len/(glassy?2.62:3.25)));
   if(shown)wall(0,shown,pane,Math.max(1,Math.round(len/1.9)),1);
   if(rest>.1)wall(shown,h,len<1.9||rest<2.2?bare:coat,cols,rows);
   const e=at(u,h),f=at(v,h),g=at(u,h+.45),i=at(v,h+.45);tri(e,f,i,rim);tri(e,i,g,rim);
  }
  for(const t of THREE.ShapeUtils.triangulateShape(ring.map(v=>{const [x,y]=at(v,0);return new THREE.Vector2(x,y)}),[]))tri(...t.map(i=>at(ring[i],h)),top);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('surface',new THREE.Float32BufferAttribute(C,4));g.setAttribute('wall',new THREE.Float32BufferAttribute(W,3));g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// A measured model is made of many small faces. Faces that look the same way share one set of windows,
// so a window is not broken up where two faces meet at a slight angle.
const facades=new Map();
function facade(id){
 if(facades.has(id))return facades.get(id);
 const g=City.decode(id),p=g.attributes.position.array,s=g.attributes.surface.array,n=p.length/9,W=new Float32Array(p.length),BIN=72,mass=new Float64Array(BIN),dir=new Int16Array(n).fill(-1);
 for(let t=0;t<n;t++){
  const o=t*9,ux=p[o+3]-p[o],uy=p[o+4]-p[o+1],uz=p[o+5]-p[o+2],vx=p[o+6]-p[o],vy=p[o+7]-p[o+1],vz=p[o+8]-p[o+2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz;const nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);if(l<1e-6||Math.abs(nz)/l>.45)continue;
  if(s[t*12+3]<.5||s[t*12+3]>2.5&&s[t*12+3]<3.5)continue;
  const b=Math.floor(mod(Math.atan2(ny,nx),pi)/pi*BIN)%BIN;dir[t]=b;mass[b]+=l;
 }
 // Opposite walls share a direction. Take the strongest first and let it claim everything within 10 degrees.
 const owner=new Int16Array(BIN).fill(-1);
 for(;;){let best=-1;for(let b=0;b<BIN;b++)if(owner[b]<0&&mass[b]>0&&(best<0||mass[b]>mass[best]))best=b;if(best<0)break;for(let k=-4;k<=4;k++){const b=mod(best+k,BIN);if(owner[b]<0)owner[b]=best}}
 const BAY={1:3.25,2:2.62,4:6.3,5:2.5,6:4.5,7:1.6};
 for(let t=0;t<n;t++)if(dir[t]>=0){
  const a=(owner[dir[t]]+.5)/BIN*pi,tx=-Math.sin(a),ty=Math.cos(a),bay=BAY[Math.round(s[t*12+3])]||3.25,o=t*9,side=Math.cos(a)*(p[o]+p[o+3]+p[o+6])+Math.sin(a)*(p[o+1]+p[o+4]+p[o+7]);
  for(let i=0;i<3;i++){const q=o+i*3;W[q]=(p[q]*tx+p[q+1]*ty)/bay+400;W[q+1]=p[q+2]/3.52;W[q+2]=1+owner[dir[t]]+(side>0?100:0)}
 }
 const out=new THREE.BufferGeometry();for(const k of ['position','normal','surface'])out.setAttribute(k,g.attributes[k]);out.setAttribute('wall',new THREE.BufferAttribute(W,3));out.boundingSphere=g.boundingSphere;facades.set(id,out);return out;
}
function place(group,geo,x=0,y=0,turned=0,own=false){
 for(const mat of [S.walls,S.shade]){
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,0);m.rotation.z=turned;
  if(mat===S.shade){m.renderOrder=5;m.frustumCulled=false;group.userData.shades.push(m)}else if(own)m.userData.own=true;
  group.add(m);
 }
}
function raise(cx,cy){
 const key=cx+','+cy,X=(cx+.5)*CHUNK-EDGE,Y=EDGE-(cy+.5)*CHUNK,g=new THREE.Group();g.position.set(X,-Y,0);g.userData.shades=[];
 const c={key,cx,cy,X,Y,g,cells:new Map(),blocks:LX.blocks(key)};S.chunks.set(key,c);
 const plain=c.blocks.filter(b=>!b.model&&(!b.shop||b.shop.kind==='front'));
 if(plain.length)place(g,blockGeometry(plain,X,Y),0,0,0,true);
 for(const b of c.blocks){
  if(b.shop)place(g,facade(b.shop.key),b.shop.x-X,-b.shop.y+Y);
  if(b.model)continue;
  for(let i=Math.floor(b.bb[0]/CELL);i<=Math.floor(b.bb[2]/CELL);i++)for(let j=Math.floor(b.bb[1]/CELL);j<=Math.floor(b.bb[3]/CELL);j++){const k=i+','+j;(S.cells.get(k)||S.cells.set(k,new Set()).get(k)).add(b)}
 }
 for(const [id,m] of Object.entries(City.marks()))if(Math.floor((m[0]+EDGE)/CHUNK)===cx&&Math.floor((EDGE-m[1])/CHUNK)===cy)place(g,facade(id),m[0]-X,-m[1]+Y);
 let n=0;
 for(const p of points)if(/^landmark-/.test(p.category)&&Math.floor((p.x+EDGE)/CHUNK)===cx&&Math.floor((EDGE-p.y)/CHUNK)===cy){
  const name=String(p.sourceName||p.name).toLowerCase(),what=name.includes('lifeguard')?'$lifeguard'+n++%3:name.includes('container crane')?'$crane0':name.includes('lighthouse')?'$lighthouse0':'';
  if(what&&!(p.id.startsWith('gtadb:')&&City.measured(p.id.slice(6))))place(g,City.decode(what),p.x-X,-p.y+Y,Math.sin(p.x+p.y)*.25);
 }
 S.scene.add(g);S.dirty=true;return c;
}
async function plant(c){
 c.planted=true;const here=S;
 const bytes=await LXSource.tile('day',3,c.cx,c.cy).catch(()=>null);if(!bytes||S!==here)return;
 const im=await createImageBitmap(new Blob([bytes]),{resizeWidth:CHUNK,resizeHeight:CHUNK}),cv=document.createElement('canvas');cv.width=cv.height=CHUNK;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);im.close?.();
 const trees=City.foliage(x.getImageData(0,0,CHUNK,CHUNK).data,CHUNK,c.cx,c.cy,LX.hash,0).filter(t=>top(t[0],t[1])<.5);
 if(S!==here||!S.chunks.has(c.key))return;
 const o=new THREE.Object3D();
 for(const kind of ['$palm','$tree']){
  const set=trees.filter(t=>t[2]===kind);if(!set.length)continue;
  const geo=City.decode(kind),m=new THREE.InstancedMesh(geo,S.walls,set.length);
  set.forEach(([u,v,,rot,s],i)=>{o.position.set(u-c.X,-v+c.Y,0);o.rotation.z=rot;o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  const d=new THREE.InstancedMesh(geo,S.shade,set.length);d.instanceMatrix=m.instanceMatrix;d.renderOrder=5;d.frustumCulled=false;c.g.userData.shades.push(d);c.g.add(m,d);
 }
 S.dirty=true;
}
function nearby(){
 const r=S.small?1:2,[cx,cy]=tileAt(S.eye.x,S.eye.y,CHUNK),need=[];
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const x=cx+i,y=cy+j;if(x>=0&&y>=0&&x<32&&y<32)need.push([Math.hypot((x+.5)*CHUNK-EDGE-S.eye.x,EDGE-(y+.5)*CHUNK-S.eye.y),x,y])}
 need.sort((a,b)=>a[0]-b[0]);S.queue=need.filter(([,x,y])=>!S.chunks.has(x+','+y));
 for(const c of S.chunks.values()){
  const d=Math.hypot(c.X-S.eye.x,c.Y-S.eye.y);
  if(d>CHUNK*(r+1.6)){drop(c.g);S.chunks.delete(c.key);for(const [k,set] of S.cells){for(const b of c.blocks)set.delete(b);if(!set.size)S.cells.delete(k)}continue}
  const close=Math.abs(c.X-S.eye.x)<CHUNK/2+850&&Math.abs(c.Y-S.eye.y)<CHUNK/2+850;for(const m of c.g.userData.shades)m.visible=close&&S.light!==2;
  if(!c.planted&&d<(S.small?1000:1500))plant(c);
 }
}

// ---------- what is solid ----------
// Height of the measured model at a spot, from its own triangles. Remembered per metre.
function modelTop(x,y){
 const venue=S.venues.some(m=>Math.hypot(m[1]-x,m[2]-y)<m[3]);if(!venue&&!City.solid(x,y))return 0;
 const key=Math.floor(x)+','+Math.floor(y);let best=S.tops.get(key);if(best!==undefined)return best;best=0;
 for(const [id,mx,my,rad] of [...S.venues,...Object.entries(City.marks()).map(([id,m])=>[id,m[0],m[1],m[4]+5])]){
  if(Math.abs(mx-x)>rad||Math.abs(my-y)>rad)continue;
  const p=City.decode(id).attributes.position.array,u=x-mx,v=-(y-my);
  for(let i=0;i<p.length;i+=9){
   const ax=p[i],ay=p[i+1],bx=p[i+3]-ax,by=p[i+4]-ay,cx=p[i+6]-ax,cy=p[i+7]-ay,d=bx*cy-by*cx;if(Math.abs(d)<1e-6)continue;
   const s=((u-ax)*cy-(v-ay)*cx)/d,t=((v-ay)*bx-(u-ax)*by)/d;if(s<0||t<0||s+t>1)continue;
   best=Math.max(best,p[i+2]+s*(p[i+5]-p[i+2])+t*(p[i+8]-p[i+2]));
  }
 }
 if(S.tops.size>6000)S.tops.clear();S.tops.set(key,best);return best;
}
function blockAt(x,y){
 let best=null;for(const b of S.cells.get(Math.floor(x/CELL)+','+Math.floor(y/CELL))||[])if(x>=b.bb[0]&&x<=b.bb[2]&&y>=b.bb[1]&&y<=b.bb[3]&&(!best||b.h>best.h)&&City.within(x,y,b.ring))best=b;
 return best;
}
const top=(x,y)=>Math.max(blockAt(x,y)?.h||0,modelTop(x,y));
const walls=(x,y,feet)=>[[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45]].some(([a,b])=>top(x+a,y+b)>feet+STEP);
// Can someone at a see b? A building that contains b does not count as being in the way.
function sees(ax,ay,bx,by){
 const d=Math.hypot(bx-ax,by-ay),goal=blockAt(bx,by);
 for(let s=1.5;s<d-5;s+=1.5){const x=ax+(bx-ax)*s/d,y=ay+(by-ay)*s/d,b=blockAt(x,y);if(b?b!==goal:modelTop(x,y)>2&&modelTop(bx,by)<2)return false}
 return true;
}
// Open ground between a and b, up to 16 m.
function room(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay);let s=1;while(s<16&&s<d&&!(top(ax+(bx-ax)*s/d,ay+(by-ay)*s/d)>2))s++;return s>=d?16:s}
// A good place to stand: outside, on a street if there is one, with the target in view.
function standNear(x,y,aim){
 let best=null;
 for(const r of aim?[16,24,34,46,62,84,112]:[0,6,12,20,30,44,60,84,120])for(let i=0;i<(r?24:1);i++){
  const a=i/24*2*pi,u=x+r*Math.sin(a),v=y+r*Math.cos(a);if(walls(u,v,0))continue;
  const k=under(u,v),score=(k===ROAD?0:k===WATER?90:14)+(aim?Math.abs(r-34)*.3+(sees(u,v,x,y)?0:55)+Math.max(0,16-room(u,v,x,y))*2.5:r*.6);
  if(!best||score<best.score)best={x:u,y:v,score};
 }
 return best||{x,y};
}
function openView(x,y){
 let best=0,score=-1;
 for(let i=0;i<24;i++){const a=i/24*2*pi;let s=0;for(let d=4;d<200;d+=4){const u=x+d*Math.sin(a),v=y+d*Math.cos(a);if(top(u,v)>2)break;s+=under(u,v)===ROAD?2:1}if(s>score){score=s;best=a}}
 return best;
}

// ---------- pins ----------
const SKIP=p=>p.category==='landmark-unnamed'||p.unnamed;
function refreshPins(){const on=new Set(activePoints());S.filter=on.size&&on.size<points.length?on:null;if(S.pinMode===undefined)S.pinMode=S.filter?'map':'all'}
function pinsNear(r){
 const out=[],g=LX.pinGrid(),{x,y}=S.eye;
 for(let i=Math.floor((x-r)/50);i<=Math.floor((x+r)/50);i++)for(let j=Math.floor((y-r)/50);j<=Math.floor((y+r)/50);j++)for(const p of g.get(i+','+j)||[]){
  if(p!==S.target&&(S.pinMode==='off'||S.pinMode==='map'&&!S.filter?.has(p)||S.pinMode==='all'&&SKIP(p))||!chapterAllowed(p))continue;
  const d=Math.hypot(p.x-x,p.y-y);if(d<r)out.push([p===S.target?-1:d,p,d]);
 }
 return out.sort((a,b)=>a[0]-b[0]);
}
function project(x,y,z){
 const E=S.eye,sa=Math.sin(E.yaw),ca=Math.cos(E.yaw),st=Math.sin(E.tilt),ct=Math.cos(E.tilt),u=x-E.x,v=y-E.y,w=z-E.z,d=u*sa+v*ca,deep=d*ct+w*st;
 return deep<1?null:[S.W/2+S.F*(u*ca-v*sa)/deep,S.H/2+S.F*(d*st-w*ct)/deep,deep];
}
const far=d=>d<950?Math.round(d)+' m':(d/1000).toFixed(1)+' km';
function labels(){
 const range=S.eye.z>12?420:S.pinMode==='map'?300:170,rows=pinsNear(range),used=[];let n=0;
 for(const [,p,d] of rows){
  if(n>=(S.small?7:12))break;
  const q=project(p.x,p.y,3.2);if(!q||q[0]<50||q[0]>S.W-50||q[1]<96||q[1]>S.H-70||used.some(([a,b])=>Math.abs(a-q[0])<112&&Math.abs(b-q[1])<34))continue;
  let b=ui.pool[n];
  if(!b){b=ui.pool[n]=button('',()=>card(b.pin),'rm-pin');b.append(make('i'),make('span'),make('small'));ui.pins.append(b)}
  const done=window.LXSpots?.finished(p)||found.has(p.id);
  if(b.pin!==p||b.done!==done){b.pin=p;b.done=done;b.children[0].style.background=pinColor(p);b.children[1].textContent=(done?'✓ ':'')+p.name;b.classList.toggle('rm-done',done);b.classList.toggle('rm-target',p===S.target);b.hidden=false;b.wide=b.offsetWidth/2+4}
  if(used.some(([a,c,,w])=>Math.abs(a-q[0])<w+b.wide&&Math.abs(c-q[1])<34)){b.hidden=true;continue}
  used.push([q[0],q[1],q[2],b.wide]);b.children[2].textContent=far(d);b.hidden=false;b.classList.toggle('rm-behind',S.around0?.get(p)===false);b.style.transform='translate(-50%,-100%) translate('+q[0].toFixed(1)+'px,'+q[1].toFixed(1)+'px)';n++;
 }
 for(let i=n;i<ui.pool.length;i++)ui.pool[i].hidden=true;
}
function card(p){
 S.card=p;const c=ui.card;c.replaceChildren();c.hidden=!p;if(!p)return;
 const d=Math.hypot(p.x-S.eye.x,p.y-S.eye.y),row=make('div','rm-row'),done=found.has(p.id);
 const shut=button('×',()=>card(null),'rm-x');shut.setAttribute('aria-label','Close');
 c.append(shut,make('small','',p.categoryName+' · '+far(d)),make('b','',p.name));
 if(p.note)c.append(make('p','',String(p.note).slice(0,170)));
 const marks=window.LXSpots?.robbery(p);if(marks){marks.addEventListener('click',()=>setTimeout(()=>S&&card(p),0));c.append(marks)}
 row.append(button(done?'✓ Found · undo':'Found it',()=>{toggleFound(p);card(p);S.dirty=true},done?'':'rm-main'));
 if(d>45)row.append(button('Go there',()=>{const at=standNear(p.x,p.y,true);S.target=p;go(at.x,at.y,Math.atan2(p.x-at.x,p.y-at.y));card(p)}));
 else row.append(button('Face it',()=>{S.eye.yaw=Math.atan2(p.x-S.eye.x,p.y-S.eye.y);S.dirty=true}));
 row.append(button('Pin details',()=>{close();selectPoint(p,true);closeSidebar()}));c.append(row);
}
// Name of the building in front, and how sure its height is.
function ahead(){
 const {x,y,yaw}=S.eye;let b=null,id='';
 if(S.eye.z<40)for(let d=2;d<90&&!b&&!id;d+=1.5){const u=x+d*Math.sin(yaw),v=y+d*Math.cos(yaw);b=blockAt(u,v);const venue=b?null:S.venues.find(m=>Math.hypot(m[1]-u,m[2]-v)<m[3]&&modelTop(u,v)>2);if(venue){id=venue[0];break}if(!b&&City.solid(u,v))for(const [k,m] of Object.entries(City.marks()))if(Math.hypot(m[0]-u,m[1]-v)<m[4]&&(!id||Math.hypot(m[0]-u,m[1]-v)<Math.hypot(City.marks()[id][0]-u,City.marks()[id][1]-v)))id=k}
 const known={$marbelle:'Marbelle Hotel',$pizza:'Pizza Pete'}[id],pin=known?points.find(p=>p.name===known&&/^landmark|food|^restaurant/.test(p.category))||null:id?byId.get('gtadb:'+id):b?.pins.find(p=>b.name&&p.name===b.name)||null,open=!pin||chapterAllowed(pin);
 const name=open&&(known||(id?pin?.name:b?.name))||'',h=known?0:id?City.marks()[id][2]:b?.h;
 let place=null,near=400;for(const [,p,d] of S.around||[])if(d<near&&p.area){near=d;place=p}
 const area=(name&&pin?.area)||place?.area||'Leonida',where=S.eye.z>12?'Flying':under(x,y)===WATER?'In the water':'Street view';
 ui.sub.textContent=name?where+' · '+area:where;
 ui.title.textContent=name||area;
 ui.fact.textContent=known?'Illustrated model, not measured':id?Math.round(h)+' m tall, measured in the game':b?.shop?'Modeled from in-game photos or its chain':b?.real?'About '+Math.round(h)+' m tall, from the real building it copies':b?.said?'About '+Math.round(h)+' m tall, from the community':b?'Building ahead: real outline, estimated height':'';
 ui.fact.hidden=!ui.fact.textContent;
}
function radar(){
 const c=ui.radar,g=c.getContext('2d'),k=1.15*c.width/132/2,mid=c.width/2,{x,y,yaw}=S.eye;g.setTransform(1,0,0,1,0,0);g.fillStyle='#115674';g.fillRect(0,0,c.width,c.height);g.save();g.translate(mid,mid);g.scale(k,k);
 for(const t of S.tiles.values())if(t.mini)g.drawImage(t.mini,t.x*256-EDGE-x,t.y*256-EDGE+y,256.6,256.6);
 g.restore();if(S.light)g.fillStyle=S.light===2?'#06122a99':'#c0603a33',g.fillRect(0,0,c.width,c.height);
 for(const [,p] of S.around||[]){const u=mid+(p.x-x)*k,v=mid-(p.y-y)*k;g.beginPath();g.arc(u,v,p===S.target?7:4.4,0,2*pi);g.fillStyle=p===S.target?'#ffd166':pinColor(p);g.fill();g.lineWidth=1.6;g.strokeStyle='#fff';g.stroke()}
 g.save();g.translate(mid,mid);g.rotate(yaw);g.fillStyle='#8dfbe83d';g.beginPath();g.moveTo(0,0);g.arc(0,0,mid*.8,-2.15,-.99);g.fill();g.fillStyle='#fff';g.strokeStyle='#0d2d34';g.lineWidth=3;g.beginPath();g.moveTo(0,-15);g.lineTo(10,11);g.lineTo(0,6);g.lineTo(-10,11);g.closePath();g.fill();g.stroke();g.restore();
 g.fillStyle='#fff';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText('N',mid,20);
}

// ---------- moving and drawing ----------
function go(x,y,yaw,tilt=.02){Object.assign(S.eye,{x,y,yaw,tilt,z:EYE});S.feet=0;S.fall=0;S.fly=false;S.seen=null;S.quick=performance.now()+4000;flyLabel();S.dirty=true;wake()}
function flyLabel(){ui.fly.textContent=S.fly?'Land':'Fly';ui.fly.setAttribute('aria-pressed',String(S.fly))}
function toggleFly(){S.fly=!S.fly;S.fall=0;if(S.fly){S.rise=S.eye.z+38;if(S.eye.tilt>-.25)S.lean=-.32}else S.rise=S.lean=null;flyLabel();S.dirty=true;wake()}
function step(dt){
 const E=S.eye,K=S.keys,on=(...k)=>+k.some(v=>K.has(v)),fwd=on('w','arrowup')-on('s','arrowdown')-S.stick[1],side=on('d')-on('a')+S.stick[0],spin=on('e','arrowright')-on('q','arrowleft'),lean=on('i')-on('k'),lift=on(' ')-on('c');
 const push=Math.min(1,Math.hypot(fwd,side)),wet=!S.fly&&S.feet<.1&&under(E.x,E.y)===WATER;
 E.yaw+=spin*dt*1.7;E.tilt=clamp(E.tilt+lean*dt,-1.35,1.35);
 if(S.lean!=null){E.tilt+=(S.lean-E.tilt)*Math.min(1,dt*3);if(Math.abs(S.lean-E.tilt)<.02)S.lean=null}
 const fast=on('shift')||push>.96&&S.small,speed=S.fly?(fast?120:46)*clamp(E.z/70,.5,2.6):wet?(fast?9:4):fast?13:5.6;
 if(push>.02){
  const n=Math.hypot(fwd,side),f=fwd/n*push*speed*dt,r=side/n*push*speed*dt,dip=S.fly?Math.cos(E.tilt):1;
  const dx=f*dip*Math.sin(E.yaw)+r*Math.cos(E.yaw),dy=f*dip*Math.cos(E.yaw)-r*Math.sin(E.yaw),feet=S.fly?E.z-EYE:S.feet,stuck=top(E.x,E.y)>feet+STEP;
  const parts=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.7));
  for(let i=0;i<parts;i++){
   if(stuck||!walls(E.x+dx/parts,E.y,feet))E.x+=dx/parts;
   if(stuck||!walls(E.x,E.y+dy/parts,feet))E.y+=dy/parts;
  }
  E.x=clamp(E.x,-10900,3700);E.y=clamp(E.y,-8700,10900);
  if(S.fly&&S.rise==null)E.z+=f*Math.sin(E.tilt);S.dirty=true;
 }
 if(S.fly){
  if(S.rise!=null){E.z+=(S.rise-E.z)*Math.min(1,dt*2.6);if(Math.abs(S.rise-E.z)<.4)S.rise=null;S.dirty=true}
  if(lift){E.z+=lift*speed*.6*dt;S.dirty=true}
  E.z=clamp(E.z,top(E.x,E.y)+EYE,900);
 }else{
  // Walking off a roof drops you to whatever is below.
  const feet=E.z-(S.low||EYE),ground=(t=>t<=feet+STEP?t:0)(top(E.x,E.y)),low=wet?.62:EYE;S.low=(S.low||EYE)+(low-(S.low||EYE))*Math.min(1,dt*6);
  if(feet>ground+.02){S.fall=Math.min(55,S.fall+dt*(feet-ground>25?46:20));S.feet=Math.max(ground,feet-S.fall*dt)}else{S.fall=0;S.feet=ground}
  const z=S.feet+S.low;if(Math.abs(z-E.z)>.002){E.z=z;S.dirty=true}
 }
 return push>.02||spin||lean||lift||S.rise!=null||S.lean!=null||S.fall>0;
}
function size(){
 const w=ui.view.clientWidth,h=ui.view.clientHeight;if(!w||!h)return false;
 const ratio=Math.min(devicePixelRatio||1,S.small?1.6:1.75,Math.sqrt(2600000/(w*h)))*S.sharp;
 if(S.W!==w||S.H!==h||S.ratio!==ratio){
  S.W=w;S.H=h;S.ratio=ratio;S.R.setPixelRatio(ratio);S.R.setSize(w,h,false);S.cam.aspect=w/h;S.F=h/(2*Math.tan(58*pi/360)*clamp(1.5*h/w,1,1.75));
  S.cam.fov=2*Math.atan(h/2/S.F)*180/pi;S.cam.updateProjectionMatrix();S.cam.projectionMatrix.elements[0]*=-1;S.cam.projectionMatrixInverse.copy(S.cam.projectionMatrix).invert();
 }
 return true;
}
function draw(t){
 if(!size())return;
 const E=S.eye,U=S.ground.uniforms,W=S.walls.uniforms;
 S.cam.position.set(E.x,-E.y,E.z);S.cam.lookAt(E.x+Math.sin(E.yaw)*Math.cos(E.tilt),-E.y-Math.cos(E.yaw)*Math.cos(E.tilt),E.z+Math.sin(E.tilt));
 U.uEye.value.copy(S.cam.position);W.uEye.value.copy(S.cam.position);W.uAim.value.set(E.x,-E.y);U.uClock.value=calm()?0:t/1000%10000;
 S.mask.position.set(E.x,-E.y,-.3);S.R.render(S.scene,S.cam);labels();
}
function wake(){if(!turn&&S&&ui)turn=requestAnimationFrame(tick)}
function tick(t){
 turn=0;if(!S||!ui)return;
 const dt=S.last?clamp((t-S.last)/1000,.004,.1):.016,gap=t-(S.last||t);S.last=t;
 const moved=step(dt);
 if(!S.seen||Math.hypot(S.seen[0]-S.eye.x,S.seen[1]-S.eye.y)>32){S.seen=[S.eye.x,S.eye.y];floorTiles();nearby()}
 if(S.queue?.length){const [,x,y]=S.queue.shift();if(!S.chunks.has(x+','+y)){const c=raise(x,y);if(!S.queue.length||S.chunks.size===1)S.seen=null;if(Math.hypot(c.X-S.eye.x,c.Y-S.eye.y)<1000&&!c.planted)plant(c)}}
 if(t-(S.told||0)>260){S.told=t;S.around=pinsNear(150);S.around0=new Map(S.eye.z<12?pinsNear(170).slice(0,24).map(([,p])=>[p,sees(S.eye.x,S.eye.y,p.x,p.y)]):[]);ahead();if(S.told0!==S.eye.x+S.eye.y+S.eye.yaw||S.dirty){S.told0=S.eye.x+S.eye.y+S.eye.yaw;radar()}hint()}
 // Water and clouds drift slowly while you stand still, at a rate that spares the battery.
 if(moved||S.dirty||!calm()&&t-(S.drawn||0)>70){
  // One long gap is a pause, such as a hidden tab. Several in a row is a slow computer.
  S.crawl=gap<400?0:(S.crawl||0)+1;
  if(moved&&gap>0&&(gap<400||S.crawl>2)){S.pace=(S.pace||gap)*.93+gap*.07;if(S.pace>42&&S.sharp>.5&&t>S.quick){S.sharp*=.82;S.pace=0;S.quick=t+1500}}
  S.dirty=false;S.drawn=t;draw(t);
 }
 if(!document.hidden)wake();
}
function hint(){
 const p=S.target;let text='';
 if(p){const d=Math.hypot(p.x-S.eye.x,p.y-S.eye.y),a=mod(Math.atan2(p.x-S.eye.x,p.y-S.eye.y)-S.eye.yaw+pi,2*pi)-pi;text=d<9?'You are at '+p.name:p.name+' · '+far(d)+' '+(Math.abs(a)<.4?'ahead':Math.abs(a)>2.4?'behind you':a>0?'to the right':'to the left')}
 ui.guide.hidden=!text;if(ui.guide.textContent!==text)ui.guide.textContent=text;
}

// ---------- the window ----------
function build(){
 const d=make('dialog','rm');d.setAttribute('aria-label','Street view');ui={d,pool:[]};
 const view=ui.view=make('canvas','rm-view');view.tabIndex=0;view.setAttribute('aria-label','Street view. Drag to look. Move with W A S D. Hold Shift to run. F to fly.');
 ui.pins=make('div','rm-pins');
 const head=make('header','rm-head'),name=make('div','rm-name');ui.sub=make('small');ui.title=make('h2','','Street view');ui.fact=make('p');ui.fact.hidden=true;name.append(ui.sub,ui.title,ui.fact);
 const tools=make('div','rm-tools'),jump=ui.jump=make('select');jump.setAttribute('aria-label','Go to');
 jump.append(new Option('Go to…',''));const a=make('optgroup');a.label='Places';SPOTS.forEach(([t],i)=>a.append(new Option(t,'spot'+i)));jump.append(a);
 if(!window.LXSlots?.guard&&window.LXWalk?.list){const b=make('optgroup');b.label='Illustrated scenes and interiors';for(const [k,t] of LXWalk.list())b.append(new Option(t,'scene:'+k));jump.append(b)}
 jump.onchange=()=>{const v=jump.value;jump.value='';if(v.startsWith('scene:')){close();LXWalk.open(v.slice(6))}else if(v)visit({x:SPOTS[+v.slice(4)][1],y:SPOTS[+v.slice(4)][2]})};
 ui.time=button('Day',()=>{light((S.light+1)%3)});ui.time.title='Change time of day';
 ui.show=button('Pins',()=>{S.pinMode={map:'all',all:'off',off:S.filter?'map':'all'}[S.pinMode];pinLabel();S.told=0;S.dirty=true;wake()});ui.show.title='Which pins to show';
 ui.fly=button('Fly',toggleFly);ui.fly.title='Fly over the city (F)';
 ui.link=button('Copy link',copyLink);
 const back=button('Map',toMap,'rm-main');back.setAttribute('aria-label','Back to the map');tools.append(jump,ui.time,ui.show,ui.fly,ui.link,back);head.append(name,tools);
 ui.guide=make('div','rm-guide');ui.guide.hidden=true;
 ui.card=make('section','rm-card');ui.card.hidden=true;
 const c=ui.radar=make('canvas','rm-radar');c.width=c.height=264;c.setAttribute('aria-label','Nearby streets, north up');
 const pad=ui.pad=make('div','rm-stick'),knob=make('i');pad.append(knob);pad.setAttribute('aria-hidden','true');
 ui.keys=make('div','rm-keys','Drag to look · W A S D to walk · Shift to run · F to fly');
 ui.note=make('div','rm-note');ui.note.setAttribute('role','status');ui.note.textContent='Loading the streets…';
 d.append(view,ui.pins,head,ui.guide,ui.card,c,pad,ui.keys,ui.note);document.body.append(d);d.showModal();
 let hold=null;
 view.onpointerdown=e=>{hold=[e.clientX,e.clientY,e.pointerId];view.setPointerCapture(e.pointerId);view.focus({preventScroll:true})};
 view.onpointermove=e=>{if(!S||!hold||hold[2]!==e.pointerId)return;const k=(S.small?3.4:2.7)/Math.max(420,Math.min(S.W||900,1100));S.eye.yaw-=(e.clientX-hold[0])*k;S.eye.tilt=clamp(S.eye.tilt+(e.clientY-hold[1])*k,-1.35,1.35);S.lean=null;hold=[e.clientX,e.clientY,e.pointerId];S.dirty=true;wake()};
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=()=>{hold=null};
 const move=e=>{const r=pad.getBoundingClientRect(),h=r.width/2;let x=(e.clientX-r.left-h)/(h*.72),y=(e.clientY-r.top-h)/(h*.72);const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}knob.style.transform='translate('+x*h*.52+'px,'+y*h*.52+'px)';if(S)S.stick=[x,y];wake()};
 const rest=()=>{knob.style.transform='';if(S)S.stick=[0,0]};
 pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);move(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))move(e)};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=rest;
 d.oncancel=e=>{e.preventDefault();if(S?.card)card(null);else close()};
 d.onkeydown=e=>{
  if(!S||e.target===jump||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();
  if(e.target.tagName==='BUTTON'&&(k===' '||k==='enter'))return;
  if(k==='f'){if(!e.repeat)toggleFly();return}if(k==='m'){toMap();return}
  if(!['w','a','s','d','q','e','i','k','c',' ','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return;
  e.preventDefault();S.keys.add(k);wake();
 };
 d.onkeyup=e=>S?.keys.delete(e.key.toLowerCase());
 window.addEventListener('blur',still);window.addEventListener('resize',redraw);document.addEventListener('visibilitychange',redraw);
}
const still=()=>{S?.keys.clear()},redraw=()=>{if(S){S.dirty=true;S.last=0;wake()}};
function pinLabel(){ui.show.textContent={map:'Pins: filter',all:'Pins: all',off:'Pins: off'}[S.pinMode]}
function light(n){
 S.light=n;ui.time.textContent=LIGHTS[n];ui.d.dataset.light=n;for(const u of [S.ground.uniforms,S.walls.uniforms])u.uTime.value=n;
 S.ground.uniforms.uSun.value.set(...SUN[n]);S.shade.uniforms.uCast.value.set(...CAST[n]);S.shade.uniforms.uDark.value=[.30,.24,0][n];S.seen=null;S.dirty=true;wake();
}
function toMap(){
 const {x,y}=S?.eye||{x:0,y:0};close();if(!map)return;closeDetail();closeSidebar();
 if(LX.on&&LX.ml)LX.ml.jumpTo({center:LX.toLL(x,y),zoom:Math.max(14.6,LX.ml.getZoom())});else map.setView([-(EDGE-y)/32,(EDGE+x)/32],Math.max(6,map.getZoom()),{animate:false});
}
function address(){const E=S.eye,u=new URL(location.pathname,location.origin);u.searchParams.set('walk',[Math.round(E.x*10)/10,Math.round(E.y*10)/10,Math.round(mod(E.yaw*180/pi,360))].join(','));if(S.light)u.searchParams.set('light',WORDS[S.light]);return u.href}
function copyLink(){const say=t=>{ui.link.textContent=t;setTimeout(()=>{if(ui)ui.link.textContent='Copy link'},1700)};Promise.resolve(navigator.clipboard?.writeText(address())).then(()=>say(navigator.clipboard?'Copied':'Not available'),()=>say('Not available'))}
function close(){
 if(!ui)return;if(turn)cancelAnimationFrame(turn);turn=0;
 if(S){if(City.state.time!==S.light){City.state.time=S.light;if(LX.ml)City.apply()}for(const t of S.tiles.values()){drop(t.mesh);t.tex?.dispose()}for(const c of S.chunks.values())drop(c.g);S.R.dispose();S.R.forceContextLoss()}
 S=null;const was=ui.prior;ui.d.close();ui.d.remove();ui=null;worker?.terminate?.();worker=null;waiting.clear();
 window.removeEventListener('blur',still);window.removeEventListener('resize',redraw);document.removeEventListener('visibilitychange',redraw);was?.focus?.({preventScroll:true});
}
function world(gl){
 const R=new THREE.WebGLRenderer({canvas:ui.view,context:gl,antialias:true,stencil:true}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.18,5200);cam.up.set(0,0,1);
 R.outputColorSpace=THREE.LinearSRGBColorSpace;const phone=small(),fog={value:phone?820:1500};
 const shared={uTime:{value:0},uClock:{value:0},uFog:fog,uEye:{value:new THREE.Vector3()},uSun:{value:new THREE.Vector3()}};
 const ground=new THREE.ShaderMaterial({vertexShader:groundShader.vs,fragmentShader:groundShader.fs,uniforms:shared,depthTest:false,depthWrite:false,side:THREE.DoubleSide});ground.uniforms=shared;
 const walls=City.streetMaterial();walls.uniforms.uFog=fog;
 const shade=new THREE.ShaderMaterial({vertexShader:shadeShader.vs,fragmentShader:shadeShader.fs,uniforms:{uCast:{value:new THREE.Vector2()},uDark:{value:.3},uEye:shared.uEye},side:THREE.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp});shade.uniforms.uEye=shared.uEye;
 const sky=new THREE.ShaderMaterial({vertexShader:skyShader.vs,fragmentShader:skyShader.fs,side:THREE.DoubleSide,depthTest:false,depthWrite:false});sky.uniforms=shared;
 const dome=new THREE.Mesh(new THREE.SphereGeometry(100,32,20),sky);dome.frustumCulled=false;dome.renderOrder=-9;
 // Keeps anything below ground out of sight without the ground itself fighting over depth.
 const mask=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide}));mask.renderOrder=-2;mask.frustumCulled=false;
 const sea=new THREE.DataTexture(new Uint8Array([17,86,116,255]),1,1,THREE.RGBAFormat);sea.needsUpdate=true;
 // Open water out to the horizon, under every tile.
 const deep=new THREE.ShaderMaterial({vertexShader:groundShader.vs,fragmentShader:groundShader.fs,depthTest:false,depthWrite:false,side:THREE.DoubleSide});deep.uniforms={...shared,map:{value:sea}};
 const base=new THREE.Mesh(new THREE.PlaneGeometry(48000,48000),deep);base.renderOrder=-8;base.frustumCulled=false;scene.add(dome,base,mask);
 const venues=City.kept().filter(p=>p[5]!=='road').map(p=>[p[0],p[1],p[2],p[7]+2,p[8]]);
 const S={R,scene,cam,venues,ground,walls,shade,mask,sea,aniso:Math.min(phone?4:8,R.capabilities.getMaxAnisotropy()),small:phone,tiles:new Map(),chunks:new Map(),cells:new Map(),tops:new Map(),keys:new Set(),stick:[0,0],eye:{x:0,y:0,z:EYE,yaw:0,tilt:0},feet:0,fall:0,fly:false,sharp:1,quick:performance.now()+5000,target:null,card:null};
 // The ramps, bridges and two storefronts the 3D map also shows. You can walk under the ramps, not on them.
 for(const [id,x,y] of City.kept())for(const mat of [walls,shade]){const m=new THREE.Mesh(facade(id),mat);m.position.set(x,-y,0);if(mat===shade){m.renderOrder=5;m.frustumCulled=false}scene.add(m)}
 const rail=City.railMesh();if(rail){const m=new THREE.Mesh(rail.geo,walls);m.position.set(rail.x,-rail.y,0);m.userData.own=true;m.frustumCulled=false;scene.add(m)}
 return S;
}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// Load what is around a spot, choose where to stand, then look the right way.
async function visit({x,y,yaw,pin,exact,look}){
 const mine=S;S.eye.x=x;S.eye.y=y;S.seen=null;S.target=pin||null;card(null);ui.note.hidden=false;ui.note.textContent='Loading the streets…';
 floorTiles();nearby();const [cx,cy]=tileAt(x,y,CHUNK);
 for(const [,u,v] of S.queue)if(Math.abs((u+.5)*CHUNK-EDGE-x)<CHUNK/2+150&&Math.abs(EDGE-(v+.5)*CHUNK-y)<CHUNK/2+150)raise(u,v);
 if(!S.chunks.has(cx+','+cy)&&cx>=0&&cy>=0&&cx<32&&cy<32)raise(cx,cy);
 const close=[...S.tiles.values()].filter(t=>t.z===5).map(t=>t.ready);await Promise.race([Promise.all(close),pause(9000)]);
 if(S!==mine)return;
 const at=exact?{x,y}:standNear(x,y,!!pin||look);go(at.x,at.y,yaw??(pin||Math.hypot(at.x-x,at.y-y)>12?Math.atan2(x-at.x,y-at.y):openView(at.x,at.y)));
 ui.note.hidden=!(S.missing>0);if(S.missing){ui.note.textContent='The close-up map could not load here, so the ground is blurry. Buildings are complete.';setTimeout(()=>{if(S===mine)ui.note.hidden=true},6000)}
 S.missing=0;nearby();
}
function centre(){
 if(selected&&Number.isFinite(selected.x)&&!$('detail').hidden&&chapterAllowed(selected))return {x:selected.x,y:selected.y,pin:selected};
 if(LX.on&&LX.ml&&LX.ml.getZoom()>11.6){const c=LX.ml.getCenter(),[x,y]=LX.toGame(c.lng,c.lat);return {x,y}}
 if(!LX.on&&map&&map.getZoom()>=2.5){const c=map.getCenter();return {x:c.lng*32-EDGE,y:EDGE+c.lat*32}}
 return {x:SPOTS[0][1],y:SPOTS[0][2]};
}
async function open(want){
 if(ui)return;const from=want?.pin?{x:want.pin.x,y:want.pin.y,pin:want.pin}:want||centre(),prior=document.activeElement;
 build();ui.prior=prior;const mine=ui;ui.d.classList.toggle('rm-touch',small());for(const b of ui.d.querySelectorAll('button,select'))if(!b.matches('.rm-main'))b.disabled=true;
 try{
  await Promise.all([LX.libs(),City.load(),LX.shops?.()]);if(ui!==mine)return;
  for(let i=0;i<80&&!hasDataset;i++){await pause(100);if(ui!==mine)return}
  if(!City.lotKeys())throw Error('Building outlines are missing');
  const gl=new URL(location.href).searchParams.get('render')==='canvas'?null:ui.view.getContext('webgl2',{antialias:true,stencil:true,alpha:false,powerPreference:'high-performance'});
  if(!gl){close();toast('This browser cannot draw the full street view. Showing the simpler scenes.');LXWalk.open('marbelle');return}
  S=world(gl);ui.view.addEventListener('webglcontextlost',e=>{e.preventDefault();if(ui===mine){close();toast('Street view ran out of graphics memory. Open it again to continue.')}});
  for(const b of ui.d.querySelectorAll('button,select'))b.disabled=false;
  refreshPins();pinLabel();light(from.light??City.state.time);ui.view.focus({preventScroll:true});
  await visit(from);
 }catch(e){
  if(ui!==mine)return;console.warn('Street view unavailable',e);ui.note.hidden=false;ui.note.textContent='Street view could not load. Go back to the map and try again.';
 }
}
const link=new URL(location.href).searchParams.get('walk');
if(link){
 const [x,y,deg]=link.split(',').map(Number);
 if(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<EDGE&&Math.abs(y)<EDGE)setTimeout(()=>open({x,y,light:City.state.time,...(Number.isFinite(deg)?{yaw:deg*pi/180,exact:true}:{look:true})}),0);
}
return {open,close,visit,address,state:()=>S,under,top};
})();
