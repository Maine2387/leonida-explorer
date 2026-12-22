'use strict';
/* Location keys belong to the public map feeds credited in Sources. Room coordinates
   are internal to the illustrated scenes and never change the world coordinates. */
window.Estates=(()=>{
 const refs={
  pp:['PowerPyx · bank ranges','https://www.powerpyx.com/gta-6-all-bank-jobs-locations-bank-vaults'],
  bank:['Branch landmarks','https://gtaafterdark.com/reference/banks/'],
  rare:['Rare Thief · vault floor plans','https://rarethief.com/how-to-open-bank-vaults-in-gta-vi/'],
  ops:['GTA6Ops · eight vaults','https://gta6ops.com/money/bank-vaults/'],
  city:['Lombank · lobby and vault','https://gtaafterdark.com/guides/bank-021/'],
  high:['Lombank · marina pair','https://gtaafterdark.com/guides/bank-023/'],
  ell:['Fleeca · office door','https://gtaafterdark.com/guides/bank-022/'],
  dru:['Vice Keys · Druthers office','https://getvicekeys.com/guides/gta-6-druthers-state-bank'],
  lento:['Fleeca · staff office','https://gtaafterdark.com/guides/safe-049/'],
  anb:['Ambrosia · office','https://vicetally.com/guides/gta-6-chapter-1-pick-up-the-package-and-shorefront-bank/'],
  eve:['GTA6.house · Vespucci','https://gta6.house/library/locations/vespucci-mansion'],
  ve:['Safe positions and values','https://ultimategta6guide.com/g/how-to-rob-vespucci-mansion'],
  vk:['The Games Wiki · room list','https://thegameswiki.com/gta6/wiki/vespucci-mansion'],
  time:['KeenGamer · watch locations','https://www.keengamer.com/articles/guides/gta-6-all-34-luxury-watches-locations/'],
  cue:['GTA How To · room cues','https://gtahowto.com/gta6/all-luxury-watch-locations-in-gta-6'],
  card:['GTA After Dark · garage pickups','https://gtaafterdark.com/guides/magazine-022/'],
  face:['Guías GTA 6 · watch list','https://guiasgta6.com/en/guides/gta-6-luxury-watches-locations/'],
  north:['Leonida Plus · alternative placement','https://leonidaplus.com/en/guides/all-34-gta-6-luxury-watches-and-where-to-find-them/'],
  star:['GTA6.house · Starfish','https://gta6.house/library/locations/starfish-island'],
  mn:['Gatorline · estates','https://gatorlinehq.com/mansion-locations.html'],
  peac:['Peacock Estates guide','https://gta-6-map.org/peacock-estates/'],
  fat:['Fatstaks · car details','https://gtaafterdark.com/guides/standout-vehicle-250/'],
  kitty:['Big Cat · driveway','https://www.gta6zoom.com/en/vehicles/gta-6-piccia-big-cat-furia-starfish-location/'],
  stash:['Stash reports','https://gta6karte.de/en/locations/loot-spots/']
 };
 const videos={atlasBank:['9ZO1Xb6BlHc','Clipd by Nato'],runBank:['7hh0ymnZipU','Grand Theft Guides'],both:['Iiq-vv9jI8I','Maxemilio Gaming'],villaRun:['RIas_uWvkDc','HorizoN.'],nodeRun:['TgjWVi4CKSY','Leonida Mastery'],dub:['sFf2oUanwGQ','Dragonsubmann'],greenCar:['QXileL3u4E0','NeuralDisc'],picciaRun:['0iXCGNjXZRg','Bawsarnold'],gibson:['9xpDpOf87D0','Olet Me Game'],boxes:['7GOeo7cHe7I','The Games Insider'],dock:['RUBtHk6z8Ak','Guslok · 100% Guides'],factory:['LpzM8LHyYyM','VCNN'],watches:['5jycXM-xi4g','ViperMoose']};
 const catalog=[],bySlug=new Map(),byPin=new Map();
 const add=o=>{catalog.push(o);bySlug.set(o.slug,o);if(o.id)byPin.set(o.id,[o,0]);o.items.forEach((it,i)=>{if(it.pin&&it.pin!==o.id)byPin.set(it.pin,[o,i])});};
 function item(art,spot,name,room,tip,video,pin='',accuracy='Object cue'){
  return {art,spot,name,room,tip,video,pin,accuracy};
 }
 const bankRows=[
 // Job number, pin key, name, district, range in thousands, numbered map chapter, guide chapter, locator, office model and report
 [17,'7c4e6d30','Lombank','Downtown',135,205,193,118,'Closest to the bridge on the bay side of Downtown. Look for the round reception desk.','yellow','In the office on the north side, look between the yellow file cabinet and the printer.','The vault door comes before the office on the documented approach.','city'],
 [19,'97d69e02','Lombank','Ocean Beach South',135,205,213,214,'West of Fleeca in the pair beside the southern marina. Confirm the $205K maximum in the game.','copier','Look for the copier under the Lombank sign. The office also has the vault door.','The opening is in the same room as the safe. Check the room past the copier.','high'],
 [15,'30c7458c','Fleeca','VCIA',100,150,173,333,'Airport approach loop, northeast of the X Hotel.','row','Look along the office file cabinets. The vault door shares this room.','Inside the office with the file cabinets, find the vault opening.'],
 [18,'ebad63c5','Fleeca','Downtown',100,150,203,173,'Just north of Mamma Cita’s Cafe. Look for the glass office door beside the elephant art.','other','Check the inner office at the end of the passage by the white-framed glass door.','The vault entrance is beyond the office safe.','ell'],
 [22,'250d47ee','ShoreFront','Ocean Beach Park',95,140,243,307,'By the park near Thompson Avenue. The mall branch is farther north.','blue','Look for the row of file cabinets in the office beyond the vault room. A blue bank poster is a possible cue.','The vault room is between the security room and the rear office.'],
 [20,'dfaaf86e','Fleeca','Ocean Beach South',75,135,223,274,'East of the southern Lombank, across the street. This Fleeca is slightly farther north.','other','The safe is in the inner office, along the passage before the vault.','Check the space past the inner office.'],
 [21,'b7916e5c','Lombank','Harrison Harbor',75,135,233,245,'The northern Ocean Beach vault sits above Harrison Harbor parking. Check for the $135K maximum.','post','Check the filing unit beside the yellow poster in the security room.','The vault room is directly north of the yellow poster.'],
 [16,'03523498','Fleeca','Tequesta',65,110,183,366,'Near the bridge southwest of Café Carraway. This branch is separate from Sinfrontera.','stack','The safe sits on a file cabinet in an interior office.','The vault door is on the southwest side of the branch.'],
 [13,'gtadb:L3860','Druthers State Bank','Belville',15,45,149,460,'Between the library and the hospital, on the south side of the divided road. Blue teller screens are visible inside.','blinds','Go upstairs to the office with window blinds. Look on the wooden sideboard beside the tall white cabinet.','','dru'],
 [8,'db248371','Lombank','Bayside',15,45,99,489,'East of Al Dentes near the bay. The highway runs west of the branch.'],
 [10,'e5c5b2b5','Lombank','Ocean Beach North',15,45,119,402,'The northernmost of three Ocean Beach Lombanks. Its game card lists only two pickups.'],
 [3,'gtadb:L2842','Gibson Brothers Bank','Capri',10,30,49,515,'The pink building northwest of Beacon Circle Park.','other','Check the smaller downstairs office beside the staircase. The manager’s laptop is upstairs.'],
 [9,'56e036dd','Fleeca','Washington Beach',10,30,109,542,'White corner facade near the Hardware sign at SW 4th and Vickery.','other','Check the manager’s office. The drawer is in the public hall.','','iWCsXJ4tEhs'],
 [1,'56f225cb','Fleeca','Key Lento',5,20,29,565,'Between the divided highway and the bay, south of Nifty Threads.','other','In the staff office, look beside the filing cabinet for a tall safe.','','lento'],
 [2,'c788f3eb','ShoreFront','Watson Bay',5,20,39,698,'Use the Watson Bay marker in Mariana County. Check that the card lists a drawer and safe.'],
 [4,'95c0d869','Lombank','Peacock Bay',5,20,59,622,'The southern pin in the Peacock Bay pair. Fleeca is farther north.','other','The safe is in the back office, away from the counter.','','tOMj7KUEj1Q'],
 [5,'8281a7a5','Fleeca','Peacock Bay',5,20,69,593,'By the curved street south of Milk King. Lombank is southwest of this pin.','other','Look beneath the Fleeca sign in the office beside the monitor room.','','yh4TqP2h3UE'],
 [7,'4269382a','ShoreFront','Rockridge',5,20,89,671,'Near Northbrook Drive and Bump & Grind Coffee. Reported payouts differ, so check your game card.','other','Check the manager’s office near the front of the branch.','','IN-kCttkNf0'],
 [6,'0fe0d05e','ShoreFront','Downtown',5,15,79,650,'Southwest of the Downtown Fleeca and north of Electronick.'],
 [11,'9990c3b6','Fleeca','Ocean Beach North',5,15,129,null,'By Coastal Souvenirs, north of Robusta Coffee House. The Fleeca near the marina has the vault.'],
 [12,'3a63f575','ShoreFront','Ocean Beach Mall',5,15,139,432,'Mall storefront east of Alpha Sports. This is the two-pickup branch.','other','The office safe is in the back room of the mall branch.','','rqdbp4OojhI'],
 [14,'61636255','ShoreFront','Ambrosia',5,15,159,723,'Southeast of Ambrosia Raceway on the water side of the road.','other','Look for the wall safe in the manager’s office.','','anb']
 ];
 for(const [num,id,name,area,lo,hi,t,sec,locator,scene='other',where,vaultCue,src] of bankRows){
  const big=num>14,code='bank-'+num;
  const chapter=big?4:3,alias=(area==='Harrison Harbor'?'Ocean Beach ':'')+(big?'vault':'branch');
  const mapVid=['atlasBank',t,'Map location · branch '+num],run=sec!=null&&!([19,21].includes(num))?['runBank',sec,name+' · '+area]:mapVid;
  const items=[
    item('lobby','drawer','Cash drawer','Lobby · teller counter',num===17?'From the round reception desk, look beyond it to the branded screens. Check the drawers below the counter.':num===13?'Find the blue monitors in the lobby. Check the drawers at those teller stations.':'At the teller counter, check the drawer below the worktop. Use the Cash Drawer row on this branch’s map card to confirm credit.',run,'',num===17||num===13?'Room cue':'Shared layout'),
    item(scene,'office','Office safe',num===13?'Upper floor · office':num===3?'Downstairs · stair office':num===21?'Staff room · filing unit':num===17?'North office':where?'Office':'Office · layout varies',where||'The game lists a separate safe for this branch. Check the staff office. The exact room and furniture position are unconfirmed.',num===3?['gibson',26,'Downstairs office']:run,'',!where?'Shared layout':scene==='other'?'Room cue':'Object cue')
  ];
  if(big){
   items.push(item('vault','cart','Marked bills','Vault · cash cart',vaultCue+' Look for the bundled bills on the cart. The Vault row depends on the in-game delivery event.',run,'',num===17?'Object cue':'Room cue'),
    item('vault','boxes','Deposit boxes','Vault · metal wall units',num===17?'Look along the wall behind the cash cart. Players have reported jewelry among the box contents. Count it separately from the marked bills.':'Check the rows of metal boxes as a separate loot stop. Contents vary. This optional check shares the game’s Vault objective with the cart.',run,'',num===17?'Object cue':'Shared layout'));
  }
  const sources=['pp','bank',...(big?['rare','ops']:[])];
  if(src){if(!refs[src])refs[src]=['Branch footage','https://www.youtube.com/watch?v='+src];sources.push(src)}
  if(num===3){refs.gib=['Gibson Brothers office','https://www.youtube.com/watch?v=9xpDpOf87D0&t=26s'];sources.push('gib')}
  add({slug:code,num,id:id.startsWith('gtadb')?id:'game:banks-'+id,title:name,area,group:'Banks',alias,lo,hi,big,chapter,locator,
   value:'$'+lo+'K to $'+hi+'K',kind:big?'Vault bank':'Local bank',cover:big?'vault':scene,
   note:'Estimated marked bills for the entire branch. The actual take and office code can vary by save.'+(big?' Vault events follow the optional Chapter 4 mission That’s Where the Money Is…':' Available after Credit Check in Chapter 3.'),
   items,first:big?2:0,refs:sources,clips:run===mapVid?[mapVid]:[run,mapVid]});
 }
 function house(slug,id,title,area,kind,locator,value,note,items,refs,extra={}){
  add({slug,id,title,area,group:'Mansions',alias:'mansion estate villa',kind,locator,value,note,items,first:0,cover:items[0].art,refs,clips:[items[0].video],...extra});
 }
 const set=['both',199,'Both upstairs safes'];
 house('vespucci','game:criminal-compounds-07069291','Vespucci Mansion','Neptune Circle · west','Cash + car','The west property on Vespucci Island has a pool, rear spiral stair and a yacht by the dock. Upstairs, the safe room is across from the bedroom.','$5.2K to $20K','Reported haul per visit, excluding the car. Both safes together have paid about $9K on some runs. The checks below cover selected loot, not the game completion list.',[
  item('twins','window','Window safe','Upper floor · safe room','At the upper landing, find the room on the right across from the bedroom. Look beside the balcony glass. Both safes use the in-game Break Open prompt.',set),
  item('twins','shelf','Shelf safe','Upper floor · safe room','Stay in the same room. Check the shelving unit for the second cash safe. The two safes are separate pickups.',set),
  item('master','cash','Loose cash','Upper floor · bedroom','Cross the hall from the two safes. Check the bedroom dresser or cabinet surface.',['villaRun',126,'Cash pickup']),
  item('bath','bath','Zombix','Upper floor · bathroom','Check the bathroom counter by the basin. Only one of the linked room lists reports this pickup.',['villaRun',0,'Property overview'],'','Single report'),
  item('dining','table','Dining table stash','Ground floor · dining room','Find the kitchen on the pool side. Inspect the long table visible through the glass. Several separate packages can appear.',['villaRun',204,'Table pickups']),
  item('dining','pool','Terrace stash','Outside · pool deck','From the dining room, look outside for the wooden garden table by the pool. Two smaller packages are reported here.',['villaRun',204,'Stash section']),
  item('ruby','car','Royal Ruby Emerus','Outside · front drive','Check the front court first. One guide places it in the garage. A top-condition sale is reported around $30K. The car can change on later visits.',['villaRun',228,'Royal Ruby Emerus'],'game:standout-vehicles-793afb33','Reports differ')
 ],['eve','ve','vk'],{hi:20,clips:[set,['villaRun',126,'Bedroom cash'],['villaRun',204,'Table pickups'],['villaRun',228,'Royal Ruby Emerus']]});
 const watchData=[
 ['casanova','b8ef9afb','Casanova Villa','Casanova Island','Crowex Octane Kaleidoscope','casa','chair','Upper bedroom · red chair','Northern waterfront villa by Rialto Causeway. Look for the glass doors.','Upstairs, turn left into the bedroom. The watch sits on the small round table beside the red chair near the window.',630],
 ['north','14537762','North Neptune Villa','Vespucci Island','Crowex Ambassador · Diamonds & Gold','screen','screen','Upper bedroom · console','Northwest Neptune Circle. Look for a white and teal house.','Check the TV console across from the bed first. Other reports place it on the right bedside table. Both are in the upstairs bedroom.',653],
 ['south','0e30819f','South Neptune Villa','Vespucci Island','B&G Ashore Chronograph · Rose','villa','chair','Upper bedroom · round table','Southern section of Neptune Circle. White villa with hedges along the approach.','Upstairs, turn left into the bedroom. Look at the round table in front of you. The exact furniture arrangement is illustrative.',671],
 ['leaf','f080c07a','Delamore Mansion','Leaf Links','B&G Ark Royal Quantum · Navy','leaf','watch','Garage · right corner','Gated property near the bridge at the southeast end of Leaf Links.','Face into the garage from the side entry. Check the top of the cabinet in the right corner.',599],
 ['catalan','a29e42da','Ocean Sound Estate','Catalan Key','Novak Laurent Argonaut · Haute Fantaisie','balcony','sofa','Upper balcony · blue sofa','Waterfront mansion at the southern end of Ocean Sound Road.','Find the upper terrace overlooking the pool. Check the corner of the blue outdoor sofa. The pickup is outside.',26],
 ['cove','f7f4aba7','Coconut Cove Mansion','West Capri','Crowex Ambassador · Diamonds & Platinum','screen','screen','Upper bedroom · TV stand','Large white waterfront property near the end of Coconut Cove Court.','Take the stairs and turn left. Check the TV stand facing the bed. The nearby green-trimmed villa has a different watch.',216],
 ['seafoam','15d52e03','Coconut Cove Villa','West Capri','B&G Croc-O-Dial · Seafoam','marine','side','Upper bedroom · right nightstand','White and green waterfront villa on Coconut Cove Court.','Turn left upstairs into the bedroom and check the small nightstand on the right of the bed.',194],
 ['ravella','f6a1d194','Ravella Villa','South Capri','B&G Ashore Chronograph · Navy','villa','chair','Upper bedroom · window table','Modern white villa on Ravella Drive in the south of Capri.','Check the left bedroom upstairs. Look for the small circular table near the window.',166]
 ];
 for(let [slug,key,name,area,watch,art,spot,room,loc,tip,t] of watchData){
  let items=[item(art,spot,watch,room,tip,['watches',t,watch],'',slug==='north'?'Reports differ':'Object cue')];
  house(slug,'game:luxury-watches-'+key,name,area,'Watch',loc,'Luxury watch','Style collectible. The atlas uses the variant listed on this pin. Check the wardrobe for your unlock.',items,slug==='north'?['time','cue','face']:['time','cue']);
 }
 const car=(art,name,room,tip,vid)=>item(art,'car',name,room,tip,vid);
 house('node','game:standout-vehicles-6903f608','Andrew Node’s Mansion','Starfish Island · south','Rare car','Look for an L-shaped waterfront property with a jetty. The No Flusher trail points to this estate.','Thrax','A one-off vehicle. The registration charge is a cost, not a payout.',[car('node','Andrew Node’s Thrax','White garage','Look inside the white garage on the southern property. Guides disagree on the street name, so follow the vehicle pin.',['nodeRun',85,'Andrew Node’s Thrax'])],['star','mn']);
 house('bigcat','game:standout-vehicles-4f9daffe','Fountain Estate','Starfish Island · northeast','Rare car','Northeast waterfront mansion with columns and a courtyard fountain.','Big Cat Furia','This guide uses the driveway car as the map anchor.',[car('bigcat','Big Cat Furia','Front steps · driveway','Look outside the front steps beside the fountain. The leopard paint distinguishes this Furia from the cars inside the garage.',['nodeRun',220,'Big Cat Furia'])],['kitty','mn']);
 house('fatstaks','game:standout-vehicles-635b232e','South Drive Estate','Starfish Island · south','Rare SUV','The pale residential driveway just north of Star Island Bridge.','Fatstaks Dubsta','Check the vehicle name in WAiNK. The gold Dubsta belongs to another collection.',[car('fat','Fatstaks Dubsta','Pale driveway','Check outside on the drive for the graphite SUV. The garage with gold jet skis belongs to the Gilded variant.',['dub',0,'Fatstaks Dubsta'])],['fat']);
 house('penumbra','gta6help:green-penumbra-ff','Vespucci Villa Garage','Vespucci Island','Rare car','The vehicle marker is north of the Vespucci compound. The estate boundary is unconfirmed.','’97 Penumbra FF','This is a reported garage location. The point could belong to a larger adjoining property.',[item('green','car','’97 Penumbra FF','Villa garage','Look for the green coupe inside the garage. This pin is for the vehicle, not a surveyed address.',['greenCar',0,'Green Penumbra'],'','Room cue')],['mn']);
 const pic=['picciaRun',0,'Palladia Lane · garage visit'];
 house('palladia','game:contact-cars-e4a55625','Palladia Lane Mansion','Peacock Estates','Rare car + collectibles','Detached garage beside the channel at the southern end of Palladia Lane. Look for mannequins inside.','3 garage finds','The car is tied to Randy’s Wish List. The magazine and card are separate checks.',[
  car('piccia','Piccia Furia','Detached garage · center bay','The blue car is reported during Randy’s request. Use his job marker to confirm the property.',pic),
  item('piccia','card','Serena · Gold','Detached garage · white bench','Look on the workbench next to the red tool cabinet. The gold card is separate from the magazine.',pic),
  item('piccia','mag','Pêche 1','Detached garage · center crate','Find the wooden crate in the middle of the garage. Look on top for the magazine.',pic,'game:reading-96292bc8')
 ],['card','peac']);
 for(let [slug,title,area,hi,loc,name,art,spot,room,tip,v] of [
  ['crablab','Research Station','Pelican Valley',10,'Island southwest of Pelican Valley. Follow the dock out to the boathouse.','Bag of marked bills','dock','bag','Boathouse · dock end','Look inside the shed at the end of the pier. The larger bag is separate from the lab safe. Its exact shelf or floor position is unconfirmed.',['dock',0,'Pelican Valley outpost']],
  ['teddy','Apollo Aggregates','Hamlet',6,'Red warehouse near three rectangular settling pools.','Bag of marked bills','apollo','bag','Warehouse · middle table','Check the table near the center of the large red warehouse. The office safe is a different find.',['factory',0,'Apollo Aggregates']],
  ['jason','Rainy Day Fund','Key Lento',5,'After Chapter 1, return to the remains of Jason’s old house.','Metal cash box','boards','box','Former bedroom · loose boards','Look under the loose boards where the bedroom used to be. The reported contents include cash and photographs.',['boxes',333,'Finding the loose boards']]
 ]){
  add({slug,title,area,hi,group:'Stashes',alias:'cash stash money',kind:'Cash stash',value:'$'+hi+'K'+(hi===10?'+':''),locator:loc,note:'Reported pickup amount. Treat this as a one-time find. '+(slug==='jason'?'The amount can depend on your story progress.':'Marked bills need to be exchanged in game.'),items:[item(art,spot,name,room,tip,v,'',slug==='crablab'?'Room cue':'Object cue')],first:0,cover:art,refs:['stash'],clips:[v]});
 }
 const extras=new Map([['game:safes-7d74d462','vespucci'],['game:safes-f5b5ccf1','vespucci']]);
 const expected=new Map(Object.entries({"game:banks-7c4e6d30":[-593,-299],"game:banks-97d69e02":[1651,32],"game:banks-30c7458c":[-1724,-502],"game:banks-ebad63c5":[-725,-169],"game:banks-250d47ee":[1622,237],"game:banks-dfaaf86e":[1691,58],"game:banks-b7916e5c":[1401,363],"game:banks-03523498":[-940,-1086],"gtadb:L3860":[-1393,2792],"game:banks-db248371":[-359,1613],"game:banks-e5c5b2b5":[1755,1303],"gtadb:L2842":[-6935,281],"game:banks-56e036dd":[1510,1827],"game:banks-56f225cb":[-2695,-6144],"game:banks-c788f3eb":[-5058,-3281],"game:banks-95c0d869":[-1319,-1802],"game:banks-8281a7a5":[-1274,-1693],"game:banks-4269382a":[-1360,809],"game:banks-0fe0d05e":[-771,-230],"game:banks-9990c3b6":[1798,516],"game:banks-3a63f575":[1777,1152],"game:banks-61636255":[-2764,4377],"game:criminal-compounds-07069291":[489,1213],"game:standout-vehicles-793afb33":[502,1212],"game:luxury-watches-b8ef9afb":[802,1411],"game:luxury-watches-14537762":[424,1409],"game:luxury-watches-0e30819f":[652,1151],"game:luxury-watches-f080c07a":[879,2394],"game:luxury-watches-a29e42da":[-447,-2788],"game:luxury-watches-f7f4aba7":[-7433,441],"game:luxury-watches-15d52e03":[-7362,287],"game:luxury-watches-f6a1d194":[-6657,-246],"game:standout-vehicles-6903f608":[814,428],"game:standout-vehicles-4f9daffe":[903,645],"game:standout-vehicles-635b232e":[705,337],"gta6help:green-penumbra-ff":[534,1302],"game:contact-cars-e4a55625":[-1099,-2779],"game:reading-96292bc8":[-1103,-2774]}));
 window.addFloorGuides({item,add,bySlug,byPin,catalog,refs,videos,expected});
 window.addInteriors({item,add,bySlug,byPin,catalog,refs,videos,expected});
 function attach(p){
  if(p.id.endsWith(':w')||p.bucket==='weapons')return;
  let pair=byPin.get(p.id);
  if(!pair&&extras.has(p.id))pair=[bySlug.get(extras.get(p.id)),0];
  if(!pair&&['crablab','jason','teddy'].includes(p.ex?.id)&&!p.inferredLink){
   const o=bySlug.get(p.ex.id);if(!o.id){o.id=p.id;byPin.set(o.id,[o,o.first]);pair=[o,0]}
  }
  if(!pair)return;
  const [o,i]=pair,primary=o.id===p.id,pos=expected.get(p.id);
  if(pos&&Math.hypot(p.x-pos[0],p.y-pos[1])>12)return;
  p.estate=o.slug;p.pick=primary?o.first:i;p.estateMain=primary;
  if(o.group==='Banks'){
   p.name=o.title+' · '+o.area;p.bucket='money';
   p.estateChapter={chapter:o.chapter,end:null,url:refs.pp[1],reason:(o.big?'Vault event after That’s Where the Money Is… in Chapter 4.':'Small bank jobs after Credit Check in Chapter 3.')};
  }
  if(o.limited)p.estateChapter={chapter:o.chapter,end:o.chapter,url:refs[o.refs[0]][1],reason:'Time-limited stay. '+o.locator};
  if(extras.has(p.id))p.name='Vespucci Mansion · upstairs safe';
  p.estateAlias=[o.title,o.group,o.kind,o.value,o.alias,o.area,...o.items.flatMap(it=>[it.name,it.room])].join(' ');
 }
 return {catalog,bySlug,refs,videos,expected,attach};
})();
