'use strict';
// Work off the UI thread. X,Y are map metres. Each packed byte holds four 4 m cells.
const W=3584,H=4608,N=W*H,step=4;
const gx=x=>Math.floor((x+10240)/step),gy=y=>Math.floor((10240-y)/step);
const from=i=>[(i%W)*step-10238,10238-Math.floor(i/W)*step];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let mask,work;
const road=i=>((mask[i>>2]>>((i&3)*2))&3);
function candidates(p){
 let ux=gx(p[0]),uy=gy(p[1]),a=[];
 for(let y=Math.max(1,uy-39);y<Math.min(H-1,uy+40);y++)for(let x=Math.max(1,ux-39);x<Math.min(W-1,ux+40);x++){
  const i=x+y*W,n=road(i);if(!n)continue;
  let d=distance(p,from(i));if(d<155)a.push([i,d+(n===3?18:0)+(n===2?1.7:0)]);
 }
 a.sort((a,b)=>a[1]-b[1]);if(!a.length)return [];
 let b=[];for(const [i,v] of a){
  if(v>a[0][1]+63||b.length>=17)break;
  if(b.every(r=>distance(from(r[0]),from(i))>=14))b.push([i,v]);
 }return b;
}
function simplify(arr,epsilon=2.7){
 if(arr.length<3)return arr;
 const keep=new Uint8Array(arr.length),stack=[0,arr.length-1];keep[0]=keep[arr.length-1]=1;
 while(stack.length){
  const b=stack.pop(),a=stack.pop(),[u,v]=arr[a],x=arr[b][0]-u,y=arr[b][1]-v,m=x*x+y*y||1;
  let k=-1,max=epsilon*epsilon;
  for(let i=a+1;i<b;i++){
   const dx=arr[i][0]-u,dy=arr[i][1]-v,t=Math.min(1,Math.max(0,(x*dx+y*dy)/m)),d=(dx-x*t)**2+(dy-y*t)**2;
   if(d>max){max=d;k=i;}
  }
  if(k!==-1){keep[k]=1;stack.push(a,k,k,b);}
 }
 return arr.filter((v,i)=>keep[i]);
}
function trace(a,b){
 const D=distance(a,b),first=candidates(a),last=candidates(b);
 const direct=()=>({line:[],a,b,total:D,gap:D});
 if(!first.length||!last.length||D<12)return direct();
 const goals=new Map(last),target=last[0][0],tx=target%W,ty=(target/W)|0;
 const open=[],visited=new Map(),parent=new Map(),dirs=[-1,1,-W,W,-W-1,W-1,-W+1,W+1];
 let best=Infinity,end=-1;
 function push(i,g,prev){
  if((visited.get(i)??Infinity)<=g)return;
  visited.set(i,g);parent.set(i,prev);
  let l=open.length;const dx=Math.abs(i%W-tx),dy=Math.abs(((i/W)|0)-ty);
  const node=[g+1.035*(Math.max(dx,dy)+.4142*Math.min(dx,dy)),i,g];
  while(l>0){let p=(l-1)>>1;if(open[p][0]<=node[0])break;open[l]=open[p];l=p}
  open[l]=node;
 }
 function pop(){let t=open[0],l=open.pop();if(open.length){
  let i=0;while(i*2+1<open.length){let j=i*2+1;if(j+1<open.length&&open[j+1][0]<open[j][0])j++;if(open[j][0]>=l[0])break;open[i]=open[j];i=j;}open[i]=l;
 }return t;}
 for(const [i,d] of first)push(i,d*1.65,-1);
 while(open.length&&visited.size<560000){
  const [f,i,g]=pop();if(f>best||g>Math.max(750,D*1.5))break;if(visited.get(i)!==g)continue;
  if(goals.has(i)&&g+goals.get(i)*1.65<best){best=g+goals.get(i)*1.65;end=i}
  const prev=parent.get(i);
  for(let j=0;j<8;j++){
   const t=i+dirs[j],r=road(t);
   if(!r||t===prev||Math.abs(i%W-t%W)>1)continue;
   push(t,g+(j<4?1:1.4142)*(r===2?1.26:r===3?1.65:1)+(prev>=0&&i-prev!==dirs[j] ? .16 : 0),i);
  }
 }
 if(end<0)return direct();
 const path=[];for(let i=end;i>=0;i=parent.get(i))path.push(from(i));
 if(path.length<2)return direct();
 const line=simplify(path.reverse()),gap=distance(a,line[0])+distance(b,line.at(-1));
 let total=gap;for(let i=1;i<line.length;i++)total+=distance(line[i-1],line[i]);
 if(total>8*D+90||gap>Math.max(62,D*.74))return direct();
 return {line,a,b,total,gap};
}
async function loadMask(){
 const r=await fetch('/roads.bin?v=5.9.0');if(!r.ok)throw Error('road layer not loaded');
 const stream=r.body.pipeThrough(new DecompressionStream('gzip'));
 mask=new Uint8Array(await new Response(stream).arrayBuffer());if(mask.length!==N/4)throw Error('incomplete road layer');
}
if(typeof self!=='undefined')self.onmessage=async e=>{
 const {a,b}=e.data;
 try{await (work??=loadMask());self.postMessage(trace(a,b));}catch{self.postMessage({line:[],a,b,total:distance(a,b),gap:distance(a,b)})}
};
if(typeof module==='object')module.exports={trace,use:bytes=>{mask=bytes}};
