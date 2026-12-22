// Copies the app, its assets and the map libraries into dist/. No bundler.
const fs=require('node:fs');
fs.rmSync('dist',{recursive:true,force:true});
fs.mkdirSync('dist/vendor',{recursive:true});
for(const dir of ['src','assets'])fs.cpSync(dir,'dist',{recursive:true});
for(const [pkg,source,name] of [['three','build/three.min.js','three.min.js'],['maplibre-gl','dist/maplibre-gl.js','maplibre-gl.js'],['maplibre-gl','dist/maplibre-gl.css','maplibre-gl.css'],['leaflet','dist/leaflet.js','leaflet.js'],['leaflet','dist/leaflet.css','leaflet.css']]){
 const dir='node_modules/'+pkg+'/';
 fs.copyFileSync(dir+source,'dist/vendor/'+name);
 for(const file of fs.readdirSync(dir).filter(f=>/^licen[cs]e/i.test(f)))fs.copyFileSync(dir+file,'dist/vendor/'+pkg+'-'+file+'.txt');
}
fs.cpSync('node_modules/leaflet/dist/images','dist/vendor/images',{recursive:true});
// Every file the service worker caches must exist, or offline mode never installs.
const app=JSON.parse(/const APP=(\[.*?\]);/s.exec(fs.readFileSync('dist/sw.js','utf8'))[1]);
const missing=app.map(p=>p.split('?')[0]).filter(p=>p!=='/'&&!fs.existsSync('dist'+p));
if(missing.length)throw Error('Missing from build: '+missing.join(', '));
console.log('Built dist/ with '+app.length+' offline files checked');
