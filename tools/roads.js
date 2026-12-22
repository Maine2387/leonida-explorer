// Derive a compact 4 m road mask from Open GTA 6 Map, CC BY 4.0.
// A display map cannot tell which ramp passes over a road, so directions stay advisory.
const fs=require('node:fs'),sharp=require('sharp'),zlib=require('node:zlib');
const cols=7,rows=9,tile=512,w=cols*tile,h=rows*tile;
async function extract(){
 const grid=new Uint8Array(w*h),raw=new Uint8Array(w*h),queue=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)queue.push([i,j]);
 let loaded=0,missing=0;
 async function getTile(){
  while(queue.length){
   const [i,j]=queue.shift(),url='https://fbritoferreira.github.io/gta6/tiles/day/2/2,'+(3+j)+','+(3+i)+'.webp';
   let rgb;
   for(let retry=0;retry<2;retry++)try{
    const r=await fetch(url,{signal:AbortSignal.timeout(7000)});if(r.status===404)break;if(!r.ok)throw Error('tile');
    rgb=await sharp(Buffer.from(await r.arrayBuffer())).resize(1024,1024).removeAlpha().raw().toBuffer();break;
   }catch{}
   if(!rgb){missing++;continue}
   loaded++;
   for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
    const pos=(y*2*1024+2*x)*3;let sum=0;
    for(let d of [0,3,3072,3075]){
     const p=pos+d,r=rgb[p],g=rgb[p+1],b=rgb[p+2];
     if(r>239&&g>239&&b>237&&Math.abs(r-g)<12&&Math.abs(r-b)<15||r>=248&&g>=226&&g<=245&&b>=142&&b<187)sum++;
    }
    if(sum)raw[(j*tile+y)*w+i*tile+x]=sum;
   }
  }
 }
 await Promise.all(Array.from({length:5},getTile));
 for(let i=w+1;i<raw.length-w-1;i++){
  const prev=i-w,next=i+w;
  let n=(raw[prev-1]>0)+(raw[prev]>0)+(raw[prev+1]>0)+(raw[i-1]>0)+(raw[i+1]>0)+(raw[next-1]>0)+(raw[next]>0)+(raw[next+1]>0);
  if(raw[i]&&n>=2)grid[i]=n===8?1:2;
  else if(n>=5)grid[i]=3;
 }
 // Fill very short breaks left by symbols at crossings. Penalize these in the planner.
 const bridge=new Uint8Array(w*h);
 for(let i=6*w;i<grid.length-6*w;i++)if(grid[i]){
  for(const o of [1,w,w-1,w+1])if(grid[i-o]&&!grid[i+o]){
   for(let j=2;j<=(o===1||o===w?5:4);j++)if(grid[i+o*j]){
    if(grid[i+(j+1)*o])for(let q=1;q<j;q++)bridge[i+o*q]=1;
    break;
   }
  }
 }
 for(let i=0;i<bridge.length;i++)if(bridge[i])grid[i]=3;
 // Keep visible local streets but drop isolated roofs, lettering and other tiny components.
 const todo=new Uint32Array(2200000),marked=new Uint8Array(w*h),sizes=[],offsets=[-1,1,-w,w,-w-1,w-1,-w+1,w+1];
 for(let i=w;i<grid.length-w;i++)if(grid[i]&&!marked[i]){
  let z=0,n=1;todo[0]=i;marked[i]=1;
  while(z<n){
   const p=todo[z++];
   for(let o of offsets){const t=p+o;if(grid[t]&&!marked[t]){marked[t]=1;todo[n++]=t;if(n>=todo.length)throw Error('Excess road coverage');}}
  }
  if(n<23)for(let k=0;k<n;k++)grid[todo[k]]=0;
  else{sizes.push(n);if(n<1200)for(let k=0;k<n;k++)grid[todo[k]]=3;}
 }
 const pack=Buffer.alloc(w*h/4);
 for(let i=0;i<grid.length;i++)pack[i>>2]|=grid[i]<<((i&3)*2);
 sizes.sort((a,b)=>b-a);
 console.log('Route coverage',loaded,missing,JSON.stringify(sizes.slice(0,12)),sizes.reduce((a,b)=>a+b,0));
 if(loaded!==cols*rows)throw Error('Incomplete map tiles. The existing grid will be kept.');
 if(sizes[0]<15000)throw Error('Check roads before release');
 return zlib.gzipSync(pack,{level:9});
}
module.exports=extract;

// Refresh intentionally. A temporary tile outage must never shrink the deployed road network.
if (require.main === module) {
  extract().then(grid => {
    const output = require('node:path').join(__dirname, '../assets/roads.bin');
    fs.writeFileSync(output, grid);
  }).catch(error => { console.error(error); process.exitCode = 1; });
}
