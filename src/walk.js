'use strict';
/* Street and room viewpoints render the Blender export at eye height. Movement stays
   inside a modeled block. A small software rasterizer covers browsers without WebGL. */
window.LXWalk=(()=>{
const LX=window.LX3D,city=LX.city,params=new URL(location.href).searchParams;
const newStops={
 avery:['Avery Pawn','Port Gellhorn · Exterior study',-6379,3798,2.04,-6373,3818,3.22,'avery','avery','janjak'],
 janjak:["Janjak’s Garage",'La Perle · Exterior study',-1270,1155,2.04,-1262,1176,4.08,'janjak','janjak','avery'],
 marbelle:['Marbelle Hotel','NW 8th Street · Crosstown',-631,635,1.94,-648,655,7.8,'cross','marbelle','pizza'],
 pizza:['Pizza Pete','NW 8th Street · Crosstown',-612,635,1.92,-598,655,4.8,'cross','pizza','crossing'],
 crossing:['NW 8th Street','Crosstown · Vice City',-670,640,2,-594,641,11,'cross','crossing','service'],
 service:['Hotel side entrance','Marbelle · NW 8th Street',-624,653,1.98,-632,663,3.36,'cross','marbelle','bayside'],
 bayside:['Bayside Apartments','Unit 201 · Bayside',-490,1184,1.98,-478,1212,7.03,'bayside','bayside201','skyline'],
 skyline:['Vice City skyline','Bayfront · Pier lookout',-37,132,4.44,-389,-87,72,'pier','skyline','approach'],
 approach:['Westbound approach','Bayfront · Elevated lanes',84.923,519.538,13.79,-382,255,81,'baylink','approach','baylink'],
 baylink:['Bayfront crossing','Elevated causeway',-33.727,530.483,20.3,-273,576,37,'baylink','baylink','ramps'],
 ramps:['Midtown expressway','Elevated lanes · Vice City',-1064.019,541.666,12.08,-935,574,23,'flow','ramps','ramp'],
 ramp:['Midtown flyover','Curved exit ramp',-1053.485,501.642,17.4,-968,589,28,'ramp','ramp','bridge'],
 bridge:['North channel bridge','Cable span · Eastbound',369.49,1974.607,9.82,570,1974,44,'stays','bridge','span'],
 span:['Channel overlook','Cable span · Westbound',626.932,1974.256,19.16,390,1975,46,'stays','span','marbelle']
};
const inside={blanc:'blanc',upstairs:'blanc',kingpin:'kingpin',pearl:'pearl',marbelle:'marbelle',service:'marbelle',bayside:'bayside201'};
const outdoor=v=>!['office','watch','filing','upstairs'].includes(v[8]);
const fromMap=k=>({downtown:'skyline',bayfront:'skyline',beach:'shore',gellhorn:'kingpin'})[k]||(Object.hasOwn(V,k)?k:'');
const mapView=k=>({approach:'baylink',span:'bridge',ramp:'ramps',crossing:'marbelle',service:'marbelle',boardwalk:'shore',office:'kingpin',watch:'kingpin',alley:'pearl',filing:'pearl',upstairs:'blanc',patrol:'shore',porches:'kingpin'})[k]||k;
const stops=[
 ['avery',-6373,3817,5.88,'Avery Pawn','Illustrative entrance'],
 ['janjak',-1262,1174,7.8,'Janjak’s Garage','Illustrative frontage'],
 ['marbelle',-648,651.35,5.65,'Marbelle Hotel','NW 8th St'],
 ['pizza',-598,652.42,6.24,'Pizza Pete','NW 8th St'],
 ['service',-631.91,662,3.7,'Side entrance','Marbelle Hotel'],
 ['bayside',-478,1207.4,5.3,'Bayside','Apartment 201'],
 ['kingpin',-6388,3233,6.2,'Kingpin Bowling','Near US-9'],
 ['pearl',-6326,3282,4.72,'Pearl House','Port Gellhorn'],
 ['blanc',-287,2233,6.4,'Blanc & Giroux','NE 19th St']
];
let kit,flight=0,lift=0,flightTarget=0,flyStart=0,takeoff=0,camBtn,labels,radar,linkBtn,showSigns=true,pinLayer,follow,copyBox,routeGuide,markerEls;
const days=['day','sunset','night'];
function deckAt(zone,x,y){
 const deck=kit.decks[zone];if(!deck)return null;
 const [w,path]=deck;let d2=Infinity,best;
 for(let i=1;i<path.length;i++){
  const [u,v,z]=path[i-1],[a,b,h]=path[i],dx=a-u,dy=b-v;
  const t=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy),0,1);
  const d=(x-u-dx*t)**2+(y-v-dy*t)**2;
  if(d<d2){d2=d;best={z:z+(h-z)*t,dir:Math.atan2(dx,dy),i,t};}
 }
 best.dist=Math.sqrt(d2);best.half=w/2-1.09;return best;
}
function world(v){
 const room=!outdoor(v),zone=v[8],list=[],road=!!kit.decks[zone],urban=road||zone==='cross'||zone==='bayside'||zone==='pier';
 const pieces=city.places().concat(room?[]:kit.skyline);
 for(const [id,x,y,z,r,kind,reg,rad,height] of pieces){
  const dist=Math.hypot(x-v[2],y-v[3]);
  if(room){if(id!=='$'+zone)continue;}
  else if(kind==='room')continue;
  else if(reg==='sky'||reg==='towers'){if(dist>(urban?1280:680))continue;}
  else if(reg==='shops'){if(dist>(urban?430:300))continue;}
  else if(reg==='env'){if(!urban||dist>1580)continue;}
  else if(reg==='pier'){if(!urban||dist>810)continue;}
  else if(reg==='bay'){
   if(!urban||dist>rad+750)continue;
  }else if(reg!==zone&&!(urban&&['cross','bayside'].includes(reg)&&dist<(kind==='prop'?255:720)))continue;
  const {position,normal,surface}=city.decode(id).attributes,p=position.array,n=normal.array;let c=surface.array;
  // Street view shades punched and glazed walls. Balconies, piers, grids and shopfronts map onto those two.
  if(kind==='landmark'||kind==='shop')c=c.map((v,i)=>i%4!==3||v<4?v:v===7?2:1);
  const verts=new Float32Array(p.length),co=Math.cos(r),si=Math.sin(r);
  for(let i=0;i<p.length;i+=3){
   verts[i]=x-v[2]+co*p[i]+si*p[i+1];verts[i+1]=z+p[i+2];verts[i+2]=v[3]-y+co*p[i+1]-si*p[i];
  }
  list.push({id,verts,n,c,co,si,rad,dx:x-v[2],dy:v[3]-y,height});
 }
 return {room,list,urban,lights:kit.lights[zone]||[]};
}

