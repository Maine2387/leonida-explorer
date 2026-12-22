'use strict';
const {createHash,timingSafeEqual}=require('node:crypto');
const {get,put,del,list}=require('@vercel/blob');
const hash=s=>createHash('sha256').update(s).digest('hex');
const env=process.env.VERCEL_ENV==='production'?'live':'review';
const requests=new Map();
function limited(req,name,limit){
 const now=Date.now(),bucket=Math.floor(now/60000),who=hash(String(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||req.headers['x-forwarded-for']||'unknown').split(',')[0]);
 if(requests.size>1500)for(const [k,v] of requests)if(v.bucket!==bucket)requests.delete(k);
 const k=name+who,old=requests.get(k);
 if(!old||old.bucket!==bucket){requests.set(k,{bucket,n:1});return false}
 return ++old.n>limit;
}
function canonical(value){
 try{
  if(typeof value!=='string'||value.length>300)return;
  const url=new URL(value);if(url.protocol!=='https:'||url.port||url.username||url.password)return;
  const p=url.pathname;
  if(url.hostname==='www.youtube.com'&&p==='/watch'){
   const id=url.searchParams.get('v'),t=url.searchParams.get('t');
   if(/^[a-zA-Z0-9_-]{11}$/.test(id||'')&&(!t||/^\d{1,5}s$/.test(t)))return 'https://www.youtube.com/watch?v='+id+(t?'&t='+t:'');
  }
  if((['www.tiktok.com','tiktok.com'].includes(url.hostname)&&/^\/(?:@[\w.]+\/video\/\d{10,25}|t\/[\w-]+)\/?$/.test(p))||(['vm.tiktok.com','vt.tiktok.com'].includes(url.hostname)&&/^\/[\w-]+\/?$/.test(p)))return url.origin+p;
 }catch{}
}
// SHA-256 of the reviewer key. Set LEONIDA_REVIEW_HASH in the Vercel environment.
// Without it every review request is refused; the rest of the app is unaffected.
const verifier=process.env.LEONIDA_REVIEW_HASH||'';
const pinOK=id=>typeof id==='string'&&id.length>=3&&id.length<=180&&!/[\x00-\x1f<>]|weapons|gun-stores|:w$/i.test(id);
function sourceLink(s){
 if(typeof s!=='string'||s.length>480)return;
 try{
  const x=new URL(s);
  if(x.protocol==='https:'&&x.hostname.includes('.')&&!x.username&&!x.password&&!x.port)return x.href;
 }catch{}
}
async function readBlob(path){
 try{
  const r=await get(path,{access:'private',useCache:false});
  if(r&&r.statusCode!==404)return {body:await new Response(r.stream).json(),version:r.blob.etag};
 }catch(e){if(e.name!=='BlobNotFoundError')throw e}
}
async function moderation(b,reply){
 const {op}=b;
 if(op!=='updates'&&(typeof b.reviewer!=='string'||b.reviewer.length!==43||!/^[a-f0-9]{64}$/.test(verifier)||!timingSafeEqual(Buffer.from(hash(b.reviewer)),Buffer.from(verifier))))return reply(403);
 const file=env+'/moderation/'+hash('atlas-history-v1')+'.json',state=await readBlob(file);
 const version=state?.version||'',{history,handled}=state?.body||{history:[],handled:{}};
 if(op==='updates')return reply(200,{history});
 const dirs={reports:'reports',suggestions:'suggestions'},queue=Object.hasOwn(dirs,b.queue)?dirs[b.queue]:'reports';
 const prefix=env+'/'+queue+'/';
 async function readItem(key){
  const o=(await readBlob(prefix+key+'.json'))?.body;
  return o&&{key,id:o.id,kind:o.kind||'Video',received:o.received,detail:o.detail||'',url:canonical(o.url)||''};
 }
 if(op==='review'){
  if(b.cursor!=null&&(typeof b.cursor!=='string'||b.cursor.length>2000))return reply(400);
  let cursor=b.cursor||undefined,items=[];
  for(let i=0;i<5;i++){
   const page=await list({prefix,limit:12,cursor});
   const keys=page.blobs.map(o=>o.pathname.slice(prefix.length,-5)).filter(k=>/^[0-9a-f]{64}$/.test(k)&&!handled[k]);
   items=(await Promise.all(keys.map(readItem))).filter(Boolean);
   cursor=page.hasMore?page.cursor:null;if(items.length||!cursor)break;
  }
  return reply(200,{items,cursor,version,queue});
 }
 if(b.version!==version)return reply(409);
 let pin,submission;
 if(op==='revert'){
  const prev=history.findLast(v=>v.id===b.id);
  if(!prev||prev.kind==='Restore'||prev.revision!==b.revision)return reply(409);
  pin=prev.id;
  history.push({revision:history.length+1,id:pin,kind:'Restore',summary:'Restored the original map entry.',at:new Date().toISOString()});
 }else{
  if(!/^[a-f0-9]{64}$/.test(b.key||'')||typeof b.key!=='string'||!['approve','dismiss'].includes(b.action))return reply(400);
  if(handled[b.key])return reply(409);
  submission=await readItem(b.key);
  if(!submission)return reply(404);
  pin=submission.id;
  if(b.action==='approve'){
   const source=sourceLink(b.source),summary=typeof b.summary==='string'?b.summary.trim():'';
   if(!pinOK(pin)||!source||!b.checked||b.checked!==true||summary.length<8||summary.length>300||/[\x00-\x1f<>]|https?:|www[.]|\S+@\S+[.]\S+/i.test(summary))return reply(400);
   const entry={revision:history.length+1,id:pin,kind:submission.kind,summary,source,at:new Date().toISOString()};
   if(submission.kind==='Video'&&(!canonical(source)||source!==submission.url))return reply(400);
   if(submission.kind==='Location'){
    if(![b.x,b.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=16384))return reply(400);
    entry.x=b.x;entry.y=b.y;
   }
   if(submission.kind==='Duplicate'){
    if(!pinOK(b.duplicateOf)||pin===b.duplicateOf)return reply(400);
    const aliases=new Map();
    for(const h of history)if(h.kind==='Restore')aliases.delete(h.id);else if(h.duplicateOf)aliases.set(h.id,h.duplicateOf);
    if(aliases.has(b.duplicateOf)||Array.from(aliases.values()).includes(pin))return reply(409);
    entry.duplicateOf=b.duplicateOf;
   }
   history.push(entry);
  }
  handled[b.key]={action:b.action,at:new Date().toISOString()};
 }
 const r=await put(file,JSON.stringify({history,handled}),{access:'private',addRandomSuffix:false,allowOverwrite:!!version,contentType:'application/json',...(version?{ifMatch:version}:{})});
 return reply(200,{version:r.etag,history});
}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('X-Content-Type-Options','nosniff');
 const reply=(status,p={})=>res.status(status).json(p);
 if(req.method!=='POST'||!/^application\/json\b/i.test(req.headers['content-type']||''))return reply(405);
 if(req.headers['sec-fetch-site']&&!['same-origin','none'].includes(req.headers['sec-fetch-site']))return reply(403);
 if(req.headers.origin&&req.headers.origin!=='https://'+req.headers.host)return reply(403);
 if(!process.env.BLOB_READ_WRITE_TOKEN)return reply(503);
 const b=req.body;
 if(!b||typeof b!=='object'||Array.isArray(b)||JSON.stringify(b).length>1100000)return reply(400);
 const {op,auth,version,payload}=b;
 const feedback=['report','suggest'].includes(op);
 const review=['review','decide','revert'].includes(op);
 if(limited(req,review?'moderation':op==='updates'?'history':feedback?'ideas':'sync',review?35:feedback?5:op==='updates'?150:50))return reply(429);
 try{
  if(review||op==='updates')return await moderation(b,reply);
  if(op==='report'){
   const kinds=['Location','Availability','Duplicate','Chapter','Guide','Other'];
   if(!pinOK(b.id)||!kinds.includes(b.kind)||typeof b.detail!=='string')return reply(400);
   const detail=b.detail.trim();
   if(detail.length<8||detail.length>500||/[\x00-\x08\x0b-\x1f]|https?:|www[.]|\S+@\S+[.]\S+/i.test(detail))return reply(400);
   const report={id:b.id,kind:b.kind,detail,received:new Date().toISOString()};
   const path=env+'/reports/'+hash(JSON.stringify([b.id,b.kind,detail]))+'.json';
   await put(path,JSON.stringify(report),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:false});
   return reply(201,{queued:true});
  }
  if(op==='suggest'){
   const url=canonical(b.url);
   if(!url||!pinOK(b.id))return reply(400);
   const who=hash(b.id+'|'+url),path=env+'/suggestions/'+who+'.json';
   const pin='https://leonida-explorer-indol.vercel.app/?place='+encodeURIComponent(b.id);
   await put(path,JSON.stringify({id:b.id,pin,url,received:new Date().toISOString()},null,2),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:false});
   return reply(201,{queued:true});
  }
  if(!['load','save','remove'].includes(op)||typeof auth!=='string'||!/^[0-9a-f]{64}$/.test(auth))return reply(400);
  const path=env+'/vaults/'+hash('lxe3'+auth)+'.json';
  if(op==='load'){
   const r=await get(path,{access:'private',useCache:false});
   if(!r||r.statusCode===404)return reply(404);
   const t=await new Response(r.stream).json();
   return reply(200,{payload:t.payload,version:r.blob.etag});
  }
  if(version!=null&&(typeof version!=='string'||version.length>140||!/^[a-zA-Z0-9_:".-]+$/.test(version)))return reply(400);
  if(op==='remove'){
   if(!version)return reply(400);
   await del(path,{ifMatch:version});return reply(200,{removed:true});
  }
  if(typeof payload!=='string'||payload.length<48||payload.length>1050000||!/^[A-Za-z0-9+/]+={0,2}$/.test(payload))return reply(400);
  const r=await put(path,JSON.stringify({payload}),{access:'private',addRandomSuffix:false,allowOverwrite:!!version,contentType:'application/json',...(version?{ifMatch:version}:{})});
  return reply(200,{version:r.etag});
 }catch(e){
  if(e.name==='BlobPreconditionFailedError'||/already exists|precondition/i.test(e.message||''))return feedback?reply(200,{queued:true}):reply(409);
  if(e.name==='BlobNotFoundError')return reply(404);
  console.warn('Atlas storage',op==='suggest'?'suggestion':'sync',e.name);return reply(503);
 }
};
