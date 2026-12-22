'use strict';
/* The map feed identifies the building or collectible. Model spots use Blender
   camera coordinates, independent of the scale of the game map. */
window.addInteriors=function({item,add,bySlug,byPin,catalog,refs,videos,expected}){
 const keys={"37806d1b":["game:reading-37806d1b",-7,3506],"16d98636":["game:reading-16d98636",648,1152],"587983e5":["game:reading-587983e5",-1863,-5335],"17946b4a":["game:luxury-watches-17946b4a",-12,3513],"4f725e60":["game:luxury-watches-4f725e60",-6378,3204],"30bbfccf":["game:luxury-watches-30bbfccf",-7077,454],"8bf46adb":["game:luxury-watches-8bf46adb",-4578,-2927],"4d37694a":["game:luxury-watches-4d37694a",-1862,-5334],"f8f4e33a":["game:cards-clubfutbol-f8f4e33a",-6645,-254],"ee8ac8bb":["game:cards-penetrators-ee8ac8bb",868,2401],"8261767e":["game:cards-corkers-8261767e",-7354,298],"715d841a":["game:cards-pounders-715d841a",-1860,-5339],"14ccb0e1":["game:safes-14ccb0e1",-6338,3282],"113f5c42":["game:safes-113f5c42",-6368,3226],"7c4f685b":["game:safes-7c4f685b",-289,2214],"91d0d16b":["game:safes-91d0d16b",-7081,453],"7663f6c2":["game:safes-7663f6c2",-4585,-2930],"9dc167a6":["game:safes-9dc167a6",-4575,-2930],"ee9e5c2b":["game:jewelry-stores-ee9e5c2b",-287,2227],"49a74196":["game:illegal-operations-49a74196",-6388,3216],"4c0c38fd":["game:illegal-operations-4c0c38fd",-4576,-2932],"1ef30d7c":["game:criminal-compounds-1ef30d7c",-6336,3281],"6c53764a":["game:barbers-6c53764a",-6329,3282],"009b0289":["game:standout-vehicles-009b0289",-4586,-2934]};
 const images={"gh75":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Fleeca-Key-Lento-Blueprint.jpg","gh77":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Shorefront-Watson-Bay-Blueprint.jpg","gh79":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Gibson-Brothers-Bank-Blueprints.jpg","gh65":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Lombank-Peacock-Bay-Small-Bank-Blueprint.jpg","gh63":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Fleeca-Peacock-Bay-Small-Bank-Blueprint.jpg","gh61":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Shorefront-Downtown-Small-Bank-Blueprint.jpg","gh59":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Shorefront-Rockridge-Small-Bank-Blueprint.jpg","gh57":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Lombank-Bayside-Small-Bank-Blueprint.jpg","gh55":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Fleeca-Washington-Beach-Small-Bank-Blueprint.jpg","gh49":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Lombank-Open-Beach-Small-Blueprint.jpg","gh45":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Fleeca-Open-Beach-Small-Bank-Blueprint.jpg","gh51":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Shorefront-Open-Beach-Small-Mall-BankBlueprint.jpg","gh84":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Druthers-State-Bank-Blueprint-740x416.jpg","gh82":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Shorefront-Ambrosia-Blueprint.jpg","gh80":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Floor-2.jpg","gh85":"https://www.gamersheroes.com/wp-content/uploads/2026/11/Floor-22.jpg","po26":"https://rarethief.com/wp-content/uploads/2026/12/grand-theft-auto-vi-garage-codes-key-lento-invetero-spiderweb-coquette-waink-1024x576.png","ph8":"https://gta6.house/media/gta6/1200/lib-b806cd23ad.webp","wb56":"https://www.watchpreviously.com/news/gta-vi-side-content-tracker/assets/gang-operations-watson-bay-safehouse-valuables.jpg","kb17":"https://www.watchpreviously.com/news/gta-vi-best-loot-chapter-2/assets/kingpin-safe.jpg","kb15":"https://www.watchpreviously.com/news/gta-vi-best-loot-chapter-2/assets/kingpin-watch.jpg","bg44":"https://static.allthings.how/wp-content/uploads/2026/11/11-plant-explosive-enter-code.webp","bg47":"https://static.allthings.how/wp-content/uploads/2026/11/07-office-safe-clutch-bag.webp","bg42":"https://static.allthings.how/wp-content/uploads/2026/11/10-safe-code-4505-note.webp","bg49":"https://static.allthings.how/wp-content/uploads/2026/11/16-display-case-smash.webp"};
 function pin(k){
   if(!k)return '';
   const [p,x,y]=keys[k];expected.set(p,[x,y]);return p;
 }
 const ref=(img,who,what)=>({url:images[img],who,what});
 Object.assign(refs,{
  plan36:['Gamers Heroes · branch diagrams','https://www.gamersheroes.com/game-guides/every-bank-safe-safe-code-vault-location-in-gta-6/'],
  branch36:['Complete GTA 6 · branch notes','https://completegta6.com/map/gta-6-banks-all-locations-security-safe-codes-entrances/'],
  clues36:['GTA 6 Activities · code variations','https://www.gta6activities.com/safe-codes'],
  gibson36:['Leonida Money Guide · Gibson Brothers','https://leonidamoneyguide.com/gta-6/safe-codes/gibson-brothers-bank/'],
  druthers36:['Leonida Money Guide · Druthers','https://leonidamoneyguide.com/gta-6/safe-codes/druthers-state-bank/'],
  party36:['GTA6 Japan · Dolphin Drive','https://gta6-japan.com/en/guides/spiderweb-coquette-key-lento-garage/?lang=en'],
  garage36:['GTA6.house · party house garage','https://gta6.house/library/locations/party-house-garage'],
  peche36:['GTA Town · Pêche 2','https://gtatown.com/locations/magazine-peche-2'],
  bay36:['GTA After Dark · Watson Bay safehouse','https://gtaafterdark.com/guides/gang-operation-042/'],
  clovis36:['GTA After Dark · Clovis Way safe','https://gtaafterdark.com/guides/safe-095/'],
  watches36:['GAMES.GG · watch locations','https://games.gg/grand-theft-auto-vi/guides/luxury-watch-locations-grand-theft-auto-6-known-finds/'],
  mamey36:['GTA After Dark · Mamey Circle','https://gtaafterdark.com/guides/luxury-watch-003/'],
  endowed36:['GTA6 Safehouse · Endowed','https://gta6safehouse.com/e/item--magazine-endowed'],
  book36:['MyGTA · Passion B.C.','https://mygta.gg/collectibles/passion-b-c/'],
  leon36:['GTA6 Japan · Leon Correo','https://gta6-japan.com/en/guides/leon-correo-gold-capri-card/?lang=en'],
  turner36:['MapPulse · Franklin Turner','https://mappulse.gg/gta-6/collectible-cards/los-santos-corkers-card-franklin-turner-gold'],
  lev36:['The Games Wiki · Lev Volkov','https://thegameswiki.com/gta6/wiki/lev-volkov-gold-card'],
  lanes36:['Previously · Kingpin images','https://www.watchpreviously.com/news/gta-vi-best-loot-chapter-2/'],
  office36:['All Things How · Kingpin Bowling','https://allthings.how/gta-6-kingpin-bowling-safe-code/'],
  pearl36:['GTA6 Zoom · Pearl House','https://www.gta6zoom.com/en/guides/gta-6-pearl-house-hair-salon-backroom-safe/'],
  giroux36:['All Things How · Blanc & Giroux','https://allthings.how/gta-6-blanc-giroux-robbery/'],
  showroom36:['GTA After Dark · showroom','https://gtaafterdark.com/guides/smash-n-grab-022/']
 });
 Object.assign(videos,{
  party36:['cPIYgQblfag','Postmode'],peche36:['oV3j8gVOcio','ViperMoose'],bay36:['kbnrIKE_zqQ','Maxemilio Gaming'],
  leon36:['o6jt_6WRz6E','Game Guides Channel'],turner36:['7aQW8fl900A','GTA Series Videos'],lev36:['YE-fqo9Dgd0','GRILLAZ'],
  lanes36:['AGCNYt1KFGY','TRC Gameplay'],pearl36:['g350XyVG74s','TheProfessional'],salon36:['i7BjBA22zdQ','LaazrGaming'],
  job36:['p218tvUdTow','Decrepit Gamer'],store36:['T59X0NOEvo8','Bawsarnold']
 });
 const ground='Illustrated from player diagrams. Select Compare for the published plan.';
 const note='Illustrated from room descriptions. Distances and furniture are approximate.';
 function layout(o,rows){
   o.levels=rows.map(([name,model,marks,text])=>({name,model,spots:marks.split(' '),note:text||note}));
   for(const v of [...o.items,...(o.waypoints||[])]){
    v.level=o.levels.find(l=>l.spots.includes(v.spot));
    v.roomKey=v.art=v.level.model;v.inspect=true;
   }
   o.cover=o.items[o.first].level.model;
   o.alias=[o.alias,...o.items.map(v=>v.kind),...o.levels.map(v=>v.name)].join(' ');
 }
 function guide(spot,title,room,tip,video,goIndex,goLabel,icon='?'){
  return {...item('',spot,title,room,tip,video,'',icon==='?'?'Clue':'Route cue'),nav:true,goIndex,goLabel,icon,
   price:icon==='?'?'Game clue':'Route',detail:'This marker is a guide and adds no pickup.'};
 }
 const specs=[
 ['lento',75,'Staff office · by the files','Look for the tall safe alongside the filing cabinet.','In the north office, read the Security Management page on the computer.'],
 ['watson',77,'Back office · poster','Look under the Manifest Yourself poster in the rear office.','Check your game’s office prompt. Reports disagree on a reusable combination for this branch.'],
 ['gibson',79,'Ground · beside the stairs','Look in the small office beside the stairs. The manager’s laptop is one floor up.','Check the manager’s laptop upstairs. Return to the small office near the foot of the staircase.'],
 ['peacock',65,'Southwest office','Check the southwest back room, away from the counter.','The player diagram marks the computer in the southeast office. Reports differ on whether a code appears here.'],
 ['plaza',63,'East office · bank sign','Look below the Fleeca poster in the east office.','Check the computer in the room with the wall monitors on the west side.'],
 ['shady',61,'North office','The office safe is north of the teller area.','Look on the noticeboard beside the teller station. Read the note in your game.'],
 ['rockridge',59,'Southwest office','Look in the manager’s office at the southwest corner.','Check the green note by the desk drawer in the southeast office.'],
 ['bayside',57,'Southwest office','Check the rear room at the southwest corner.','Look just left of the safe for the note. The number may vary.'],
 ['washington',55,'Northwest office','Find the manager’s office at the northwest corner of the floor.','Check the computer in the office on the east side.'],
 ['ocean',49,'Northwest room','Look in the upper-left room on the player map. This is the small Ocean Beach Lombank.','Check the room across the corridor for the combination.'],
 ['huevo',45,'Office · east of the counter','Use the room immediately east of the teller counter.','Check the board at the till for a posted number.'],
 ['harper',51,'Mall level 2 · west office','Inside the branch opposite Tara’s, look in the small office west of the cashiers.','Check the office on your branch card. No consistent four-digit clue has been established here.'],
 ['druthers',84,'Upstairs · blinds','In the office with blinds, look for a black safe on the sideboard next to the tall white cabinet.','Find the green note beside a pencil on the upstairs meeting table. Keep any zero at the start.'],
 ['ambrosia',82,'South office','Check the wall in the manager’s office on the south side.','Check the corkboard in the back office for a green slip.']
 ];
 const large=[
  'Look for the note attached to the computer beside the quarterly email in the room with the monitors.',
  'Check the desk note in the office visible from the Tequesta lobby.',
  'Open the quarterly message from Lombank Communications on the staff computer in the monitor room.',
  'Look for a yellow note on the monitor in the staff room at this Downtown Fleeca.',
  'Read the green note on the whiteboard in the monitor room. Story and free-roam codes can differ.',
  'Open the Fleeca Security Management email on the computer by the wall monitors.',
  'In the computer task list, read the comment next to the safe update task.',
  'Read the quarterly message from ShoreFront Security Management on the computer by the monitors.'
 ];
 const diagram=(k,label)=>ref('gh'+k,'Gamers Heroes',label+' · player diagram');
 for(const o of catalog.filter(o=>o.group==='Banks')){
   if(o.big){o.codeTip=large[o.num-15];continue}
   const [model,img,room,tip,hint]=specs[o.num-1];
   o.codeTip=hint;o.refs.push('plan36','branch36','clues36');o.ref=diagram(img,o.title+' · '+o.area);
   const [dr,sf]=o.items;dr.accuracy='Room cue';sf.accuracy='Room cue';sf.room=room;sf.tip=tip;
   const key=o.num;
   if(key===3){
    const clue=guide('laptop','Manager’s laptop','Upstairs · manager’s desk',hint,['gibson',20,'Manager’s office'],1,'Go to safe');
    clue.ref=diagram(80,'Gibson · upstairs');o.waypoints=[clue];o.clue='laptop';o.refs.push('gibson36');
    layout(o,[['Ground',model,'drawer office',ground],['Upstairs','gibsonup','laptop',ground]]);
   }else if(key===13){
    const stairs=guide('stairs','Office stairs','Ground · blue teller screens','Use the staircase to reach the upstairs office.',sf.video,1,'Go upstairs','↑');
    const back=guide('return','Lobby stairs','Upstairs · landing','Return to the blue screens downstairs for the drawer.',dr.video,0,'Go downstairs','↓');
    sf.ref=back.ref=diagram(85,'Druthers · upstairs');o.waypoints=[stairs,back];o.refs.push('druthers36');
    layout(o,[['Ground',model,'drawer stairs',ground],['Upstairs','belville','office return',ground]]);
   }else layout(o,[[key===12?'Mall level 2':'Main floor',model,'drawer office',ground]]);
 }
 const types={
  Watch:['Wardrobe unlock','Wearable reward. No confirmed resale value.'],
  Cash:['Varies','Check the amount credited in your save.'],
  Reading:['Magazine','Collectible reading item.'],
  Vehicle:['Quote varies','Vehicle value depends on condition and your game.'],
  Goods:['Variable','Contents and exchange value can vary.'],
  Jewelry:['Variable','Check the in-game sale quote for this item.']
 };
 function pickup(kind,p,spot,title,room,tip,clip,meta={}){
  const [price,detail]=types[kind]||['',''];
  return {...item('',spot,title,room,tip,clip,pin(p)),kind,price,detail,...meta};
 }
 function property(slug,k,title,area,kind,value,locator,desc,items,levels,sources,extra={}){
  const group=extra.group||'Mansions';
  const o={slug,id:pin(k),title,area,group,kind,value,locator,note:desc,alias:group==='Mansions'?'villa mansion estate house':'shop business store',first:0,items,refs:sources,...extra};
  o.clips=[...items,...(o.waypoints||[])].flatMap(v=>[v.video,v.alt].filter(Boolean));
  layout(o,levels);add(o);
 }
 const photo=guide('photo','Framed car photo','Upstairs · photo clue','Inspect the framed photo of the car. September 23, 2019 gives 092319. The cabinet shown is an estimate.',['party36',62,'Date on the photo'],3,'Show garage');
 const panel=guide('panel','Garage keypad','Garage · side door','At the gray door, enter the six digits from the dated photo. Keep the leading zero.',['party36',299,'Garage keypad'],3,'Show car');
 panel.ref=ref('ph8','GTA6.house','Garage reference');
 property('dolphin','4d37694a','Dolphin Drive Party House','Key Lento','Watch + car','$20 card + 3 finds',
  'Follow the outside stairs to the upper door. The bedroom is the first room on the left. The garage has a separate entrance below.',
  'The pins show four finds. The question marks show where the garage clue comes from and where to use it.',[
  pickup('Watch','4d37694a','alcazar','Novak Laurent Alcázar','Upstairs · bedroom table','Look on the small table in the first bedroom on the left. The dial is salmon pink.',['party36',163,'Alcázar watch']),
  pickup('Reading','587983e5','mag','Pêche 2','Upstairs · bed','Look on the bed in the party house bedroom. Check the cover for Pêche.',['peche36',170,'Dolphin Drive magazine']),
  pickup('Card','715d841a','taber','Lionel Taber · Standard','Upstairs · bathroom','Check the toilet seat in the bathroom for the Los Santos Pounders card.',['party36',175,'Lionel Taber'],{price:'$20',detail:'Reported pawn price for the standard card.'}),
  pickup('Vehicle','','car','Spiderweb Coquette','Garage · lower level','Check the garage below the party house. The framed car photo upstairs provides the date for the side door.',['party36',299,'Garage and Coquette'],{ref:ref('po26','Rare Thief','Spiderweb Coquette · garage')})
 ],[['Upstairs','dolphin','alcazar mag taber photo'],['Garage','spider','car panel']],['party36','garage36','peche36','cards','watchPrice'],{digits:6,codeTitle:'Garage code',codeTip:photo.tip,clue:'photo',waypoints:[photo,panel]});
 const email=guide('email','Kitchen email','Upstairs · window desk','Read the last line on the kitchen computer by the window. Players report 1819. Use the digits shown in your game.',['bay36',224,'Computer email'],0,'Go to safe');
 property('watsonhouse','4c0c38fd','Watson Bay Safehouse','Mariana County','Cash + car','2 cash spots + 2 finds',
  'At the La Polilla Negra villa, use the exterior stairs by the glass door. The garage sits under the west balcony.',
  'The kitchen and the lower garage have separate cash pickups. The watch is next door to the kitchen.',[
  pickup('Cash','9dc167a6','kitchen','Kitchen safe','Upstairs · microwave','Check the black safe under the microwave. The kitchen computer has the email clue.',['bay36',231,'Kitchen safe'],{ref:ref('wb56','Previously','Watson Bay · valuables')}),
  pickup('Watch','8bf46adb','watch','B&G Ark Royal Quantum','Upstairs · computer desk','In the next room look directly below the monitors, on the desk surface.',['bay36',210,'Watch and desk']),
  pickup('Cash','7663f6c2','box','Garage cash box','Garage · behind the car','Look behind the Kamacho near the stack of green cases. This is separate from the kitchen safe.',['bay36',320,'Garage area'],{accuracy:'Room cue'}),
  pickup('Vehicle','009b0289','car','Black Moth Kamacho','Garage · white lattice','Look for the dark truck between the white lattice and green storage cases.',['bay36',370,'Black Moth Kamacho'])
 ],[['Upstairs','waterside','kitchen email watch'],['Garage','moth','box car']],['bay36','clues36','watchPrice'],{waypoints:[email],clue:'email',codeTip:email.tip});
 const clovisVideo=['watches',235,'Clovis Way · watch chapter'];
 property('clovis','30bbfccf','Clovis Way Villa','Capri','Safe + watch','1 safe + watch',
  'Look for a pale yellow house with a circular driveway. Use the front bedroom as your landmark.',
  'The white closet doors are easier to spot than the safe. No repeatable combination has been confirmed.',[
  pickup('Watch','30bbfccf','watch','Novak Laurent Argonaut · Steel','Front bedroom · bed','Look on top of the bed in the front bedroom.',clovisVideo),
  pickup('Cash','91d0d16b','closet','Closet safe','Front bedroom · closet','Open the white slatted doors and look beneath the hanging clothes. The video covers the nearby watch.',clovisVideo)
 ],[['Bedroom','clovis','watch closet']],['clovis36','watches36','watchPrice']);
 const mameyVideo=['watches',1215,'Mamey Circle · watch chapter'];
 property('mamey','17946b4a','Mamey Circle Villa','Waning Sands','Watch + magazine','2 collectibles',
  'Use the villa on Mamey Circle. Look across the bedroom from the bed for a pale dresser with art above it.',
  'The reading item has a separate map pin. Its exact shelf position is estimated.',[
  pickup('Watch','17946b4a','watch','Ark Royal Ashore Titanic · Black Rose','Bedroom · cream dresser','Look between the plant and the lamp on the dresser below the artwork.',mameyVideo),
  pickup('Reading','37806d1b','shelf','Endowed','Living room · bookcase','Check the living room shelves at the Waning Sands pin. The linked video shows the nearby watch.',mameyVideo,{accuracy:'Room cue'})
 ],[['Main floor','mamey','watch shelf']],['mamey36','endowed36','watchPrice']);
 function extend(slug,v,rows,src,value,kind){
  const o=bySlug.get(slug);byPin.set(v.pin,[o,o.items.length]);o.items.push(v);o.clips.push(v.video);o.refs.push(src);
  if(v.kind==='Card')o.refs.push('cards');
  o.kind=kind;o.value=value;
  o.note=v.kind==='Card'?'The price applies to the gold card. The watch is a wardrobe reward.':'The magazine and watch have separate checks. Both are collectibles.';
  layout(o,rows);
 }
 const gold=(k,spot,name,room,tip,clip,n)=>pickup('Card',k,spot,name+' · Gold',room,tip,clip,{price:'$'+n.toLocaleString('en-US'),detail:'Reported pawn price for the gold edition.'});
 extend('south',pickup('Reading','16d98636','book','Passion B.C.','Upstairs · bedside table','Check the nightstand in the upstairs bedroom. The video covers the watch in this room.',['watches',671,'South Neptune · watch chapter'],{accuracy:'Room cue'}),[['Upstairs','southroom','chair book']],'book36','2 collectibles','Watch + magazine');
 extend('ravella',gold('f8f4e33a','leon','Leon Correo','Upstairs · right bedroom','At the top of the stairs, go right. Check the left speaker on the marble TV stand.',['leon36',769,'Leon Correo · Gold'],2400),[['Upstairs','ravella','chair leon']],'leon36','$2,400 card + watch','Watch + card');
 extend('seafoam',gold('8261767e','turner','Franklin Turner','Upstairs · landing','At the landing look on the dresser beneath the floral picture. The watch is in the bedroom on the left.',['turner36',310,'Franklin Turner · Gold'],800),[['Upstairs','seaside','side turner']],'turner36','$800 card + watch','Watch + card');
 extend('leaf',gold('ee8ac8bb','lev','Lev Volkov','Outside · basketball court','Check under the folding chair along the front basketball court.',['lev36',478,'Lev Volkov · Gold'],800),[['Garage','leaf','watch'],['Court','court','lev']],'lev36','$800 card + watch','Watch + card');
 const bowling='Players report 0300. The office notepad points to the wall map at Brooks Boatworks. Check the number in your game.';
 property('kingpin','49a74196','Kingpin Bowling','Port Gellhorn','Safe + watch','$15.1K to $22.5K',
  'Follow the lanes to their east end. The safe and watch are in two different rooms on that side of the alley.',
  'The estimate covers the entire operation. This checklist follows the safe and the watch only.',[
  pickup('Cash','113f5c42','office','Office safe','Northeast · rear office','Look in the small office near the back exit. '+bowling,['lanes36',193,'Kingpin safe'],{price:'$3,083 example',detail:'One reported safe pickup, included in the operation total.',ref:ref('kb17','Previously','Kingpin · office map')}),
  pickup('Watch','4f725e60','orca','Crowex Octane · Orca','Southeast · lounge','Look on the low table by the brown couch, in the room south of the office.',['lanes36',836,'Crowex Octane'],{ref:ref('kb15','Previously','Kingpin · watch table')})
 ],[['Main floor','lanes','office orca']],['office36','lanes36','watchPrice'],{group:'Shops',hi:22.5,codeTip:bowling});
 const salon=['pearl36',127,'Pearl House · back room'];
 property('pearl','1ef30d7c','Pearl House Hair Salon','Port Gellhorn','Back room','3 pickup spots',
  'Across from Kingpin Bowling, look for the gray door on the alley side of the salon. The card table is in the back room.',
  'The back room safe has a Break Open prompt. No code is required. The register is an optional stop.',[
  pickup('Cash','14ccb0e1','safe','Cabinet safe','Back room · filing cabinets','Look on top of the filing cabinets beside the card table. Choose Break Open in the game.',salon),
  pickup('Goods','','table','Five packages','Back room · card table','Look over the green table for five packages. Mark this group once you have checked the full surface.',salon),
  pickup('Cash','6c53764a','till','Salon till','Front · reception desk','In the salon, check the front register by the styling chairs.',['salon36',1857,'Salon entrance'],{accuracy:'Room cue'})
 ],[['Main floor','beauty','safe table till']],['pearl36'],{group:'Shops'});
 const giroux=['job36',100,'Blanc & Giroux · Crowex job'];
 const gr=guide('note','Green note','Upstairs · computer room','Look near the keyboard in the adjoining room. Players report 4505 in free roam and 1632 on the Crowex job. Check the note in your game.',giroux,0,'Go to safe');
 const bg=(k,what)=>ref('bg'+k,'All Things How','Blanc & Giroux · '+what);
 gr.ref=bg(42,'green note');
 property('blanc','ee9e5c2b','Blanc & Giroux','Vice Decor District','Jewelry store','$14K to $25K',
  'Find the store beside Le Chien. Take the showroom stairs to the two upstairs offices.',
  'The range covers the full store. The job watch and free-roam jewelry can differ between visits.',[
  pickup('Cash','7c4f685b','safe','Office safe','Upstairs · floor safe','Check the dark safe beside the shelves in the office. The green note is in the neighboring room.',giroux,{price:'$4,758 example',detail:'One reported cash pickup. The safe can also hold jewelry.',alt:['store36',0,'Store walkthrough'],ref:bg(44,'office safe')}),
  pickup('Goods','','clutch','Clutch bag','Upstairs · safe shelves','Check the shelf beside the black safe for the small bag. It has a separate pickup prompt.',giroux,{ref:bg(47,'clutch bag')}),
  pickup('Jewelry','','case','Display jewelry','Ground · showroom','Look inside the glass display counters downstairs. This check groups the cases. Record their combined sale amount once.',['store36',0,'Store walkthrough'],{price:'$210 example',detail:'A single case in one run. The full store estimate includes multiple cases.',ref:bg(49,'display case'),accuracy:'Room cue'})
 ],[['Upstairs','giroux','safe clutch note'],['Showroom','showroom','case']],['giroux36','showroom36'],{group:'Shops',hi:25,clue:'note',codeTip:gr.tip,waypoints:[gr]});
 const north=bySlug.get('north');north.codeTip='Check the note by the watch and remote across from the bed. Confirm the number for this visit.';

 // Interior Explorer 3.7. Place IDs are bound to a position, never just a name.
 for(const [id,name,x,y] of [["game:reading-342faab9","Help Me Help You Help Me",-5342,3509,"Kelly County","reading"],["game:reading-109602a4","Children of Wizard Wang",-5329,3445,"Starlet Motel, Kelly County","reading"],["game:luxury-watches-cb280e24","Crowex Octane 'Midas' - Leonida Carrier Warehouse",-2313,693,"Balsero, Vice City","luxury-watches"],["game:luxury-watches-d4aa1614","Crowex Ambassador 'Breakfast' - Marbelle Hotel",-644,659,"Crosstown, Vice City","luxury-watches"],["game:cards-ratface-76c8e95c","Death of Swallow - Purple",-645,658,"Crosstown, Vice City","cards-ratface"],["game:easter-eggs-77983c57","Haunted Marbelle Hotel: Marbelle Hotel",-652,663,"Crosstown, Vice City","easter-eggs"],["game:criminal-compounds-eaa93622","Leonida Carrier Warehouse",-2349,693,"Balsero, Vice City","criminal-compounds"],["gtadb:L475","Bayside Apartments",-478,1221,"Bayside, Vice City","safehouses"],["gtadb:L1690","Marbelle Hotel",-648,665,"Crosstown, Vice City","landmark-real"],["gtadb:L304","Starlet Motel",-5366,3476,"Historic Route 628, Kelly County","safehouses"]])keys[id.split(/[:-]/).pop()]=[id,x,y];
 const site='https://www.youtube.com/watch?v=';
 Object.assign(refs,{
   haunting:['Push Square · hotel route','https://www.pushsquare.com/guides/gta-6-haunted-hotel-walkthrough'],
   starlet:['GTAMate · five motel stops','https://gtamate.com/collections/port-gellhorn-starlet-cards'],
   suite:['Open Leonida · Bayside','https://openleonida.com/wiki/places/bayside-safehouse/'],
   balsero:['GTA After Dark · Midas desk','https://gtaafterdark.com/guides/luxury-watch-019/'],
   cargo:['GTA 6 Player Tools · warehouse','https://gta6playertools.com/locations/leonida-carrier-warehouse']
 });
 Object.assign(videos,{guest:['PvWAdoj5hiE','AA+ PLAYS'],purple:['LdwNV3JRi1I','How To Gaming'],motel:['rk1SZ9n5Fmc','Bawsarnold'],studio:['ASE-up-n2JM','Jacob Fox'],cargo:['8Eu_n-9E6I0','Richard Guye']});
 const clip=k=>[k,0,({guest:'Haunted hotel',purple:'Purple card',motel:'Five motel stops',studio:'Inside Apartment 201',cargo:'Warehouse tour'})[k]];
 for(const k of ['guest','motel','studio'])refs[k]=[videos[k][1]+' · '+clip(k)[2],site+videos[k][0]];
 const cardInfo={price:'Collectible card',detail:'Check the edition in your collection before marking it.'};
 const letter=guide('letter','Rooftop note','Roof · loose page','After the warning, retrace your steps and climb again. Check the ground outside for a loose page. Read it before returning to the lobby.',clip('guest'),1,'Return to lobby');
 property('marbelle','77983c57','Marbelle Hotel','Crosstown, Vice City','Hidden rooftop','Watch + card',
  'On NW 8th Street, look just west of Pizza Pete. Enter from behind the hotel and find the stairs by the lobby safe.',
  'The top floor and roof are part of the haunted hotel sequence. This guide shows three stops, with intermediate flights omitted.',[
  pickup('Card','76c8e95c','swallow','Death of Swallow · Purple','Top floor · chest of drawers','When the door opens, follow the hallway to the bed. Check the dresser nearby before taking the last flight of stairs.',clip('purple'),cardInfo),
  pickup('Watch','d4aa1614','breakfast','Crowex Ambassador “Breakfast”','Lobby · safe','Return to the ground floor after reading the rooftop note. Check the safe for the watch and any cash.',clip('guest'))
 ],[['Lobby','marhall','breakfast'],['Top floor','marbed','swallow'],['Roof','marroof','letter']],['haunting','guest'],{group:'Hotels',digits:6,clue:'letter',waypoints:[letter],codeTip:'Push Square reports 955214. Confirm it against the note on the roof in your game.',alias:'haunted hotel hidden secret rooftop',tour:['swallow','letter','breakfast']});
 byPin.set(pin('L1690'),[bySlug.get('marbelle'),0]);
 property('starlet','L304','Starlet Motel','Port Gellhorn','Motel rooms','3 cards + 2 reads',
  'Visit before Checking Out in Chapter 2. Start in reception, cross the parking area to the laundry, then visit the shared kitchen.',
  'The motel has other copies of cards found elsewhere. These checks record visits to the motel copies only.',[
  pickup('Card','','vicki','Vicki · Standard','Reception · restroom','Across from reception, turn into the restroom. Look on the floor beside the toilet.',clip('motel'),cardInfo),
  pickup('Reading','342faab9','help','Help Me Help You Help Me','Reception · window table','Try the table opposite the counter by the window. If it is empty, check the reception desk and your reading collection.',clip('motel'),{accuracy:'Room cue',price:'Book'}),
  pickup('Card','','bryson','Bryson Powers · Standard','Laundry · back row','Look for the laundry door near the two palms. Inspect the tops of the machines against the far wall.',clip('motel'),cardInfo),
  pickup('Card','','victor','Victor Maravilla · Standard','Kitchen · refrigerator','In the shared kitchen, check the face of the refrigerator door.',clip('motel'),cardInfo),
  pickup('Reading','109602a4','wizard','Children of Wizard Wang','Cafeteria · radio','Look beside the radio by the cafeteria window. Read the title to register it in your collection.',clip('motel'),{price:'Reading item'})
 ],[['Reception','frontdesk','vicki help'],['Laundry','laundry','bryson'],['Cafeteria','cafeteria','victor wizard']],['starlet','motel'],{group:'Hotels',alias:'hotel motel chapter 2 laundry',chapter:2,limited:true});
 property('bayside201','L475','Bayside Apartments · 201','Bayside, Vice City','Apartment','2 reads',
  'Visit Apartment 201 during Chapter 3. Check the living room first, then go through the bedroom into the en-suite bathroom.',
  'These are alternate copies. A title already recorded in your collection does not need a second read.',[
  pickup('Reading','','bush','Two Pricks in the Bush','Living room · coffee table','Face the TV and console. Look down at the coffee table between the screen and sofa.',clip('studio'),{price:'Book'}),
  pickup('Reading','','passion','Passion B.C.','En suite · bath table','Go through the bedroom to the bathroom. Read the copy on the small table beside the tub.',clip('studio'),{price:'Reading item'})
 ],[['Living room','baysitting','bush'],['Bed & bath','baysuite','passion']],['suite','studio'],{group:'Apartments',chapter:3,limited:true,alias:'safehouse apartment 201'});
 const mail=guide('mail','Laptop email','Office · laptop','Read the message on the open laptop next to the Midas watch. Use the digits in your game for the tall safe.',clip('cargo'),1,'Show safe');
 property('carrier','eaa93622','Leonida Carrier Warehouse','Balsero, Vice City','Office suite','Watch + cash',
  'Look for the upstairs offices by the garage at the warehouse south of Balsero.',
  'This view covers the desk and safe. The rest of the warehouse operation is outside this guide.',[
  pickup('Watch','cb280e24','midas','Crowex Octane “Midas”','Desk · green box','Find the desk with a red swivel chair. Look between the lamp and the open laptop for the green watch box.',clip('cargo')),
  pickup('Cash','','tall','Tall office safe','Office · corner','Check the tall safe in the nearby office. The laptop clue and the watch are separate from the cash pickup.',clip('cargo'),{accuracy:'Room cue'})
 ],[['Office suite','carrier','midas mail tall']],['balsero','cargo'],{group:'Businesses',alias:'business industrial warehouse',waypoints:[mail],clue:'mail',codeTip:'The desk email gives the code. Guides report 9256. Check your own copy before saving.',tour:['midas','mail','tall']});
};
