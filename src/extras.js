/* Leonida Explorer add-on: in-game photos in pin cards + 3D landmark view.
   Photos: GTADB (map.gtadb.org, CC BY 4.0, served from its public GitHub repo) and Open GTA 6 Map (CC BY 4.0).
   3D buildings: gtamaplib-vc by Robert Luxemburg (public domain); heights measured by the GTA VI mapping community.
   Game imagery belongs to Rockstar Games. */
(function(){
'use strict';
const RAW='https://raw.githubusercontent.com/rolux/gtadb.org/main';
const GT_PHOTO=id=>`${RAW}/map/photos/6/${id},ig.jpg`;
const BLD=[["L264","Bluegrass Antenna Mast",-2550.4,-2332.9,418.3,10.6,"b","L264"],["L184","Aida Towers",-448.8,870.8,190.9,49.6,"b","L184"],["L211","Charles J. Trowell Center",-895.6,62.0,176.7,60.6,"b","L211"],["L222","Piker Financial Center",-493.3,-467.8,271.4,78.8,"b","L222"],["L187","Sahara Arena",-304.1,455.9,43.2,148.8,"b","L187"],["L10","La Vilette",1881.0,1947.3,116.5,60.4,"b","L10"],["L1","Vice Regal Hotel",1411.9,2812.0,103.1,76.4,"b","L1"],["L2","Aichi Condominiums",1494.4,2635.7,146.8,70.6,"b","L2"],["L4","Crimson Palms Condominiums",1623.4,2515.7,204.7,89.4,"b","L4"],["L122","Annabelle Tower",1748.3,-199.8,149.0,84.6,"b","L122"],["L221","Heath Tower",-804.9,-431.0,159.2,53.6,"b","L221"],["L182","Gemini Tower",-308.1,895.0,174.5,197.8,"b","L182"],["L225","PJ Putlin Baron",-648.3,-453.6,185.3,102.6,"b","L225"],["L116","The Floridian",1266.1,407.2,96.5,25.0,"b","L116"],["L472","Waste Transfer Services",-2378.6,2538.3,87.1,8.8,"b","L472"],["L198","Reworld Miami-Dade",-1772.2,722.5,98.1,25.0,"b","L198"],["L399","Sugar Mill",-2990.2,3396.7,90.3,18.2,"b","L399"],["L20","Loews Miami Beach",1957.4,1136.6,86.8,25.0,"b","L20"],["L86","The Gates Hotel South Beach",1788.3,1571.4,48.2,25.0,"b","L86"],["L102","Sunset Harbour South Condo",1439.1,1662.3,87.4,25.0,"b","L102"],["L230","Latitude on the River",-957.2,-791.2,91.8,25.0,"b","L230"],["L181","The Shore Club",-408.4,1070.8,156.9,94.4,"b","L181"],["L179","Archipelago Apartments (N)",-450.7,1136.3,201.4,103.0,"b","L179"],["L280","Water Tower",-5032.5,1640.8,57.9,18.6,"b","L280"],["L84","Bank of America Financial Center",1706.7,1360.8,73.4,25.0,"b","L84"],["L9","The Zaffre",1850.9,2055.8,146.5,51.4,"b","L9"],["L8","The Azure",1803.0,2124.3,146.5,51.6,"b","L8"],["L24","1500 Ocean Dr",2056.0,976.3,61.8,25.0,"b","L24"],["L61","High Life Hotel",1977.8,-311.2,140.4,71.2,"b","L61"],["L16","W South Beach",1958.1,1590.8,48.8,25.0,"b","L16"],["L22","Royal Palm South Beach",2053.0,1042.9,66.6,25.0,"b","L22"],["L345","VCIA Control Tower",-2382.4,-771.7,55.3,19.6,"b","L345"],["L442","Peacock Bay Luxury Condominiums",-1345.1,-2100.9,95.0,184.8,"b","L442"],["L151","Venetian Isle Condominium",23.6,1201.0,46.9,25.0,"b","L151"],["L150","1000 Venetian Way",305.6,1125.2,54.2,25.0,"b","L150"],["L532","Easy Hill",-5691.9,3966.9,82.0,164.0,"p","L532"],["L269","99353 Overseas Hwy",-3363.0,-6769.5,75.3,5.0,"b","L269"],["L330","Badger R&D Tower",-2647.7,-6031.1,53.9,10.8,"b","L330"],["L473","22 Biscayne Bay",-379.8,1375.9,72.6,25.0,"b","L473"],["L262","Hamlet Water Tower",-2981.8,-3081.4,61.2,18.6,"b","L262"],["L884","Water Tower",-2682.5,1420.0,54.8,18.6,"b","L884"],["L168","112 NE 41st St",32.1,2224.0,53.3,25.0,"b","L168"],["L1059","MIA North Terminal Tower",-2389.5,-536.3,60.0,25.0,"b","L1059"],["L400","Silo",-2693.6,3882.5,46.0,14.4,"b","L400"],["L104","1111 Lincoln Rd",1480.5,1337.2,56.1,25.0,"b",""],["L111","Capri South Beach",1310,1140,57.5,25.0,"b","L111"],["L26","The Tides South Beach",1991.1,880.9,53.2,25.0,"b","L26"],["L302","Port Gellhorn Smokestack",-6351.3,3405.7,52.6,5.0,"b","L302"],["L70","City Hall",1684.5,605.1,49.8,24.0,"b","L70"],["L383","Pegassi Residences West Tower",-124.8,-898.5,183.9,88.2,"b","L383"],["L131","Pegassi Residences East Tower",28.2,-994.9,201.7,223.2,"b","L131"],["L462","(W)",-336.5,-542.6,188.5,235.4,"b","L462"],["L205","Arcadia Towers (N)",-602.9,112.6,175.9,120.8,"b","L205"],["L189","Nauticus Condominiums",-500.3,408.1,175.4,85.2,"b","L189"],["L242","Eternity Apartments",-1205.9,-1432.4,176.5,90.6,"b","L242"],["L118","Luxx Artemis Heights",1473.1,95.0,139.1,83.6,"b","L118"],["L224","ShoreFront",-405.1,-496.9,153.8,77.8,"b","L224"],["L523","Leonida Point",-469.1,-238.0,144.3,65.8,"b","L523"],["L191","Derwent Towers",-513.6,486.4,134.6,66.2,"b","L191"],["L569","The Clarissa Hotel",-275.2,-490.6,137.7,56.4,"b","L569"],["L119","Luxx Apollo Heights",1463.4,-28.7,146.1,68.2,"b","L119"],["L206","Loft Downtown II",-537.6,28.2,122.6,80.8,"b","L206"],["L385","Carbonell Brickell",-244.3,-800.6,125.2,25.0,"b",""],["L474","The Crimson",-494.3,1253.5,122.9,5.0,"b","L474"],["L231","Nine at Mary Brickell Village",-1020.8,-1016.5,118.2,25.0,"b","L231"],["L176","New Wave Condominiums",-339.0,1430.3,114.5,25.0,"b","L176"],["L114","The Waverly South Beach",1245.0,551.9,110.9,25.0,"b","L114"],["L593","Pelican Harbor Radio Tower",1084.0,1848.3,113.4,5.0,"b",""],["L124","Palazzo del Sol",1993.6,-1118.6,51.5,25.0,"b",""],["L3","Sherry Frontenac Oceanfront Hotel",1541.9,2562.9,49.3,25.0,"b","L3"],["L21","St. Moritz Hotel",1983.5,1091.5,49.4,25.0,"b","L21"],["L177","Uptown Lofts",-380.7,1328.9,46.2,25.0,"b","L177"],["L436","Knight Concert Hall",-381.8,717.3,46.2,50.0,"b","L436"],["L103","New World Center",1612.0,1453.5,45.2,25.0,"b","L103"],["L251","Office in the Grove",-1180.3,-2108.0,40.7,25.0,"b","L251"],["L210","Val de Mar on the River",-1106.8,-319.0,135.5,74.8,"b","L210"],["L256","Turkey Point Nuclear Power Station (N)",-1590.2,-3511.3,57.7,50.0,"b","L256"],["L879","Turkey Point Nuclear Power Station (S)",-1590.2,-3574.2,57.5,50.0,"b","L879"],["L880","Turkey Point Nuclear Power Station (1)",-1513.9,-3729.7,82.0,5.0,"b","L880"],["L881","Turkey Point Nuclear Power Station (2)",-1514.3,-3770.0,81.8,5.0,"b","L881"],["L882","Turkey Point Nuclear Power Station (3)",-1514.1,-3811.6,81.5,5.0,"b","L882"],["L433","Central District Wastewater Treatment Plant",803.6,-1279.1,37.2,25.0,"b","L433"],["L475","419 NE 4th Ave",-476.6,1227.3,34.1,25.0,"b",""],["L32","Hotel Victor",1961.0,740.0,33.6,25.0,"b","L32"],["L73","Miami Beach Parking Garage",1830.6,731.5,34.1,50.0,"b","L73"],["L169","City View Parking Garage",-213.6,2072.6,33.2,50.0,"b","L169"],["L71","Jenny Hostel",1893,580,31.0,25.0,"b","L71"],["L303","Springfield Community Church",-6293.3,4061.4,30.2,25.0,"b","L303"],["L382","Star Island Water Tower",761.8,480.7,26.7,8.4,"b","L382"],["L888","Radio Tower (Ambrosia)",-2056.7,3296.7,64.5,5.0,"b","L888"],["L112","Flamingo South Beach",1343.7,920.6,76.4,25.0,"b","L112"],["L420","Cruise Terminal D",596.8,-425.2,34.8,25.0,"b",""],["L40","Hotel Breakwater",1935.0,564.9,25.8,25.0,"b","L40"],["L528","Mount Waffles",-5246.2,5576.0,182.7,365.4,"p","L528"],["L529","Mount Mountain",-4476.2,5312.8,240.5,480.9,"p","L529"],["D32king","Kingpin Bowling",-6388,3216,16.4,54,"b","D32king"],["D32pearl","Pearl House Hair Salon",-6334,3282,7.4,25,"b","D32pearl"],["D32blanc","Blanc & Giroux",-287,2221,13.4,32,"b","D32blanc"],["L113","Blanco Memorial",792.0,930.0,26.6,1.6,"b","L113"],["L438","Dock Ring",21.2,130.5,69.3,61.8,"b","L438"],["L188","Flora Hotel",-494.7,548.4,180.2,75.4,"b","L188"],["L3031","CEMEX Brooksville South Cement Plant",-1871.6,819.3,32.3,59.0,"b","L3031"],["L885","Water Tower",-2248.9,503.5,70.9,16.2,"b","L885"],["L1829","Kowaachobee Hotel & Casino",-4087.0,707.2,37.1,89.6,"b","L1829"],["L1548","Emerald Bridge",-6030.4,461.5,21.4,334.2,"b","L1548"],["L196","Fleeca Field",-1573.1,1042.8,69.7,239.4,"b","L196"],["L487","7900 NE 2nd Ave",-1090.5,1473.6,37.2,63.6,"b","L487"],["L5110","Watch Tower",-5936.1,1445.5,20.8,8.6,"b",""],["L164","Water Tower",-1034.2,2773.3,54.8,19.6,"b",""],["L5291","Sky Ride",-4184.6,2629.9,34.1,10.6,"b",""],["L1977","Coral Wharf Hotel & Marina",350.6,3473.8,72.0,46.0,"b","L1977"],["L6227","Monument of Leonida",-5925.7,3590.4,11.5,3.4,"b","L6227"],["L285","Rank & Hank Big Wheel",-6528.6,3232.7,27.8,20.0,"b","L285"],["L806","La Cascara Motel",-6871.7,3954.4,20.3,119.2,"b","L806"],["L803","Water Tower",-6662.0,3628.3,30.5,9.2,"b","L803"],["L3789","Wild Hog Point Radar Base",-7517.2,3238.6,32.0,55.0,"b","L3789"],["L657","Water Tower",-2990.0,4246.5,69.7,12.2,"b","L657"],["L317","Bocamar Bridge",-6760.9,4608.0,40.2,595.6,"b","L317"],["L314","Water Tower",-6337.3,4537.6,35.3,17.6,"b","L314"],["L833","Hoffman Observatory",-4425.6,5358.1,11.1,9.6,"b","L833"],["L3754","The Monument of Leonidan Supremacy",-5871.3,5542.6,35.8,6.0,"b","L3754"],["L3422","St. Lucia Lighthouse",664.2,6332.5,52.7,7.2,"b","L3422"],["L4792","Rushwood Logging",-727.9,6562.0,79.1,24.2,"b","L4792"],["L3819","Kalaga Watch Tower",-3054.3,7102.8,23.2,10.6,"b",""],["L3821","Switchback Watch Tower",-2556.0,6288.6,20.9,7.6,"b",""],["L996","Stone Hills Sawmill",-4058.6,6914.2,41.0,3.8,"b","L996"],["L3820","Stone Hills Watch Tower",-4251.3,6545.0,23.7,10.8,"b",""],["L3802","Unnamed landmark",-2703.7,7445.4,6.6,8.4,"b","L3802"],["L822","Dock Coal Co.",-3471.7,7626.8,51.5,24.6,"b","L822"],["L3579","Moreau Watch Tower",-3791.4,7783.2,21.5,8.0,"b",""],["L2942","Lighthouse",-3988.8,8616.9,16.1,4.0,"b","L2942"],["L705","Dimension on Ocean Beach",1963.5,-190.8,124.9,61.0,"b","L705"],["L121","Condatis",1610.8,-178.8,86.6,85.0,"b","L121"],["L227","Tequesta on the Water",-721.6,-746.3,139.5,49.6,"b","L227"],["L524","New Quay Plaza",-472.4,-147.8,94.0,60.0,"b","L524"],["L208","Megamundo",-472.0,-293.8,113.2,45.0,"b","L208"],["L1539","Moon",-847.4,-543.7,134.9,79.4,"b","L1539"],["L461","Neo Paloma Apartments",-883.5,-818.4,110.4,94.4,"b","L461"],["L228","Aurum Condominiums",-650.5,-802.0,134.4,144.0,"b","L228"],["L229","Vice Tower",-747.8,-978.9,163.9,82.2,"b","L229"],["L458","Tequesta Tides Hotel & Spa",-465.7,-833.9,186.7,166.6,"b","L458"],["L223","Rico Huxley Hotels",-565.8,-565.7,192.2,95.8,"b","L223"],["L209","Vice-Dale County Courthouse",-733.1,-3.9,115.7,34.4,"b","L209"],["L226","bam1 Condominiums",-673.0,-582.7,152.0,99.0,"b","L226"],["L526","Fenestra Plaza",-624.7,-928.5,144.6,63.0,"b","L526"],["L1735","Water Tower",-6350.7,-24.6,46.7,15.2,"b","L1735"],["L509","Aqua Stadium",591.2,-1834.0,20.3,107.2,"b","L509"],["L241","International Online Unlimited",-1003.9,-1382.7,173.5,80.6,"b","L241"],["L127","Courtland Park Tennis Complex",-318.9,-1861.0,23.1,164.4,"b","L127"],["L232","Sahara",-801.0,-1125.8,164.0,73.0,"b","L232"],["L236","One Stracathro Tower",-837.3,-1294.1,277.2,71.0,"b","L236"],["L240","Grand Majestic Aparthotel",-1056.0,-1301.3,149.9,107.2,"b","L240"],["L609","Pelican Valley Observation Tower",-3748.7,-2709.2,45.6,24.4,"b","L609"],["L430","Bobcat Key Experimental Home",-6544.8,-2396.3,8.3,18.2,"b","L430"],["L544","Watson Bay Water Tower",-4915.1,-3239.8,46.7,15.2,"b","L544"],["L1559","Lighthouse",-6054.3,-4907.7,42.9,8.4,"b","L1559"],["L4000","Abandoned Radome Station",-8083.2,-6803.4,28.0,14.6,"b",""],["L270","Lighthouse",-2270.7,-8323.0,42.9,8.4,"b","L270"],["L733","Goliath",-3740.5,-967.4,49.0,66.2,"b","L733"],["L402","Tucker's Tower",-3913.9,2967.2,47.9,20.0,"b","L402"],["L1067","Belpoint Lighthouse",-7976.9,-500.1,34.9,8.4,"b",""],["L830","Weather Radar",-6711.2,-6291.2,35.1,14.8,"b","L830"],["L828","Radar Tower",-6629.1,-6612.2,34.3,18.0,"b","L828"],["L827","Mile Air Zero Control Tower",-6966.0,-6573.8,46.3,14.2,"b","L827"],["L914","Prison Tower (1)",-2920.7,-2738.5,21.2,12.0,"b","L914"],["L915","Prison Tower (2)",-2760.5,-2762.6,21.3,12.2,"b","L915"],["L916","Prison Tower (3)",-2624.5,-2845.5,21.4,12.0,"b","L916"],["L917","Prison Tower (4)",-2667.6,-2916.8,21.4,12.2,"b","L917"],["L918","Prison Tower (5)",-2917.8,-2939.9,21.4,12.2,"b","L918"],["L919","Prison Tower (6)",-3018.3,-2832.4,21.3,12.0,"b","L919"],["L3814","Imperial Spanish Ruins",-4592.0,6199.4,17.4,11.2,"b","L3814"],["L1778","Unnamed landmark",-4302.4,2243.2,21.3,13.8,"b","L1778"],["L3330","Unnamed landmark",-4254.8,4327.8,17.2,6.2,"b","L3330"]];
const phone=()=>innerWidth<=640;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};

/* ---------- styles ---------- */
const css=`
.shots{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -4px 12px;padding:0 4px 4px}
.shot{flex:0 0 auto;width:min(270px,78%);scroll-snap-align:start;border:0;padding:0;background:#0b1520;border-radius:11px;overflow:hidden;text-align:left;color:var(--text);white-space:normal}
.shot img{display:block;width:100%;height:150px;object-fit:cover;background:#0b1520}
.shot span{display:block;font-size:11px;color:var(--muted);padding:6px 9px 7px;line-height:1.35}
.shot b{color:var(--text);font-weight:700}
.shots-note{font-size:11px;color:var(--muted);margin:-6px 0 12px}
#lx-lightbox{position:fixed;inset:0;z-index:3000;background:#030811ee;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;gap:10px}
#lx-lightbox img{max-width:100%;max-height:80vh;border-radius:10px;box-shadow:0 20px 60px #000}
#lx-lightbox p{color:#cfdbe4;font-size:12.5px;text-align:center;max-width:640px;margin:0;line-height:1.5}
#lx-lightbox button{position:absolute;top:14px;right:14px}
#lx3d{position:absolute;inset:0;z-index:550;background:#0b1723}
#lx3d .chip3d{position:absolute;z-index:5;top:14px;left:50%;transform:translateX(-50%);background:#101c29ec;border:1px solid #334859;border-radius:9px;padding:9px 12px;font-size:11px;color:var(--muted);max-width:min(330px,60%);box-shadow:var(--shadow);line-height:1.45;pointer-events:none}
#lx3d .chip3d strong{display:block;color:var(--text);font-size:14px;margin-bottom:2px}
#lx3d .maplibregl-ctrl-group{background:#182938;border:1px solid #3d5365}
#lx3d .maplibregl-ctrl-group button{border-color:#3d5365}
#lx3d .maplibregl-ctrl-group button span{filter:invert(1)}
#lx3d .maplibregl-ctrl-attrib{background:#14202be8;color:#a6b6c3;font-size:9px}
#lx3d .maplibregl-ctrl-attrib a{color:#b7d2ef}
#btn-3d.on{color:#08241e;background:var(--accent);border-color:var(--accent)}
#map.lx-hide .leaflet-control-container{display:none}
#lx3d .legend3d{position:absolute;z-index:6;top:14px;left:14px;background:#101c29f0;border:1px solid #334859;border-radius:10px;padding:6px;box-shadow:var(--shadow);width:212px;font-size:11.5px;max-height:calc(100% - 120px);overflow:auto}
#lx3d .lg-toggle{width:100%;text-align:left;font-weight:700;font-size:12px;padding:5px 8px}
#lx3d .lg-list{display:grid;gap:1px;margin-top:4px}
#lx3d .lg-item{display:flex;align-items:center;gap:8px;padding:3px 7px;min-height:0;border-radius:6px;text-align:left;font-size:11.5px;font-weight:500;background:transparent;border:1px solid transparent}
#lx3d .lg-item:hover{border-color:#3d5365}
#lx3d .lg-item i,.kindpill i{width:11px;height:11px;border-radius:3px;flex:0 0 auto;display:inline-block}
#lx3d .lg-item span{flex:1}
#lx3d .lg-item em{font-style:normal;color:var(--muted);font-size:11px}
#lx3d .lg-item.off{opacity:.38}
#lx3d .lg-note{color:var(--muted);font-size:10.5px;line-height:1.4;margin:6px 4px 2px}
#lx3d .legend3d.closed .lg-list,#lx3d .legend3d.closed .lg-note{display:none}
.kindpill{display:inline-flex;align-items:center;gap:6px}
.lg-inside{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:4px 0 6px}
.lg-pins{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.lg-pins button{font-size:12px;padding:6px 9px}
.bigshot{display:block;width:100%;border-radius:11px;margin:0 0 12px;cursor:zoom-in;background:#0b1520}
@media(max-width:640px){#lx3d .chip3d{top:104px;left:10px;transform:none;max-width:70%}#lx3d .legend3d{top:54px;left:10px;max-width:72%;max-height:calc(100% - 190px);overflow:auto}}
`;
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));

