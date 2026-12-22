'use strict';
// Identifiers are based on the selected story grouping, independent of display text.
window.LXStory=(()=>{
 const chapters=[["Prologue","Gone Fishing","Gear Up","Just a Scratch","Lab Fees","Unwanted Attention","Pipework","Hey Arnold!","Island Dreams","Feng Shui","Coming Home","Buck Me","Clean Up After Donnie","Down to Earth","Clear Skies","Day Release","Swamped","Don Gone","Recalibration","Tourist Trap","Home Sweet Home","Discharge Time"],
  ["What's in the Bag?","Ambulance Chaser","Just Moved In","Girls' Trap","Moses","Daily Driver","Slam Dunk","Breakfast Run","Coffee Break","Afternoon Delight","Thrillbillies","Twist Wrist, Smash, Grab","Checking Out"],
  ["Welcome to Vice City","Dealer's Choice","Meet the Heders","Dubious Provenance","Mami Knows Best","South Leonida Real Estate","Tyrone","Here, Kitty Kitty","Kitty Litter Labs","Car Service","Top Billing","Boobie Time","First Impressions","Crosstown Traffic","Credit Check","Steal the Zorrusso for Randy","Sinfrontera National Bank","Security Expert","Ride or Die","Company Property","The Missing Link","Safe Word","Cooties","Bricked Up","Hidden Charges","The Cartel Heist"],
  ["Ocean Beach","Another Life","Company Cars","Lawyer Up","Party Hard","Heavy Lifting","Photo/Shoot","Making Gainz","Watch It","Cash Injections","Amateur Hour","Dirty Work","Too Much Baggage","Adventures in Babysitting","Fresh Evidence","Power Play","Child's Play","Headliners","Close Surveillance","Delivery Method","Team Building","Fully Catered","VCIA Takedown","Sunset","Starting from Zero"],
  ["Bird in the Hand","Taking Liberties","VC Baby","Doggie Bag","Operation Savage Glory","Protective Custody","The End of the Road"]];
 const guides=[
 'https://gtaexplained.com/gta-6-walkthrough-chapter-1/',
 'https://gta6gps.com/guides/missions/chapter-2',
 'https://gta6tools.org/missions/chapter-3',
 'https://vicetally.com/guides/gta-6-story-chapter-4-missions/',
 'https://allthings.how/gta-6-chapter-5-missions-list/'
 ];
 const links={
  '1-9':['Kenton’s treasures','kenton-treasures'],'1-20':['Check the house before starting','!key'],
  '2-5':['Moses delivery cars','@Moses'],'2-6':['Contact cars','@'],
  '2-13':['Review the motel before moving on','!star'],
  '3-1':['Look for the mural trigger early','!mural'],'3-3':['SCOOP containers','scoop-containers'],
  '3-8':['Kitty Litter locations','kitty-litter-labs'],'3-15':['Review bank interiors','#Banks'],'3-16':['Randy delivery cars','@Randy'],
  '3-26':['Check apartment 201 before the heist','!bay'],'4-3':['Vehicle directory','@'],'4-9':['Watch locations','luxury-watches'],
  '5-7':['Review remaining collectibles','!']
 };
 const all=chapters.flatMap((names,i)=>names.map((name,j)=>({chapter:i+1,no:j+1,name,id:(i+1)+'-'+(j+1),link:links[(i+1)+'-'+(j+1)]})));
 return {all,guides,order:'https://www.pushsquare.com/guides/gta-6-chapters-and-story-missions'};
})();

