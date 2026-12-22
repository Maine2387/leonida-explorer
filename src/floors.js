'use strict';
// Inventory IDs are permanent. Waypoints are navigation aids and never add a check.
window.addFloorGuides=function({item,add,bySlug,byPin,catalog,refs,videos,expected}){
 Object.assign(refs,{
  vesGuide:['GTA BOOM · room landmarks and item values','https://www.gtaboom.com/gta-6-vespucci-beach-mansion-robbery-guide-e972'],
  vesRun:['GTA 6 Heists · five mansion runs','https://www.gta6heists.com/robberies/vespucci-island-mansion'],
  vesPhoto:['Previously · mansion screenshots','https://www.watchpreviously.com/news/gta-6-walkthrough/side-gang-operations/'],
  northSafe:['GTA After Dark · northwest villa safe','https://gtaafterdark.com/guides/safe-066/'],
  northCard:['GTA6.house · upstairs media unit','https://gta6.house/library/items/jesenia-gold-collectible-card'],
  northBook:['GTA Town · corner cabinet','https://gtatown.com/locations/magazine-endowed-1'],
  cards:['Vice.city · trading card values','https://vice.city/collectibles/'],
  watchPrice:['GTABase · wardrobe rewards','https://www.gtabase.com/gta-6/articles/can-you-sell-luxury-watches-in-gta-6'],
  casaRoute:['Radar Leonida · colored chair landmarks','https://radarleonida.com/en/article/where-to-find-the-kaleidoscope-watch-and-signed-card-on-casanova-island-in-gta-6/'],
  casaGym:['GTA6 Japan · TV unit by the gym ball','https://gta6-japan.com/en/guides/superiors-primo-laki-maivia-casanova-island/'],
  lvl:['GTA BOOM · rear storage room','https://www.gtaboom.com/how-to-find-domestobot-in-gta-6-and-open-his-secret-loot-da27'],
  lvl2:['VicePulse · basement description','https://vicepulse.org/t/gta6-luxury-watches-34-locations']
 });
 Object.assign(videos,{banks35:['jWQpl6ymuuk','GPAP360'],villa35:['GEv2y07hTA0','ZeeRAJ Gaming'],cards35:['g5Ekp3NpMx4','100% Guides'],laki35:['Fir5QZ-9tIU','100% Guides'],gold35:['85NcMzPDMlQ','Skryux'],wrist35:['p1zyjR70HcE','Grand Theft Guides'],bot35:['2pc1kl_XGFc','Nameman23'],art35:['tDCDF-hwHpY','Game Guides Channel'],scan35:['Szz6N127tNU','State of Leonida']});
 const pin=(o,i,ref,x,y)=>{o.items[i].pin=ref;byPin.set(ref,[o,i]);expected.set(ref,[x,y])};
 const layout=(o,levels)=>{
  o.levels=levels.map(([name,model,spots,note])=>({name,model,spots:spots.split(' '),note}));
  for(const v of [...o.items,...(o.waypoints||[])])v.level=o.levels.find(l=>l.spots.includes(v.spot));
  o.cover=o.items[o.first].level.model;
 };
 const currency=n=>'$'+n.toLocaleString('en-US');
 const mark=(v,price,detail,kind)=>Object.assign(v,{price,detail,kind});
 const watch=v=>mark(v,'Wardrobe unlock','You can wear this watch. It has no reported resale value.','Watch');
 const card=(v,amt)=>mark(v,currency(amt),'Reported pawn value for the gold edition.','Card');
 const ref=(url,who,what)=>({url,who,what});
 const option=(v,clip)=>{v.alt=clip};
 const rough='Shared floor study. Partitions and distances are approximate.';
 const floor='Approximate layout based on a player map. Check Compare for the original floor plan.';
 const study='Illustrated from room landmarks. Dimensions and connecting spaces are estimated.';
 const estate=bySlug.get('vespucci');
 estate.refs.unshift('vesGuide','vesRun','vesPhoto');
 estate.note='Reported visit range without the car. Individual examples come from different runs. Your pocket limit can reduce cash pickups.';
 estate.locator='West side of Vespucci Island, by the docked yacht. From the glass landing, turn left for the purple bedroom or right for both safes.';
 const [a,b,m,t,d,p,c]=estate.items;
 a.art=b.art='study';m.art='dressing';d.art=p.art='meals';c.art='courtyard';
 a.tip='At the top of the stairs, turn right. Use the purple couch as a landmark and look beside the balcony glass.';
 b.tip='In the same room, face the shelving. The second safe sits inside a shelf bay. Both safes have separate pickups.';
 m.tip='Cross the landing to the room with the purple wall. Check the low cabinet below the TV, opposite the bed.';
 d.tip='Downstairs, find the long table by the gold bottles and glass doors. Check along the tabletop for separate packages.';
 p.tip='Step through the dining room doors toward the pool. Look left for the wooden table near the exterior spiral staircase.';
 c.tip='Check the front drive first. Reports also mention the garage. Use the Garage tab for the alternate location. The vehicle can change on later visits.';
 mark(a,'$1,089 to $4,740','Per safe across five reported runs. Both share this range.','Cash');
 mark(b,a.price,a.detail,'Cash');mark(m,'$220','One reported total from the upstairs cabinets.','Cash');
 mark(t,'Value unknown','Only one guide lists the bathroom item.','Other');
 mark(d,'$8,400','Seven packages at $1,200 each in one report. Goods need to be sold.','Goods');
 mark(p,'$1,200','Two packages at $600 each in the same report.','Goods');mark(c,'About $30,000','Reported sale quote in good condition. Excluded from the visit estimate.','Vehicle');
 const rr='https://www.watchpreviously.com/news/gta-vi-side-content-tracker/assets/gang-operations-vespucci-mansion-';
 const bb='https://media.gtaboom.com/variants/1920/media/images/';
 a.ref=b.ref=ref(rr+'valuables.jpg','Previously','Upstairs safe by the balcony');
 c.ref=ref(rr+'exit.jpg','Previously','Pink car in the driveway');
 d.ref=ref(bb+'c5/8c/mansion-cocaine-5b96853d202aa4e5.jpg','GTA BOOM','Indoor dining table and gold bottles');
 p.ref=ref(bb+'a8/d8/mansion-half-bricks-ddc65a8c3ac8cfe9.jpg','GTA BOOM','Wooden table on the terrace');
 option(m,['both',180,'Mansion loot section']);option(d,['both',277,'Additional goods']);option(p,d.alt);option(c,['both',260,'Emerus location']);
 const bay={...c,art:'bay',spot:'garage',room:'Garage · possible alternate',name:'Emerus garage check',tip:'The driveway and garage reports describe the same car. Check both areas if it is missing. Both views share a single check and value.',aliasIndex:6,accuracy:'Reports differ',ref:null};
 estate.waypoints=[bay];
 layout(estate,[['Ground','garden','table pool',study],['Upstairs','upper','window shelf cash bath',study],['Outside','courtyard','car','The car can appear in different places.'],['Garage','bay','garage','Alternate parking report. The car counts once.']]);
 const casa=bySlug.get('casanova');
 casa.refs.unshift('casaGym','casaRoute','cards');
 casa.value='$2,700 card';casa.kind='Watch + card';casa.note='The card has a reported pawn price. The watch unlocks a wardrobe style.';
 casa.locator='Northern waterfront on Casanova Island. From the living area, use the open stairs and look for the two different rooms.';
 const cw=casa.items[0];cw.art='casa';option(cw,cw.video);cw.video=['villa35',344,'Kaleidoscope by the red chair'];
 const cc=item('gym','signed','Laki Maivia · Gold','Upstairs · gym TV unit','Check the white TV unit by the blue exercise ball. Another account describes blue seating near a window. Use the pickup name to confirm the card.',['laki35',472,'Laki Maivia · Gold'],'','Reports differ');
 card(cc,2700);casa.items.push(cc);pin(casa,1,'game:cards-pounders-16a28fbe',813,1411);casa.clips=[cw.video,cc.video,cw.alt];
 casa.waypoints=[{...item('entry','foyer','Open staircase','Ground floor · living room','From the pool-side glass doors, cross the living area to the open stairs. Go up for the watch and gold card.',['villa35',303,'Living room and stairs'],'','Route cue'),nav:true,alt:['villa35',324,'Upstairs landing']}];
 layout(casa,[['Ground','entry','foyer','Illustrated approach. The two documented pickups are upstairs.'],['Upstairs','casaup','chair signed',study]]);
 const n=bySlug.get('north');
 n.refs.unshift('northSafe','northCard','northBook','cards');n.kind='Watch + safe';n.value='$650 card + safe';
 n.note='Only the card has a published price here. The safe amount is variable and its exact position in the room is estimated.';
 n.locator='Northwest bend of Neptune Circle. Upstairs, check the cabinet across from the bed and the adjoining media area.';
 const nclip=['wrist35',230,'Crowex Ambassador · villa chapter'];
 n.items.push(item('northroom','otherSafe','Villa safe','Upstairs · media room','Find the TV cabinet in the room with the gold card. Look by the watch and the remote across from the bed for the note. Codes can differ by save.',nclip,'','Room cue'),
 item('northroom','jcard','Jesenia · Gold','Upstairs · media unit','Check the entertainment unit in the room with the safe. Look for the gold edition of the Jesenia card.',['cards35',446,'Jesenia · Gold']),
 item('northroom','magazine','Endowed 1','Upstairs · corner cabinet','Look along the corner cabinet on the upper level of the northwest villa. The exact cabinet is illustrative.',nclip,'','Room cue'));
 pin(n,1,'game:safes-df52f9b6',425,1418);pin(n,2,'game:cards-nine1nine-26eb3ff3',428,1419);pin(n,3,'game:reading-6ad4a33b',429,1411);
 card(n.items[2],650);option(n.items[2],['gold35',262,'Jesenia · second guide']);n.clips.push(n.items[2].video,nclip);
 mark(n.items[1],'Varies by save','No reliable amount for this safe.','Cash');mark(n.items[3],'Reading item','Collectible magazine.','Reading');
 layout(n,[['Upstairs','northup','screen otherSafe jcard magazine',study]]);
 const pall=bySlug.get('palladia');pall.refs.push('cards');pall.value='$650 card + 2 finds';
 pin(pall,1,'game:cards-nine1nine-8c034b90',-1097,-2775);
 card(pall.items[1],650);pall.items[1].video=['cards35',707,'Serena · Gold'];option(pall.items[1],['gold35',64,'Serena · second guide']);pall.clips.push(pall.items[1].video);mark(pall.items[2],'Reading item','Collectible magazine.','Reading');
 const robot=item('storage','green','Crowex Submerge · Gold & Green','Rear storage · by the red toolbox','Go through the white double doors and check next to the red tool chest. Use the rude gesture on Domestobot to reveal the compartment marked here.',['wrist35',347,'Levelheaded watch'],'','Room cue');option(robot,['bot35',0,'Secret compartment']);
 add({slug:'levelheaded',id:'game:luxury-watches-24047cd4',title:'Levelheaded Co.',area:'Salton · Balsero border',group:'Special',kind:'Hidden watch',alias:'basement cellar storage warehouse Domestobot watch',first:0,locator:'The warehouse is along the elevated highway. Look for the rear storage room past the white double doors.',note:'One guide calls this a basement. Others show a ground-level approach. Trust the doors and red toolbox over the floor number.',value:'Luxury watch',cover:'storage',items:[robot],refs:['lvl','lvl2','watchPrice'],clips:[robot.video,robot.alt]});
 expected.set('game:luxury-watches-24047cd4',[-1748,338]);layout(bySlug.get('levelheaded'),[['Storage','storage','green','Basement label disputed. Rear storage is the documented landmark.']]);
 const durations=[0,52,149,240,375,482,620,702,797,897,1011,1097,1178,null,null,1572,1713,1885,2068,2218,2363,2518,2664];
 const payouts=[13680,8400,23220,18900,'$20,700 to $22,140',20700,'$15,480 to $17,100',9900];
 const plans=['marked-fleeca-vcia','fleeca-tequesta-marked','lombank-downtown-marked','fleeca-downtown-marked','lombank-ocean-beach-high-security-marked','fleeca-ocean-beach-marked','lombank-ocean-beach-marked','shorefront-ocean-beach-marked'];
 const altWatch={casanova:207,north:230,south:221,leaf:195,catalan:424,cove:108,ravella:87};
 for(const o of catalog){
  if(o.group==='Banks'){
   const i=o.num-15, stamp=durations[o.num],book=stamp?['banks35',stamp,o.title+' · branch '+o.num]:o.clips.at(-1);
   if(stamp)o.clips.push(book);
   const [drawer,safe,cart,boxes]=o.items;
   for(const q of o.items){if(stamp&&q.video[0]==='atlasBank'){q.alt=q.video;q.video=book}else option(q,book)}
   mark(drawer,'Variable','Already included in the branch estimate.','Cash');
   mark(safe,o.big?(typeof payouts[i]==='number'?currency(payouts[i]):payouts[i]):'Variable',o.big?'One guide’s office safe amount, included in the marked bills estimate.':'Office amount included in the branch range.','Cash');
   if(o.big){
    if(o.num===17)o.note='PowerPyx lists $135K to $205K. Rare Thief lists $126K to $180K. Check your in-game branch card. The safe is included in the marked bills estimate.';
    const img='https://rarethief.com/wp-content/uploads/2026/'+(o.num===22?'11':'12')+'/grand-theft-auto-vi-'+plans[i]+'-floor-plan-1024x576.jpg';
    o.ref=ref(img,'Rare Thief',o.title+' · '+o.area+' floor plan');o.refs.push(...(o.num===17?['city']:o.num===19?['high']:[]));
    mark(cart,'Variable','Marked bills. The estimate at the top covers the whole branch.','Cash');
    mark(boxes,o.num===17?'$18,000 example':'Contents vary',o.num===17?'One reported jewelry sale. Separate from the marked bills.':'Look for jewelry. The box contents and sale value vary.','Jewelry');
    layout(o,[['Main floor','branch'+'qrstuvwx'[i],'drawer office cart boxes',floor]]);
    // One of two Ocean Beach labels can be ambiguous in video chapter lists.
    if(o.num===19||o.num===21){book[2]='Ocean Beach · check branch against map';for(const v of o.items){v.video=o.clips[0];v.alt=book}}
   }else if(o.num===13)layout(o,[['Ground','smallup','drawer',rough],['Upstairs','blinds','office',study]]);
   else layout(o,[['Main floor','small','drawer office',rough]]);
  }
  if(o.group==='Stashes')mark(o.items[0],o.value,'Reported amount for this stash.','Cash');
  if(o.group==='Special'||o.items[0].video[0]==='watches'||o===casa){
    watch(o.items[0]);if(!o.refs.includes('watchPrice'))o.refs.push('watchPrice');
    if(altWatch[o.slug]&&!o.items[0].alt)option(o.items[0],['wrist35',altWatch[o.slug],o.items[0].name]);
  }
  for(let v of o.items)if(!v.price)mark(v,v.spot==='car'?'Quote varies':'Unpriced',v.spot==='car'?'Use the in-game valuation for this vehicle. Registration costs are separate.':'No reliable sale quote available.',v.spot==='car'?'Vehicle':'Other');
  if(!o.levels){
   const v=o.items[0],name=/garage/i.test(v.room)?'Garage':/balcony/i.test(v.room)?'Balcony':/upper/i.test(v.room)?'Upstairs':/outside|front|drive/i.test(v.room)?'Outside':'Site';
   layout(o,[[name,v.art,o.items.map(v=>v.spot).join(' '),'Only the reported area is illustrated. Other rooms are unconfirmed.']]);
  }
  for(const v of o.items)v.roomKey=o.slug==='vespucci'&&v.spot==='pool'?'pool':v.art;
  o.alias=[o.alias,...o.items.map(v=>v.kind),...o.levels.map(v=>v.name)].join(' ');
 }
};