/* ---------- 1. pin fixes that must run before the feed arrives ---------- */
try{const eg=FIELD.find(e=>e.id==='eggtower');if(eg){eg.xy=[-2550,-2335];delete eg.ap;}}catch(e){}

/* ---------- 2. in-game photos ---------- */
let photosReady=null,GT=new Map(),GTLIST=[],OGM=[];
function loadPhotos(){
  if(photosReady)return photosReady;
  photosReady=Promise.allSettled([
    fetch(RAW+'/map/data/6/landmarks.json').then(r=>r.json()).then(d=>{
      for(const [id,v] of Object.entries(d)){const full=String(v[0]||'');const has=Array.isArray(v[2])&&v[2].length===2;const xy=v[1]||[];
        const nm=full.split(',')[0].trim();const rec={id,full,name:nm&&nm!=='?'?nm:'Unnamed spot',area:full.split(',').slice(1).join(',').trim(),real:v[3]||'',x:+xy[0],y:+xy[1],ig:has};GT.set(id,rec);if(has&&Number.isFinite(rec.x))GTLIST.push(rec);}
    }),
    fetch(OPEN+'/data/locations.json').then(r=>r.json()).then(d=>{
      const rows=Array.isArray(d)?d:(d.items||[]);
      for(const r of rows)if(r.screenshot&&Number.isFinite(+r.x))OGM.push({name:String(r.name||''),n:normalize(r.name),x:+r.x*32-16384,y:16384-(+r.y)*32,url:OPEN+'/'+r.screenshot,desc:String(r.description||'')});
    })
  ]);
  return photosReady;
}
function photosFor(p){
  const out=[],seen=new Set(),add=o=>{if(!seen.has(o.url)&&out.length<4){seen.add(o.url);out.push(o);}};
  const d=(a)=>Math.round(Math.hypot(a.x-p.x,a.y-p.y));
  const m=/^gtadb:(L\d+)$/.exec(p.id);
  if(m){const g=GT.get(m[1]);if(g&&g.ig)add({url:GT_PHOTO(g.id),label:'In-game view of '+g.name,src:'GTADB',exact:true});}
  const pn=normalize(p.name);
  if(pn.length>3){for(const o of OGM){const dd=d(o);if((o.n===pn&&dd<400)||(o.n.length>5&&(pn.includes(o.n)||o.n.includes(pn))&&dd<250))add({url:o.url,label:'In-game view of '+o.name,src:'Open GTA 6 Map',exact:true});}}
  const near=[...GTLIST.map(g=>({g,dd:d(g)})).filter(o=>o.dd<=140),...OGM.map(o=>({o,dd:d(o)})).filter(o=>o.dd<=90)].sort((a,b)=>a.dd-b.dd);
  for(const n of near){if(n.g)add({url:GT_PHOTO(n.g.id),label:'Nearby: '+n.g.name+' · '+n.dd+' m',src:'GTADB'});else add({url:n.o.url,label:'Nearby: '+n.o.name+' · '+n.dd+' m',src:'Open GTA 6 Map'});}
  return out;
}
function credit(src){return src==='GTA6Help'?'Photo via GTA6Help. Game imagery © Rockstar Games.':src==='GTADB'?'Photo via GTADB (map.gtadb.org, CC BY 4.0). Game imagery © Rockstar Games.':'Photo via Open GTA 6 Map (CC BY 4.0). Game imagery © Rockstar Games.';}
function lightbox(url,caption){
  const box=el('div');box.id='lx-lightbox';const img=el('img');img.src=url;img.alt=caption;const p=el('p',null,caption);const b=el('button',null,'Close');b.type='button';
  const close=()=>{box.remove();removeEventListener('keydown',esc,true);};const esc=e=>{if(e.key==='Escape'){e.stopPropagation();close();}};
  b.onclick=close;box.onclick=e=>{if(e.target===box)close();};addEventListener('keydown',esc,true);box.append(b,img,p);document.body.append(box);b.focus();
}
function shotStrip(list){
  const strip=el('div','shots');
  for(const s of list){const b=el('button','shot');b.type='button';const img=el('img');img.loading=strip.children.length?'lazy':'eager';img.alt=s.label;img.src=s.url;
    img.onerror=()=>{b.remove();if(!strip.children.length)strip.remove();};
    const cap=el('span');cap.append(el('b',null,s.exact?'In-game':'Nearby'),document.createTextNode(' · '+s.label.replace(/^(In-game view of |Nearby: )/,'')));
    b.append(img,cap);b.onclick=()=>lightbox(s.url,s.label+'. '+credit(s.src));strip.append(b);}
  return strip;
}
function addPhotos(){
  const p=selected,d=$('detail');if(!p||d.classList.contains('hidden')||d.dataset.lx3d)return;
  const anchor=d.querySelector('.films.matched')||d.querySelector('.detail-area');if(!anchor)return;
  d.querySelectorAll('.shots,.shots-note').forEach(n=>n.remove());
  // The pin's own photo is one small file, so show it before the larger photo lists arrive.
  const own=p.photo?[{url:p.photo,label:'In-game view of '+p.name,src:'GTA6Help',exact:true}]:[];
  const slot=own.length?shotStrip(own):el('div','shots-note','Looking for in-game photos…');anchor.after(slot);
  loadPhotos().then(()=>{if(selected!==p)return;const more=photosFor(p);if(own.length&&!more.length)return;slot.remove();d.querySelectorAll('.shots').forEach(n=>n.remove());
    const list=(more.some(s=>s.exact)?more:[...own,...more]).slice(0,4);if(!list.length)return;const strip=shotStrip(list);anchor.after(strip);});
}
const _renderDetail=renderDetail;
renderDetail=function(){delete $('detail').dataset.lx3d;_renderDetail();addPhotos();keepPinVisible();};