const V={...newStops,
 shore:['Beach promenade','Washington Beach',2153,1543,2.05,2109,1581,8.3,'shore','shore','patrol'],
 patrol:['Beach patrol tower','Washington Beach',2206,1546,1.9,2184,1561,4.65,'shore','patrol','boardwalk'],
 boardwalk:['Oceanfront shops','Washington Beach',2153,1598,2,2112,1617,4.83,'shore','boardwalk','yard'],
 yard:['Sunrise Produce','Stockyard',-275,1759,1.91,-285,1778,3.57,'yard','yard','shore'],
 kingpin:['Kingpin Bowling','Near US-9 · Port Gellhorn',-6368,3258,1.94,-6391,3231,5.42,'port','kingpin','office'],
 office:['Kingpin · Office safe','Northeast office',-6368.1,3221.72,1.95,-6366.94,3225.8,1.82,'office','kingpin','watch'],
 watch:['Kingpin · Luxury watch','Southeast office',-6378.56,3204.42,2.05,-6378.79,3206.6,1.47,'watch','kingpin','kingpin'],
 pearl:['Pearl House Hair Salon','Port Gellhorn',-6309,3274,1.95,-6327,3282,3.13,'port','pearl','alley'],
 alley:['Pearl House · Rear door','Service alley',-6350,3282,1.93,-6341,3282,2.04,'port','pearl','filing'],
 filing:['Pearl House · Safe','Back room',-6337.1,3279.7,1.96,-6338.2,3284,1.9,'filing','pearl','pearl'],
 blanc:['Blanc & Giroux','NE 19th Street · Decor District',-300,2256,1.96,-287,2232,5.3,'decor','blanc','upstairs'],
 upstairs:['Blanc & Giroux · Safe','Upstairs office',-289.12,2212.6,1.97+5.35,-287.9,2216.7,7.17,'upstairs','blanc','blanc'],
 porches:['Residential streets','Port Gellhorn',-6434,3149,1.91,-6409,3170,2.91,'port','porches','kingpin']
};
const action={avery:'Janjak’s Garage',janjak:'Avery Pawn',shore:'Beach patrol',patrol:'Oceanfront shops',boardwalk:'Stockyard',yard:'Beach promenade',kingpin:'Enter office',office:'Watch office',watch:'Go outside',pearl:'Rear entrance',alley:'Enter back room',filing:'Go outside',blanc:'Upstairs office',upstairs:'Go outside',porches:'Kingpin Bowling'};
const tips={avery:'Exterior study · Approximate footprint. Height and door placement are estimates.',janjak:'Garage approach from the south lot · Building dimensions and doors are illustrative.',shore:'Follow the promenade east to the sand or look west toward the hotel.',patrol:'Turn east for the water or walk west to the promenade.',yard:'The gold sedan marks the Sunrise Emperor location. Open its pin for the video.',office:'The safe is in the northeast office.',watch:'Look on the desk for the watch.',alley:'The gray service door leads to the back room.',filing:'Check the top of the filing cabinets.',upstairs:'The office safe is upstairs. Check the note in the adjoining room in free roam.'};
Object.assign(action,{marbelle:'Pizza Pete',pizza:'Intersection',crossing:'Side entrance',service:'Bayside',bayside:'Skyline',skyline:'Causeway',approach:'Bayfront',baylink:'Midtown',ramps:'Flyover',ramp:'Bridge',bridge:'Overlook',span:'Marbelle'});
Object.assign(tips,{
 marbelle:'Drag to look. Walk with WASD or the pad. Find the side door east of the hotel.',
 pizza:'Look west along NW 8th Street for the hotel. The striped awning marks the café.',
 crossing:'Walk east through the crossing. The hotel is on the left, before the café.',
 service:'The side entrance leads to the Marbelle walkthrough. Choose Enter hotel to go inside.',
 bayside:'Open apartment 201 to explore the living room and bath.',
 skyline:'Walk along the pier or rise above the bay. Try sunset and night for the illuminated skyline.'
});
const keys=new Set(),held=new Set(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pi=Math.PI;
let modal,viewport,renderer,light,menu,title,sub,compass,readout,step,guide,notice,tip,buttonTime,eye,view,frame=0,prev=0,pointer=null,prior,sequence=0;
const dayNames=['Day','Sunset','Night'];
function gpu(canvas,gl){
 const R=new THREE.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true,powerPreference:'high-performance'});
 R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setClearColor(0,0);
 const cam=new THREE.PerspectiveCamera(63,1,.085,1650),scene=new THREE.Scene();
 const sky=new THREE.HemisphereLight(0xd7ebff,0xffddc0,1.7),sun=new THREE.DirectionalLight(0xffeccd,2.04);
 const glow=new THREE.PointLight(0xffedc9,17,8,1.65);
 scene.add(sky,sun,glow,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{near:.5,far:225,left:-65,right:65,top:65,bottom:-65});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00023;sun.shadow.normalBias=.04;
 const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),emitter=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
 const time={value:0};
 const lamps=Array.from({length:4},()=>new THREE.PointLight(0xffb369,0,15,1.72));scene.add(...lamps);
 material.onBeforeCompile=s=>{
  s.uniforms.phase38=time;
  s.vertexShader='attribute float face38; varying float flavor38; varying vec3 wp38; varying vec3 wn38;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wp38=position; wn38=normal; flavor38=face38;');
  s.fragmentShader='uniform float phase38; varying float flavor38; varying vec3 wp38; varying vec3 wn38;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 color38=diffuseColor.rgb;
   float d38=length(vViewPosition);
   float g38=fract(sin(dot(floor(wp38*43.),vec3(13.197,62.812,36.73)))*44117.82)-.5;
   float night38=step(1.5,phase38),late38=step(.5,phase38);
   float light38=0.;
   float up38=abs(wn38.y);
   float grazing38=pow(1.-clamp(abs(dot(normalize(vViewPosition),normalize(vNormal))),0.,1.),3.);
   vec3 pane38=vec3(0.);
   if(flavor38>.5 && up38<.4 && wp38.y>.9){
    vec2 u38=vec2(abs(wn38.z)>.707?wp38.x:wp38.z,wp38.y);
    u38/=vec2(flavor38>1.5?2.41:3.15,3.37);
    vec2 cell38=abs(fract(u38)-.5);
    float seed38=fract(sin(dot(floor(u38),vec2(53.99,27.63)))*23871.31);
    vec2 half38=flavor38>1.5?vec2(.468,.406):vec2(.314,.287);
    float window38=1.-smoothstep(-.016,.022,max(cell38.x-half38.x,cell38.y-half38.y));
    window38*=smoothstep(.003,.021,cell38.x);
    float blur38=smoothstep(370.,1100.,d38);
    window38=mix(window38,flavor38>1.5?.75:.39,blur38);
    vec3 glass38=mix(vec3(.046,.173,.22),vec3(.23,.56,.76),.8*seed38+.19);
    glass38+=vec3(.24,.34,.4)*(grazing38+.24*smoothstep(0.,90.,wp38.y));
    color38=mix(color38,glass38,window38);
    light38=window38*step(seed38,mix(.115,.39,night38))*late38;
    pane38=mix(vec3(.99,.58,.238),vec3(.47,.78,1.),step(seed38,.082))*(.35+.59*seed38);
   }
   if(up38>.93 && color38.g>color38.r*2. && color38.b>color38.r*2. && wp38.y<.1){
    float rip38=.5+.5*sin(wp38.x*.45+sin(wp38.z*1.72)*1.4+wp38.z*1.17);
    rip38=mix(rip38,.45,smoothstep(55.,195.,d38));
    color38+=vec3(.081,.156,.17)*rip38*(grazing38+.16);
    float reflection38=pow(max(0.,sin(wp38.x*.128+wp38.z*.072+1.42)),7.)*pow(rip38,4.);
    if(phase38>.5){light38=reflection38*.65;pane38=vec3(1.,.48,.18);}
   }
   diffuseColor.rgb=color38*(.99+g38*.145*(1.-smoothstep(9.,37.,d38)));`).replace('#include <opaque_fragment>',`outgoingLight+=light38*pane38;
   #include <opaque_fragment>`);
 };
 const meshes=[];let room=false,area,origin,lampposts=[],urban=false;
 function clean(){for(const obj of meshes){scene.remove(obj);obj.geometry.dispose()}meshes.length=0}
 function set(v,model){
  clean();room=model.room;area=v[8];origin=v;lampposts=model.lights;urban=model.urban;
  const capacity=[0,0];
  for(const {c} of model.list)for(let i=3;i<c.length;i+=12)capacity[+(c[i]>2.5)]+=3;
  const batch=capacity.map(n=>({xyz:new Float32Array(3*n),rgb:new Float32Array(3*n),face:new Float32Array(n),count:0}));
  const col=new THREE.Color();
  for(const {verts:P,c} of model.list){
   for(let i=0,k=0;i<P.length;i+=9,k+=12){
    const m=c[k+3]>2.5?1:0,B=batch[m];col.setRGB(c[k],c[k+1],c[k+2]).convertSRGBToLinear();
    for(let t=0;t<3;t++){
     const j=i+(t===0?0:t===1?6:3),q=B.count*3;
     B.xyz[q]=P[j];B.xyz[q+1]=P[j+1];B.xyz[q+2]=P[j+2];B.rgb[q]=col.r;B.rgb[q+1]=col.g;B.rgb[q+2]=col.b;
     B.face[B.count++]=c[k+3];
    }
   }
  }
  for(let m=0;m<2;m++){
   if(!capacity[m])continue;
   const geo=new THREE.BufferGeometry(),b=batch[m];
   geo.setAttribute('position',new THREE.BufferAttribute(b.xyz,3));geo.setAttribute('color',new THREE.BufferAttribute(b.rgb,3));
   geo.setAttribute('face38',new THREE.BufferAttribute(b.face,1));geo.computeVertexNormals();
   const obj=new THREE.Mesh(geo,m?emitter:material);obj.receiveShadow=!m;obj.castShadow=!m;meshes.push(obj);scene.add(obj);
  }
  R.shadowMap.needsUpdate=true;glow.position.set(0,v[4]+1.15,0);
 }

 function draw(E,L){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(1.7,devicePixelRatio,Math.sqrt(2400000/(w*h)));
  if(!w||!h)return;
  if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){R.setPixelRatio(ratio);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=Math.atan(Math.tan(58*pi/360)*Math.min(1.86,Math.max(1,1.52/cam.aspect)))*360/pi;cam.updateProjectionMatrix();}
  const a=E.yaw,t=E.tilt,dx=E.x-origin[2],south=origin[3]-E.y;
  cam.position.set(dx,E.z,south);cam.lookAt(dx+Math.sin(a)*Math.cos(t),E.z+Math.sin(t),south-Math.cos(a)*Math.cos(t));
  sky.color.set(room?0xfff7ef:[0xd5ecff,0xffddcc,0x9ab9eb][L]);sky.groundColor.set(room?0xccae9a:[0xd4c6ad,0xc29096,0x71758f][L]);sky.intensity=room?1.68:[1.56,1.27,.82][L];
  glow.visible=room;sun.visible=!room;sun.color.set([0xfff1d5,0xffb66f,0x9bc6ff][L]);sun.intensity=[2.07,2.05,.74][L];
  sun.position.set(dx+46,L===1?29:71,south+51);sun.target.position.set(dx,0,south);
  time.value=L;
  const closest=lampposts.map(q=>[q,(q[0]-E.x)**2+(q[1]-E.y)**2]).sort((a,b)=>a[1]-b[1]);
  lamps.forEach((lamp,i)=>{
   const post=closest[i]?.[0];lamp.intensity=post?[0,36,116][L]:0;
   if(post)lamp.position.set(post[0]-origin[2],post[2],origin[3]-post[1]);
  });
  scene.fog=new THREE.FogExp2([0xc3dfeb,0xf1b198,0x182845][L],room?.001:urban?.00109:.0034);
  R.render(scene,cam);
 }
 return {set,draw,dispose(){clean();material.dispose();emitter.dispose();sun.shadow.dispose();R.dispose();R.forceContextLoss?.();}};
}
function raster(canvas){
 const ctx=canvas.getContext('2d');let model,origin,W,H,im,depth,rgba;
 const near=.105;
 function triangle(x0,y0,d0,x1,y1,d1,x2,y2,d2,r,g,b){
  const ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-ay*bx;
  if(Math.abs(det)<.001)return;
  const minX=Math.max(0,Math.floor(Math.min(x0,x1,x2))),maxX=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2)));
  if(maxX<minX)return;
  const minY=Math.max(0,Math.floor(Math.min(y0,y1,y2))),maxY=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));
  const uu=by/det,vv=-ay/det;
  for(let j=minY;j<=maxY;j++){
   let dy=j+.5-y0,dx=minX+.5-x0,u=(dx*by-dy*bx)/det,v=(dy*ax-dx*ay)/det,q=j*W+minX;
   for(let i=minX;i<=maxX;i++,u+=uu,v+=vv,q++){
    if(u<-.000001||v<-.000001||u+v>1.000001)continue;
    const z=d0+u*(d1-d0)+v*(d2-d0);if(z<=depth[q])continue;depth[q]=z;
    const ix=q*4;rgba[ix]=r;rgba[ix+1]=g;rgba[ix+2]=b;rgba[ix+3]=255;
   }
  }
 }
 function draw(E,L,moving){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const res=Math.min(moving?.8:1.6,Math.sqrt((moving?300000:1500000)/(width*height)));
  const w=Math.round(width*res),h=Math.round(height*res);
  if(w!==W||h!==H){
   W=canvas.width=w;H=canvas.height=h;im=ctx.createImageData(W,H);rgba=im.data;depth=new Float32Array(W*H);
  }else{rgba.fill(0);depth.fill(0);}
  const F=H/(2*Math.tan(58*pi/360)*Math.min(1.86,Math.max(1,1.52*H/W))),X=W/2,Y=H/2;
  const cx=E.x-origin[2],cz=origin[3]-E.y,ca=Math.cos(E.yaw),sa=Math.sin(E.yaw),ct=Math.cos(E.tilt),st=Math.sin(E.tilt);
  const V=new Float64Array(9),fog=[[218,230,237],[254,191,159],[34,45,62]][L],room=model.room;
  for(const {verts:P,n,c,co,si,dx,dy,rad,id} of model.list){
   if(!room&&((dx-cx)*sa-(dy-cz)*ca < -rad-18-E.z||Math.hypot(dx-cx,dy-cz)-rad>(model.urban?(moving?750:1200):510)))continue;
   for(let i=0,k=0;i<P.length;i+=9,k+=12){
    let visible=0;
    for(let j=0;j<9;j+=3){
     const x=P[i+j]-cx,y=P[i+j+1]-E.z,z=P[i+j+2]-cz,d=x*sa-z*ca;
     V[j]=x*ca+z*sa;V[j+1]=d*st-y*ct;V[j+2]=d*ct+y*st;if(V[j+2]>=near)visible++;
    }
    if(!visible)continue;
    const nx=n[i]*co+n[i+1]*si,ny=n[i+2],nz=n[i+1]*co-n[i]*si;
    const sunlight=Math.max(0,.48*nx+.55*nz+ny*(L===1?.31:.68)),lit=c[k+3]>2.5;
    const s=room?.81+.14*ny+.07*nx:.705+sunlight*.48;
    const fogAmount=room?0:Math.min(.9,Math.max(0,(V[2]+V[5]+V[8])/3-28)*(model.urban?.00088:.0027));
    const r=c[k]*255*(lit?1.2:room?s:L===2?s*.25:L===1?s*1.13:s)*(1-fogAmount)+fog[0]*fogAmount;
    const g=c[k+1]*255*(lit?1.2:room?s:L===2?s*.37:L===1?s*.84:s*1.035)*(1-fogAmount)+fog[1]*fogAmount;
    const b=c[k+2]*255*(lit?1.2:room?s:L===2?s*.56:L===1?s*.76:s*1.09)*(1-fogAmount)+fog[2]*fogAmount;
    if(visible===3){
     const a=1/V[2],d=1/V[5],f=1/V[8];
     triangle(X+V[0]*F*a,Y+V[1]*F*a,a,X+V[3]*F*d,Y+V[4]*F*d,d,X+V[6]*F*f,Y+V[7]*F*f,f,r,g,b);
    }else{
     const fan=[];
     for(let u=0;u<9;u+=3){
      const v=(u+3)%9,D=V[u+2],Q=V[v+2];
      if(D>=near)fan.push([X+V[u]*F/D,Y+V[u+1]*F/D,1/D]);
      if((D>=near)!==(Q>=near)){
       const t=(near-D)/(Q-D);
       fan.push([X+F*(V[u]+t*(V[v]-V[u]))/near,Y+F*(V[u+1]+t*(V[v+1]-V[u+1]))/near,1/near]);
      }
     }
     for(let u=1;u<fan.length-1;u++)triangle(...fan[0],...fan[u],...fan[u+1],r,g,b);
    }
   }
  }
  ctx.putImageData(im,0,0);
 }
 return {set(v,m){origin=v;model=m;},draw,dispose(){im=rgba=model=depth=null;}};
}

