'use strict';
// Room coordinates stay in Blender space (Z up). Both renderers consume the same triangles.
window.Cutaway=(()=>{
 const pi=Math.PI,rad=pi/180,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const air=new Set(['courtyard','court','marroof','boards','balcony','bigcat','fat','dock']);
 const box=(x,y,z,w,d,h,color,az=0)=>['b',color,x,y,z+h/2,w,d,h,0,0,az];
 function facade(o){
  // Original entrance studies. These are not surveyed building elevations.
  const industrial=['carrier','teddy','levelheaded','crablab'].includes(o.slug),villa=o.group==='Mansions',
   palazzo=o.slug==='marbelle',apt=o.slug==='bayside201',inn=o.slug==='starlet',bank=o.group==='Banks';
  const tint=palazzo?'596d67':industrial?'42647a':inn?'e98553':bank?'386f74':apt?'438c8d':villa?'b56544':'267971';
  const stucco=industrial?'9cabb0':palazzo?'c7af8c':inn?'fbdda6':villa?'f4dfbf':'dedace';
  const stories=palazzo?4:apt?3:industrial?1:inn||o.levels.length>1||villa||o.big?2:1,
   w=industrial?15:palazzo?11:inn?17:villa?14:12,h=3.32*stories,a=[],b=(...q)=>a.push(box(...q)),g='e7d1a3',c='203744',teal='396577';
  b(0,0,-.4,w+4,11,.4,'708e74');b(0,1.8,0,w,6,h,stucco);
  b(0,-3.63,.01,2.8,3.63,.045,'d9ccb6');b(0,-5.28,.026,w+4,.45,.073,'cabda7');
  for(let i=0;i<3;i++)b(0,-1.99+i*.33,.04,3.45,.43,.098*(i+1),'dac9b2');
  for(let i=0;i<stories;i++){
   const z=i*3.32;
   b(0,1.8,z+3.14,w+.37,6.47,.22,tint);
   b(0,1.8,z+3.36,w+.58,6.59,.076,g);
   for(let j=-2;j<=2;j++){
    const x=j*w/5,ww=w/5*.72;
    if(!i&&!j)continue;
    b(x,-1.235,z+.54,ww+.18,.14,2.07,tint);b(x,-1.334,z+.654,ww,.08,1.837,c);
    for(let p of [-1,1])b(x+p*ww*.244,-1.39,z+.737,ww*.435,.036,1.652,(i+j+p)%3?'477688':'7e9c9b');
    b(x,-1.432,z+1.939,ww,.07,.053,g);
    b(x,-1.43,z+.534,ww+.23,.374,.104,g);
    if(apt||inn||villa&&i){
     b(x,-1.777,z+.265,ww+.45,1.165,.149,stucco);
     for(let n=0;n<=7;n++)b(x+(n/7-.5)*(ww+.31),-2.29,z+.378,.043,.056,.814,c);
     b(x,-2.29,z+1.19,ww+.396,.094,.077,c);
    }
   }
  }
  b(0,-1.256,.31,2.048,.21,2.57,tint);
  for(const v of [-1,1]){
   b(v*.433,-1.39,.32,.828,.088,2.343,c);b(v*.433,-1.455,.471,.698,.067,1.984,teal);
   b(v*.146,-1.542,1.1,.045,.068,.504,g);
   b(v*1.66,-2.304,.05,.187,.18,2.815,tint);
   b(v*1.66,-2.304,.05,.31,.32,.446,c);
   b(v*(w*.5-.06),-1.208,.05,.311,.404,h-.05,tint);
   b(v*1.66,-2.41,2.135,.132,.14,.424,'lffd088');
   const x=v*(w*.5-.66);
   for(let j=0;j<6;j++)a.push(['s',j%2?'4a844d':'34654b',v*(2.557+j*.66),-2.17,.53,.985,.747,.994,0,0,0]);
   if(!industrial){
    const top=3.99+(v>0?.94:0);
    a.push(['y','815733',x,-3.343,top/2,.249,.241,top,0,0,0]);
    for(let j=0;j<11;j++){
     const r=j*2.4; a.push(['s',j%2?'347b5a':'658d45',x+.71*Math.cos(r),-3.343+.71*Math.sin(r),top+j*.036,2.086,.51,.172,0,.405-j*.069,r]);
    }
   }
  }
  b(0,-1.888,2.808,4.065,1.712,.31,tint);b(0,-2.737,2.905,4.085,.048,.074,'lffdb93');
  if(palazzo||industrial)b(-w*.278,2.684,h+.1,2.863,2.72,1.369,stucco);
  if(palazzo){b(-4.778,-1.597,6.5,.947,.768,6.69,'8d503d');for(let i=0;i<8;i++)b(-4.778,-2.012,6.92+i*.784,.642,.087,.132,'lffbd74')}
  return {id:'outside',dims:[w+4,11,h+.7],angle:24,el:26,center:[0,0,h*.43],scale:Math.max(w*1.72,(h+1.92)*2.04),objs:a,hot:{entry:[0,-1.55,1.44]}};
 }
 function geometry(m,soft){
  const T=window.THREE,[W,D,H]=m.dims,ex=m.id==='outside',closed=!ex&&!air.has(m.id);
  const buckets=Array.from({length:5},()=>({p:[],n:[],c:[],rgb:[]})),blocks=[];
  const shapes={b:new T.BoxGeometry(),s:new T.SphereGeometry(.5,soft?8:14,soft?5:9),c:new T.CylinderGeometry(.5,.5,1,soft?10:22).rotateX(pi/2),y:new T.CylinderGeometry(.31,.5,1,soft?10:18).rotateX(pi/2)};
  const M=new T.Matrix4(),N=new T.Matrix3(),pos=new T.Vector3(),n=new T.Vector3(),q=new T.Quaternion(),rgb=new T.Color(),p=new T.Vector3(),v=new T.Vector3(),e=new T.Euler();
  function add(row,bucket){
   const [t,c,x,y,z,w,d,h,rx,ry,rz]=row;
   if(t==='v'){
    const g=new T.BufferGeometry(),a=[];
    for(const f of y)for(let j=2;j<f.length;j++)for(const k of [f[0],f[j-1],f[j]])a.push(...x[k]);
    g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
    const bb=new T.Box3().setFromBufferAttribute(g.attributes.position);
    if(bb.max.z>.36)blocks.push([(bb.max.x+bb.min.x)/2,(bb.max.y+bb.min.y)/2,(bb.max.x-bb.min.x)/2,(bb.max.y-bb.min.y)/2,1,0,0,bb.max.z]);
    emit(g,c,0,M.identity());g.dispose();return;
   }
   if(bucket===undefined){
    const perimeter=(Math.abs(x)>W*.5-.315&&w<.66||Math.abs(y)>D*.5-.315&&d<.66);
    const wall=(t==='b'&&Math.min(w,d)<.39&&z>.075&&((h>.49&&Math.max(w,d)>1.025&&z-h/2<.32)||perimeter||Math.max(w,d)>2.2&&h>.95));
    bucket=ex?0:wall?1:0;
   }
   if(bucket<=1&&z+h/2>.36&&z-h/2<1.62&&(w*d>.043||Math.max(w,d)>1.1))
    blocks.push([x,y,w*.5,d*.5,Math.cos(rz),Math.sin(rz),bucket,z+h/2]);
   q.setFromEuler(e.set(rx,ry,rz,'ZYX'));M.compose(p.set(x,y,z),q,v.set(w,d,h));emit(shapes[t],c,bucket,M);
  }
  function emit(g,c,k,matrix){
   const b=buckets[k],P=g.attributes.position,L=g.attributes.normal,J=g.index?.array,count=J?J.length:P.count;
   N.getNormalMatrix(matrix);const color=parseInt(c.slice(-6),16),lit=c.length===7&&c[0]==='l';
   if(!soft){rgb.setHex(color);if(lit)rgb.multiplyScalar(1.55)}
   for(let i=0;i<count;i++){
    const j=J?J[i]:i;
    pos.fromBufferAttribute(P,j).applyMatrix4(matrix);b.p.push(pos.x,pos.y,pos.z);
    if(!soft||i%3===0)n.fromBufferAttribute(L,j).applyNormalMatrix(N);
    if(!soft){b.n.push(n.x,n.y,n.z);b.c.push(rgb.r,rgb.g,rgb.b)}
    else if(i%3===0){
     const shade=lit?1.37:.755+.103*n.z+.3*Math.max(0,-.43*n.x-.61*n.y+.661*n.z);
     b.rgb.push((color>>16)*shade*1.03,((color>>8)&255)*shade,(color&255)*shade*.987);
    }
   }
  }
  for(const r of m.objs)add(r);
  if(closed){
   const ht=Math.max(2.56,H);
   add(box(0,0,ht+.04,W+.31,D+.31,.082,'e9dac0'),2);
   add(box(0,-D/2-.088,0,W+.27,.12,ht+.06,'e8ded0'),3);
   add(box(0,D/2+.11,0,W+.27,.09,ht+.06,'d4cbbe'),3);
   add(box(-W/2-.11,0,0,.09,D+.28,ht+.06,'d4cbbe'),3);
   add(box(W/2+.088,0,0,.12,D+.27,ht+.06,'e8ded0'),3);
   for(let i=-1;i<=1;i+=2){
    add(box(i*W*.248,0,ht-.024,W*.187,.127,.045,'lffe4ab'),2);
    add(box(i*W*.5,0,ht+.08,.066,D,.04,'9bdac4'),4);
    add(box(0,i*D*.5,ht+.08,W,.066,.04,'9bdac4'),4);
   }
  }
  Object.values(shapes).forEach(g=>g.dispose());
  const mesh=buckets.map(b=>{
   if(soft)return {p:new Float32Array(b.p),rgb:new Uint8ClampedArray(b.rgb)};
   const geo=new T.BufferGeometry();
   for(const [name,key] of [['position','p'],['normal','n'],['color','c']])geo.setAttribute(name,new T.Float32BufferAttribute(b[key],3));
   return geo;
  });
  return {mesh,closed,blocks};
 }
 function hardware(canvas,gl){
  const T=window.THREE,renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,powerPreference:'low-power'}),scene=new T.Scene();
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const sun=new T.DirectionalLight(0xffecd8,2.02),hemi=new T.HemisphereLight(0xfff8ea,0xc1dce9,1.85),fill=new T.DirectionalLight(0xcee9ff,.93);
  hemi.position.set(0,0,1);sun.position.set(-13,-15,24);fill.position.set(12,8,9);scene.add(sun,hemi,fill);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.02;sun.shadow.bias=-.00025;
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide});
  let list=[],size='',mask='';
  function clear(){for(const part of list){scene.remove(part);part.geometry.dispose()}list=[]}
  return {set(data,m){
    clear();const c=sun.shadow.camera,E=Math.max(6,m.scale*.69);
    Object.assign(c,{left:-E,right:E,top:E,bottom:-E,near:.1,far:64});c.updateProjectionMatrix();mask='';
    list=data.mesh.map((geo,i)=>{const mesh=new T.Mesh(geo,mat);mesh.castShadow=i<2;mesh.receiveShadow=i<2;scene.add(mesh);return mesh});
   },draw(cam,visible,w,h){
    if(size!==w+','+h){renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7,Math.sqrt(3200000/(w*h))));renderer.setSize(w,h,false);size=w+','+h}
    const s=visible.join('');if(mask!==s){mask=s;renderer.shadowMap.needsUpdate=true}
    list.forEach((mesh,i)=>mesh.visible=visible[i]&&mesh.geometry.attributes.position.count>0);renderer.render(scene,cam);
   },dispose(){clear();mat.dispose();sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss?.()}};
 }
 // CPU path for browsers and devices that do not supply a WebGL context.
 function software(canvas){
  const ctx=canvas.getContext('2d');let W,H,im,depth,rgba,layers;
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
  const V=new Float64Array(12),matrix=new THREE.Matrix4();
  function draw(cam,visible,width,height,moving){
   const r=Math.min(moving?.75:1.5,Math.sqrt((moving?240000:1250000)/(width*height)));
   const w=Math.max(1,Math.round(width*r)),h=Math.max(1,Math.round(height*r));
   if(w!==W||h!==H){W=canvas.width=w;H=canvas.height=h;im=ctx.createImageData(W,H);rgba=im.data;depth=new Float32Array(W*H)}
   else{rgba.fill(0);depth.fill(0)}
   const m=matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements,hw=w*.5,hh=h*.5;
   for(let l=0;l<layers.length;l++)if(visible[l]){
    const {p:P,rgb:C}=layers[l];
    for(let i=0,k=0;i<P.length;i+=9,k+=3){
     let count=0;
     for(let j=0;j<3;j++){
      let a=i+j*3,b=j*4,x=P[a],y=P[a+1],z=P[a+2];
      V[b]=m[0]*x+m[4]*y+m[8]*z+m[12];V[b+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
      V[b+2]=m[2]*x+m[6]*y+m[10]*z+m[14];V[b+3]=m[3]*x+m[7]*y+m[11]*z+m[15];
      if(V[b+2]+V[b+3]>=0)count++;
     }
     if(!count)continue;
     if(count===3){
      const a=1/V[3],b=1/V[7],c=1/V[11];
      triangle(hw*(1+V[0]*a),hh*(1-V[1]*a),1-V[2]*a,hw*(1+V[4]*b),hh*(1-V[5]*b),1-V[6]*b,hw*(1+V[8]*c),hh*(1-V[9]*c),1-V[10]*c,C[k],C[k+1],C[k+2]);
     }else{
      const f=[];for(let j=0;j<12;j+=4){
       const n=(j+4)%12,A=V[j+2]+V[j+3],B=V[n+2]+V[n+3];
       if(A>=0)f.push([hw*(1+V[j]/V[j+3]),hh*(1-V[j+1]/V[j+3]),1-V[j+2]/V[j+3]]);
       if((A<0)!==(B<0)){
        const t=A/(A-B),u=1-t,d=V[j+3]*u+V[n+3]*t;
        f.push([hw*(1+(u*V[j]+t*V[n])/d),hh*(1-(u*V[j+1]+t*V[n+1])/d),2]);
       }
      }
      for(let j=2;j<f.length;j++)triangle(...f[0],...f[j-1],...f[j],C[k],C[k+1],C[k+2]);
     }
    }
   }
   ctx.putImageData(im,0,0);
  }
  return {set(data){layers=data.mesh},draw,dispose(){layers=im=depth=rgba=null}};
 }
 function mount(canvas,project,forceCPU=false){
  const T=window.THREE,ortho=new T.OrthographicCamera(-5,5,4,-4,.1,135),persp=new T.PerspectiveCamera(68,1,.052,100);
  for(const c of [ortho,persp])c.up.set(0,0,1);
  let gl=null;
  if(!forceCPU)try{gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})}catch{}
  const device=gl?hardware(canvas,gl):software(canvas);
  let m,data,cam,az,el,zoom,walk=false,walls=true,ceiling=false,stopped=false,raf,sharp,animation;
  const target=new T.Vector3(),eye=new T.Vector3(),vec=new T.Vector3();
  function render(moving=false){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!m||!w||!h||stopped)return;
   const aspect=w/h;
   if(walk){
    cam=persp;cam.aspect=aspect;cam.fov=clamp(72/Math.min(1,aspect**.52),62,93)/zoom;cam.position.copy(eye);
    cam.lookAt(vec.set(Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el)).add(eye));
   }else{
    const size=m.scale*Math.max(w<515?1.1:1,.75*aspect)/zoom;
    cam=ortho;cam.left=-size/2;cam.right=-cam.left;cam.top=size/(2*aspect);cam.bottom=-cam.top;
    cam.position.set(Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)).multiplyScalar(48).add(target);cam.lookAt(target);
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld();
   device.draw(cam,[true,walls,ceiling,walls&&walk,ceiling],w,h,moving);
   project(a=>{
    vec.fromArray(a).project(cam);
    return vec.z>=-1&&vec.z<=1?[(vec.x+1)*w/2,(1-vec.y)*h/2]:null
   },w,h,az/rad);
   clearTimeout(sharp);if(!gl&&moving)sharp=setTimeout(()=>render(),115);
  }
  function cancel(){cancelAnimationFrame(raf);animation=null}
  function valid(x,y,margin=.16,z=.36){
   const [W,D]=m.dims;if(Math.abs(x)>W/2-margin||Math.abs(y)>D/2-margin)return false;
   for(const [a,b,r,s,c,t,k,top] of data.blocks){
    if((k===1&&!walls)||top<z)continue;
    const u=x-a,v=y-b;
    if(Math.abs(u*c+v*t)<r+margin&&Math.abs(v*c-u*t)<s+margin)return false;
   }
   return true;
  }
  // Prefer a clear approach to a stop over a fixed offset inside furniture.
  function approach(p){
   let best=null,score=Infinity;
   for(const r of [1.82,2.38,1.29,3.14,.78,4.04])for(let j=0;j<24;j++){
    const a=(j%2?-1:1)*Math.ceil(j/2)*pi/12,x=p[0]+r*Math.sin(a),y=p[1]-r*Math.cos(a);
    if(!valid(x,y))continue;
    let cost=Math.abs(a)*.41+Math.abs(r-1.92);
    for(let k=1;k<6;k++)if(!valid(x+(p[0]-x)*k/6,y+(p[1]-y)*k/6,.025,1.59+(p[2]-1.59)*k/6+.052))cost+=2;
    if(cost<score){best=[x,y];score=cost}
    if(cost<.12)return best;
   }
   if(best)return best;
   for(let y=-m.dims[1]/2+.27;y<m.dims[1]/2;y+=.33)for(let x=-m.dims[0]/2+.27;x<m.dims[0]/2;x+=.33)if(valid(x,y))return [x,y];
   return [0,0]
  }
  function focus(p,detail=true,immediate=false){
   cancel();
   if(walk){
    const [x,y]=approach(p);eye.set(x,y,1.59);az=Math.atan2(p[0]-x,p[1]-y);
    el=Math.atan2(p[2]-eye.z,Math.hypot(x-p[0],y-p[1]));zoom=1;render();return;
   }
   const to=detail?new T.Vector3(...p):new T.Vector3(...m.center),scale=detail?clamp(m.scale/5.1,1.55,3.75):1;
   if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches){
    zoom=scale;target.copy(to);render();return;
   }
   const start=performance.now(),from=target.clone(),z=zoom;
   animation=t=>{
    const a=clamp((t-start)/380,0,1),f=a*a*(3-2*a);target.lerpVectors(from,to,f);zoom=z*(1-f)+scale*f;
    render(a<1);if(a<1)raf=requestAnimationFrame(animation);else animation=null
   };raf=requestAnimationFrame(animation);
  }
  function reset(p){az=m.angle*rad;el=m.el*rad;focus(p,false,true)}
  function move(x,y){
   if(!walk||!m||stopped)return;
   const dx=Math.cos(az)*x+Math.sin(az)*y,dy=Math.cos(az)*y-Math.sin(az)*x;
   if(valid(eye.x+dx,eye.y))eye.x+=dx;
   if(valid(eye.x,eye.y+dy))eye.y+=dy;
   render(true)
  }
  return {cpu:!gl,
   load(model,mode,p,opts){
    cancel();if(model!==m){m=model;data=geometry(m,!gl);device.set(data,m)}
    walk=mode==='walk';walls=opts.walls;ceiling=opts.ceiling&&data.closed;reset(p);
    return data.closed
   },
   layers(w,c){walls=w;ceiling=c&&data.closed;render()},
   focus,reset,render,move,
   rotate(dx,dy){cancel();az+=dx*(walk?-.0068:.0062);el=clamp(el+dy*.0057,walk?-1.34:.105,walk?1.34:1.568);render(true)},
   top(){cancel();az=0;el=1.568;target.fromArray(m.center);zoom=1;render()},
   pan(dx,dy){if(walk)return;cancel();const k=m.scale/zoom/Math.min(canvas.clientWidth,canvas.clientHeight/.75);target.x=clamp(target.x-k*(dx*Math.cos(az)+dy*Math.sin(az)),-m.dims[0]/2,m.dims[0]/2);target.y=clamp(target.y+k*(-dx*Math.sin(az)+dy*Math.cos(az)),-m.dims[1]/2,m.dims[1]/2);render(true)},
   zoom(f){cancel();zoom=clamp(zoom*f,walk?.84:.66,walk?1.95:5);render(true)},
   dispose(){stopped=true;clearTimeout(sharp);cancel();device.dispose();m=data=null}
  }
 }
 return {mount,facade,geometry};
})();