/* ---------- 3. phones: keep the selected pin above the card ---------- */
function keepPinVisible(){
  if(!selected||!map||LX.on)return;
  const p=selected,run=()=>{
    const d=$('detail');if(selected!==p||d.classList.contains('hidden')||LX.on)return;
    const pt=map.latLngToContainerPoint([p.lat,p.lng]),box=d.getBoundingClientRect(),origin=$('map').getBoundingClientRect();
    const narrow=matchMedia('(max-width:720px)').matches,left=box.left-origin.left,top=box.top-origin.top;
    const x=narrow?pt.x:Math.min(pt.x,left-34),y=narrow?Math.min(pt.y,top-20):pt.y;
    if(x!==pt.x||y!==pt.y||pt.y<112){
      const target=narrow?[pt.x,Math.max(96,(top+88)/2)]:[Math.min(pt.x,left*.55),Math.max(140,pt.y)];
      map.panBy([pt.x-target[0],pt.y-target[1]],{animate:false})
    }
  };
  clearTimeout(keepPinVisible.timer);
  keepPinVisible.timer=setTimeout(()=>{if(map._animatingZoom||map._panAnim?._inProgress)map.once('moveend',run);else run()},290)
}
if(map)map.on('resize',keepPinVisible);

/* ---------- 4. 3D view ---------- */
const LX={on:false,ml:null,layer:null,ready:null,pinsTimer:0};
const X0=64,Y0=63,SC=1/(128*32768);
const gameToMerc=(x,y)=>[(X0+(x+16384)/32768)/128,(Y0+(16384-y)/32768)/128];
const mercToLL=(mx,my)=>[mx*360-180,Math.atan(Math.sinh(Math.PI*(1-2*my)))*180/Math.PI];
const gameToLL=(x,y)=>{const m=gameToMerc(x,y);return mercToLL(m[0],m[1]);};
function llToGame(lng,lat){const mx=(lng+180)/360,my=(1-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))/Math.PI)/2;return [(mx*128-X0)*32768-16384,16384-(my*128-Y0)*32768];}
const EMPTY_PNG='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const emptyTile=()=>Uint8Array.from(atob(EMPTY_PNG),c=>c.charCodeAt(0)).buffer;
function loadJs(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(Error('load '+src));document.head.append(s);});}
function libs(){
  if(LX.ready)return LX.ready;
  const l=document.createElement('link');l.rel='stylesheet';l.href='/vendor/maplibre-gl.css';document.head.append(l);
  LX.ready=Promise.all([loadJs('/vendor/maplibre-gl.js'),loadJs('/vendor/three.min.js')]).then(()=>{
    maplibregl.addProtocol('lxt',async(params)=>{
      const m=/^lxt:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/.exec(params.url);if(!m)return{data:emptyTile()};
      if(m[1]==='coastal')return{data:(await City.coast())?.slice(0)||emptyTile()};
      const z=+m[2]-9,n=4*2**z,x=+m[3]-X0*n,y=+m[4]-Y0*n;
      if(z<0||z>5||x<0||y<0||x>=n||y>=n)return{data:m[1]==='coast'?await City.sea():emptyTile()};
      try{const bytes=await LXSource.tile(m[1]==='coast'?'day':m[1],z,x,y);if(!bytes)return{data:m[1]==='coast'?await City.sea():emptyTile()};return{data:m[1]==='coast'?await City.surface(bytes,x,y):bytes};}catch(e){return{data:m[1]==='coast'?(await City.nightFallback(z,x,y).catch(()=>null))||emptyTile():emptyTile()};}
    });
  });
  return LX.ready;
}
function pinsGeo(){
  const list=hasDataset?activePoints().slice():[];
  if(selected&&chapterAllowed(selected)&&!list.includes(selected))list.push(selected);
  return{type:'FeatureCollection',features:list.map(p=>({type:'Feature',properties:{id:p.id,c:pinColor(p),ex:p.ex?1:0,f:found.has(p.id)?1:0},geometry:{type:'Point',coordinates:gameToLL(p.x,p.y)}}))};
}
function buildingLayer(){
  return{id:'lx-buildings',type:'custom',renderingMode:'3d',
    onAdd(m,gl){
      City.init();this.map=m;this.scene=new THREE.Scene();this.camera=new THREE.Camera();
      this.scene.add(new THREE.AmbientLight(0xffffff,0.8));const sun=new THREE.DirectionalLight(0xffffff,0.85);sun.position.set(0.5,-0.6,1).normalize();this.scene.add(sun);
      const loader=new THREE.TextureLoader();loader.setCrossOrigin('anonymous');
      const roof=new THREE.MeshLambertMaterial({color:0x9aa7b0});
      for(const [bi,b] of BLD.entries()){const mdl=!City.measured(b[0])&&MD.data&&MD.data.models[b[0]];if(BK.tied.has(bi)&&!mdl)continue;
        const baked=City.model(b[0]);if(mdl||baked){const g=baked||buildModel(mdl,'#f2b8c6'),o=placeModel(g,b[2],b[3],0);this.scene.add(o);BK.meshes.set(bi,o);MD.groups.set(bi,g);MD.rad.set(bi,mdl?modelRadius(mdl):City.measured(b[0])?.near||Math.max(9,b[5]*.72));continue;}
        const [id,,x,y,h,w,shape,ph]=b;const [mx,my]=gameToMerc(x,y);const H=h*SC,W=Math.max(w,4)*SC;
        let mesh;
        if(shape==='p'){const g=new THREE.ConeGeometry(W/Math.SQRT2,H,4,1);g.rotateY(Math.PI/4);g.rotateX(Math.PI/2);mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x6f7f5a,side:THREE.DoubleSide}));}
        else{const g=new THREE.BoxGeometry(W,H,W);g.rotateX(Math.PI/2);const side=new THREE.MeshLambertMaterial({color:0xcfc8b8,side:THREE.DoubleSide});
          mesh=new THREE.Mesh(g,[side,side,roof,roof,side,side]);
          if(ph)loader.load(GT_PHOTO(ph),t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.x=-1;side.map=t;side.color.set(0xffffff);side.needsUpdate=true;m.triggerRepaint();},undefined,()=>{});}
        mesh.position.set(mx,my,H/2);this.scene.add(mesh);BK.meshes.set(bi,mesh);
      }
      City.addDistricts(this.scene);City.addRails(this.scene);if(!City.props(this.scene,points))addProps(this.scene);
      const [ox,oy]=gameToMerc(0,0);this.scene.scale.setScalar(1/SC);this.scene.position.set(-ox/SC,-oy/SC,0);this.local=new THREE.Matrix4().makeTranslation(ox,oy,0).scale(new THREE.Vector3(SC,SC,SC));
      this.renderer=new THREE.WebGLRenderer({canvas:m.getCanvas(),context:gl,antialias:true});this.renderer.autoClear=false;
    },
    render(gl,args){const mm=(args&&args.defaultProjectionData)?args.defaultProjectionData.mainMatrix:args;this.matrix=mm;City.frame(this.map);this.camera.projectionMatrix.fromArray(mm).multiply(this.local);this.renderer.resetState();this.renderer.render(this.scene,this.camera);}
  };
}
function toScreen(mm,mx,my,mz,cw,ch){const v=[mx,my,mz,1],o=[0,0,0,0];for(let r=0;r<4;r++)o[r]=mm[r]*v[0]+mm[4+r]*v[1]+mm[8+r]*v[2]+mm[12+r]*v[3];if(o[3]<=0)return null;return[(o[0]/o[3]+1)/2*cw,(1-o[1]/o[3])/2*ch];}
function segDist(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);}
function pickBuilding(pt){
  const mm=LX.layer&&LX.layer.matrix;if(!mm)return null;const c=LX.ml.getCanvas(),cw=c.clientWidth,ch=c.clientHeight;let best=null,bd=Infinity;
  for(const [bi,b] of BLD.entries()){if(BK.tied.has(bi)&&!MD.groups.has(bi))continue;const real=City.measured(b[0]);const [mx,my]=gameToMerc(b[2],b[3]);const a=toScreen(mm,mx,my,0,cw,ch),t=toScreen(mm,mx,my,b[4]*SC,cw,ch);if(!a||!t)continue;
    const e=toScreen(mm,mx+Math.max(b[5],4)*SC,my,0,cw,ch);const half=e&&real?Math.max(10,Math.hypot(e[0]-a[0],e[1]-a[1])/Math.max(b[5],4)*Math.min(real.near,b[4]*1.2)+4):e?Math.max(10,Math.hypot(e[0]-a[0],e[1]-a[1])*(MD.rad.get(bi)||b[5]/2)/Math.max(b[5],4)+4):10;
    const dd=segDist(pt,a,t);if(dd<half&&dd<bd){bd=dd;best=b;}}
  return best;
}
function realShort(r){const parts=String(r||'').split(',').map(t=>t.trim()).filter(Boolean);if(!parts.length)return'';const keep=[parts[0]];for(const t of parts.slice(1))if(!/\d/.test(t)&&t.length>2&&keep.length<2)keep.push(t);return keep.join(', ');}
function showBuilding(b){
  if(b[0].startsWith('D32')&&window.PinFilms?.pin(({D32king:'kingpin',D32pearl:'pearl',D32blanc:'blanc'})[b[0]]))return;

  const [id,rname,x,y,h,,shape,ph]=b;const g=GT.get(id);selected=null;const d=$('detail');d.replaceChildren();delete d.dataset.lxb;d.dataset.lx3d='1';
  const top=el('div','detail-top'),pills=el('div','pills');pills.append(el('span','pill fn','3D landmark'),el('span','pill',shape==='p'?'Peak':'Building'));
  const x0=el('button',null,'×');x0.type='button';x0.onclick=()=>closeDetail();top.append(pills,x0);d.append(top);
  d.append(el('h3',null,g?g.name:rname),el('div','detail-area',g&&g.area?g.area:'Leonida'));
  if(ph&&!id.startsWith('D32')){const im=el('img','bigshot');im.src=GT_PHOTO(ph);im.alt='In-game view of '+(g?g.name:rname);im.onclick=()=>lightbox(im.src,im.alt+'. '+credit('GTADB'));im.onerror=()=>im.remove();d.append(im);}
  const dl=el('dl');const row=(k,v)=>{if(v)dl.append(el('dt',null,k),el('dd',null,v));};
  const real=City.measured(id);
  if(real){row('Model','Measured shape from GTADB. Colors and window patterns matched to in-game photos');row('Height',Math.round(h)+' m, measured by GTADB');row('Position','Measured by GTADB in the released game');}
  else{row('Model',City.state.loaded?'Blender illustration, not a measured shape':'Simplified fallback model');row('Reference height','About '+Math.round(h)+' m, community estimate from footage (not independently validated)');row('Footprint','Illustrative model; outline and orientation not surveyed');}
row('Interior','No verified floor plan or entrance coordinates.');
  row('Real-life inspiration',realShort(g&&g.real?g.real:rname));
  row('Where',`Game coordinates X ${Math.round(x)}, Y ${Math.round(y)}`);d.append(dl);
  d.append(el('div','meta',real?'Building mesh, position and photo: GTADB (CC BY 4.0), map.gtadb.org. Surface colors added by Leonida Explorer. Game imagery © Rockstar Games.':'Blender model based on community estimates from gtamaplib-vc by Robert Luxemburg (public domain). Photo: GTADB (CC BY 4.0). Game imagery © Rockstar Games.'));
  const acts=el('div','details-buttons');const go=el('button','primary','Show on 2D map');go.type='button';go.onclick=()=>{exit3D();map.setView([-(16384-y)/32,(x+16384)/32],Math.max(5,map.getZoom()));closeDetail();};acts.append(go);d.append(acts);
  d.classList.remove('hidden');d.scrollTop=0;
}
/* ---------- 5. buildings traced from the map in the browser, colored by what is inside them ---------- */
const KMUL=9.553; // one game metre in MapLibre height units at Leonida's place on the globe
const KINDS=[
  ['bank','Bank','#22c55e'],['strip','Strip club','#ec4899'],['crime','Crime spot','#ef4444'],
  ['public','Police, hospital or public','#4c6ef5'],['hotel','Hotel','#38bdf8'],['bar','Bar or club','#a855f7'],
  ['food','Food','#f97316'],['shop','Shop or service','#facc15'],['cars','Gas, garage or parking','#14b8a6'],
  ['warehouse','Warehouse or big store','#b08968'],['tower','Apartments or offices','#94a3b8'],['house','House','#f1e3c8'],
  ['other','Other building','#6f7f96']];