function allowed(x,y,v){
 const zone=v[8];
 if(kit.decks[zone]){
  const q=deckAt(zone,x,y);
  return q.dist<q.half&&!(q.i===1&&q.t===0)&&!(q.i===kit.decks[zone][1].length-1&&q.t===1);
 }
 if(zone==='avery'||zone==='janjak'){const [a,b]=zone==='avery'?[-6373,3845]:[-1262,1198];return Math.abs(x-a)<46&&y-b<35&&y-b> -62&&!kit.walls[zone].some(([u,v,w,d])=>Math.abs(x-u)<w&&Math.abs(y-v)<d)}
 if(zone==='pier')return Math.abs(x+35)<13.03&&Math.abs(y-130)<33.07&&!kit.walls.pier.some(([a,b,h,d])=>Math.abs(x-a)<h&&Math.abs(y-b)<d);
 if(kit.walls[zone]){
  const [u,w]=zone==='cross'?[-648,665]:[-478,1221];
  if(Math.abs(x-u)>94||y-w>43||y-w< -63)return false;
  return !kit.walls[zone].some(([a,b,h,d])=>Math.abs(x-a)<h&&Math.abs(y-b)<d);
 }
 if(v[8]==='shore'){
  if(x<2114.8||x>2211||Math.abs(x-2193.62)<1.85&&Math.abs(y-1571.5)<3.24||Math.abs(y-1577)>135||x>2179&&x<2192&&Math.abs(y-1561)<3.79)return false;
  for(const [id,X,Y,,,kind,reg] of city.places()){
   if(reg!=='shore'||kind!=='prop')continue;
   if(id.startsWith('$brolly')&&Math.abs(x-X)<1.98&&Math.abs(y-Y)<1.89||id.startsWith('$sedan')&&Math.abs(x-X)<1.5&&Math.abs(y-Y)<2.75||id==='$palm'&&Math.hypot(x-X,y-Y)<.61)return false;
  }
  return true;
 }
 if(v[8]==='yard')return x>-365&&x< -201&&y>1726&&y<1777.7&&!(Math.abs(x+285)<2.69&&Math.abs(y-1773)<2.12);
 if(v[8]==='port'){
  const u=x+6388,w=y-3216;
  if(u< -104||u>125||w< -137||w>127)return false;
  if(Math.abs(u)<24.66&&Math.abs(w)<16.93||Math.abs(u-54)<7.97&&Math.abs(w-66)<11.7)return false;
  for(const [id,X,Y] of city.places()){
   if(id.startsWith('$home')&&Math.abs(x-X)<8.03&&Math.abs(y-Y)<8.26)return false;
   if(id.startsWith('$sedan')&&Math.abs(x-X)<1.21&&Math.abs(y-Y)<2.49)return false;
  }
  return true;
 }
 if(v[8]==='decor'){
  const a=x+287,b=y-2221,u=.99782*a+.06595*b,w=.99782*b-.06595*a;
  return u>=-76&&u<=102&&w<=45&&w>11.96;
 }
 const room=city.places().find(q=>q[0]==='$'+v[8]);
 const a=x-room[1],b=y-room[2];
 if(Math.abs(a)>2.52||Math.abs(b)>2.58||b>.25&&Math.abs(a)>.36||b>1.22)return false;
 if(v[8]==='filing'&&a>.62&&b>-1.45)return false;
 return true;
}
function camera(){
 if(lift===0)return eye;
 const v=V[view],reach=kit.decks[v[8]]?100:['cross','bayside'].includes(v[8])?66:81;
 const height=reach*.93,range=reach*.79,angle=eye.yaw;
 return {...eye,x:eye.x-lift*range*Math.sin(angle),y:eye.y-lift*range*Math.cos(angle),z:eye.z+lift*height,tilt:eye.tilt*(1-lift)+(-.738+clamp(eye.tilt-.1,-.42,.37)*.7)*lift};
}
function setFlight(to,jump=false){
 if(!eye||!outdoor(V[view]))return;
 flyStart=performance.now();flightTarget=to;takeoff=lift;
 camBtn.textContent=to?'Ground':'Aerial';camBtn.setAttribute('aria-pressed',String(!!to));
 modal.dataset.camera=to?'aerial':'street';
 if(jump||matchMedia('(prefers-reduced-motion: reduce)').matches){flight=0;lift=to;redraw();return}
 flight=1;schedule();
}
function enterBuilding(k){
 const slug=inside[k];if(!slug)return;
 const place=Estates.bySlug.get(slug);if(!place)return;
 close();const entrance=place.items.findIndex(it=>it.level===place.levels[k==='blanc'?1:0]);LXLoot.show(place,entrance<0?place.first:entrance,'explore');
}
function jumpStop(k){if(inside[k])enterBuilding(k);else enter(k)}
function makeLabels(){
 pinLayer.replaceChildren();markerEls=[];
 for(const [key,x,y,z,name,line] of stops){
  if(V[key][8]!==V[view][8]||key==='pizza'&&view==='pizza')continue;
  const b=button('',()=>jumpStop(key),'street-pin');
  b.setAttribute('aria-label',(inside[key]?'Enter ':'View ')+name);b.append(make('strong','',name),make('small','',line+(inside[key]?'  ↗':'')));
  pinLayer.append(b);markerEls.push({b,key,x,y,z});
 }
}
function placeLabels(E){
 const W=viewport.clientWidth,H=viewport.clientHeight,F=H/(2*Math.tan(58*pi/360)*Math.min(1.86,Math.max(1,1.52*H/W)));
 const sa=Math.sin(E.yaw),ca=Math.cos(E.yaw),st=Math.sin(E.tilt),ct=Math.cos(E.tilt);
 const placed=[];
 for(const {b,key,x,y,z} of markerEls){
  const u=x-E.x,v=y-E.y,w=z-E.z,d=u*sa+v*ca,depth=d*ct+w*st;
  const i=W/2+F*(u*ca-v*sa)/depth,j=H/2+F*(d*st-w*ct)/depth;
  const hide=key==='service'&&E.x<-632||key==='marbelle'&&E.y>655&&lift<.5;
  b.hidden=hide||!showSigns||flight||depth<4||i<79||i>W-79||j<(W<721?197:155)||j>H-132||
    placed.some(([a,c])=>Math.abs(i-a)<147&&Math.abs(j-c)<62);
  if(!b.hidden){b.style.left=i+'px';b.style.top=j+'px';placed.push([i,j])}
 }
}
function drawRadar(){
 const v=V[view],zone=v[8],deck=kit.decks[zone],walls=kit.walls[zone];
 if(!deck&&!walls){radar.hidden=true;return}
 radar.hidden=false;const ctx=radar.getContext('2d'),s=deck?.51:2.04;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,264,264);ctx.translate(132,132);
 ctx.fillStyle='#192e3d';ctx.fillRect(-132,-132,264,264);
 const point=(x,y)=>[(x-eye.x)*s,(eye.y-y)*s],path=(p,width,color)=>{
  ctx.beginPath();for(let i=0;i<p.length;i++){const [x,y]=point(...p[i]);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 };
 if(deck){
  for(const [,p] of Object.values(kit.decks))path(p,6,'#396074');
  path(deck[1],8,'#5ad6bf');path(deck[1],2,'#d4fff7');
 }else if(zone==='pier'){
  ctx.fillStyle='#19536a';ctx.fillRect(-132,-132,264,264);path([[-35,96],[-35,164]],28*s,'#a98665');path([[-35,96],[-35,164]],24*s,'#5e6f79');
  for(const [a,b] of walls){const [u,v]=point(a,b);ctx.fillStyle='#a4e7c0';ctx.fillRect(u-3,v-3,6,6)}
 }else{
  const [x,y]=({avery:[-6318,3766],janjak:[-1240,1152],cross:[-623,640]})[zone]||[-503,1196];
  path([[x-150,y],[x+150,y]],15*s,'#405968');path([[x,y-120],[x,y+120]],13*s,'#405968');
  ctx.fillStyle='#627b86';
  for(const [a,b,w,h] of walls){const [u,v]=point(a,b);ctx.fillRect(u-w*s,v-h*s,w*2*s,h*2*s)}
  for(const [key,x,y] of stops)if(V[key][8]===zone){
   ctx.fillStyle=inside[key]?'#7ce9cf':'#ffcf8d';ctx.beginPath();ctx.arc(...point(x,y),6.2,0,pi*2);ctx.fill();
  }
 }
 ctx.save();ctx.rotate(eye.yaw);ctx.fillStyle='#8dfbe82a';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,101,-2.23,-.91);ctx.fill();
 ctx.fillStyle='#effdfc';ctx.strokeStyle='#0d2d34';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(12,13);ctx.lineTo(0,8);ctx.lineTo(-12,13);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 ctx.textAlign='center';ctx.font='bold 21px sans-serif';ctx.fillStyle='#ecfcfa';ctx.fillText('N',0,-101);
}
function redraw(moving=false){
 if(!modal?.open||!renderer||!eye)return;
 const e=camera();
 const horizon=50+50*Math.tan(e.tilt)/(Math.tan(58*pi/360)*Math.min(1.86,Math.max(1,1.52*viewport.clientHeight/viewport.clientWidth)));
 modal.style.setProperty('--horizon',clamp(horizon,-50,150).toFixed(1)+'%');
 renderer.draw(e,light,moving);drawRadar();placeLabels(e);
 const a=(Math.round(eye.yaw*180/pi)%360+360)%360;
 compass.style.transform='rotate('+(-a)+'deg)';
 readout.textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(a/45)%8]+'  '+String(a).padStart(3,'0')+'°';
 const zone=V[view][8],deck=kit.decks[zone],x=eye.x,y=eye.y;
 if(deck){
  const q=deckAt(zone,x,y);
  radar.setAttribute('aria-label','Road position '+Math.round(100*(q.i-1+q.t)/(deck[1].length-1))+'%, north up');
 }else radar.setAttribute('aria-label','Local block map, north up');
 let line=V[view][1];
 if(zone==='cross'&&y<651)line='NW 8th Street · Crosstown';
 if(zone==='cross'&&y>=651&&Math.abs(x+623)<9.7)line='Hotel side street · Crosstown';
 if(zone==='cross'&&x>-615&&x<-580&&y<655)line='NW 8th Street · Pizza Pete';
 if(deck)line=V[view][1]+' · '+Math.round(eye.z-1.79)+' m high';
 if(sub.textContent!==line)sub.textContent=line;
}
function schedule(){if(!frame&&modal?.open)frame=requestAnimationFrame(tick)}
function tick(t){
 frame=0;if(!modal?.open||!eye)return;
 if(flight){
  const u=clamp((t-flyStart)/930,0,1);lift=takeoff+(flightTarget-takeoff)*u*u*(3-2*u);
  if(u===1){lift=flightTarget;flight=0}
 }
 const dt=prev?clamp((t-prev)/1000,.009,.1):.04;prev=t;
 const down=(...ids)=>Number(ids.some(id=>keys.has(id)||held.has(id)));
 const f=down('w','arrowup')-down('s','arrowdown'),r=down('d')-down('a'),turn=down('arrowright','e')-down('arrowleft','q'),tilt=down('i')-down('k');
 const v=V[view],zone=v[8],deck=kit.decks[zone];
 if(f||r||turn||tilt){
  const fast=down('shift'),speed=dt*(deck?(fast?37:14):outdoor(v)?(fast?11:5):1.46)/Math.max(1,Math.hypot(f,r));
  eye.yaw+=turn*dt*1.55;eye.tilt=clamp(eye.tilt+tilt*dt,-.96,1.06);
  if(deck&&follow.getAttribute('aria-pressed')==='true'&&f&&!turn&&!r){
   const pos=deckAt(zone,eye.x,eye.y),path=deck[1],i=pos.i;
   const dir=Math.cos(eye.yaw-pos.dir)>0?1:-1,travel=dir*f;
   const p=path[clamp(i+(travel>0?1:-2),0,path.length-1)];
   const d=Math.hypot(p[0]-eye.x,p[1]-eye.y);
   const target=Math.atan2(f*(p[0]-eye.x),f*(p[1]-eye.y));
   eye.yaw+=Math.atan2(Math.sin(target-eye.yaw),Math.cos(target-eye.yaw))*Math.min(1,dt*5);
   if(d>.09){const q=Math.min(1,speed/d);eye.x+=(p[0]-eye.x)*q;eye.y+=(p[1]-eye.y)*q}
  }else{
   const u=speed*(f*Math.sin(eye.yaw)+r*Math.cos(eye.yaw)),w=speed*(f*Math.cos(eye.yaw)-r*Math.sin(eye.yaw));
   if(allowed(eye.x+u,eye.y,v))eye.x+=u;
   if(allowed(eye.x,eye.y+w,v))eye.y+=w;
  }
  if(deck)eye.z=deckAt(zone,eye.x,eye.y).z+1.79;
  if(zone==='cross'||zone==='bayside'){
   const road=Math.abs(eye.y-(zone==='cross'?640:1196))<8||Math.abs(eye.x-(zone==='cross'?-623:-503))<7;
   eye.z+=(road?1.94-eye.z:2.08-eye.z)*Math.min(dt*10,1);
  }
  redraw(true);schedule();
 }else{prev=0;redraw(flight||!!pointer);if(flight)schedule()}
}
function reset(){
 if(!renderer)return;
 const v=V[view];eye={x:v[2],y:v[3],z:v[4],yaw:Math.atan2(v[5]-v[2],v[6]-v[3]),tilt:Math.atan2(v[7]-v[4],Math.hypot(v[5]-v[2],v[6]-v[3]))};
 redraw();
}
function enter(name){
 view=Object.hasOwn(V,name)?name:'marbelle';
 const v=V[view];menu.value=view;clear();flight=0;
 renderer.set(v,world(v));
 const outside=outdoor(v);
 sub.textContent=v[1];title.textContent=v[0];step.textContent=action[view]||'Next stop';
 guide.hidden=Object.hasOwn(newStops,view)&&!['avery','janjak'].includes(view)||['porches','shore','boardwalk','patrol'].includes(v[9]);
 routeGuide.hidden=!inside[view];routeGuide.textContent=view==='bayside'?'Enter 201':inside[view]==='marbelle'?'Enter hotel':view==='blanc'?'Enter showroom':view==='upstairs'?'Office guide':'Explore rooms';
 tip.textContent=tips[view]||(kit.decks[v[8]]?'Hold forward to follow the road. Turn off Follow to steer freely.':'Drag to look around. Use the arrows or WASD to move.');
 buttonTime.hidden=camBtn.hidden=!outside;buttonTime.textContent=dayNames[light];modal.dataset.light=light;modal.dataset.stop=view;modal.dataset.zone=v[8];
 follow.hidden=!kit.decks[v[8]];follow.setAttribute('aria-pressed','true');follow.textContent='Follow on';
 labels.hidden=!stops.some(s=>V[s[0]][8]===v[8]);
 copyBox.hidden=true;notice.hidden=true;viewport.focus({preventScroll:true});makeLabels();
 flightTarget=lift=outside?flightTarget:0;
 modal.dataset.camera=lift?'aerial':'street';camBtn.textContent=lift?'Ground':'Aerial';camBtn.setAttribute('aria-pressed',String(!!lift));
 reset();
}
function copyLink(){
 const u=new URL(location.pathname,location.origin);u.searchParams.set('street',view);
 if(outdoor(V[view])){u.searchParams.set('light',days[light]);if(flightTarget)u.searchParams.set('camera','aerial')}
 const fallback=()=>{if(!modal)return;copyBox.hidden=false;copyBox.value=u.href;copyBox.focus();copyBox.select()};
 if(!navigator.clipboard?.writeText)return fallback();
 navigator.clipboard.writeText(u.href).then(()=>{const b=linkBtn;b.textContent='Copied';setTimeout(()=>{b.textContent='Copy link'},1600)},fallback);
}
function close(){
 if(!modal)return;
 sequence++;if(frame)cancelAnimationFrame(frame);frame=0;prev=0;pointer=null;
 keys.clear();held.clear();renderer?.dispose();renderer=null;eye=null;kit=null;
 window.removeEventListener('resize',schedule);window.removeEventListener('blur',clear);
 modal.close();modal.remove();modal=null;flight=0;markerEls=[];view=null;
 if(city.state.time!==light){city.state.time=light;if(LX.ml)city.apply()}
 prior?.focus?.({preventScroll:true});
}
function clear(){held.clear();keys.clear();pointer=null;}
function controls(){
 const d=make('dialog','street-dialog');d.setAttribute('aria-label','Street view');modal=d;
 const head=make('header','walk-head'),address=make('div','walk-address');
 sub=make('span');title=make('h2');address.append(sub,title);
 const actions=make('div','walk-options');menu=make('select');menu.setAttribute('aria-label','Street destination');
 for(const [heading,names] of [
  ['Vice City · Street level',['marbelle','pizza','crossing','service','bayside']],
  ['Roads & skyline',['skyline','approach','baylink','ramps','ramp','bridge','span']],
  ['Beach & markets',['shore','patrol','boardwalk','yard','blanc','upstairs']],
  ['Storefront studies',['avery','janjak']],
  ['Port Gellhorn',['kingpin','office','watch','pearl','alley','filing','porches']]]){
  const group=make('optgroup');group.label=heading;for(const k of names)group.append(new Option(V[k][0],k));menu.append(group)
 }menu.onchange=()=>enter(menu.value);
 buttonTime=button('Day',()=>{light=(light+1)%3;modal.dataset.light=light;buttonTime.textContent=dayNames[light];redraw();});
 buttonTime.className='walk-time';buttonTime.title='Change time of day';
 camBtn=button('Aerial',()=>setFlight(+!flightTarget),'walk-flight');camBtn.title='Switch between street and aerial views (V)';
 const back=button('Map',()=>{
  const pos=eye&&[eye.x,eye.y];close();
  if(!pos||!map)return;
  if(LX.on)document.getElementById('btn-3d')?.click();
  closeDetail();closeSidebar();
  map.setView([-(16384-pos[1])/32,(16384+pos[0])/32],6,{animate:false});
 },'walk-back');back.setAttribute('aria-label','Back to map');actions.append(menu,buttonTime,camBtn,back);head.append(address,actions);
 const badge=make('div','walk-bearing');compass=make('span','walk-rose','');readout=make('span');badge.append(compass,readout);
 const pad=make('div','walk-pad');
 for(const [text,key,desc] of [['↑','w','Walk forward'],['↶','arrowleft','Turn left'],['↓','s','Walk backward'],['↷','arrowright','Turn right']]){
  const b=button('',()=>{});b.setAttribute('aria-label',desc);
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg'),stroke=document.createElementNS(icon.namespaceURI,'path');
  icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('width','23');icon.setAttribute('height','23');
  stroke.setAttribute('d',({w:'M12 20V4M5 11l7-7 7 7',s:'M12 4v16M5 13l7 7 7-7',arrowleft:'M4 4v6h6M4 10a8 8 0 1 1 2 8',arrowright:'M20 4v6h-6M20 10a8 8 0 1 0-2 8'})[key]);
  for(const [attr,val] of Object.entries({stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}))stroke.setAttribute(attr,val);
  icon.append(stroke);b.append(icon);b.title=desc;b.dataset.key=key;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(key);b.classList.add('down');schedule();};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{held.delete(key);b.classList.remove('down');schedule();};
  b.onclick=e=>{if(e.detail===0){held.add(key);schedule();setTimeout(()=>{held.delete(key);schedule();},140);}};pad.append(b);
 }
 const foot=make('div','walk-foot'),panel=make('div','walk-panel'),nav=make('div','walk-nav');
 step=button('Inside',()=>enter(V[view][10]),'walk-next');guide=button('Pin & videos',()=>{
  const place=V[view][9],dest={yard:'standout-vehicles-0d8fe5df',office:'safes-113f5c42',watch:'luxury-watches-4f725e60',filing:'safes-14ccb0e1',upstairs:'safes-7c4f685b',alley:'criminal-compounds-1ef30d7c',kingpin:'illegal-operations-49a74196',pearl:'barbers-6c53764a',blanc:'jewelry-stores-ee9e5c2b'}[view];
  const p=byId.get(({avery:'game:pawn-shops-c3662aff',janjak:'gtadb:L2796'})[place])||byId.get('game:'+dest)||points.find(p=>p.film?.place===place);
  if(!p||!chapterAllowed(p)){tip.textContent=p?'This pin is hidden by your chapter settings.':'Waiting for the location feed. Try again shortly.';return;}
  close();selectPoint(p,true);closeSidebar();
 });
 const home=button('Reset',reset,'walk-reset');
 routeGuide=button('Enter',()=>enterBuilding(view),'walk-enter');
 radar=make('canvas','street-radar');radar.width=radar.height=264;radar.setAttribute('aria-label','Local block map, north up');radar.hidden=true;
 pinLayer=make('div','walk-pins');
 const tools=make('div','street-tools');
 labels=button('Labels',()=>{showSigns=!showSigns;labels.setAttribute('aria-pressed',String(showSigns));redraw()},'street-labels');
 labels.setAttribute('aria-pressed',String(showSigns));
 follow=button('Follow on',()=>{const yes=follow.getAttribute('aria-pressed')!=='true';follow.setAttribute('aria-pressed',String(yes));follow.textContent=yes?'Follow on':'Follow off';tip.textContent=yes?'Hold forward to follow the road. Turn off Follow to steer freely.':'Use the pad or WASD to steer. Movement stays on this deck.'},'walk-follow');
 linkBtn=button('Copy link',copyLink,'walk-share');copyBox=make('input','walk-copy-url');copyBox.hidden=true;copyBox.readOnly=true;copyBox.setAttribute('aria-label','Link to this street view');
 const atlas=button('3D map',()=>{const key=mapView(view);close();overview(key)},'walk-overview');
 const free=button('Walk anywhere',()=>{const at=eye&&{x:eye.x,y:eye.y};close();LXRoam.open(at||undefined)},'walk-free');
 tools.append(follow,labels,free,atlas,linkBtn,copyBox);tip=make('div','walk-tip');
 nav.append(routeGuide,step,guide,home);panel.append(nav,tip,make('div','walk-note','Fan illustration · Layouts and distances are approximate'));foot.append(pad,panel);
 viewport=make('canvas','walk-canvas');viewport.tabIndex=0;viewport.setAttribute('aria-label','Drag to look. Move with W A S D. Turn with left and right arrows. Tilt with I and K.');
 notice=make('div','walk-notice','Loading street geometry…');notice.setAttribute('role','status');
 d.append(viewport,pinLayer,head,badge,radar,tools,foot,notice);document.body.append(d);d.showModal();
 viewport.onpointerdown=e=>{pointer=[e.clientX,e.clientY,e.pointerId];viewport.focus();viewport.setPointerCapture(e.pointerId);};
 viewport.onpointermove=e=>{
  if(!eye||!pointer||pointer[2]!==e.pointerId)return;
  const k=2.76/Math.max(500,viewport.clientWidth);
  eye.yaw-=(e.clientX-pointer[0])*k;eye.tilt=clamp(eye.tilt+(e.clientY-pointer[1])*k,-.96,1.06);
  pointer=[e.clientX,e.clientY,e.pointerId];schedule();
 };
 viewport.onpointerup=viewport.onlostpointercapture=viewport.onpointercancel=()=>{pointer=null;schedule();};
 d.oncancel=e=>{e.preventDefault();close();};
 d.onkeydown=e=>{
  if(e.target===menu||e.target===copyBox)return;
  const k=e.key.toLowerCase();
  if(k==='v'&&eye&&!e.repeat){setFlight(+!flightTarget);return;}
  if(k==='r'&&eye){reset();return;}
  if(!['w','a','s','d','q','e','i','k','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return;
  e.preventDefault();keys.add(k);schedule();
 };
 d.onkeyup=e=>{keys.delete(e.key.toLowerCase());schedule();};
 window.addEventListener('resize',schedule);window.addEventListener('blur',clear);
}
async function open(name){if(window.LXSlots?.guard){toast('Street tours may reveal later places. Use the protected property list.');return}
 if(modal)return;
 const seq=++sequence;
 prior=document.activeElement;
 if(!name)name=(LX.on&&fromMap(city.state.view))||fromMap(selected?.estate==='bayside201'?'bayside':selected?.estate)||fromMap(selected?.film?.place)||'marbelle';
 flightTarget=+(name===params.get('street')&&params.get('camera')==='aerial');
 light=city.state.time;controls();modal.dataset.light=light;for(const b of modal.querySelectorAll('button,select'))if(!b.matches('.walk-back'))b.disabled=true;menu.value=name;title.textContent=V[name]?.[0]||'Street view';sub.textContent=V[name]?.[1]||'Leonida';
 try{
  await Promise.all([city.load(),LX.libs()]);
  if(seq!==sequence)return;
  if(!city.places().length)throw Error('Missing street data');
  let gl;
  try{if(params.get('render')!=='canvas')gl=viewport.getContext('webgl2',{alpha:true,antialias:true});}catch{}
  renderer=gl?gpu(viewport,gl):raster(viewport);
  kit=city.streets();
  for(const b of modal.querySelectorAll('button,select'))b.disabled=false;
  enter(name);
 }catch(e){
  if(seq!==sequence)return;console.warn('Street view unavailable',e);
  notice.textContent='Street data could not load. Return to the map and reload to try again.';
 }
}
async function overview(name){
 closeDetail();closeSidebar();
 if(!LX.on)await LX.start(name);
 if(LX.ml){city.state.mode='city';city.state.pins=false;city.jump(name,0);city.apply();}
}
const initial=window.LXSlots?.guard?'':params.get('street');
if(Object.hasOwn(V,initial)){
 const focus=()=>{const v=V[initial];if(map&&!LX.on&&!selected)map.setView([-(16384-v[3])/32,(16384+v[2])/32],6,{animate:false});};
 if(hasDataset)focus();else window.addEventListener('atlasdataready',focus,{once:true});
 setTimeout(()=>open(initial),0);
}
return {open,overview,fromMap,list:()=>Object.entries(V).map(([k,v])=>[k,v[0]])};
})();