const KIND=Object.fromEntries(KINDS.map((k,i)=>[k[0],{id:k[0],label:k[1],color:k[2],rank:i}]));
const CAT2K={banks:'bank','criminal-compounds':'crime','illegal-operations':'crime','public-services':'public','train-stations':'public','ferry-terminals':'public',
  cafes:'food','street-food':'food','fast-food':'food','convenience-stores':'shop','souvenir-swimwear':'shop','casual-street':'shop',electronics:'shop',sportswear:'shop',
  footwear:'shop','jewelry-stores':'shop','liquor-stores':'shop','gun-stores':'shop',barbers:'shop',tattoos:'shop',formal:'shop',thrift:'shop','pawn-shops':'shop',
  'payday-loans':'shop',gyms:'shop','gas-stations':'cars',garages:'cars','mod-shops':'cars','pay-n-spray':'cars','car-washes':'cars'};
const NAME_RULES=[[/cabaret|gentlemen|strip club|jack of hearts|nine1nine/i,'strip'],[/\b(bank|fleeca|lombank)\b/i,'bank'],
  [/hotel|motel|resort|hostel|\binn\b/i,'hotel'],[/gas station|parking|garage|\bgas\b|fuel|\bauto\b|car wash|tire/i,'cars'],
  [/police|sheriff|hospital|clinic|fire station|prison|jail|courthouse|metro|station|terminal|school|church|library|city hall/i,'public'],
  [/restaurant|caf[eé]|pizza|bakery|diner|grill|seafood|coffee|burger|taco|bistro|kitchen|food/i,'food'],
  [/shop|store|market|\bmart\b|pharmacy|salon|boutique|gallery|mall|outlet|wholesale|tattoo|liquor|pawn|jewel|beauty|thrift|gifts|botanica|smoke|barber/i,'shop'],
  [/warehouse|storage|factory|industrial|depot|\bplant\b|\bmill\b|freight|cargo|distribution|shipping/i,'warehouse'],
  [/apartment|\bapts?\b|condo|tower|residences|lofts|office|plaza|cent(er|re)/i,'tower'],[/\bhouse\b|\bhome\b|villa|mansion/i,'house']];
const byName=n=>{for(const [re,k] of NAME_RULES)if(re.test(n))return k;return null;};
function kindOfPin(p){
  const n=String(p.name||'');
  if(p.category==='bars-clubs'){const k=byName(n);return k==='strip'||k==='hotel'?k:'bar';}
  if(/^landmark-(named|real)$/.test(p.category))return byName(n);
  return CAT2K[p.category]||null;
}
const BK={list:[],tied:new Set(),hidden:new Set(),meshes:new Map(),done:new Set(),queue:[],busy:false,grid:null,tiles:new Map(),timer:0};
function ringArea(r){let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(a/2);}
function ringLen(r){let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=Math.hypot(r[i][0]-r[j][0],r[i][1]-r[j][1]);return s;}
function inRing(x,y,r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;}
function ringDist(x,y,r){if(inRing(x,y,r))return 0;let best=Infinity;for(let i=0,j=r.length-1;i<r.length;j=i++)best=Math.min(best,segDist([x,y],r[j],r[i]));return best;}
function hrnd(x,y,k){let h=Math.imul(Math.round(x),73856093)^Math.imul(Math.round(y),19349663)^Math.imul(k,83492791);h=Math.imul(h^(h>>>16),2246822507);h=Math.imul(h^(h>>>13),3266489909);return ((h^(h>>>16))>>>0)/4294967295;}
const TALL=BLD.map((b,i)=>[i,b]).filter(([,b])=>b[6]==='b'&&b[4]>=40);
function skyline(x,y){let s=0;for(const [,b] of TALL)s+=b[4]*Math.exp(-((x-b[2])**2+(y-b[3])**2)/180000);return Math.min(1,s/600);}
/* tracing: day tiles at 1 m per pixel, 1 km chunks with a 256 m margin so no building is cut in two */
const CHUNK=1024,TPX=256,SPAN=6;
function dayTile(tx,ty){
  const k=tx+','+ty;if(BK.tiles.has(k))return BK.tiles.get(k);
  const pr=(tx<0||ty<0||tx>127||ty>127)?Promise.resolve(null):LXSource.tile('day',5,tx,ty)
    .then(b=>b?createImageBitmap(new Blob([b]),{resizeWidth:TPX,resizeHeight:TPX,resizeQuality:'medium'}):null).catch(()=>null);
  BK.tiles.set(k,pr);if(BK.tiles.size>220){const first=BK.tiles.keys().next().value;BK.tiles.delete(first);}return pr;
}
let tcv=null,tctx=null;
async function traceChunk(cx,cy){
  const t0x=cx*4-1,t0y=cy*4-1,W=SPAN*TPX;const imgs=[];
  for(let j=0;j<SPAN;j++)for(let i=0;i<SPAN;i++)imgs.push(dayTile(t0x+i,t0y+j).then(im=>[i,j,im]));
  const got=await Promise.all(imgs);if(!got.some(g=>g[2])){for(let j=0;j<SPAN;j++)for(let i=0;i<SPAN;i++)BK.tiles.delete((t0x+i)+','+(t0y+j));throw Error('Tile set not available');}
  if(!tcv){tcv=document.createElement('canvas');tcv.width=tcv.height=W;tctx=tcv.getContext('2d',{willReadFrequently:true});}
  tctx.clearRect(0,0,W,W);for(const [i,j,im] of got)if(im)tctx.drawImage(im,i*TPX,j*TPX,TPX,TPX);
  const px=tctx.getImageData(0,0,W,W).data,N=W*W,lab=new Int32Array(N);
  for(let q=0,o=0;q<N;q++,o+=4){const R=px[o],G=px[o+1],B=px[o+2];if(px[o+3]>200&&R<=222&&B-R>=14&&G<R&&B>=205)lab[q]=-1;}
  const D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],stack=new Int32Array(N),out=[];let id=0;
  for(let q=0;q<N;q++){
    if(lab[q]!==-1)continue;id++;let sp=0,cnt=0,sx=0,sy=0;stack[sp++]=q;lab[q]=id;
    while(sp){const v=stack[--sp],x=v%W,y=(v-x)/W;cnt++;sx+=x;sy+=y;
      for(const [dx,dy] of D){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=W)continue;const u=ny*W+nx;if(lab[u]===-1){lab[u]=id;stack[sp++]=u;}}}
    if(cnt<40)continue;const mx=sx/cnt,my=sy/cnt;if(mx<TPX||mx>=TPX*5||my<TPX||my>=TPX*5)continue; // belongs to a neighbouring chunk
    const x0=q%W,y0=(q-x0)/W,pts=[[x0,y0]],inside=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&lab[y*W+x]===id;
    let x=x0,y=y0,dir=0,first=-1;
    for(let n=0;n<cnt*4+64;n++){let nd=-1;for(let k=0;k<8;k++){const d=(dir+6+k)%8;if(inside(x+D[d][0],y+D[d][1])){nd=d;break;}}
      if(nd<0)break;if(x===x0&&y===y0){if(first<0)first=nd;else if(nd===first)break;}x+=D[nd][0];y+=D[nd][1];dir=nd;if(!(x===x0&&y===y0))pts.push([x,y]);}
    const simp=dp(pts,1.2);if(simp.length<3)continue;
    const ring=simp.map(([a,b])=>[t0x*TPX+a+.5-16384,16384-(t0y*TPX+b+.5)]);
    const A=ringArea(ring);if(A<40)continue;out.push(ring);
  }
  out.trees=City.foliage(px,W,cx,cy,hrnd);return out;
}
function dp(pts,eps){
  if(pts.length<4)return pts.slice();const keep=new Uint8Array(pts.length);keep[0]=keep[pts.length-1]=1;const st=[[0,pts.length-1]];
  while(st.length){const [a,b]=st.pop();let md=0,mi=-1;for(let i=a+1;i<b;i++){const d=segDist(pts[i],pts[a],pts[b]);if(d>md){md=d;mi=i;}}if(md>eps&&mi>0){keep[mi]=1;st.push([a,mi],[mi,b]);}}
  return pts.filter((_,i)=>keep[i]);
}
function pinGrid(){
  if(BK.grid&&BK.grid.of===points)return BK.grid;const g=new Map();
  for(const p of points){if(!Number.isFinite(p.x))continue;const k=Math.floor(p.x/50)+','+Math.floor(p.y/50);(g.get(k)||g.set(k,[]).get(k)).push(p);}
  g.of=points;return BK.grid=g;
}
let lastH=0;
function measure(ring){
  let cx=0,cy=0,x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const [a,b] of ring){cx+=a;cy+=b;x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,a);y1=Math.max(y1,b);}
  return {cx:cx/ring.length,cy:cy/ring.length,A:ringArea(ring),bb:[x0,y0,x1,y1]};
}
function heightOf(ring,{cx,cy,A},last){
  const compact=4*Math.PI*A/ringLen(ring)**2,F=skyline(cx,cy);
  let h=4+Math.min(A,2500)/2500*10*(0.7+0.6*hrnd(cx,cy,1));
  if(ring.half&&last)h=last; // the other half of a building with a courtyard
  else if(F>0.12&&A>150&&A<2600&&compact>0.3)h=hrnd(cx,cy,3)<F*0.45?Math.max(h,(25+F*110)*(0.5+0.5*hrnd(cx,cy,2))):Math.max(h,10+F*35*hrnd(cx,cy,2));
  // A building that copies a real one takes that one's height. If a tower stands on it, this part is only the base.
  if(ring.podium)h=Math.min(h,9+5*hrnd(cx,cy,1));else if(ring.real)h=ring.real;
  return h+hrnd(cx,cy,5)*.5; // roofs of touching blocks never sit at exactly the same height, so they cannot flicker
}
// What a building is, from the pins on it.
function describe(b,[x0,y0,x1,y1]){
  const {ring,A,h}=b,pins=[],G=pinGrid();
  for(let gx=Math.floor((x0-6)/50);gx<=Math.floor((x1+6)/50);gx++)for(let gy=Math.floor((y0-6)/50);gy<=Math.floor((y1+6)/50);gy++)
    for(const p of G.get(gx+','+gy)||[])if(p.x>=x0-6&&p.x<=x1+6&&p.y>=y0-6&&p.y<=y1+6&&ringDist(p.x,p.y,ring)<=6)pins.push(p);
  let kind=null,why=null;for(const p of pins){const k=kindOfPin(p);if(k&&(!kind||KIND[k].rank<KIND[kind].rank)){kind=k;why=p;}}
  const named=pins.find(p=>/^landmark-(named|real)$/.test(p.category)&&!p.unnamed&&!/\b(tennis|basketball|volleyball|pickleball|helipad|parking lot|playground|fountain|sculpture|statue|billboard|mural)\b/i.test(p.name)); // a court on the roof does not name the building
  b.pins=pins;b.why=why;b.guess=!kind;
  if(!kind)kind=A>=1800&&h<=18?'warehouse':A<=350&&h<=14?'house':h>=25?'tower':'other';
  b.kind=kind;b.name=named?named.name:why?String(why.name).replace(/\s+(poolside|rooftop|outdoor|indoor|lobby|lounge|main|champagne|pool)?\s*(pool\s)?(bar|restaurant)$/i,''):'';
  return b;
}
// The same buildings for street view: the outlines on the map only, without the older illustrations.
const STREET=new Map(),KNOWN=BLD.filter(b=>b[6]==='b');
function streetBlocks(key){
  if(STREET.has(key))return STREET.get(key);
  const out=[],placed=new Set();let last=0;
  for(let ring of City.lots(key)){
    const m=measure(ring),{cx,cy,A}=m;if(City.reserved(cx,cy))continue; // the Marbelle and Pizza Pete have their own models
    let h=heightOf(ring,m,last),real=!!ring.real,shop=null;
    const over=City.cover(ring);if(ring.tower&&over.share>.12)continue;
    last=h;const model=over.share>=.45;if(!model&&over.share>.12)h=Math.min(h,12);
    const on=!model&&!ring.tower&&City.shopAt(cx,cy,ring,A);
    if(on){
      if(on.ratio<1.7&&placed.has(on.shop.i)&&City.within(cx,cy,on.shop.ring))continue;
      if(on.ratio<1.7){shop=on.shop;placed.add(shop.i);ring=shop.ring;h=shop.kind==='front'?Math.max(h,shop.h+.8):shop.h;}
      else if(on.shop.kind!=='front')h=Math.min(h,on.shop.h-.7);
    }
    const said=!model&&!shop&&!ring.podium&&!real&&KNOWN.find(b=>!City.measured(b[0])&&inRing(b[2],b[3],ring));if(said)h=said[4];
    out.push(describe({key,ring,h,cx,cy,A,bb:m.bb,model:model?over.id:'',shop,real:real&&!shop&&!model&&!ring.podium,said:!!said},m.bb));
  }
  if(hasDataset)STREET.set(key,out);
  return out;
}
function addBuilding(ring){
  const m=measure(ring),{cx,cy,A}=m;if(City.reserved(cx,cy))return;
  let h=heightOf(ring,m,lastH),ti=-1,model=false;
  if(ring.tower&&City.cover(ring).share>.12)return; // a measured model already stands here
  lastH=h;
  // Measured landmarks bring their own podiums, so a traced block under one would only poke through it.
  const real=City.cover(ring);if(real.share>=.45){model=true;ti=BLD.findIndex(b=>b[0]===real.id);h=BLD[ti]?.[4]||h;}else if(real.share>.12)h=Math.min(h,12);
  let shop=null;const on=!model&&!ring.tower&&City.shopAt(cx,cy,ring,A);
  if(on){
   if(on.ratio<1.7&&on.shop.blocks.length&&City.within(cx,cy,on.shop.ring))return; // a loose piece of a shop that is already standing
   if(on.ratio<1.7){shop=on.shop;ring=shop.ring;h=shop.kind==='front'?Math.max(h,shop.h+.8):shop.h;}
   else if(on.shop.kind!=='front')h=Math.min(h,on.shop.h-.7);
  }
  if(!model&&!shop&&!ring.podium)for(const [i,t] of tieCands()){const g=MD.groups.get(i),thr=g?Math.max(20,.6*(MD.rad.get(i)||20)):20;if(ringDist(t[2],t[3],ring)>=thr)continue;
    // A neighbour is not this building: its real height would not fit. An illustration stays only if it fills the real outline.
    const same=!ring.real||Math.abs(ring.real-t[4])<.5*t[4];if(ring.real&&(ringDist(t[2],t[3],ring)>0||!same&&!ring.tower))continue;
    const fill=g&&A/(2*(MD.rad.get(i)||20)**2);
    if(g&&ring.real&&(ring.tower||fill<.6||fill>1.7)){BK.tied.add(i);MD.groups.delete(i);const m=BK.meshes.get(i);if(m)m.visible=false;g.visible=false;if(same){ti=i;h=t[4];}break;} // its shape on the map beats the old illustration
    if(g&&A>3*(1.4*MD.rad.get(i))**2){if(!BK.tied.has(i)&&ringDist(t[2],t[3],ring)<=0){BK.tied.add(i);ti=i;MD.groups.delete(i);const m=BK.meshes.get(i);if(m)m.visible=false;break;}continue;} // a shopfront inside a much larger block: keep the block
    if(g){model=true;if(!BK.tied.has(i)){BK.tied.add(i);g.rotation.z=-ringAngle(ring);ti=i;h=t[4];}break;} // the model replaces this traced block
    if(!BK.tied.has(i)){ti=i;h=t[4];BK.tied.add(i);const m=BK.meshes.get(i);if(m)m.visible=false;break;}}
  const b={i:BK.list.length,ring,h,ti,cx,cy,A,bb:m.bb,model,shop,real:!!ring.real&&ti<0&&!shop&&!model};if(shop)shop.blocks.push(b);
  describe(b,m.bb);
  BK.list.push(b);
}
// Raise every building in the state, nearest first. The outlines ship with the app, so this needs no map tiles.
async function raiseState(gx,gy){
  if(BK.busy)return;BK.busy=true;
  try{
    const far=k=>{const [x,y]=k.split(',');return Math.hypot((+x+.5)*CHUNK-16384-gx,16384-(+y+.5)*CHUNK-gy);};
    const keys=City.lotKeys().filter(k=>!BK.done.has(k)).sort((a,b)=>far(a)-far(b));let n=0,t=performance.now();
    const show=()=>{LX.ml?.getSource('blocks')?.setData(blocksGeo());legend($('lx3d'));LX.ml?.triggerRepaint();};
    for(const k of keys){
      if(!LX.on)return;BK.done.add(k);const [cx,cy]=k.split(',').map(Number),start=BK.list.length;
      for(const r of City.lots(k))addBuilding(r);
      City.buildChunk(cx,cy,BK.list.slice(start));
      if(++n===12)show();
      if(performance.now()-t>24){LX.ml.triggerRepaint();await new Promise(r=>setTimeout(r,12));t=performance.now();}
    }
    if(keys.length)show();
  }finally{BK.busy=false;}
}
const planted=new Set();
async function plantNear(gx,gy){
  const r=phone()?670:1250,want=[];
  for(let x=gx-r;x<=gx+r;x+=CHUNK/2)for(let y=gy-r;y<=gy+r;y+=CHUNK/2){const cx=Math.floor((x+16384)/CHUNK),cy=Math.floor((16384-y)/CHUNK),k=cx+','+cy;if(cx>=0&&cy>=0&&cx<32&&cy<32&&!planted.has(k)){planted.add(k);want.push([cx,cy,k]);}}
  await Promise.all(want.map(async([cx,cy,k])=>{
    try{
      const bytes=await LXSource.tile('day',3,cx,cy);if(!bytes)return; // open water has no tile
      const im=await createImageBitmap(new Blob([bytes]),{resizeWidth:CHUNK,resizeHeight:CHUNK}),c=document.createElement('canvas');c.width=c.height=CHUNK;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);im.close?.();
      City.plant(cx,cy,City.foliage(g.getImageData(0,0,CHUNK,CHUNK).data,CHUNK,cx,cy,hrnd,0));
    }catch{
      const canopy=(await localBlocks({cx,cy,k}))?.[1];
      if(canopy)City.plant(cx,cy,canopy.map(([x,y,a,s,q])=>[x,y,q?'$palm':'$tree',a,s]));else planted.delete(k);
    }
  }));
  LX.ml?.triggerRepaint();
}
function scheduleBlocks(){
  if(!LX.ml)return;clearTimeout(BK.timer);BK.timer=setTimeout(()=>{
    if(City.lotKeys()){
      if(!LX.on)return;const c=LX.ml.getCenter(),[gx,gy]=llToGame(c.lng,c.lat);
      raiseState(gx,gy);City.shadeSoon();if(LX.ml.getZoom()>=12.05)plantNear(gx,gy);return;
    }
    City.morePlans().then(got=>{if(got&&LX.on){if(LX.layer?.scene)City.addRails(LX.layer.scene);BK.queue=[];scheduleBlocks();}});
    if(!LX.on||LX.ml.getZoom()<12.05){BK.queue=[];return;}const c=LX.ml.getCenter(),[gx,gy]=llToGame(c.lng,c.lat),r=phone()?670:LX.ml.getZoom()>=14?815:1250;
    const want=[];for(let x=gx-r;x<=gx+r;x+=CHUNK/2)for(let y=gy-r;y<=gy+r;y+=CHUNK/2){const cx=Math.floor((x+16384)/CHUNK),cy=Math.floor((16384-y)/CHUNK);const k=cx+','+cy;
      if(cx>=0&&cy>=0&&cx<32&&cy<32&&!BK.done.has(k)&&!want.some(w=>w.k===k))want.push({k,cx,cy,d:Math.hypot((cx+.5)*CHUNK-16384-gx,16384-(cy+.5)*CHUNK-gy)});}
    want.sort((a,b)=>a.d-b.d);BK.queue=want;pumpBlocks();},250);
}
// The Blender scene already contains derived block outlines and scenic infill.
// Reuse them when detailed remote map tiles are absent. They never create locations.
let shoreCache;
async function localBlocks(c){
 if(c.cx<14||c.cx>18||c.cy<14||c.cy>17)return null;
 shoreCache??=fetch('/blocks.json?v=5.9.0').then(r=>r.ok?r.json():null).catch(()=>null);
 return (await shoreCache)?.[c.k]||null;
}
async function pumpBlocks(){
  if(BK.busy)return;BK.busy=true;
  try{while(BK.queue.length&&LX.on){const c=BK.queue.shift();if(BK.done.has(c.k))continue;BK.done.add(c.k);
    const backup=await localBlocks(c);let rings=[];
    try{rings=await traceChunk(c.cx,c.cy);}catch(e){if(!backup)BK.done.delete(c.k);}
    const start=BK.list.length;
    for(const r of rings)addBuilding(r);
    if(backup){
     const [lots,canopy]=backup,near=BK.list.slice(start);
     for(const [x,y,w,d,t,h,scenic] of lots){
      if(!scenic&&rings.length||near.some(b=>Math.hypot(b.cx-x,b.cy-y)<.54*Math.hypot(w,d)+.46*Math.sqrt(b.A)))continue;
      const ring=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+(a*Math.cos(t)-b*Math.sin(t))/2,y+(a*Math.sin(t)+b*Math.cos(t))/2]);
      const old=BK.list.length;addBuilding(ring);
      if(BK.list.length>old){
       const b=BK.list.at(-1);b.offline=true;b.scenic=scenic;b.h=h;
       if(scenic){b.pins=[];b.why=null;b.guess=true;b.name='Illustrative city block';b.kind=h>30?'tower':w*d<345?'house':'other';}
      }
     }
     if(!rings.trees?.length)rings.trees=canopy.map(([x,y,a,s,k])=>[x,y,k?'$palm':'$tree',a,s]);
    }
    if(BK.list.length>start||rings.trees?.length)City.buildChunk(c.cx,c.cy,BK.list.slice(start),rings.trees||[]);
    if(BK.list.length>start||rings.trees?.length){const s=LX.ml.getSource('blocks');if(s)s.setData(blocksGeo());legend($('lx3d'));LX.ml.triggerRepaint();}
    await new Promise(r=>setTimeout(r,30));}}finally{BK.busy=false;}
}
function blocksGeo(){
  return{type:'FeatureCollection',features:BK.list.filter(b=>!b.model).map(b=>({type:'Feature',id:b.i,properties:{i:b.i,k:b.kind,c:KIND[b.kind].color,h:b.h},
    geometry:{type:'Polygon',coordinates:[[...b.ring,b.ring[0]].map(([x,y])=>gameToLL(x,y))]}}))};
}
function blockFilter(){return BK.hidden.size?['!',['in',['get','k'],['literal',[...BK.hidden]]]]:null;}
function legend(wrap){
  if(!wrap)return;const old=wrap.querySelector('.legend3d');const wasClosed=old?old.classList.contains('closed'):phone();old?.remove();if(!BK.list.length)return;
  const counts={};for(const b of BK.list)counts[b.kind]=(counts[b.kind]||0)+1;
  const box=el('div','legend3d'+(wasClosed?' closed':''));const tg=el('button','lg-toggle','Building colors');tg.type='button';tg.onclick=()=>box.classList.toggle('closed');
  const list=el('div','lg-list');
  for(const [id,label,color] of KINDS){if(!counts[id])continue;const b=el('button','lg-item'+(BK.hidden.has(id)?' off':''));b.type='button';
    const dot=el('i');dot.style.background=color;b.append(dot,el('span',null,label),el('em',null,String(counts[id])));
    b.onclick=()=>{BK.hidden.has(id)?BK.hidden.delete(id):BK.hidden.add(id);b.classList.toggle('off');if(LX.ml.getLayer('lx-blocks'))LX.ml.setFilter('lx-blocks',blockFilter());City.refresh();};list.append(b);}
  const note=el('div','lg-note','Colors come from the pins inside each building. Houses, warehouses, offices and other buildings are guesses from size and height. Tap a type to hide it.');
  box.append(tg,list,note);wrap.append(box);
}
function nearestArea(x,y){let best=null,bd=400;for(const p of points){if(!p.area)continue;const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p.area;}}return best||'Leonida';}
function showBlock(b){
  if(b.scenic){toast('Scenic infill from Blender. No confirmed building or entry here.');return;}
  selected=null;const d=$('detail');d.replaceChildren();d.dataset.lx3d='1';const K=KIND[b.kind];
  const top=el('div','detail-top'),pills=el('div','pills');const kp=el('span','pill kindpill');const dot=el('i');dot.style.background=K.color;kp.append(dot,document.createTextNode(K.label));
  pills.append(kp);if(b.guess)pills.append(el('span','pill','Guess'));
  const x0=el('button',null,'×');x0.type='button';x0.onclick=()=>closeDetail();top.append(pills,x0);d.append(top);
  const area=el('div','detail-area',nearestArea(b.cx,b.cy));d.append(el('h3',null,b.name||K.label),area);
  const slot=el('div','shots-note','Looking for in-game photos…');area.after(slot);d.dataset.lxb=String(b.i);
  loadPhotos().then(()=>{slot.remove();if(d.dataset.lxb!==String(b.i))return;const list=photosFor({id:'',name:b.name||'',x:b.cx,y:b.cy});if(list.length)area.after(shotStrip(list));});
  const dl=el('dl');const row=(k,v)=>{if(v)dl.append(el('dt',null,k),el('dd',null,v));};
  row('Type',b.guess?K.label+' · a guess from its size and height (no pins inside it yet)':K.label+' · from the pin “'+b.why.name+'” ('+(b.why.categoryName||b.why.category)+')');
  if(b.shop)row('Model',(b.shop.kind==='front'?'Shopfront on the traced block. ':'Outline from the map at 25 cm per pixel. ')+(b.shop.photo?'The chain’s look follows an in-game photo':'Generic look for this type of place; no photo matched yet'));
  row('Height',b.ti>=0?'About '+Math.round(b.h)+' m (community reference; not independently validated)':b.real?'About '+Math.round(b.h)+' m, taken from the real building it copies':'About '+Math.round(b.h)+' m (estimated)');
  if(b.real)row('Based on',b.pins.map(p=>p.realPlace).find(Boolean));
  row('Footprint','About '+Math.round(b.A).toLocaleString()+' m² (approximate map footprint)');row('Interior','Not surveyed. Nearby pins do not establish indoor placement or access.');
  d.append(dl);
  const real=b.pins.filter(p=>p.category!=='landmark-unnamed'&&chapterAllowed(p)&&(!$('hide-found').checked||!found.has(p.id)));
  if(real.length){d.append(el('div','lg-inside','Pins mapped within or near this footprint'));const wrapb=el('div','lg-pins');
    for(const p of real.slice(0,10)){const pb=el('button',null,p.name);pb.type='button';pb.onclick=()=>{selected=p;renderDetail();};wrapb.append(pb);}d.append(wrapb);}
  d.append(el('div','meta','Shape traced from Open GTA 6 Map (CC BY 4.0). '+(b.real?'Height from Miami-Dade County’s 2015 laser scan of the real building, which usually lands within about 10% of heights measured in the game.':'Heights are community references or estimates; none independently surveyed.')));
  const acts=el('div','details-buttons');const go=el('button','primary','Show on 2D map');go.type='button';go.onclick=()=>{exit3D();map.setView([-(16384-b.cy)/32,(b.cx+16384)/32],Math.max(5,map.getZoom()));closeDetail();};acts.append(go);d.append(acts);
  d.classList.remove('hidden');d.scrollTop=0;
}
/* ---------- 6. landmark models (same recipes as the Blender file), lifeguard stands, cranes, lighthouses ---------- */
const MD={data:null,ready:null,mats:{},tex:null,night:false,groups:new Map(),rad:new Map(),tie:null};
const PROPCOLS=['#f2b8c6','#8fd3e8','#f6d36b','#a8e6a1','#ffb38a','#c9b6f2'];
function loadModels(){if(MD.ready)return MD.ready;MD.ready=fetch('/models.json').then(r=>r.ok?r.json():null).then(d=>{MD.data=d;}).catch(()=>{});return MD.ready;}
function winTex(){
  if(MD.tex)return MD.tex;
  const mk=(n,draw)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
  const grid=(frame,win)=>mk(32,(x,n)=>{x.fillStyle=frame;x.fillRect(0,0,n,n);x.fillStyle=win;x.fillRect(n*.18,n*.26,n*.64,n*.58);});
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const lit=mk(256,(x,n)=>{x.fillStyle='#000';x.fillRect(0,0,n,n);const k=n/8;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const r=rnd();if(r<.5){x.fillStyle=r<.07?'#a9d4ff':'#ffd59a';x.fillRect(i*k+k*.18,j*k+k*.26,k*.64,k*.58);}}});
  lit.repeat.set(1/8,1/8);
  return MD.tex={g:grid('#f4f4f4','#9aa6b1'),f:grid('#ffffff','#5b6773'),lit};
}
function mmat(col,kind){
  const key=col+'|'+kind;if(MD.mats[key])return MD.mats[key];const T=winTex(),C=new THREE.Color(col);let m;
  if(kind==='g'||kind==='f')m=[new THREE.MeshLambertMaterial({color:C,map:T[kind],emissive:0xffd9a0,emissiveMap:T.lit,emissiveIntensity:MD.night?0.9:0}),new THREE.MeshLambertMaterial({color:C.clone().multiplyScalar(.8)})];
  else if(kind==='l'){const a=new THREE.MeshLambertMaterial({color:C,emissive:C,emissiveIntensity:MD.night?1.3:0.35});a.userData.lit=1;m=[a,a];}
  else m=[new THREE.MeshLambertMaterial({color:C}),new THREE.MeshLambertMaterial({color:C.clone().multiplyScalar(kind==='r'?1:.86)})];
  return MD.mats[key]=m;
}
function setNight(on){MD.night=on;for(const m of Object.values(MD.mats)){const a=m[0];if(a.emissiveMap)a.emissiveIntensity=on?0.9:0;else if(a.userData.lit)a.emissiveIntensity=on?1.3:0.35;}if(LX.ml)LX.ml.triggerRepaint();}
function geoB(){const P=[],U=[],I0=[],I1=[];let n=0;
  const tri=(g,a,b,c,ua,ub,uc)=>{P.push(...a,...b,...c);U.push(...ua,...ub,...uc);(g?I1:I0).push(n,n+1,n+2);n+=3;};
  return{tri,quad(g,a,b,c,d,ua,ub,uc,ud){tri(g,a,b,c,ua,ub,uc);tri(g,a,c,d,ua,uc,ud);},
    done(){const geo=new THREE.BufferGeometry();geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
      for(let k=1;k<P.length;k+=3)P[k]=-P[k]; // map space has y pointing south: mirror, keep the triangle order, then point normals outward
      geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex([...I0,...I1]);geo.addGroup(0,I0.length,0);geo.addGroup(I0.length,I1.length,1);geo.computeVertexNormals();
      const nm=geo.attributes.normal.array;for(let k=0;k<nm.length;k++)nm[k]=-nm[k];return geo;}};}
const Z2=[0,0];
function prismG(G,pts,z0,h){
  let cum=0;const v0=z0/3.6,v1=(z0+h)/3.6;
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]),u0=cum/3.2,u1=(cum+len)/3.2;cum+=len;
    G.quad(0,[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z0+h],[a[0],a[1],z0+h],[u0,v0],[u1,v0],[u1,v1],[u0,v1]);}
  for(let i=1;i<pts.length-1;i++)G.tri(1,[pts[0][0],pts[0][1],z0+h],[pts[i][0],pts[i][1],z0+h],[pts[i+1][0],pts[i+1][1],z0+h],Z2,Z2,Z2);
}
function frustG(G,r,r2,h,z0,ox,oy,seg){
  const a0=seg===4?Math.PI/4:0,ring=(rr,z)=>Array.from({length:seg},(_,i)=>[ox+rr*Math.cos(a0+2*Math.PI*i/seg),oy+rr*Math.sin(a0+2*Math.PI*i/seg),z]);
  const B=ring(r,z0),T=ring(Math.max(r2,0.001),z0+h),arc=2*Math.PI*(r+r2)/2/seg/3.2,v0=z0/3.6,v1=(z0+h)/3.6;
  for(let i=0;i<seg;i++){const j=(i+1)%seg;G.quad(0,B[i],B[j],T[j],T[i],[i*arc,v0],[(i+1)*arc,v0],[(i+1)*arc,v1],[i*arc,v1]);}
  if(r2>0.01)for(let i=1;i<seg-1;i++)G.tri(1,T[0],T[i],T[i+1],Z2,Z2,Z2);
}
function ellG(G,rx,ry,rz,z0,ox,oy,half){
  const S=20,R=half?6:10,pt=(i,j)=>{const th=(half?Math.PI/2:Math.PI)*i/R,ph=2*Math.PI*j/S,s=Math.sin(th);return[ox+rx*s*Math.cos(ph),oy+ry*s*Math.sin(ph),z0+rz*Math.cos(th)];};
  for(let i=0;i<R;i++)for(let j=0;j<S;j++)G.quad(1,pt(i+1,j),pt(i+1,j+1),pt(i,j+1),pt(i,j),Z2,Z2,Z2,Z2);
}
function pyrG(G,w,d,h,z0,ox,oy){const c=[[ox-w/2,oy-d/2,z0],[ox+w/2,oy-d/2,z0],[ox+w/2,oy+d/2,z0],[ox-w/2,oy+d/2,z0]],ap=[ox,oy,z0+h];for(let i=0;i<4;i++)G.tri(1,c[i],c[(i+1)%4],ap,Z2,Z2,Z2);}
function rotP(pts,ox,oy,rot){const c=Math.cos(rot*Math.PI/180),s=Math.sin(rot*Math.PI/180);return pts.map(([x,y])=>[ox+x*c-y*s,oy+x*s+y*c]);}
function buildModel(parts,vc){
  const by=new Map(),G=(col,kind)=>{const k=(col==='var'?vc:col)+'|'+kind;if(!by.has(k))by.set(k,geoB());return by.get(k);};
  for(const p of parts){const t=p[0];
    if(t==='b'){const [,w,d,h,z0,ox,oy,col,kind,rot=0]=p;prismG(G(col,kind),rotP([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]],ox,oy,rot),z0,h);}
    else if(t==='c'){const [,r,r2,h,z0,ox,oy,seg,col,kind]=p;frustG(G(col,kind),r,r2,h,z0,ox,oy,seg);}
    else if(t==='hc'){const [,r,h,z0,ox,oy,rot,col,kind]=p;prismG(G(col,kind),rotP(Array.from({length:17},(_,i)=>[r*Math.cos(Math.PI*i/16),r*Math.sin(Math.PI*i/16)]),ox,oy,rot),z0,h);}
    else if(t==='e'){const [,rx,ry,h,z0,ox,oy,col,kind,rot=0]=p;prismG(G(col,kind),rotP(Array.from({length:32},(_,i)=>[rx*Math.cos(2*Math.PI*i/32),ry*Math.sin(2*Math.PI*i/32)]),ox,oy,rot),z0,h);}
    else if(t==='s'){const [,rx,ry,rz,z0,ox,oy,half,col,kind]=p;ellG(G(col,kind),rx,ry,rz,z0,ox,oy,half);}
    else if(t==='p'){const [,w,d,h,z0,ox,oy,col,kind]=p;pyrG(G(col,kind),w,d,h,z0,ox,oy);}
  }
  const grp=new THREE.Group();for(const [k,gb] of by){const [col,kind]=k.split('|');grp.add(new THREE.Mesh(gb.done(),mmat(col,kind)));}
  return grp;
}
function modelRadius(parts){let R=0;for(const p of parts){const t=p[0],ext=t==='b'||t==='p'?Math.hypot(p[1],p[2])/2:t==='c'?Math.max(p[1],p[2]):t==='hc'?p[1]:Math.max(p[1],p[2]);const o=t==='hc'?Math.hypot(p[4],p[5]):t==='s'?Math.hypot(p[5],p[6]):t==='c'||t==='b'||t==='e'||t==='p'?Math.hypot(p[5],p[6]):0;R=Math.max(R,o+ext);}return R;}
function placeModel(grp,x,y,rot){const [mx,my]=gameToMerc(x,y),o=new THREE.Group();o.position.set(mx,my,0);o.scale.set(SC,SC,SC);grp.rotation.z=-(rot||0);o.add(grp);return o;}
function ringAngle(r){let best=0,a=0;for(let i=0,j=r.length-1;i<r.length;j=i++){const dx=r[i][0]-r[j][0],dy=r[i][1]-r[j][1],l=dx*dx+dy*dy;if(l>best){best=l;a=Math.atan2(dy,dx);}}return a;}
function tieCands(){if(MD.tie)return MD.tie;const M=MD.data&&MD.data.models||{};return MD.tie=BLD.map((b,i)=>[i,b]).filter(([i,b])=>b[6]==='b'&&!City.measured(b[0])&&(b[4]>=40||M[b[0]]||MD.groups.has(i)));}
function addProps(scene){
  const d=MD.data;if(!d||!d.props)return 0;let n=0;
  for(const p of points){if(!/^landmark-/.test(p.category)||!Number.isFinite(p.x))continue;const nm=String(p.sourceName||p.name||'').toLowerCase();
    for(const [sub,key] of d.propRules)if(nm.includes(sub)&&d.props[key]){scene.add(placeModel(buildModel(d.props[key],PROPCOLS[Math.floor(hrnd(p.x,p.y,5)*PROPCOLS.length)]),p.x,p.y,hrnd(p.x,p.y,6)*Math.PI*2));n++;break;}}
  return n;
}
const City=window.LeonidaCity({LX,BK,MD,BLD,SC,gameToMerc,gameToLL,llToGame,phone,el,placeModel});
LX.city=City;LX.updateNight=setNight;
async function enter3D(startView=''){
  if(!map){toast('Map is still loading.');return;}
  const btn=$('btn-3d');btn.disabled=true;btn.textContent='Loading 3D…';
  try{await Promise.all([libs(),loadModels(),City.load()]);}catch(e){LX.ready=null;btn.disabled=false;btn.textContent='3D view';toast('3D view could not load. Check your connection and try again.');return;}
  loadPhotos();if(phone())closeDetail();MD.night=City.state.time===2;
  let wrap=$('lx3d');
  const target=startView||(!wrap&&!selected&&!region&&map.getZoom()<=1.5?'downtown':'');
  if(!wrap){
    wrap=el('div');wrap.id='lx3d';$('map').after(wrap);legend(wrap);
    const c=map.getCenter(),[gx,gy]=[c.lng*32-16384,16384+c.lat*32];
    const sw=gameToLL(-16384,-16384),ne=gameToLL(16384,16384);
    const gltest=document.createElement('canvas');let ok=false;
    try{const gl=gltest.getContext('webgl2');ok=!!gl;gl?.getExtension('WEBGL_lose_context')?.loseContext();}catch{}
    if(!ok||preferCanvas||new URL(location.href).searchParams.get('render')==='canvas'){
      const opts={center:gameToLL(gx,gy),zoom:Math.max(9,map.getZoom()+8),pitch:57,bearing:-18,...(City.getView(target)||{})};
      LX.ml=City.canvasMap(wrap,opts,{pinsGeo,scheduleBlocks,showBuilding,showBlock,clickPin(id){const p=byId.get(id);if(p){selected=p;renderDetail();}},kinds:KIND,modelRadius});
      City.controls(wrap,target);City.apply();scheduleBlocks();window.dispatchEvent(new Event('atlas3dready'));
    }else{
    LX.ml=new maplibregl.Map({container:wrap,center:gameToLL(gx,gy),zoom:Math.max(9,map.getZoom()+8),pitch:57,bearing:-18,...(City.getView(target)||{}),maxPitch:75,minZoom:8.5,maxZoom:16.5,maxBounds:[sw,ne],antialias:true,attributionControl:false,
      style:{version:8,sources:{coastal:{type:'image',url:'lxt://coastal/0/0/0',coordinates:[gameToLL(-1792,2048),gameToLL(2560,2048),gameToLL(2560,-2048),gameToLL(-1792,-2048)]},base:{type:'raster',tiles:['lxt://coast/{z}/{x}/{y}'],tileSize:256,minzoom:9,maxzoom:14},shadows:{type:'geojson',data:{type:'FeatureCollection',features:[]}},blocks:{type:'geojson',data:blocksGeo()},pins:{type:'geojson',data:pinsGeo()}},light:{anchor:'map',position:[1.4,210,35],intensity:0.4},
        layers:[{id:'bg',type:'background',paint:{'background-color':style==='day'?'#62c6cf':'#0b1723'}},{id:'coastal-overview',type:'raster',source:'coastal',paint:{'raster-fade-duration':0}},{id:'base',type:'raster',source:'base',paint:{'raster-fade-duration':150}},
          {id:'lx-shadows',type:'fill',source:'shadows',minzoom:10.5,paint:{'fill-color':'#0d2739','fill-opacity':.26,'fill-antialias':false}},
          {id:'lx-blocks',type:'fill-extrusion',source:'blocks',minzoom:11,paint:{'fill-extrusion-color':['get','c'],'fill-extrusion-height':['*',['get','h'],KMUL],'fill-extrusion-opacity':0.001,'fill-extrusion-vertical-gradient':true}},
          {id:'pins',type:'circle',source:'pins',paint:{'circle-color':['get','c'],'circle-radius':['interpolate',['linear'],['zoom'],9,2.5,12,5,15,8],'circle-stroke-color':['case',['==',['get','ex'],1],'#ffd166','#ffffff'],'circle-stroke-width':['case',['==',['get','ex'],1],2.5,1.2],'circle-opacity':['case',['==',['get','f'],1],0.45,1]}}]}});
    LX.ml.addControl(new maplibregl.NavigationControl({visualizePitch:true}),phone()?'bottom-right':'bottom-left');
    LX.ml.addControl(new maplibregl.AttributionControl({compact:true,customAttribution:'Open GTA 6 Map (CC BY 4.0) · GTADB landmarks and photos (CC BY 4.0) · gtamaplib-vc (public domain) · game imagery © Rockstar Games'}),'bottom-right');
    LX.ml._atlasBase='coast';City.controls(wrap,target);
    const addB=()=>{if(LX.layer)return;LX.layer=buildingLayer();/* Below the click layer: its extrusions write depth even when invisible and used to hide roofs and walls. */LX.ml.addLayer(LX.layer,'lx-blocks');City.apply();scheduleBlocks();window.dispatchEvent(new Event('atlas3dready'));};LX.ml.on('moveend',scheduleBlocks);if(LX.ml.isStyleLoaded())addB();else LX.ml.once('style.load',addB);
    const at=wrap.querySelector('.maplibregl-ctrl-attrib');if(at){at.removeAttribute('open');at.classList.remove('maplibregl-compact-show');}
    
    LX.ml.on('click',e=>{
      const f=LX.ml.queryRenderedFeatures([[e.point.x-8,e.point.y-8],[e.point.x+8,e.point.y+8]],{layers:['pins']})[0];
      if(f){const p=byId.get(f.properties.id);if(p){selected=p;renderDetail();if(phone())LX.ml.easeTo({center:gameToLL(p.x,p.y),offset:[0,-Math.round(innerHeight*0.22)],duration:500});return;}}
      const hit=pickBuilding([e.point.x,e.point.y]);if(hit){showBuilding(hit);return;}
      const fb=LX.ml.getLayer('lx-blocks')&&LX.ml.queryRenderedFeatures(e.point,{layers:['lx-blocks']})[0];
      if(fb){const bk=BK.list[fb.properties.i];if(bk){showBlock(bk);if(phone())LX.ml.easeTo({center:gameToLL(bk.cx,bk.cy),offset:[0,-Math.round(innerHeight*0.22)],duration:500});return;}}
      
      closeDetail();});
    LX.ml.on('mousemove',e=>{const f=LX.ml.queryRenderedFeatures([[e.point.x-6,e.point.y-6],[e.point.x+6,e.point.y+6]],{layers:['pins']}).length||(LX.ml.getLayer('lx-blocks')&&LX.ml.queryRenderedFeatures(e.point,{layers:['lx-blocks']}).length)||pickBuilding([e.point.x,e.point.y]);LX.ml.getCanvas().style.cursor=f?'pointer':'';});
    }
  }else{
    wrap.classList.remove('hidden');const c=map.getCenter();LX.ml.jumpTo(City.getView(target)||{center:gameToLL(c.lng*32-16384,16384+c.lat*32),zoom:Math.max(9,map.getZoom()+8)});LX.ml.resize();if(target)City.jump(target,0);City.apply();refreshPins();const bs=LX.ml.getSource('blocks');if(bs)bs.setData(blocksGeo());legend(wrap);setTimeout(scheduleBlocks,50);
  }
  LX.on=true;City.mode3D(true);$('map').classList.add('lx-hide');btn.disabled=false;btn.textContent='2D map';btn.classList.add('on');
}
function exit3D(){
  if(!LX.on)return;LX.on=false;City.mode3D(false);BK.queue=[];const wrap=$('lx3d');
  if(LX.ml){const c=LX.ml.getCenter(),[gx,gy]=llToGame(c.lng,c.lat);map.setView([-(16384-gy)/32,(gx+16384)/32],Math.max(-1,Math.min(7,LX.ml.getZoom()-8)),{animate:false});}
  if(wrap)wrap.classList.add('hidden');$('map').classList.remove('lx-hide');const btn=$('btn-3d');btn.textContent='3D view';btn.classList.remove('on');queueRender();
}
function refreshPins(){if(!LX.on||!LX.ml)return;clearTimeout(LX.pinsTimer);LX.pinsTimer=setTimeout(()=>{const s=LX.ml.getSource('pins');if(s)s.setData(pinsGeo());},120);}
const _selectPoint=selectPoint;selectPoint=function(p,zoom){_selectPoint(p,zoom);if(LX.on&&LX.ml&&p&&selected===p){City.state.view='';City.state.pins=true;City.apply();LX.ml.flyTo({center:gameToLL(p.x,p.y),zoom:Math.max(LX.ml.getZoom(),13.5),speed:1.4});}};
const _renderMap=renderMap;renderMap=function(){_renderMap();refreshPins();};
$('region-select').addEventListener('change',()=>{if(!LX.on||!LX.ml||!region)return;const rows=points.filter(p=>p.area===region||p.near===region);if(!rows.length)return;const bounds=new maplibregl.LngLatBounds();rows.forEach(p=>bounds.extend(gameToLL(p.x,p.y)));City.state.view='';LX.ml.fitBounds(bounds,{padding:42,pitch:52,maxZoom:14.2,duration:800});});
const _fullMap=fullMap;fullMap=function(){if(LX.on&&LX.ml){City.state.view='';City.apply();LX.ml.flyTo({center:gameToLL(-3600,1000),zoom:9,pitch:55,bearing:-18});closeDetail();queueRender();return;}_fullMap();};
const btn=el('button',null,'3D view');btn.id='btn-3d';btn.type='button';let preferCanvas=false;function start(name){return enter3D(name).catch(e=>{console.warn('3D unavailable',e);LX.on=false;LX.ml?.remove();LX.layer=null;LX.ml=null;$('lx3d')?.remove();City.mode3D(false);$('map').classList.remove('lx-hide');btn.textContent='3D view';btn.disabled=false;if(!preferCanvas&&City.state.loaded){preferCanvas=true;return start(name);}toast('Unable to start 3D. Try a browser with WebGL enabled.');});}
window.addEventListener('atlasdataready',()=>{
 if(!LX.on)return;
 BK.grid=null;
 // Link intersections already computed while the location feed was loading.
 if(BK.list.length){
  const grid=pinGrid();
  for(const b of BK.list){
   if(b.scenic)continue;const [x0,y0,x1,y1]=b.bb, ps=[];
   for(let x=Math.floor((x0-6)/50);x<=Math.floor((x1+6)/50);x++)for(let y=Math.floor((y0-6)/50);y<=Math.floor((y1+6)/50);y++)for(const p of grid.get(x+','+y)||[])if(ringDist(p.x,p.y,b.ring)<=6)ps.push(p);
   b.pins=ps;
   for(const p of ps){const k=kindOfPin(p);if(k&&(b.guess||KIND[k].rank<KIND[b.kind].rank)){b.why=p;b.kind=k;b.guess=false;b.name=p.name;}}
  }
  LX.ml.getSource('blocks')?.setData(blocksGeo());legend($('lx3d'));
 }
 if(LX.layer?.scene&&!LX.layer.scene.children.some(o=>o.userData.prop))City.props(LX.layer.scene,points);
 refreshPins();LX.ml.triggerRepaint();
});
btn.onclick=()=>LX.on?exit3D():start();
if(City.requested)setTimeout(()=>start(City.requested),0);
document.querySelector('.map-actions').prepend(btn);
const streetButton=el('button',null,'Street');streetButton.id='street-mode';streetButton.type='button';streetButton.title='Walk anywhere in Leonida';streetButton.onclick=()=>window.LXRoam?.open();btn.after(streetButton);window.LXBrowse.modes(btn,streetButton);
try{const dlg=$('credits'),ps=dlg.querySelectorAll('p'),p=el('p');const ln=(t,h)=>{const x=el('a',null,t);x.href=h;x.target='_blank';x.rel='noopener';return x;};
  p.append(el('b',null,'Photos and 3D view: '),document.createTextNode('in-game photos from '),ln('GTADB.ORG','https://map.gtadb.org'),document.createTextNode(' and Open GTA 6 Map (both CC BY 4.0). The 3D palette, vegetation, roofs and lighting are illustrative. Game imagery belongs to Rockstar Games.'));
  (ps[1]||ps[0]).after(p);}catch(e){}
LX.libs=libs;LX.start=start;LX.blocks=streetBlocks;LX.pinGrid=pinGrid;LX.hash=hrnd;LX.toLL=gameToLL;LX.toGame=llToGame;window.LX3D=LX;window.LXB=BK;window.LXM=MD;
})();
